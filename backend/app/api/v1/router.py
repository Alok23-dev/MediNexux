"""API v1 router aggregating all clinical, ML, XAI, and analytics endpoints."""

from __future__ import annotations

from fastapi import APIRouter

from backend.app.api.v1.endpoints import (
    analytics,
    auth,
    diseases,
    doctors,
    patients,
    predictions,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(diseases.router)
api_router.include_router(patients.router)
api_router.include_router(predictions.router)
api_router.include_router(doctors.router)
api_router.include_router(analytics.router)
