"""Phase 8: Explainable AI (SHAP & LIME) Engine.

Generates genuine local and global model explanations strictly from the actual
trained disease classifier and patient input vector—zero fabricated outputs.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODELS_DIR = PROJECT_ROOT / "ml" / "artifacts" / "models"
XAI_PLOTS_DIR = PROJECT_ROOT / "ml" / "artifacts" / "xai_plots"
XAI_PLOTS_DIR.mkdir(parents=True, exist_ok=True)


def _extract_positive_shap_1d(raw_shap: Any, n_features: int) -> np.ndarray:
    """Normalize SHAP output across TreeExplainer / LinearExplainer / SHAP versions."""
    if isinstance(raw_shap, list):
        arr = np.asarray(raw_shap[1] if len(raw_shap) > 1 else raw_shap[0], dtype=float)
    elif hasattr(raw_shap, "values"):
        arr = np.asarray(raw_shap.values, dtype=float)
    else:
        arr = np.asarray(raw_shap, dtype=float)

    if arr.ndim == 3:
        # shape: (samples, features, classes)
        arr = arr[0, :, 1 if arr.shape[2] > 1 else 0]
    elif arr.ndim == 2:
        arr = arr[0] if arr.shape[0] == 1 else arr[:, 1 if arr.shape[1] == 2 else 0]
    return arr.reshape(n_features)


def _extract_positive_shap_2d(raw_shap: Any, n_samples: int, n_features: int) -> np.ndarray:
    """Normalize batch SHAP output to (n_samples, n_features) for positive class."""
    if isinstance(raw_shap, list):
        arr = np.asarray(raw_shap[1] if len(raw_shap) > 1 else raw_shap[0], dtype=float)
    elif hasattr(raw_shap, "values"):
        arr = np.asarray(raw_shap.values, dtype=float)
    else:
        arr = np.asarray(raw_shap, dtype=float)

    if arr.ndim == 3:
        arr = arr[:, :, 1 if arr.shape[2] > 1 else 0]
    return arr.reshape(n_samples, n_features)


class DiseaseExplainerEngine:
    """Computes SHAP attributions, LIME surrogate weights, and XAI visualizations."""

    def __init__(self) -> None:
        self._cache: dict[str, dict[str, Any]] = {}

    def _load_bundle(self, disease_key: str) -> dict[str, Any]:
        if disease_key not in self._cache:
            model_artifact = joblib.load(MODELS_DIR / f"{disease_key}_best.joblib")
            xai_bg = joblib.load(MODELS_DIR / f"{disease_key}_xai_bg.joblib")
            pipeline = model_artifact["pipeline"]
            preprocessor = pipeline.named_steps["preprocessor"]
            classifier = pipeline.named_steps["classifier"]
            feature_names = xai_bg["transformed_feature_names"]
            X_bg = np.asarray(xai_bg["X_train_transformed_bg"], dtype=float)

            import shap
            from lime.lime_tabular import LimeTabularExplainer

            best_name = model_artifact["best_model_name"]
            if best_name == "logistic_regression":
                shap_explainer = shap.LinearExplainer(classifier, X_bg)
            else:
                shap_explainer = shap.TreeExplainer(classifier)

            lime_explainer = LimeTabularExplainer(
                training_data=X_bg,
                feature_names=feature_names,
                class_names=["Low Risk (0)", "Elevated Risk (1)"],
                mode="classification",
                discretize_continuous=True,
                random_state=42,
            )

            self._cache[disease_key] = {
                "artifact": model_artifact,
                "preprocessor": preprocessor,
                "classifier": classifier,
                "feature_names": feature_names,
                "X_bg": X_bg,
                "shap_explainer": shap_explainer,
                "lime_explainer": lime_explainer,
            }
        return self._cache[disease_key]

    def explain_prediction(
        self,
        disease_key: str,
        cleaned_input_df: pd.DataFrame,
        plot_id: str | None = None,
        top_k: int = 8,
    ) -> dict[str, Any]:
        """Compute local SHAP & LIME explanations and save a waterfall/contribution plot."""
        bundle = self._load_bundle(disease_key)
        preprocessor = bundle["preprocessor"]
        classifier = bundle["classifier"]
        feature_names: list[str] = bundle["feature_names"]
        shap_explainer = bundle["shap_explainer"]
        lime_explainer = bundle["lime_explainer"]

        X_vec = np.asarray(preprocessor.transform(cleaned_input_df), dtype=float)
        n_features = len(feature_names)

        # 1. SHAP local attributions
        raw_shap = shap_explainer.shap_values(X_vec)
        shap_vals = _extract_positive_shap_1d(raw_shap, n_features)

        shap_items = []
        for idx, f_name in enumerate(feature_names):
            val = float(shap_vals[idx])
            shap_items.append(
                {
                    "feature": f_name,
                    "transformed_value": round(float(X_vec[0, idx]), 4),
                    "shap_value": round(val, 5),
                    "abs_shap": round(abs(val), 5),
                    "direction": "increases_risk" if val >= 0 else "decreases_risk",
                }
            )
        shap_items.sort(key=lambda d: d["abs_shap"], reverse=True)
        top_shap = shap_items[:top_k]

        # 2. LIME local surrogate explanation
        lime_exp = lime_explainer.explain_instance(
            data_row=X_vec[0],
            predict_fn=classifier.predict_proba,
            num_features=min(top_k, n_features),
        )
        lime_weights = [
            {
                "rule": rule,
                "weight": round(float(weight), 5),
                "direction": "increases_risk" if weight >= 0 else "decreases_risk",
            }
            for rule, weight in lime_exp.as_list()
        ]

        # 3. Save local SHAP contribution plot
        plot_rel_path: str | None = None
        if plot_id:
            import matplotlib
            matplotlib.use("Agg")
            import matplotlib.pyplot as plt

            plot_file = XAI_PLOTS_DIR / f"{disease_key}_{plot_id}_shap.png"
            ordered = list(reversed(top_shap))
            labels = [item["feature"] for item in ordered]
            vals = [item["shap_value"] for item in ordered]
            colors = ["#ef4444" if v >= 0 else "#0ea5e9" for v in vals]

            fig, ax = plt.subplots(figsize=(7.5, 4.2))
            ax.barh(labels, vals, color=colors)
            ax.axvline(0.0, color="#334155", linewidth=1.0)
            ax.set_title(f"{bundle['artifact']['display_name']} — Local SHAP Feature Attributions")
            ax.set_xlabel("SHAP Value (Impact on Log-Odds / Risk)")
            fig.tight_layout()
            fig.savefig(plot_file, dpi=140)
            plt.close(fig)
            plot_rel_path = str(plot_file.relative_to(PROJECT_ROOT)).replace("\\", "/")

        # 4. Human-readable summary from actual top SHAP factors
        pos_factors = [x["feature"] for x in top_shap if x["shap_value"] > 0][:3]
        neg_factors = [x["feature"] for x in top_shap if x["shap_value"] < 0][:2]
        summary_parts = []
        if pos_factors:
            summary_parts.append(f"Primary risk-elevating parameters: {', '.join(pos_factors)}.")
        if neg_factors:
            summary_parts.append(f"Protective / risk-lowering parameters: {', '.join(neg_factors)}.")

        return {
            "shap_values": shap_items,
            "top_factors": top_shap,
            "lime_weights": lime_weights,
            "shap_plot_path": plot_rel_path,
            "human_readable_summary": " ".join(summary_parts) or "Model attribution balanced across clinical inputs.",
        }

    def get_global_feature_importance(self, disease_key: str, top_k: int = 12) -> list[dict[str, Any]]:
        """Compute global mean(|SHAP|) across the saved training background sample."""
        bundle = self._load_bundle(disease_key)
        X_bg = bundle["X_bg"]
        feature_names: list[str] = bundle["feature_names"]
        raw_shap = bundle["shap_explainer"].shap_values(X_bg)
        shap_2d = _extract_positive_shap_2d(raw_shap, len(X_bg), len(feature_names))
        mean_abs = np.mean(np.abs(shap_2d), axis=0)
        ranking = [
            {"feature": feature_names[i], "mean_abs_shap": round(float(mean_abs[i]), 5)}
            for i in range(len(feature_names))
        ]
        ranking.sort(key=lambda d: d["mean_abs_shap"], reverse=True)
        return ranking[:top_k]
