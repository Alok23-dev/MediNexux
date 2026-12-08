"""Verification suite for BioBERT NLP, Multimodal Fusion (plus fallback), and SHAP/LIME XAI."""

from __future__ import annotations

from ml.explainability.explainer import DiseaseExplainerEngine
from ml.fusion.multimodal_predictor import MultimodalDiseaseEngine
from ml.preprocessing.disease_pipelines import DISEASE_SPECS


def test_structured_fallback_and_xai_all_diseases() -> None:
    engine = MultimodalDiseaseEngine()
    explainer = DiseaseExplainerEngine()

    for disease_key, spec in DISEASE_SPECS.items():
        sample_inputs = {col: meta["default"] for col, meta in spec.feature_descriptions.items()}
        pred = engine.predict(disease_key=disease_key, raw_inputs=sample_inputs, clinical_text=None)
        assert pred.modality_used == "structured_only"
        assert 0.0 <= pred.fused_probability <= 1.0
        assert pred.risk_category in {"Low", "Moderate", "High"}

        xai = explainer.explain_prediction(
            disease_key=disease_key,
            cleaned_input_df=pred.cleaned_input_df,
            plot_id=f"smoke_{disease_key}",
            top_k=5,
        )
        assert len(xai["top_factors"]) > 0
        assert len(xai["lime_weights"]) > 0
        assert xai["shap_plot_path"] is not None

        global_imp = explainer.get_global_feature_importance(disease_key, top_k=5)
        assert len(global_imp) > 0


def test_multimodal_biobert_fusion() -> None:
    engine = MultimodalDiseaseEngine()
    diabetes_inputs = {col: meta["default"] for col, meta in DISEASE_SPECS["diabetes"].feature_descriptions.items()}
    diabetes_inputs["glucose"] = 175
    diabetes_inputs["bmi"] = 34.2

    pred_struct = engine.predict("diabetes", diabetes_inputs, clinical_text=None)
    pred_multi = engine.predict(
        "diabetes",
        diabetes_inputs,
        clinical_text="Patient presents with polyuria, polydipsia, fatigue, elevated fasting glucose, and family history of type 2 diabetes.",
    )
    assert pred_struct.modality_used == "structured_only"
    assert pred_multi.modality_used == "multimodal"
    assert pred_multi.biobert_details is not None
    assert pred_multi.biobert_details["embedding_dim"] == 768
    assert pred_multi.fused_probability >= pred_struct.structured_probability
