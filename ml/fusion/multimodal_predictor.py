"""Phase 7: Multimodal Feature Fusion Architecture with Structured-Only Fallback.

Combines disease-specific structured tabular ML predictions with BioBERT
biomedical text representations via confidence-gated log-odds fusion.
Automatically falls back to structured-only inference when clinical notes
are absent or empty.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from ml.nlp.biobert_processor import BioBERTAnalysisResult, BioBERTProcessor
from ml.preprocessing.disease_pipelines import DISEASE_SPECS

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODELS_DIR = PROJECT_ROOT / "ml" / "artifacts" / "models"


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-max(min(x, 20.0), -20.0)))


def _logit(p: float) -> float:
    p_clamped = min(max(p, 1e-6), 1.0 - 1e-6)
    return math.log(p_clamped / (1.0 - p_clamped))


def classify_risk_tier(probability: float, thresholds: dict[str, Any] | None = None) -> str:
    """Map calibrated probability into documented screening risk tiers."""
    low_max = float((thresholds or {}).get("low_max", 0.33))
    mod_max = float((thresholds or {}).get("moderate_max", 0.66))
    if probability < low_max:
        return "Low"
    if probability < mod_max:
        return "Moderate"
    return "High"


@dataclass
class MultimodalPredictionOutput:
    """Complete prediction bundle for a single disease assessment."""

    disease_key: str
    display_name: str
    best_model_name: str
    modality_used: str
    structured_probability: float
    nlp_adjustment_logit: float
    fused_probability: float
    risk_percentage: float
    risk_category: str
    biobert_details: dict[str, Any] | None
    cleaned_input_df: pd.DataFrame


class MultimodalDiseaseEngine:
    """Loads serialized disease artifacts and executes structured or multimodal inference."""

    def __init__(self, biobert_model_name: str = "dmis-lab/biobert-base-cased-v1.2") -> None:
        self._model_cache: dict[str, dict[str, Any]] = {}
        self.biobert_model_name = biobert_model_name

    def load_disease_artifact(self, disease_key: str) -> dict[str, Any]:
        if disease_key not in DISEASE_SPECS:
            raise KeyError(f"Unsupported disease module: {disease_key}")
        if disease_key not in self._model_cache:
            artifact_path = MODELS_DIR / f"{disease_key}_best.joblib"
            if not artifact_path.exists():
                raise FileNotFoundError(f"Trained artifact not found: {artifact_path}")
            self._model_cache[disease_key] = joblib.load(artifact_path)
        return self._model_cache[disease_key]

    def prepare_input_dataframe(self, disease_key: str, raw_inputs: dict[str, Any]) -> pd.DataFrame:
        """Align and clean raw clinical inputs into the disease's exact training schema."""
        spec = DISEASE_SPECS[disease_key]
        artifact = self.load_disease_artifact(disease_key)
        ordered_cols = artifact["raw_feature_order"]
        row = {col: raw_inputs.get(col, np.nan) for col in ordered_cols}
        df = pd.DataFrame([row])
        return spec.cleaner_fn(df)[ordered_cols]

    def predict(
        self,
        disease_key: str,
        raw_inputs: dict[str, Any],
        clinical_text: str | None = None,
        biobert_result: BioBERTAnalysisResult | None = None,
    ) -> MultimodalPredictionOutput:
        """Run structured prediction and fuse with BioBERT clinical text signal if available."""
        artifact = self.load_disease_artifact(disease_key)
        pipeline = artifact["pipeline"]
        input_df = self.prepare_input_dataframe(disease_key, raw_inputs)

        p_struct = float(pipeline.predict_proba(input_df)[0, 1])

        has_text = bool(clinical_text and clinical_text.strip())
        if not has_text and (biobert_result is None or not biobert_result.text_present):
            thresholds = artifact.get("risk_thresholds")
            return MultimodalPredictionOutput(
                disease_key=disease_key,
                display_name=artifact["display_name"],
                best_model_name=artifact["best_model_name"],
                modality_used="structured_only",
                structured_probability=round(p_struct, 4),
                nlp_adjustment_logit=0.0,
                fused_probability=round(p_struct, 4),
                risk_percentage=round(p_struct * 100.0, 2),
                risk_category=classify_risk_tier(p_struct, thresholds),
                biobert_details=None,
                cleaned_input_df=input_df,
            )

        if biobert_result is None:
            processor = BioBERTProcessor.get_instance(self.biobert_model_name)
            biobert_result = processor.analyze_clinical_text(clinical_text, disease_keys=[disease_key])

        sem = biobert_result.disease_semantic_scores.get(disease_key, {})
        diff = float(sem.get("semantic_differential", 0.0))
        concept_count = len(sem.get("matched_clinical_concepts", []))

        # Confidence-gated log-odds fusion: bounded adjustment keeping structured biomarkers primary
        concept_boost = min(concept_count * 0.12, 0.48)
        raw_nlp_signal = (diff * 6.0) + concept_boost
        bounded_nlp_logit = float(np.clip(raw_nlp_signal, -0.85, 0.85))
        gate_weight = 0.65
        fused_logit = _logit(p_struct) + gate_weight * bounded_nlp_logit
        p_fused = _sigmoid(fused_logit)
        thresholds = artifact.get("risk_thresholds")

        return MultimodalPredictionOutput(
            disease_key=disease_key,
            display_name=artifact["display_name"],
            best_model_name=artifact["best_model_name"],
            modality_used="multimodal",
            structured_probability=round(p_struct, 4),
            nlp_adjustment_logit=round(gate_weight * bounded_nlp_logit, 4),
            fused_probability=round(p_fused, 4),
            risk_percentage=round(p_fused * 100.0, 2),
            risk_category=classify_risk_tier(p_fused, thresholds),
            biobert_details={
                "biobert_model": biobert_result.model_name,
                "embedding_dim": biobert_result.embedding_dim,
                "risk_prototype_similarity": sem.get("risk_prototype_similarity"),
                "benign_prototype_similarity": sem.get("benign_prototype_similarity"),
                "semantic_differential": sem.get("semantic_differential"),
                "matched_clinical_concepts": sem.get("matched_clinical_concepts", []),
            },
            cleaned_input_df=input_df,
        )
