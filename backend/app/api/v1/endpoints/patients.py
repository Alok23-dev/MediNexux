"""Patient dashboard, profile, medical history, and secure clinical note uploads."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from backend.app.core.config import get_settings
from backend.app.core.security import get_current_user, require_roles
from backend.app.db.database import get_db
from backend.app.models.entities import (
    DiseasePrediction,
    DoctorObservation,
    MedicalNote,
    Patient,
    PatientMedicalHistory,
    User,
)
from backend.app.schemas.schemas import (
    MEDICAL_DISCLAIMER,
    MedicalHistoryUpdate,
    PatientProfileUpdate,
)
from backend.app.services.audit_service import record_audit_event
from backend.app.services.document_extractor import (
    DocumentExtractionError,
    extract_document_text,
)

router = APIRouter(prefix="/patients", tags=["Patients"])


def _get_patient_for_user(db: Session, user: User) -> Patient:
    if user.role in ("doctor", "admin"):
        patient = db.query(Patient).first()
        if not patient:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No patient profile found.")
        return patient
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient profile not found.")
    return patient


@router.get("/me/dashboard")
def get_patient_dashboard(
    current_user: User = Depends(require_roles("patient", "doctor", "admin")),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Return complete patient profile, medical history, prediction timeline, and doctor notes."""
    patient = _get_patient_for_user(db, current_user)
    history = (
        db.query(PatientMedicalHistory)
        .filter(PatientMedicalHistory.patient_id == patient.id)
        .first()
    )
    predictions = (
        db.query(DiseasePrediction)
        .filter(DiseasePrediction.patient_id == patient.id)
        .order_by(DiseasePrediction.predicted_at.desc())
        .limit(50)
        .all()
    )
    observations = (
        db.query(DoctorObservation)
        .filter(DoctorObservation.patient_id == patient.id)
        .order_by(DoctorObservation.created_at.desc())
        .limit(25)
        .all()
    )
    notes = (
        db.query(MedicalNote)
        .filter(MedicalNote.patient_id == patient.id)
        .order_by(MedicalNote.created_at.desc())
        .limit(20)
        .all()
    )

    latest_by_disease: dict[str, dict[str, Any]] = {}
    prediction_items: list[dict[str, Any]] = []
    for p in predictions:
        item = {
            "id": p.id,
            "disease_key": p.disease_key,
            "risk_probability": p.risk_probability,
            "risk_percentage": p.risk_percentage,
            "risk_category": p.risk_category,
            "modality_used": p.modality_used,
            "predicted_at": p.predicted_at.isoformat(),
            "top_factors": p.explanation.top_factors[:5] if p.explanation else [],
            "human_readable_summary": p.explanation.human_readable_summary if p.explanation else "",
        }
        prediction_items.append(item)
        if p.disease_key not in latest_by_disease:
            latest_by_disease[p.disease_key] = item

    return {
        "disclaimer": MEDICAL_DISCLAIMER,
        "profile": {
            "patient_id": patient.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "date_of_birth": patient.date_of_birth.isoformat() if patient.date_of_birth else None,
            "biological_sex": patient.biological_sex,
            "blood_group": patient.blood_group,
            "phone": patient.phone,
            "emergency_contact": patient.emergency_contact,
        },
        "medical_history": {
            "chronic_conditions": history.chronic_conditions if history else [],
            "family_history": history.family_history if history else [],
            "allergies": history.allergies if history else [],
            "lifestyle_factors": history.lifestyle_factors if history else {},
            "summary_notes": history.summary_notes if history else None,
        },
        "latest_disease_risks": latest_by_disease,
        "predictions": prediction_items,
        "doctor_observations": [
            {
                "id": obs.id,
                "doctor_name": obs.doctor.user.full_name if obs.doctor and obs.doctor.user else "Attending Clinician",
                "specialization": obs.doctor.specialization if obs.doctor else None,
                "prediction_id": obs.prediction_id,
                "clinical_observation": obs.clinical_observation,
                "follow_up_recommendation": obs.follow_up_recommendation,
                "created_at": obs.created_at.isoformat(),
            }
            for obs in observations
        ],
        "recent_notes": [
            {
                "id": n.id,
                "note_type": n.note_type,
                "raw_text": n.raw_text,
                "nlp_processed": n.nlp_processed,
                "created_at": n.created_at.isoformat(),
            }
            for n in notes
        ],
    }


@router.put("/me/profile")
def update_patient_profile(
    payload: PatientProfileUpdate,
    current_user: User = Depends(require_roles("patient")),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    patient = _get_patient_for_user(db, current_user)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)
    db.commit()
    record_audit_event(db, user_id=current_user.id, action="UPDATE_PROFILE", resource_type="patient", resource_id=patient.id)
    return {"status": "updated", "patient_id": patient.id}


@router.put("/me/medical-history")
def update_medical_history(
    payload: MedicalHistoryUpdate,
    current_user: User = Depends(require_roles("patient")),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    patient = _get_patient_for_user(db, current_user)
    history = db.query(PatientMedicalHistory).filter(PatientMedicalHistory.patient_id == patient.id).first()
    if not history:
        history = PatientMedicalHistory(patient_id=patient.id)
        db.add(history)
    history.chronic_conditions = payload.chronic_conditions
    history.family_history = payload.family_history
    history.allergies = payload.allergies
    history.lifestyle_factors = payload.lifestyle_factors
    history.summary_notes = payload.summary_notes
    db.commit()
    record_audit_event(db, user_id=current_user.id, action="UPDATE_MEDICAL_HISTORY", resource_type="patient", resource_id=patient.id)
    return {"status": "updated"}


@router.post("/me/notes/upload")
async def upload_clinical_note(
    file: UploadFile = File(...),
    note_type: str = Form("upload"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Validate and extract clinical text from uploaded TXT, CSV, or PDF medical reports in memory."""
    settings = get_settings()
    raw_bytes = await file.read()

    if len(raw_bytes) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {settings.MAX_UPLOAD_SIZE_MB} MB size limit.",
        )

    try:
        extracted = extract_document_text(
            filename=file.filename or "report.txt",
            content_type=file.content_type,
            raw_bytes=raw_bytes,
            max_size_mb=settings.MAX_UPLOAD_SIZE_MB,
        )
    except DocumentExtractionError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    record_audit_event(
        db,
        user_id=current_user.id,
        action="EXTRACT_CLINICAL_DOCUMENT",
        resource_type="medical_note_preview",
        details={
            "file_type": extracted.file_type,
            "page_count": extracted.page_count,
            "char_count": extracted.char_count,
            "note_type": note_type,
        },
    )

    return {
        "filename": extracted.filename,
        "file_type": extracted.file_type,
        "page_count": extracted.page_count,
        "char_count": extracted.char_count,
        "extracted_text": extracted.extracted_text,
    }
