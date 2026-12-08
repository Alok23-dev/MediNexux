"""Database initialization and development demo account seeding."""

from __future__ import annotations

from datetime import date

from sqlalchemy.orm import Session

from backend.app.core.security import hash_password
from backend.app.models.entities import Doctor, Patient, PatientMedicalHistory, User


def seed_demo_users(db: Session) -> None:
    """Create one demo patient and one demo doctor if they do not exist yet."""
    if not db.query(User).filter(User.email == "patient@medai.local").first():
        p_user = User(
            email="patient@medai.local",
            password_hash=hash_password("PatientDemo@123"),
            role="patient",
            full_name="Aarav Sharma",
        )
        db.add(p_user)
        db.flush()
        patient = Patient(
            user_id=p_user.id,
            date_of_birth=date(1982, 5, 14),
            biological_sex="Male",
            blood_group="O+",
            phone="+91-9876543210",
            emergency_contact="Priya Sharma (+91-9876501234)",
        )
        db.add(patient)
        db.flush()
        db.add(
            PatientMedicalHistory(
                patient_id=patient.id,
                chronic_conditions=["Mild Hypertension"],
                family_history=["Type 2 Diabetes (Maternal)"],
                allergies=["Penicillin"],
                lifestyle_factors={"exercise": "Moderate (3x/week)", "smoking": "Never"},
                summary_notes="Annual preventive health screening baseline.",
            )
        )

    if not db.query(User).filter(User.email == "doctor@medai.local").first():
        d_user = User(
            email="doctor@medai.local",
            password_hash=hash_password("DoctorDemo@123"),
            role="doctor",
            full_name="Dr. Meera Nair, MD",
        )
        db.add(d_user)
        db.flush()
        db.add(
            Doctor(
                user_id=d_user.id,
                specialization="Internal Medicine & Preventive Cardiology",
                license_number="MED-IND-40291",
                department="Clinical Decision Support",
                hospital_name="Apex Multi-Specialty Teaching Hospital",
                is_verified=True,
            )
        )

    db.commit()
