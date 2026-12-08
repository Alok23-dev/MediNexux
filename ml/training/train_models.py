"""Phase 4 & 5: Disease-Specific Model Training, Stratified CV, Evaluation & Serialization.

Trains Logistic Regression, Random Forest, XGBoost, and LightGBM independently
for each disease in DISEASE_SPECS without data leakage. Selects the best model
via stratified cross-validation prioritizing Recall and ROC-AUC, evaluates on a
held-out stratified test split, saves joblib artifacts + SHAP/LIME backgrounds,
and generates comparison charts and Markdown/JSON reports.
"""

from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline
from lightgbm import LGBMClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.pipeline import Pipeline
from xgboost import XGBClassifier

from ml.preprocessing.base import build_tabular_preprocessor, clean_and_split_dataset
from ml.preprocessing.disease_pipelines import DISEASE_SPECS

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODELS_DIR = PROJECT_ROOT / "ml" / "artifacts" / "models"
METRICS_DIR = PROJECT_ROOT / "ml" / "artifacts" / "metrics"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
METRICS_DIR.mkdir(parents=True, exist_ok=True)


def _build_candidates(use_smote: bool, pos_weight: float) -> dict[str, Any]:
    """Instantiate candidate classifiers for a disease."""
    return {
        "logistic_regression": LogisticRegression(
            max_iter=2000,
            class_weight=None if use_smote else "balanced",
            random_state=42,
        ),
        "random_forest": RandomForestClassifier(
            n_estimators=250,
            max_depth=8,
            min_samples_leaf=2,
            class_weight=None if use_smote else "balanced",
            random_state=42,
            n_jobs=-1,
        ),
        "xgboost": XGBClassifier(
            n_estimators=250,
            max_depth=4,
            learning_rate=0.05,
            subsample=0.85,
            colsample_bytree=0.85,
            scale_pos_weight=1.0 if use_smote else pos_weight,
            eval_metric="logloss",
            random_state=42,
            n_jobs=-1,
        ),
        "lightgbm": LGBMClassifier(
            n_estimators=250,
            max_depth=5,
            num_leaves=20,
            learning_rate=0.05,
            class_weight=None if use_smote else "balanced",
            random_state=42,
            verbose=-1,
            n_jobs=-1,
        ),
    }


def _make_pipeline(preprocessor: Any, model: Any, use_smote: bool) -> Any:
    """Wrap preprocessor, optional training-only SMOTE, and classifier into a single Pipeline."""
    if use_smote:
        return ImbPipeline(
            steps=[
                ("preprocessor", preprocessor),
                ("smote", SMOTE(random_state=42)),
                ("classifier", model),
            ]
        )
    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", model),
        ]
    )


def train_and_evaluate_disease(disease_key: str) -> dict[str, Any]:
    """Run full training, CV, test evaluation, plotting, and serialization for one disease."""
    spec = DISEASE_SPECS[disease_key]
    raw_path = PROJECT_ROOT / spec.raw_csv_path
    df_raw = pd.read_csv(raw_path)

    X_train, X_test, y_train, y_test, split_stats = clean_and_split_dataset(df_raw, spec)
    neg_cnt = int((y_train == 0).sum())
    pos_cnt = int((y_train == 1).sum())
    pos_weight = float(neg_cnt / max(1, pos_cnt))

    candidates = _build_candidates(use_smote=spec.use_smote, pos_weight=pos_weight)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    scoring = {
        "accuracy": "accuracy",
        "precision": "precision",
        "recall": "recall",
        "f1": "f1",
        "roc_auc": "roc_auc",
    }

    model_results: dict[str, Any] = {}
    fitted_pipelines: dict[str, Any] = {}
    roc_curves: dict[str, tuple[np.ndarray, np.ndarray, float]] = {}

    for model_name, estimator in candidates.items():
        preprocessor = build_tabular_preprocessor(
            numeric_features=spec.numeric_features,
            categorical_features=spec.categorical_features,
            clip_outliers=spec.clip_outliers,
        )
        pipe = _make_pipeline(preprocessor, estimator, use_smote=spec.use_smote)

        cv_res = cross_validate(pipe, X_train, y_train, cv=cv, scoring=scoring, n_jobs=-1)
        cv_metrics = {
            "accuracy": round(float(np.mean(cv_res["test_accuracy"])), 4),
            "precision": round(float(np.mean(cv_res["test_precision"])), 4),
            "recall": round(float(np.mean(cv_res["test_recall"])), 4),
            "f1": round(float(np.mean(cv_res["test_f1"])), 4),
            "roc_auc": round(float(np.mean(cv_res["test_roc_auc"])), 4),
        }

        pipe.fit(X_train, y_train)
        fitted_pipelines[model_name] = pipe

        y_pred = pipe.predict(X_test)
        y_prob = pipe.predict_proba(X_test)[:, 1]
        cm = confusion_matrix(y_test, y_pred).tolist()
        test_roc = float(roc_auc_score(y_test, y_prob))
        fpr, tpr, _ = roc_curve(y_test, y_prob)
        roc_curves[model_name] = (fpr, tpr, test_roc)

        test_metrics = {
            "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
            "precision": round(float(precision_score(y_test, y_pred, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, y_pred, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, y_pred, zero_division=0)), 4),
            "roc_auc": round(test_roc, 4),
            "confusion_matrix": cm,
        }

        # Clinical selection score on CV only (no test-set peeking): prioritize Recall & ROC-AUC
        selection_score = round(0.5 * cv_metrics["recall"] + 0.5 * cv_metrics["roc_auc"], 4)
        model_results[model_name] = {
            "cv_metrics": cv_metrics,
            "test_metrics": test_metrics,
            "cv_clinical_selection_score": selection_score,
        }
        logger.info(
            "[%s | %s] CV Recall=%.4f AUC=%.4f | Test Acc=%.4f Recall=%.4f F1=%.4f AUC=%.4f",
            disease_key,
            model_name,
            cv_metrics["recall"],
            cv_metrics["roc_auc"],
            test_metrics["accuracy"],
            test_metrics["recall"],
            test_metrics["f1"],
            test_metrics["roc_auc"],
        )

    best_model_name = max(
        model_results.keys(),
        key=lambda m: model_results[m]["cv_clinical_selection_score"],
    )
    best_pipe = fitted_pipelines[best_model_name]

    # Persist best model pipeline + metadata bundle + XAI reference backgrounds
    fitted_pre = best_pipe.named_steps["preprocessor"]
    feature_names_out = list(fitted_pre.get_feature_names_out())
    X_train_transformed = fitted_pre.transform(X_train)
    bg_size = min(100, len(X_train_transformed))
    rng = np.random.default_rng(42)
    bg_idx = rng.choice(len(X_train_transformed), size=bg_size, replace=False)

    model_artifact = {
        "disease_key": disease_key,
        "display_name": spec.display_name,
        "best_model_name": best_model_name,
        "pipeline": best_pipe,
        "numeric_features": spec.numeric_features,
        "categorical_features": spec.categorical_features,
        "raw_feature_order": spec.numeric_features + spec.categorical_features,
        "transformed_feature_names": feature_names_out,
        "feature_descriptions": spec.feature_descriptions,
        "risk_thresholds": {
            "low_max": 0.33,
            "moderate_max": 0.66,
            "note": "Preliminary screening probability tiers (not diagnostic clinical thresholds).",
        },
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
    }
    joblib.dump(model_artifact, MODELS_DIR / f"{disease_key}_best.joblib")
    joblib.dump(
        {
            "X_train_transformed_bg": X_train_transformed[bg_idx],
            "X_train_raw": X_train.reset_index(drop=True),
            "y_train": y_train.reset_index(drop=True),
            "transformed_feature_names": feature_names_out,
        },
        MODELS_DIR / f"{disease_key}_xai_bg.joblib",
    )

    # Visualization 1: Model Comparison Bar Chart
    comp_rows = []
    for m_name, res in model_results.items():
        for metric_k in ["accuracy", "precision", "recall", "f1", "roc_auc"]:
            comp_rows.append({"model": m_name, "metric": metric_k.upper(), "score": res["test_metrics"][metric_k]})
    comp_df = pd.DataFrame(comp_rows)
    fig, ax = plt.subplots(figsize=(8, 4.5))
    sns.barplot(data=comp_df, x="metric", y="score", hue="model", ax=ax)
    ax.set_ylim(0, 1.08)
    ax.set_title(f"{spec.display_name} — Test Metrics Comparison (Best: {best_model_name})")
    ax.legend(loc="lower right", fontsize=8)
    fig.tight_layout()
    fig.savefig(METRICS_DIR / f"{disease_key}_comparison.png", dpi=150)
    plt.close(fig)

    # Visualization 2: ROC Curves + Best Model Confusion Matrix
    fig, axes = plt.subplots(1, 2, figsize=(10, 4.2))
    for m_name, (fpr, tpr, auc_val) in roc_curves.items():
        axes[0].plot(fpr, tpr, label=f"{m_name} (AUC={auc_val:.3f})")
    axes[0].plot([0, 1], [0, 1], "k--", alpha=0.5)
    axes[0].set_xlabel("False Positive Rate")
    axes[0].set_ylabel("True Positive Rate")
    axes[0].set_title(f"{spec.display_name} — ROC Curves")
    axes[0].legend(fontsize=8)

    best_cm = np.array(model_results[best_model_name]["test_metrics"]["confusion_matrix"])
    sns.heatmap(best_cm, annot=True, fmt="d", cmap="Blues", ax=axes[1], cbar=False)
    axes[1].set_title(f"Confusion Matrix ({best_model_name})")
    axes[1].set_xlabel("Predicted Label")
    axes[1].set_ylabel("True Label")
    fig.tight_layout()
    fig.savefig(METRICS_DIR / f"{disease_key}_roc_cm.png", dpi=150)
    plt.close(fig)

    eval_payload = {
        "disease_key": disease_key,
        "display_name": spec.display_name,
        "split_stats": split_stats,
        "imbalance_strategy": "SMOTE (train-fold only)" if spec.use_smote else "Class-weighted loss",
        "best_model": best_model_name,
        "models": model_results,
        "plots": {
            "comparison": f"ml/artifacts/metrics/{disease_key}_comparison.png",
            "roc_cm": f"ml/artifacts/metrics/{disease_key}_roc_cm.png",
        },
    }
    (METRICS_DIR / f"{disease_key}_evaluation.json").write_text(
        json.dumps(eval_payload, indent=2), encoding="utf-8"
    )
    return eval_payload


def train_all() -> dict[str, Any]:
    """Train and compare all 4 classifiers across all 5 diseases."""
    all_results: dict[str, Any] = {}
    for disease_key in DISEASE_SPECS:
        logger.info("=== Training models for '%s' ===", disease_key)
        all_results[disease_key] = train_and_evaluate_disease(disease_key)

    (METRICS_DIR / "all_models_summary.json").write_text(
        json.dumps(all_results, indent=2), encoding="utf-8"
    )

    lines = [
        "# Phase 4 & 5: Multi-Disease Model Comparison & Evaluation Report",
        "",
        "| Disease | Selected Best Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Imbalance Strategy |",
        "|---|---|---:|---:|---:|---:|---:|---|",
    ]
    for d_key, res in all_results.items():
        best = res["best_model"]
        tm = res["models"][best]["test_metrics"]
        lines.append(
            f"| {res['display_name']} | `{best}` | {tm['accuracy']:.4f} | {tm['precision']:.4f} | "
            f"{tm['recall']:.4f} | {tm['f1']:.4f} | {tm['roc_auc']:.4f} | {res['imbalance_strategy']} |"
        )
    lines.append("")
    for d_key, res in all_results.items():
        lines.append(f"## {res['display_name']} (`{d_key}`)")
        lines.append(f"- **Split:** {res['split_stats']}")
        lines.append("")
        lines.append("| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |")
        lines.append("|---|---:|---:|---:|---:|---:|---:|---:|")
        for m_name, m_res in res["models"].items():
            cv_m = m_res["cv_metrics"]
            t_m = m_res["test_metrics"]
            lines.append(
                f"| `{m_name}` | {cv_m['recall']:.4f} | {cv_m['roc_auc']:.4f} | "
                f"{t_m['accuracy']:.4f} | {t_m['precision']:.4f} | {t_m['recall']:.4f} | {t_m['f1']:.4f} | {t_m['roc_auc']:.4f} |"
            )
        lines.append("")

    (METRICS_DIR / "model_comparison_report.md").write_text("\n".join(lines), encoding="utf-8")
    logger.info("All disease models trained and evaluated successfully.")
    return all_results


if __name__ == "__main__":
    train_all()
