"""Multi-disease prediction & SHAP/LIME explanation endpoints."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.app.core.security import get_current_user
from backend.app.db.database import get_db
from backend.app.models.entities import DiseasePrediction, Patient, User
from backend.app.schemas.schemas import (
    MEDICAL_DISCLAIMER,
    AssessmentBundleOut,
    DiseasePredictionOut,
    ExplanationOut,
    PredictionAssessRequest,
)
from backend.app.services.audit_service import record_audit_event
from backend.app.services.prediction_service import run_multi_disease_assessment

router = APIRouter(prefix="/predictions", tags=["Predictions & XAI"])


def _to_plot_url(rel_path: str | None) -> str | None:
    if not rel_path:
        return None
    filename = rel_path.split("/")[-1]
    return f"/static/xai_plots/{filename}"


@router.post("/assess", response_model=AssessmentBundleOut)
def create_assessment(
    payload: PredictionAssessRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssessmentBundleOut:
    """Run disease-specific + BioBERT multimodal predictions with real SHAP & LIME explanations."""
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient profile missing.")
        target_patient_id = patient.id
    elif current_user.role in {"doctor", "admin"}:
        if not payload.patient_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="patient_id is required for clinician assessments.")
        patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
        if not patient:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target patient not found.")
        target_patient_id = patient.id
    else:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized role.")

    try:
        health_record, medical_note, outputs = run_multi_disease_assessment(
            db,
            patient_id=target_patient_id,
            author_user_id=current_user.id,
            selected_diseases=payload.selected_diseases,
            disease_inputs=payload.disease_inputs,
            symptoms_text=payload.symptoms_text,
            medical_history_text=payload.medical_history_text,
            clinical_notes_text=payload.clinical_notes_text,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    record_audit_event(
        db,
        user_id=current_user.id,
        action="RUN_ASSESSMENT",
        resource_type="patient",
        resource_id=target_patient_id,
        ip_address=request.client.host if request.client else None,
        details={"diseases": payload.selected_diseases},
    )

    pred_outs: list[DiseasePredictionOut] = []
    for pred_row, exp_row, extra in outputs:
        pred_outs.append(
            DiseasePredictionOut(
                prediction_id=pred_row.id,
                disease_key=pred_row.disease_key,
                display_name=extra["display_name"],
                best_model_name=extra["best_model_name"],
                modality_used=pred_row.modality_used,
                structured_probability=extra["structured_probability"],
                nlp_adjustment_logit=extra["nlp_adjustment_logit"],
                risk_probability=pred_row.risk_probability,
                risk_percentage=pred_row.risk_percentage,
                risk_category=pred_row.risk_category,
                biobert_details=extra["biobert_details"],
                explanation=ExplanationOut(
                    shap_values=exp_row.shap_values,
                    top_factors=exp_row.top_factors,
                    lime_weights=exp_row.lime_weights,
                    shap_plot_url=_to_plot_url(exp_row.shap_plot_path),
                    human_readable_summary=exp_row.human_readable_summary,
                ),
                educational_suggestions=extra["educational_suggestions"],
                predicted_at=pred_row.predicted_at,
            )
        )

    return AssessmentBundleOut(
        patient_id=target_patient_id,
        health_record_id=health_record.id,
        medical_note_id=medical_note.id if medical_note else None,
        disclaimer=MEDICAL_DISCLAIMER,
        predictions=pred_outs,
    )


@router.get("/history")
def get_prediction_history(
    patient_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """Fetch prediction history for current patient or specified patient (doctor role)."""
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient:
            return []
        target_patient_id = patient.id
    elif current_user.role in {"doctor", "admin"}:
        if not patient_id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="patient_id query parameter required.")
        target_patient_id = patient_id
    else:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized role.")

    rows = (
        db.query(DiseasePrediction)
        .filter(DiseasePrediction.patient_id == target_patient_id)
        .order_by(DiseasePrediction.predicted_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "prediction_id": r.id,
            "disease_key": r.disease_key,
            "risk_probability": r.risk_probability,
            "risk_percentage": r.risk_percentage,
            "risk_category": r.risk_category,
            "modality_used": r.modality_used,
            "predicted_at": r.predicted_at.isoformat(),
            "top_factors": r.explanation.top_factors[:5] if r.explanation else [],
            "lime_weights": r.explanation.lime_weights[:5] if r.explanation else [],
            "shap_plot_url": _to_plot_url(r.explanation.shap_plot_path) if r.explanation else None,
            "human_readable_summary": r.explanation.human_readable_summary if r.explanation else "",
        }
        for r in rows
    ]


@router.get("/{prediction_id}")
def get_prediction_detail(
    prediction_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    pred = db.query(DiseasePrediction).filter(DiseasePrediction.id == prediction_id).first()
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found.")
    if current_user.role == "patient":
        patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
        if not patient or pred.patient_id != patient.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    exp = pred.explanation
    return {
        "disclaimer": MEDICAL_DISCLAIMER,
        "prediction_id": pred.id,
        "patient_id": pred.patient_id,
        "disease_key": pred.disease_key,
        "risk_probability": pred.risk_probability,
        "risk_percentage": pred.risk_percentage,
        "risk_category": pred.risk_category,
        "modality_used": pred.modality_used,
        "predicted_at": pred.predicted_at.isoformat(),
        "clinical_features": pred.health_record.clinical_features if pred.health_record else {},
        "explanation": {
            "shap_values": exp.shap_values if exp else [],
            "top_factors": exp.top_factors if exp else [],
            "lime_weights": exp.lime_weights if exp else [],
            "shap_plot_url": _to_plot_url(exp.shap_plot_path) if exp else None,
            "human_readable_summary": exp.human_readable_summary if exp else "",
        },
        "observations": [
            {
                "id": o.id,
                "doctor_name": o.doctor.user.full_name if o.doctor and o.doctor.user else "Clinician",
                "clinical_observation": o.clinical_observation,
                "follow_up_recommendation": o.follow_up_recommendation,
                "created_at": o.created_at.isoformat(),
            }
            for o in pred.observations
        ],
    }
