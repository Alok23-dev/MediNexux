"""FastAPI application entry point."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.app.api.v1.router import api_router
from backend.app.core.config import get_settings
from backend.app.db.database import Base, SessionLocal, engine
from backend.app.db.init_db import seed_demo_users
from backend.app.services.prediction_service import sync_model_metadata_to_db

PROJECT_ROOT = Path(__file__).resolve().parents[2]


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database tables, sync trained model metadata, and seed demo users."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        sync_model_metadata_to_db(db)
        seed_demo_users(db)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        description="Modular Multimodal Healthcare Risk & Disease Prediction API with BioBERT NLP and SHAP/LIME Explainable AI.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_origin_regex=".*",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    xai_dir = PROJECT_ROOT / "ml" / "artifacts" / "xai_plots"
    eda_dir = PROJECT_ROOT / "ml" / "artifacts" / "eda_reports"
    metrics_dir = PROJECT_ROOT / "ml" / "artifacts" / "metrics"
    for d in [xai_dir, eda_dir, metrics_dir]:
        d.mkdir(parents=True, exist_ok=True)

    app.mount("/static/xai_plots", StaticFiles(directory=str(xai_dir)), name="xai_plots")
    app.mount("/static/eda_reports", StaticFiles(directory=str(eda_dir)), name="eda_reports")
    app.mount("/static/metrics", StaticFiles(directory=str(metrics_dir)), name="metrics")

    app.include_router(api_router, prefix=settings.API_V1_PREFIX)

    @app.get("/health", tags=["Health"])
    def health_check() -> dict[str, str]:
        return {"status": "healthy", "service": settings.APP_NAME}

    dist_dir = PROJECT_ROOT / "frontend" / "dist"
    if dist_dir.exists():
        assets_dir = dist_dir / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend_assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str):
            if full_path.startswith(("api/", "docs", "redoc", "openapi.json", "static/", "health")):
                raise HTTPException(status_code=404, detail="Not found")
            candidate = dist_dir / full_path
            if full_path and candidate.is_file():
                return FileResponse(str(candidate))
            return FileResponse(str(dist_dir / "index.html"))

    return app


app = create_app()
