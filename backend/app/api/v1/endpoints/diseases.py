"""Disease registry and schema endpoints."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.config import PROJECT_ROOT, get_settings
from backend.app.db.database import get_db
from backend.app.models.entities import ModelMetadata
from ml.preprocessing.disease_pipelines import DISEASE_SPECS

router = APIRouter(prefix="/diseases", tags=["Diseases"])


@router.get("")
def list_registered_diseases(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    """Return all registered diseases, clinical input schemas, active model metrics, and limitations."""
    settings = get_settings()
    metrics_dir = PROJECT_ROOT / settings.METRICS_ARTIFACTS_DIR
    meta_rows = {
        m.disease_key: m
        for m in db.query(ModelMetadata).filter(ModelMetadata.is_active.is_(True)).all()
    }

    items: list[dict[str, Any]] = []
    for key, spec in DISEASE_SPECS.items():
        eval_path = metrics_dir / f"{key}_evaluation.json"
        eval_data = json.loads(eval_path.read_text(encoding="utf-8")) if eval_path.exists() else {}
        best_model = eval_data.get("best_model")
        best_metrics = eval_data.get("models", {}).get(best_model, {}).get("test_metrics", {})
        meta = meta_rows.get(key)

        items.append(
            {
                "disease_key": key,
                "display_name": spec.display_name,
                "best_model": meta.model_name if meta else best_model,
                "metrics": meta.metrics if meta else best_metrics,
                "dataset_source": meta.dataset_source if meta else spec.raw_csv_path,
                "limitations": meta.limitations if meta else "",
                "numeric_features": spec.numeric_features,
                "categorical_features": spec.categorical_features,
                "feature_schema": spec.feature_descriptions,
            }
        )
    return items
