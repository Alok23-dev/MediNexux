"""Authentication & RBAC endpoints: patient/doctor registration, login, profile."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from backend.app.db.database import get_db
from backend.app.models.entities import Doctor, Patient, PatientMedicalHistory, User
from backend.app.schemas.schemas import (
    LoginRequest,
    RegisterDoctorRequest,
    RegisterPatientRequest,
    TokenResponse,
    UserOut,
)
from backend.app.services.audit_service import record_audit_event

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _to_user_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        role=user.role,
        full_name=user.full_name,
        is_active=user.is_active,
        created_at=user.created_at,
        patient_id=user.patient_profile.id if user.patient_profile else None,
        doctor_id=user.doctor_profile.id if user.doctor_profile else None,
    )


@router.post("/register/patient", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_patient(
    payload: RegisterPatientRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> TokenResponse:
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.")

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role="patient",
        full_name=payload.full_name,
    )
    db.add(user)
    db.flush()

    patient = Patient(
        user_id=user.id,
        date_of_birth=payload.date_of_birth,
        biological_sex=payload.biological_sex,
        blood_group=payload.blood_group,
        phone=payload.phone,
        emergency_contact=payload.emergency_contact,
    )
    db.add(patient)
    db.flush()

    db.add(PatientMedicalHistory(patient_id=patient.id))
    db.commit()
    db.refresh(user)

    record_audit_event(
        db,
        user_id=user.id,
        action="REGISTER_PATIENT",
        resource_type="patient",
        resource_id=patient.id,
        ip_address=request.client.host if request.client else None,
    )
    token = create_access_token(user_id=user.id, role=user.role, email=user.email)
    return TokenResponse(access_token=token, user=_to_user_out(user))


@router.post("/register/doctor", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_doctor(
    payload: RegisterDoctorRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> TokenResponse:
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.")
    if db.query(Doctor).filter(Doctor.license_number == payload.license_number).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="License number is already registered.")

    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role="doctor",
        full_name=payload.full_name,
    )
    db.add(user)
    db.flush()

    doctor = Doctor(
        user_id=user.id,
        specialization=payload.specialization,
        license_number=payload.license_number,
        department=payload.department,
        hospital_name=payload.hospital_name,
    )
    db.add(doctor)
    db.commit()
    db.refresh(user)

    record_audit_event(
        db,
        user_id=user.id,
        action="REGISTER_DOCTOR",
        resource_type="doctor",
        resource_id=doctor.id,
        ip_address=request.client.host if request.client else None,
    )
    token = create_access_token(user_id=user.id, role=user.role, email=user.email)
    return TokenResponse(access_token=token, user=_to_user_out(user))


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> TokenResponse:
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is inactive.")

    record_audit_event(
        db,
        user_id=user.id,
        action="LOGIN",
        resource_type="user",
        resource_id=user.id,
        ip_address=request.client.host if request.client else None,
    )
    token = create_access_token(user_id=user.id, role=user.role, email=user.email)
    return TokenResponse(access_token=token, user=_to_user_out(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)) -> UserOut:
    return _to_user_out(current_user)
