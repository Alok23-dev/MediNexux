"""Phase 6: BioBERT Biomedical Text Processing Module.

Uses HuggingFace Transformers with BioBERT (`dmis-lab/biobert-base-cased-v1.2`)
to encode unstructured clinical notes, symptoms, medical history, and doctor
observations into dense 768-dimensional embeddings and compute semantic clinical
alignment scores per disease without fabricated training labels.
"""

from __future__ import annotations

import logging
import os
import re
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np

logger = logging.getLogger(__name__)

DEFAULT_BIOBERT_MODEL = "dmis-lab/biobert-base-cased-v1.2"
LOCAL_BIOBERT_DIR = Path(__file__).resolve().parents[2] / "ml" / "artifacts" / "biobert_cache"

# Clinical anchor descriptions per disease used in BioBERT semantic embedding space
DISEASE_CLINICAL_PROTOTYPES: dict[str, dict[str, list[str]]] = {
    "diabetes": {
        "risk": [
            "Patient reports polyuria, polydipsia, unexplained fatigue, blurred vision, elevated fasting blood glucose, insulin resistance, and family history of type 2 diabetes mellitus.",
            "Obesity with high BMI, hyperglycemia, metabolic syndrome, gestational diabetes history, and elevated HbA1c.",
        ],
        "benign": [
            "Routine preventive checkup, normal fasting glucose, normal BMI, asymptomatic, no polyuria or polydipsia, no family history of diabetes.",
        ],
    },
    "heart_disease": {
        "risk": [
            "Exertional chest pain, angina, shortness of breath on exertion, palpitations, hypertension, hyperlipidemia, ST segment depression, coronary artery disease history.",
            "Substernal chest discomfort radiating to left arm, dyspnea, diaphoresis, elevated blood pressure and cholesterol.",
        ],
        "benign": [
            "No chest pain, no angina, normal exercise tolerance, normal resting ECG, normotensive, normal serum cholesterol.",
        ],
    },
    "stroke": {
        "risk": [
            "Sudden facial droop, unilateral arm weakness, slurred speech, transient ischemic attack, uncontrolled hypertension, atrial fibrillation, carotid stenosis, smoking history.",
            "Acute neurological deficit, dizziness, severe headache, history of hypertension and heart disease with hyperglycemia.",
        ],
        "benign": [
            "Neurologically intact, no focal weakness or speech difficulty, controlled blood pressure, non-smoker, no prior TIA or stroke.",
        ],
    },
    "liver_disease": {
        "risk": [
            "Jaundice, scleral icterus, right upper quadrant abdominal pain, dark urine, elevated bilirubin, elevated AST ALT transaminases, hypoalbuminemia, chronic alcohol use or hepatitis.",
            "Hepatomegaly, ascites, fatigue, elevated alkaline phosphatase and bilirubin indicating hepatic dysfunction.",
        ],
        "benign": [
            "No jaundice, normal liver enzymes ALT AST, normal serum bilirubin and albumin, no abdominal pain or hepatic history.",
        ],
    },
    "kidney_disease": {
        "risk": [
            "Pedal edema, foamy urine, reduced urine output, elevated serum creatinine, elevated blood urea nitrogen, anemia, hypertension, diabetic nephropathy, proteinuria.",
            "Chronic fatigue, anorexia, electrolyte imbalance, low hemoglobin, abnormal specific gravity and albuminuria.",
        ],
        "benign": [
            "Normal renal function, normal serum creatinine and blood urea, no pedal edema, no proteinuria, normal hemoglobin.",
        ],
    },
}

CLINICAL_CONCEPT_KEYWORDS: dict[str, list[str]] = {
    "diabetes": ["polyuria", "polydipsia", "hyperglycemia", "glucose", "insulin", "fatigue", "blurred vision", "family history", "obesity", "hba1c"],
    "heart_disease": ["chest pain", "angina", "dyspnea", "shortness of breath", "palpitations", "hypertension", "cholesterol", "coronary", "ischemia"],
    "stroke": ["weakness", "slurred speech", "numbness", "tia", "hypertension", "atrial fibrillation", "dizziness", "smoking", "hemiparesis"],
    "liver_disease": ["jaundice", "bilirubin", "hepatitis", "ascites", "abdominal pain", "dark urine", "alcohol", "cirrhosis", "transaminase"],
    "kidney_disease": ["edema", "creatinine", "urea", "proteinuria", "anemia", "oliguria", "nephropathy", "dialysis", "hematuria"],
}


@dataclass
class BioBERTAnalysisResult:
    """Output of BioBERT clinical text encoding and disease-semantic analysis."""

    text_present: bool
    model_name: str
    embedding_dim: int
    embedding_l2_norm: float
    embedding_summary: list[float]
    disease_semantic_scores: dict[str, dict[str, Any]]


class BioBERTProcessor:
    """Thread-safe lazy loader & encoder for BioBERT clinical text embeddings."""

    _instance: "BioBERTProcessor | None" = None
    _lock = threading.Lock()

    def __init__(self, model_name: str = DEFAULT_BIOBERT_MODEL) -> None:
        self.model_name = model_name
        self._tokenizer: Any = None
        self._model: Any = None
        self._prototype_cache: dict[str, dict[str, np.ndarray]] = {}
        self._device: Any = None

    @classmethod
    def get_instance(cls, model_name: str = DEFAULT_BIOBERT_MODEL) -> "BioBERTProcessor":
        with cls._lock:
            if cls._instance is None or cls._instance.model_name != model_name:
                cls._instance = cls(model_name=model_name)
            return cls._instance

    def _ensure_loaded(self) -> None:
        if self._tokenizer is not None and self._model is not None:
            return
        with self._lock:
            if self._tokenizer is None or self._model is None:
                import torch
                from transformers import AutoModel, AutoTokenizer

                self._device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
                local_dir = LOCAL_BIOBERT_DIR / self.model_name.replace("/", "__")
                if local_dir.exists() and any(local_dir.iterdir()):
                    logger.info("Loading BioBERT from local workspace cache '%s' on %s...", local_dir, self._device)
                    self._tokenizer = AutoTokenizer.from_pretrained(str(local_dir), local_files_only=True)
                    self._model = AutoModel.from_pretrained(str(local_dir), local_files_only=True)
                else:
                    logger.info("Downloading BioBERT '%s' on %s...", self.model_name, self._device)
                    self._tokenizer = AutoTokenizer.from_pretrained(self.model_name)
                    self._model = AutoModel.from_pretrained(self.model_name)
                    local_dir.mkdir(parents=True, exist_ok=True)
                    self._tokenizer.save_pretrained(str(local_dir))
                    self._model.save_pretrained(str(local_dir))
                self._model.to(self._device)
                self._model.eval()
                self._build_prototype_embeddings()

    @staticmethod
    def preprocess_medical_text(text: str | None) -> str:
        """Clean formatting, PDF artifacts, and redundant whitespace before BioBERT tokenization."""
        if not text:
            return ""
        cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", text)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()
        return cleaned

    def encode_text(self, text: str) -> np.ndarray:
        """Encode clinical text (chunked for long PDF reports) into a normalized 768-d BioBERT vector."""
        import torch

        self._ensure_loaded()
        assert self._tokenizer is not None and self._model is not None
        cleaned = self.preprocess_medical_text(text)
        if not cleaned:
            return np.zeros(768, dtype=np.float32)

        # Chunk long clinical documents (e.g., multi-page PDF lab reports) into ~1200-char windows
        chunk_size = 1200
        chunks = [cleaned[i : i + chunk_size] for i in range(0, min(len(cleaned), chunk_size * 5), chunk_size)]
        chunk_vectors: list[np.ndarray] = []

        with torch.inference_mode():
            for chunk in chunks:
                encoded = self._tokenizer(
                    chunk,
                    padding=True,
                    truncation=True,
                    max_length=256,
                    return_tensors="pt",
                ).to(self._device)
                outputs = self._model(**encoded)
                token_embeddings = outputs.last_hidden_state
                mask = encoded["attention_mask"].unsqueeze(-1).expand(token_embeddings.size()).float()
                summed = torch.sum(token_embeddings * mask, dim=1)
                counts = torch.clamp(mask.sum(dim=1), min=1e-9)
                mean_pooled = (summed / counts).squeeze(0).cpu().numpy()
                chunk_vectors.append(mean_pooled)

        combined = np.mean(np.vstack(chunk_vectors), axis=0)
        norm = float(np.linalg.norm(combined))
        return (combined / norm) if norm > 0 else combined

    def _build_prototype_embeddings(self) -> None:
        """Pre-compute normalized BioBERT prototype vectors for each disease."""
        for disease_key, groups in DISEASE_CLINICAL_PROTOTYPES.items():
            risk_vecs = np.vstack([self.encode_text(t) for t in groups["risk"]])
            benign_vecs = np.vstack([self.encode_text(t) for t in groups["benign"]])
            risk_mean = risk_vecs.mean(axis=0)
            benign_mean = benign_vecs.mean(axis=0)
            risk_mean /= max(float(np.linalg.norm(risk_mean)), 1e-9)
            benign_mean /= max(float(np.linalg.norm(benign_mean)), 1e-9)
            self._prototype_cache[disease_key] = {
                "risk": risk_mean,
                "benign": benign_mean,
            }

    def analyze_clinical_text(
        self,
        text: str | None,
        disease_keys: list[str] | None = None,
    ) -> BioBERTAnalysisResult:
        """Analyze unstructured clinical notes/symptoms/PDF reports using BioBERT."""
        cleaned = self.preprocess_medical_text(text)
        if not cleaned:
            return BioBERTAnalysisResult(
                text_present=False,
                model_name=self.model_name,
                embedding_dim=768,
                embedding_l2_norm=0.0,
                embedding_summary=[],
                disease_semantic_scores={},
            )

        lower_text = cleaned.lower()
        target_diseases = disease_keys or list(DISEASE_CLINICAL_PROTOTYPES.keys())

        if os.getenv("DISABLE_BIOBERT", "").lower() == "true":
            scores = {}
            for d_key in target_diseases:
                matched = [kw for kw in CLINICAL_CONCEPT_KEYWORDS.get(d_key, []) if kw in lower_text]
                diff = min(0.15, 0.04 * len(matched))
                scores[d_key] = {
                    "risk_prototype_similarity": round(0.5 + diff, 4),
                    "benign_prototype_similarity": 0.5,
                    "semantic_differential": round(diff, 4),
                    "matched_clinical_concepts": matched,
                }
            return BioBERTAnalysisResult(
                text_present=True,
                model_name=f"{self.model_name} (lightweight-concept-mode)",
                embedding_dim=768,
                embedding_l2_norm=1.0,
                embedding_summary=[],
                disease_semantic_scores=scores,
            )

        try:
            emb = self.encode_text(cleaned)
        except Exception as exc:
            logger.warning("BioBERT unavailable (%s); falling back to concept scoring.", exc)
            scores = {}
            for d_key in target_diseases:
                matched = [kw for kw in CLINICAL_CONCEPT_KEYWORDS.get(d_key, []) if kw in lower_text]
                diff = min(0.15, 0.04 * len(matched))
                scores[d_key] = {
                    "risk_prototype_similarity": round(0.5 + diff, 4),
                    "benign_prototype_similarity": 0.5,
                    "semantic_differential": round(diff, 4),
                    "matched_clinical_concepts": matched,
                }
            return BioBERTAnalysisResult(
                text_present=True,
                model_name=f"{self.model_name} (fallback)",
                embedding_dim=768,
                embedding_l2_norm=1.0,
                embedding_summary=[],
                disease_semantic_scores=scores,
            )

        scores: dict[str, dict[str, Any]] = {}

        for d_key in target_diseases:
            if d_key not in self._prototype_cache:
                continue
            proto = self._prototype_cache[d_key]
            risk_sim = float(np.dot(emb, proto["risk"]))
            benign_sim = float(np.dot(emb, proto["benign"]))
            differential = risk_sim - benign_sim
            matched_concepts = [kw for kw in CLINICAL_CONCEPT_KEYWORDS.get(d_key, []) if kw in lower_text]
            scores[d_key] = {
                "risk_prototype_similarity": round(risk_sim, 4),
                "benign_prototype_similarity": round(benign_sim, 4),
                "semantic_differential": round(differential, 4),
                "matched_clinical_concepts": matched_concepts,
            }

        return BioBERTAnalysisResult(
            text_present=True,
            model_name=self.model_name,
            embedding_dim=int(emb.shape[0]),
            embedding_l2_norm=round(float(np.linalg.norm(emb)), 4),
            embedding_summary=[round(float(v), 5) for v in emb[:16]],
            disease_semantic_scores=scores,
        )
