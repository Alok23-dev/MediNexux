"""Pydantic v2 request and response schemas for the Healthcare Analytics API."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


MEDICAL_DISCLAIMER = (
    "This system provides preliminary AI-based health-risk assessments for educational "
    "and decision-support purposes. It is not a substitute for professional medical diagnosis or treatment."
)


class RegisterPatientRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    date_of_birth: date | None = None
    biological_sex: str | None = None
    blood_group: str | None = None
    phone: str | None = None
    emergency_contact: str | None = None


class RegisterDoctorRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    specialization: str = Field(..., min_length=2, max_length=128)
    license_number: str = Field(..., min_length=3, max_length=64)
    department: str | None = None
    hospital_name: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    role: str
    full_name: str
    is_active: bool
    created_at: datetime
    patient_id: str | None = None
    doctor_id: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class MedicalHistoryUpdate(BaseModel):
    chronic_conditions: list[str] = Field(default_factory=list)
    family_history: list[str] = Field(default_factory=list)
    allergies: list[str] = Field(default_factory=list)
    lifestyle_factors: dict[str, Any] = Field(default_factory=dict)
    summary_notes: str | None = None


class PatientProfileUpdate(BaseModel):
    date_of_birth: date | None = None
    biological_sex: str | None = None
    blood_group: str | None = None
    phone: str | None = None
    emergency_contact: str | None = None


class PredictionAssessRequest(BaseModel):
    selected_diseases: list[str] = Field(..., min_length=1)
    disease_inputs: dict[str, dict[str, Any]] = Field(..., description="Map of disease_key -> feature dictionary")
    symptoms_text: str | None = None
    medical_history_text: str | None = None
    clinical_notes_text: str | None = None
    patient_id: str | None = None


class ExplanationOut(BaseModel):
    shap_values: list[dict[str, Any]]
    top_factors: list[dict[str, Any]]
    lime_weights: list[dict[str, Any]]
    shap_plot_url: str | None = None
    human_readable_summary: str


class DiseasePredictionOut(BaseModel):
    prediction_id: str
    disease_key: str
    display_name: str
    best_model_name: str
    modality_used: str
    structured_probability: float
    nlp_adjustment_logit: float
    risk_probability: float
    risk_percentage: float
    risk_category: str
    biobert_details: dict[str, Any] | None = None
    explanation: ExplanationOut
    educational_suggestions: list[str]
    predicted_at: datetime


class AssessmentBundleOut(BaseModel):
    patient_id: str
    health_record_id: str
    medical_note_id: str | None = None
    disclaimer: str = MEDICAL_DISCLAIMER
    predictions: list[DiseasePredictionOut]


class DoctorObservationCreate(BaseModel):
    patient_id: str
    prediction_id: str | None = None
    clinical_observation: str = Field(..., min_length=3)
    follow_up_recommendation: str | None = None


class DoctorObservationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    doctor_id: str
    doctor_name: str | None = None
    patient_id: str
    prediction_id: str | None = None
    clinical_observation: str
    follow_up_recommendation: str | None = None
    created_at: datetime
