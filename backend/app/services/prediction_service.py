"""Prediction & Explainability orchestration service connecting ML/NLP/XAI to FastAPI."""

from __future__ import annotations

import json
import logging
from functools import lru_cache
from pathlib import Path
from typing import Any

from sqlalchemy.orm import Session

from backend.app.core.config import get_settings
from backend.app.models.entities import (
    DiseasePrediction,
    MedicalNote,
    ModelMetadata,
    PatientHealthRecord,
    PredictionExplanation,
)
from ml.explainability.explainer import DiseaseExplainerEngine
from ml.fusion.multimodal_predictor import MultimodalDiseaseEngine
from ml.nlp.biobert_processor import BioBERTProcessor
from ml.preprocessing.disease_pipelines import DISEASE_SPECS

logger = logging.getLogger(__name__)
PROJECT_ROOT = Path(__file__).resolve().parents[3]

EDUCATIONAL_SUGGESTIONS: dict[str, dict[str, list[str]]] = {
    "diabetes": {
        "Low": [
            "Maintain balanced meals rich in high-fiber whole grains, legumes, and non-starchy vegetables.",
            "Continue regular moderate physical activity (at least 150 minutes per week) and routine annual checkups.",
        ],
        "Moderate": [
            "Discuss a formal fasting plasma glucose or HbA1c test with a primary care physician.",
            "Track refined carbohydrate intake and incorporate consistent post-meal walking.",
        ],
        "High": [
            "Schedule a prompt clinical consultation for confirmatory laboratory testing (HbA1c / OGTT).",
            "Monitor blood glucose trends with your physician and review weight, nutrition, and blood pressure management.",
        ],
    },
    "heart_disease": {
        "Low": [
            "Continue heart-healthy habits: regular aerobic movement, balanced dietary fats, and tobacco avoidance.",
            "Keep routine blood pressure and lipid screenings up to date.",
        ],
        "Moderate": [
            "Consult a healthcare provider to review blood pressure, lipid profile, and cardiovascular fitness.",
            "Reduce dietary sodium and saturated fats while managing stress and sleep quality.",
        ],
        "High": [
            "Seek timely medical evaluation by a physician or cardiologist for diagnostic cardiac workup.",
            "If experiencing chest pain, shortness of breath, or dizziness, seek urgent emergency care immediately.",
        ],
    },
    "stroke": {
        "Low": [
            "Keep blood pressure within healthy ranges and maintain smoke-free lifestyle habits.",
            "Stay physically active and adhere to regular preventive checkups.",
        ],
        "Moderate": [
            "Monitor blood pressure and blood glucose regularly and discuss vascular risk reduction with a doctor.",
            "Avoid smoking and limit alcohol intake to support cerebrovascular health.",
        ],
        "High": [
            "Arrange an urgent physician review of blood pressure, glucose, and cardiovascular risk factors.",
            "Remember FAST warning signs (Face drooping, Arm weakness, Speech difficulty, Time to call emergency services).",
        ],
    },
    "liver_disease": {
        "Low": [
            "Maintain hydration, balanced nutrition, and avoid unnecessary hepatotoxic over-the-counter substances.",
            "Limit alcohol consumption and keep routine wellness panels current.",
        ],
        "Moderate": [
            "Review liver enzyme (ALT/AST) and bilirubin labs with a physician for follow-up evaluation.",
            "Avoid alcohol and discuss all medications or supplements with your healthcare provider.",
        ],
        "High": [
            "Consult a physician or hepatology specialist promptly for comprehensive liver function evaluation and imaging.",
            "Avoid alcohol strictly until a clinician reviews your laboratory results.",
        ],
    },
    "kidney_disease": {
        "Low": [
            "Stay adequately hydrated and maintain healthy blood pressure and blood glucose levels.",
            "Avoid chronic unmonitored NSAID painkiller use without medical guidance.",
        ],
        "Moderate": [
            "Discuss serum creatinine, eGFR, and urine albumin screening with your healthcare provider.",
            "Monitor blood pressure closely and moderate excess dietary sodium.",
        ],
        "High": [
            "Schedule prompt evaluation with a physician or nephrologist for kidney function testing (eGFR, urinalysis).",
            "Review all current medications and blood pressure targets with your clinician.",
        ],
    },
}


@lru_cache
def get_ml_engines() -> tuple[MultimodalDiseaseEngine, DiseaseExplainerEngine]:
    settings = get_settings()
    return (
        MultimodalDiseaseEngine(biobert_model_name=settings.BIOBERT_MODEL_NAME),
        DiseaseExplainerEngine(),
    )


def sync_model_metadata_to_db(db: Session) -> None:
    """Ensure ModelMetadata table reflects all currently trained best disease artifacts."""
    settings = get_settings()
    metrics_dir = PROJECT_ROOT / settings.METRICS_ARTIFACTS_DIR
    prov_path = PROJECT_ROOT / "ml" / "data" / "raw" / "dataset_provenance.json"
    provenance = json.loads(prov_path.read_text(encoding="utf-8")) if prov_path.exists() else {}

    for disease_key, spec in DISEASE_SPECS.items():
        eval_file = metrics_dir / f"{disease_key}_evaluation.json"
        if not eval_file.exists():
            continue
        eval_data = json.loads(eval_file.read_text(encoding="utf-8"))
        best_name = eval_data["best_model"]
        best_metrics = eval_data["models"][best_name]["test_metrics"]
        dataset_src = provenance.get("datasets", {}).get(disease_key, {}).get("source", spec.raw_csv_path)

        existing = (
            db.query(ModelMetadata)
            .filter(ModelMetadata.disease_key == disease_key, ModelMetadata.is_active.is_(True))
            .first()
        )
        limitations = (
            f"Imbalance handling: {eval_data.get('imbalance_strategy')}. "
            f"Train/test split: {eval_data.get('split_stats')}. "
            "Public benchmark cohorts may have demographic restrictions; not a diagnostic substitute."
        )
        if existing:
            existing.model_name = best_name
            existing.metrics = best_metrics
            existing.feature_schema = spec.feature_descriptions
            existing.dataset_source = dataset_src
            existing.limitations = limitations
            existing.artifact_path = f"ml/artifacts/models/{disease_key}_best.joblib"
        else:
            db.add(
                ModelMetadata(
                    disease_key=disease_key,
                    model_name=best_name,
                    model_version="1.0.0",
                    modality="multimodal",
                    metrics=best_metrics,
                    feature_schema=spec.feature_descriptions,
                    risk_thresholds={"low_max": 0.33, "moderate_max": 0.66},
                    dataset_source=dataset_src,
                    limitations=limitations,
                    artifact_path=f"ml/artifacts/models/{disease_key}_best.joblib",
                    is_active=True,
                )
            )
    db.commit()


def run_multi_disease_assessment(
    db: Session,
    *,
    patient_id: str,
    author_user_id: str,
    selected_diseases: list[str],
    disease_inputs: dict[str, dict[str, Any]],
    symptoms_text: str | None = None,
    medical_history_text: str | None = None,
    clinical_notes_text: str | None = None,
) -> tuple[PatientHealthRecord, MedicalNote | None, list[tuple[DiseasePrediction, PredictionExplanation, dict[str, Any]]]]:
    """Run multimodal/structured prediction + SHAP/LIME for selected diseases and persist records."""
    settings = get_settings()
    fusion_engine, xai_engine = get_ml_engines()

    health_record = PatientHealthRecord(
        patient_id=patient_id,
        clinical_features=disease_inputs,
        source="manual_form",
    )
    db.add(health_record)
    db.flush()

    combined_text_parts = [
        p.strip()
        for p in [
            f"Symptoms: {symptoms_text}" if symptoms_text and symptoms_text.strip() else "",
            f"Medical History: {medical_history_text}" if medical_history_text and medical_history_text.strip() else "",
            f"Clinical Notes: {clinical_notes_text}" if clinical_notes_text and clinical_notes_text.strip() else "",
        ]
        if p
    ]
    combined_text = "\n".join(combined_text_parts)

    medical_note: MedicalNote | None = None
    biobert_analysis = None
    if combined_text:
        processor = BioBERTProcessor.get_instance(settings.BIOBERT_MODEL_NAME)
        try:
            biobert_analysis = processor.analyze_clinical_text(combined_text, disease_keys=selected_diseases)
            nlp_ok = True
        except Exception as exc:
            logger.warning("BioBERT processing failed (%s); falling back to structured-only.", exc)
            biobert_analysis = None
            nlp_ok = False

        medical_note = MedicalNote(
            patient_id=patient_id,
            author_user_id=author_user_id,
            raw_text=combined_text,
            note_type="clinical_note",
            nlp_processed=nlp_ok,
        )
        db.add(medical_note)
        db.flush()

    outputs: list[tuple[DiseasePrediction, PredictionExplanation, dict[str, Any]]] = []
    for disease_key in selected_diseases:
        if disease_key not in DISEASE_SPECS:
            raise ValueError(f"Unsupported disease key: {disease_key}")

        raw_features = disease_inputs.get(disease_key, {})
        pred_out = fusion_engine.predict(
            disease_key=disease_key,
            raw_inputs=raw_features,
            clinical_text=combined_text if biobert_analysis is not None else None,
            biobert_result=biobert_analysis,
        )

        meta = (
            db.query(ModelMetadata)
            .filter(ModelMetadata.disease_key == disease_key, ModelMetadata.is_active.is_(True))
            .first()
        )

        prediction_row = DiseasePrediction(
            patient_id=patient_id,
            health_record_id=health_record.id,
            medical_note_id=medical_note.id if medical_note else None,
            model_metadata_id=meta.id if meta else None,
            disease_key=disease_key,
            risk_probability=pred_out.fused_probability,
            risk_percentage=pred_out.risk_percentage,
            risk_category=pred_out.risk_category,
            modality_used=pred_out.modality_used,
        )
        db.add(prediction_row)
        db.flush()

        xai_res = xai_engine.explain_prediction(
            disease_key=disease_key,
            cleaned_input_df=pred_out.cleaned_input_df,
            plot_id=prediction_row.id,
            top_k=8,
        )
        explanation_row = PredictionExplanation(
            prediction_id=prediction_row.id,
            shap_values=xai_res["shap_values"],
            lime_weights=xai_res["lime_weights"],
            top_factors=xai_res["top_factors"],
            shap_plot_path=xai_res["shap_plot_path"],
            human_readable_summary=xai_res["human_readable_summary"],
        )
        db.add(explanation_row)
        db.flush()

        extra_meta = {
            "display_name": pred_out.display_name,
            "best_model_name": pred_out.best_model_name,
            "structured_probability": pred_out.structured_probability,
            "nlp_adjustment_logit": pred_out.nlp_adjustment_logit,
            "biobert_details": pred_out.biobert_details,
            "educational_suggestions": EDUCATIONAL_SUGGESTIONS.get(disease_key, {}).get(
                pred_out.risk_category, []
            ),
        }
        outputs.append((prediction_row, explanation_row, extra_meta))

    db.commit()
    return health_record, medical_note, outputs
