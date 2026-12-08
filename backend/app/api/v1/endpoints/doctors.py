"""Doctor Portal endpoints: patient review, assessment history comparison, clinical observations."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.app.core.security import require_roles
from backend.app.db.database import get_db
from backend.app.models.entities import (
    DiseasePrediction,
    Doctor,
    DoctorObservation,
    Patient,
    User,
)
from backend.app.schemas.schemas import (
    MEDICAL_DISCLAIMER,
    DoctorObservationCreate,
    DoctorObservationOut,
)
from backend.app.services.audit_service import record_audit_event

router = APIRouter(prefix="/doctors", tags=["Doctor Portal"])


@router.get("/patients")
def list_patients_for_doctor(
    current_user: User = Depends(require_roles("doctor", "admin")),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    """List patients with their latest assessment count and highest recent risk alert."""
    patients = db.query(Patient).all()
    items: list[dict[str, Any]] = []
    for pat in patients:
        preds = (
            db.query(DiseasePrediction)
            .filter(DiseasePrediction.patient_id == pat.id)
            .order_by(DiseasePrediction.predicted_at.desc())
            .all()
        )
        high_alerts = sum(1 for p in preds if p.risk_category == "High")
        latest_at = preds[0].predicted_at.isoformat() if preds else None
        items.append(
            {
                "patient_id": pat.id,
                "full_name": pat.user.full_name if pat.user else "Unknown",
                "email": pat.user.email if pat.user else "",
                "biological_sex": pat.biological_sex,
                "blood_group": pat.blood_group,
                "total_assessments": len(preds),
                "high_risk_count": high_alerts,
                "latest_assessment_at": latest_at,
            }
        )
    return items


@router.get("/patients/{patient_id}")
def get_patient_record_for_doctor(
    patient_id: str,
    request: Request,
    current_user: User = Depends(require_roles("doctor", "admin")),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Examine a specific patient's full clinical records, predictions, XAI factors, and observations."""
    pat = db.query(Patient).filter(Patient.id == patient_id).first()
    if not pat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found.")

    record_audit_event(
        db,
        user_id=current_user.id,
        action="DOCTOR_VIEW_PATIENT",
        resource_type="patient",
        resource_id=pat.id,
        ip_address=request.client.host if request.client else None,
    )

    preds = (
        db.query(DiseasePrediction)
        .filter(DiseasePrediction.patient_id == pat.id)
        .order_by(DiseasePrediction.predicted_at.desc())
        .all()
    )
    obs = (
        db.query(DoctorObservation)
        .filter(DoctorObservation.patient_id == pat.id)
        .order_by(DoctorObservation.created_at.desc())
        .all()
    )

    return {
        "disclaimer": MEDICAL_DISCLAIMER,
        "patient": {
            "patient_id": pat.id,
            "full_name": pat.user.full_name if pat.user else "Unknown",
            "email": pat.user.email if pat.user else "",
            "date_of_birth": pat.date_of_birth.isoformat() if pat.date_of_birth else None,
            "biological_sex": pat.biological_sex,
            "blood_group": pat.blood_group,
            "phone": pat.phone,
        },
        "medical_history": {
            "chronic_conditions": pat.medical_history.chronic_conditions if pat.medical_history else [],
            "family_history": pat.medical_history.family_history if pat.medical_history else [],
            "allergies": pat.medical_history.allergies if pat.medical_history else [],
            "summary_notes": pat.medical_history.summary_notes if pat.medical_history else None,
        },
        "predictions": [
            {
                "prediction_id": p.id,
                "disease_key": p.disease_key,
                "risk_probability": p.risk_probability,
                "risk_percentage": p.risk_percentage,
                "risk_category": p.risk_category,
                "modality_used": p.modality_used,
                "predicted_at": p.predicted_at.isoformat(),
                "clinical_features": p.health_record.clinical_features if p.health_record else {},
                "top_factors": p.explanation.top_factors[:6] if p.explanation else [],
                "lime_weights": p.explanation.lime_weights[:5] if p.explanation else [],
                "shap_plot_url": (
                    f"/static/xai_plots/{p.explanation.shap_plot_path.split('/')[-1]}"
                    if p.explanation and p.explanation.shap_plot_path
                    else None
                ),
                "human_readable_summary": p.explanation.human_readable_summary if p.explanation else "",
            }
            for p in preds
        ],
        "observations": [
            {
                "id": o.id,
                "doctor_id": o.doctor_id,
                "doctor_name": o.doctor.user.full_name if o.doctor and o.doctor.user else "Clinician",
                "prediction_id": o.prediction_id,
                "clinical_observation": o.clinical_observation,
                "follow_up_recommendation": o.follow_up_recommendation,
                "created_at": o.created_at.isoformat(),
            }
            for o in obs
        ],
    }


@router.post("/observations", response_model=DoctorObservationOut, status_code=status.HTTP_201_CREATED)
def add_doctor_observation(
    payload: DoctorObservationCreate,
    request: Request,
    current_user: User = Depends(require_roles("doctor")),
    db: Session = Depends(get_db),
) -> DoctorObservationOut:
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor profile not found.")
    patient = db.query(Patient).filter(Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found.")

    obs = DoctorObservation(
        doctor_id=doctor.id,
        patient_id=patient.id,
        prediction_id=payload.prediction_id,
        clinical_observation=payload.clinical_observation,
        follow_up_recommendation=payload.follow_up_recommendation,
    )
    db.add(obs)
    db.commit()
    db.refresh(obs)

    record_audit_event(
        db,
        user_id=current_user.id,
        action="CREATE_OBSERVATION",
        resource_type="doctor_observation",
        resource_id=obs.id,
        ip_address=request.client.host if request.client else None,
        details={"patient_id": patient.id},
    )
    return DoctorObservationOut(
        id=obs.id,
        doctor_id=obs.doctor_id,
        doctor_name=current_user.full_name,
        patient_id=obs.patient_id,
        prediction_id=obs.prediction_id,
        clinical_observation=obs.clinical_observation,
        follow_up_recommendation=obs.follow_up_recommendation,
        created_at=obs.created_at,
    )
