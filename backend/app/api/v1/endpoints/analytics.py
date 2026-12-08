"""Analytics & Model Benchmark endpoints serving EDA, ML metrics, global SHAP, and live DB trends."""

from __future__ import annotations

import json
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.config import PROJECT_ROOT, get_settings
from backend.app.core.security import get_current_user
from backend.app.db.database import get_db
from backend.app.models.entities import DiseasePrediction, User
from backend.app.services.prediction_service import get_ml_engines
from ml.preprocessing.disease_pipelines import DISEASE_SPECS

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview")
def get_analytics_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Return dataset prevalence, model benchmarks, global SHAP importance, and live prediction trends."""
    settings = get_settings()
    metrics_dir = PROJECT_ROOT / settings.METRICS_ARTIFACTS_DIR
    eda_path = PROJECT_ROOT / "ml" / "artifacts" / "eda_reports" / "eda_summary.json"
    summary_path = metrics_dir / "all_models_summary.json"

    eda_summary = json.loads(eda_path.read_text(encoding="utf-8")) if eda_path.exists() else {}
    model_summary = json.loads(summary_path.read_text(encoding="utf-8")) if summary_path.exists() else {}

    _, xai_engine = get_ml_engines()
    global_importance: dict[str, list[dict[str, Any]]] = {}
    for disease_key in DISEASE_SPECS:
        try:
            global_importance[disease_key] = xai_engine.get_global_feature_importance(disease_key, top_k=10)
        except Exception:
            global_importance[disease_key] = []

    all_preds = db.query(DiseasePrediction).order_by(DiseasePrediction.predicted_at.asc()).all()
    risk_distribution = Counter(p.risk_category for p in all_preds)
    by_disease: dict[str, dict[str, int]] = defaultdict(lambda: {"Low": 0, "Moderate": 0, "High": 0})
    trend_points: list[dict[str, Any]] = []
    for p in all_preds:
        by_disease[p.disease_key][p.risk_category] = by_disease[p.disease_key].get(p.risk_category, 0) + 1
        trend_points.append(
            {
                "date": p.predicted_at.strftime("%Y-%m-%d %H:%M"),
                "disease_key": p.disease_key,
                "risk_percentage": p.risk_percentage,
                "risk_category": p.risk_category,
            }
        )

    return {
        "dataset_prevalence": [
            {
                "disease_key": k,
                "display_name": v["display_name"],
                "rows": v["rows"],
                "positive_rate_pct": v["positive_rate_pct"],
                "imbalance_ratio": v["imbalance_ratio"],
                "plots": {
                    p_k: f"/static/eda_reports/{k}/{Path(p_v).name}"
                    for p_k, p_v in v.get("plots", {}).items()
                },
            }
            for k, v in eda_summary.items()
        ],
        "model_benchmarks": model_summary,
        "global_feature_importance": global_importance,
        "live_risk_distribution": [
            {"category": cat, "count": risk_distribution.get(cat, 0)}
            for cat in ["Low", "Moderate", "High"]
        ],
        "live_disease_breakdown": [
            {"disease_key": k, **counts}
            for k, counts in by_disease.items()
        ],
        "prediction_trends": trend_points[-40:],
    }
