"""SQLAlchemy ORM models matching the 11-table Healthcare ER architecture."""

from __future__ import annotations

import uuid
from datetime import date, datetime, timezone
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.db.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False, index=True)  # patient | doctor | admin
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    patient_profile: Mapped["Patient | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    doctor_profile: Mapped["Doctor | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")


class Patient(Base):
    __tablename__ = "patients"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    date_of_birth: Mapped[date | None] = mapped_column(Date, nullable=True)
    biological_sex: Mapped[str | None] = mapped_column(String(32), nullable=True)
    blood_group: Mapped[str | None] = mapped_column(String(16), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    emergency_contact: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    user: Mapped["User"] = relationship(back_populates="patient_profile")
    medical_history: Mapped["PatientMedicalHistory | None"] = relationship(back_populates="patient", uselist=False, cascade="all, delete-orphan")
    health_records: Mapped[list["PatientHealthRecord"]] = relationship(back_populates="patient", cascade="all, delete-orphan")
    medical_notes: Mapped[list["MedicalNote"]] = relationship(back_populates="patient", cascade="all, delete-orphan")
    predictions: Mapped[list["DiseasePrediction"]] = relationship(back_populates="patient", cascade="all, delete-orphan")
    observations: Mapped[list["DoctorObservation"]] = relationship(back_populates="patient", cascade="all, delete-orphan")


class Doctor(Base):
    __tablename__ = "doctors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    specialization: Mapped[str] = mapped_column(String(128), nullable=False)
    license_number: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    department: Mapped[str | None] = mapped_column(String(128), nullable=True)
    hospital_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    user: Mapped["User"] = relationship(back_populates="doctor_profile")
    observations: Mapped[list["DoctorObservation"]] = relationship(back_populates="doctor", cascade="all, delete-orphan")


class PatientMedicalHistory(Base):
    __tablename__ = "patient_medical_history"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), unique=True, nullable=False)
    chronic_conditions: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    family_history: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    allergies: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    lifestyle_factors: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    summary_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    patient: Mapped["Patient"] = relationship(back_populates="medical_history")


class PatientHealthRecord(Base):
    __tablename__ = "patient_health_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), index=True, nullable=False)
    clinical_features: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    source: Mapped[str] = mapped_column(String(32), default="manual_form", nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    patient: Mapped["Patient"] = relationship(back_populates="health_records")
    predictions: Mapped[list["DiseasePrediction"]] = relationship(back_populates="health_record")


class MedicalNote(Base):
    __tablename__ = "medical_notes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), index=True, nullable=False)
    author_user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    raw_text: Mapped[str] = mapped_column(Text, nullable=False)
    note_type: Mapped[str] = mapped_column(String(32), default="symptoms", nullable=False)
    attachment_path: Mapped[str | None] = mapped_column(String(512), nullable=True)
    nlp_processed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    patient: Mapped["Patient"] = relationship(back_populates="medical_notes")


class ModelMetadata(Base):
    __tablename__ = "model_metadata"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    disease_key: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    model_name: Mapped[str] = mapped_column(String(64), nullable=False)
    model_version: Mapped[str] = mapped_column(String(32), default="1.0.0", nullable=False)
    modality: Mapped[str] = mapped_column(String(32), default="multimodal", nullable=False)
    metrics: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    feature_schema: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    risk_thresholds: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    dataset_source: Mapped[str] = mapped_column(String(255), nullable=False)
    limitations: Mapped[str | None] = mapped_column(Text, nullable=True)
    artifact_path: Mapped[str] = mapped_column(String(512), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    trained_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)


class DiseasePrediction(Base):
    __tablename__ = "disease_predictions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), index=True, nullable=False)
    health_record_id: Mapped[str] = mapped_column(String(36), ForeignKey("patient_health_records.id", ondelete="CASCADE"), nullable=False)
    medical_note_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("medical_notes.id", ondelete="SET NULL"), nullable=True)
    model_metadata_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("model_metadata.id", ondelete="SET NULL"), nullable=True)
    disease_key: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    risk_probability: Mapped[float] = mapped_column(Float, nullable=False)
    risk_percentage: Mapped[float] = mapped_column(Float, nullable=False)
    risk_category: Mapped[str] = mapped_column(String(32), nullable=False)
    modality_used: Mapped[str] = mapped_column(String(32), nullable=False)
    predicted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True, nullable=False)

    patient: Mapped["Patient"] = relationship(back_populates="predictions")
    health_record: Mapped["PatientHealthRecord"] = relationship(back_populates="predictions")
    explanation: Mapped["PredictionExplanation | None"] = relationship(back_populates="prediction", uselist=False, cascade="all, delete-orphan")
    observations: Mapped[list["DoctorObservation"]] = relationship(back_populates="prediction")


class PredictionExplanation(Base):
    __tablename__ = "prediction_explanations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    prediction_id: Mapped[str] = mapped_column(String(36), ForeignKey("disease_predictions.id", ondelete="CASCADE"), unique=True, nullable=False)
    shap_values: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    lime_weights: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    top_factors: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    shap_plot_path: Mapped[str | None] = mapped_column(String(512), nullable=True)
    human_readable_summary: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)

    prediction: Mapped["DiseasePrediction"] = relationship(back_populates="explanation")


class DoctorObservation(Base):
    __tablename__ = "doctor_observations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    doctor_id: Mapped[str] = mapped_column(String(36), ForeignKey("doctors.id", ondelete="CASCADE"), nullable=False)
    patient_id: Mapped[str] = mapped_column(String(36), ForeignKey("patients.id", ondelete="CASCADE"), index=True, nullable=False)
    prediction_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("disease_predictions.id", ondelete="SET NULL"), nullable=True)
    clinical_observation: Mapped[str] = mapped_column(Text, nullable=False)
    follow_up_recommendation: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    doctor: Mapped["Doctor"] = relationship(back_populates="observations")
    patient: Mapped["Patient"] = relationship(back_populates="observations")
    prediction: Mapped["DiseasePrediction | None"] = relationship(back_populates="observations")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    resource_type: Mapped[str] = mapped_column(String(64), nullable=False)
    resource_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    details: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
