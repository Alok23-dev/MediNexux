"""Phase 13: End-to-End FastAPI Integration Tests (Auth, RBAC, Predictions, BioBERT, XAI, Doctor Portal)."""

from __future__ import annotations

import io
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

# Force isolated test SQLite DB before importing app
TEST_DB_PATH = Path(__file__).resolve().parent / "test_integration.db"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"

from backend.app.core.config import get_settings  # noqa: E402

get_settings.cache_clear()

from backend.app.main import app  # noqa: E402
from ml.preprocessing.disease_pipelines import DISEASE_SPECS  # noqa: E402


@pytest.fixture(scope="module")
def client():
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()
    with TestClient(app) as c:
        yield c
    if TEST_DB_PATH.exists():
        try:
            TEST_DB_PATH.unlink()
        except PermissionError:
            pass


def test_health_and_diseases(client: TestClient) -> None:
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"

    d_res = client.get("/api/v1/diseases")
    assert d_res.status_code == 200
    diseases = d_res.json()
    assert len(diseases) == 5
    keys = {d["disease_key"] for d in diseases}
    assert keys == {"diabetes", "heart_disease", "stroke", "liver_disease", "kidney_disease"}


def test_auth_rbac_multimodal_xai_and_doctor_workflow(client: TestClient) -> None:
    # 1. Register patient
    p_reg = client.post(
        "/api/v1/auth/register/patient",
        json={
            "email": "test.patient@example.com",
            "password": "StrongPassword@123",
            "full_name": "Test Patient",
            "biological_sex": "Female",
            "blood_group": "A+",
        },
    )
    assert p_reg.status_code == 201
    p_token = p_reg.json()["access_token"]
    p_id = p_reg.json()["user"]["patient_id"]
    p_headers = {"Authorization": f"Bearer {p_token}"}

    # 2. Register doctor
    d_reg = client.post(
        "/api/v1/auth/register/doctor",
        json={
            "email": "test.doctor@example.com",
            "password": "StrongPassword@123",
            "full_name": "Dr. Test Clinician",
            "specialization": "Endocrinology",
            "license_number": "LIC-998877",
        },
    )
    assert d_reg.status_code == 201
    d_token = d_reg.json()["access_token"]
    d_headers = {"Authorization": f"Bearer {d_token}"}

    # 3. RBAC check: patient cannot access doctor endpoints
    forbidden = client.get("/api/v1/doctors/patients", headers=p_headers)
    assert forbidden.status_code == 403

    # 4. Structured-only fallback prediction (no clinical text)
    diabetes_defaults = {k: m["default"] for k, m in DISEASE_SPECS["diabetes"].feature_descriptions.items()}
    assess_struct = client.post(
        "/api/v1/predictions/assess",
        headers=p_headers,
        json={
            "selected_diseases": ["diabetes"],
            "disease_inputs": {"diabetes": diabetes_defaults},
        },
    )
    assert assess_struct.status_code == 200
    bundle1 = assess_struct.json()
    assert bundle1["predictions"][0]["modality_used"] == "structured_only"
    assert len(bundle1["predictions"][0]["explanation"]["top_factors"]) > 0
    assert len(bundle1["predictions"][0]["explanation"]["lime_weights"]) > 0

    # 5. Multimodal BioBERT prediction
    heart_defaults = {k: m["default"] for k, m in DISEASE_SPECS["heart_disease"].feature_descriptions.items()}
    assess_multi = client.post(
        "/api/v1/predictions/assess",
        headers=p_headers,
        json={
            "selected_diseases": ["heart_disease"],
            "disease_inputs": {"heart_disease": heart_defaults},
            "symptoms_text": "Exertional chest pain and shortness of breath on stairs.",
            "medical_history_text": "History of hypertension and high cholesterol.",
        },
    )
    assert assess_multi.status_code == 200
    bundle2 = assess_multi.json()
    pred_multi = bundle2["predictions"][0]
    assert pred_multi["modality_used"] == "multimodal"
    assert pred_multi["biobert_details"]["embedding_dim"] == 768

    # 6. Patient dashboard reflects history
    dash = client.get("/api/v1/patients/me/dashboard", headers=p_headers)
    assert dash.status_code == 200
    assert len(dash.json()["predictions"]) == 2

    # 7. Doctor reviews patient and adds observation
    doc_view = client.get(f"/api/v1/doctors/patients/{p_id}", headers=d_headers)
    assert doc_view.status_code == 200
    assert len(doc_view.json()["predictions"]) == 2

    obs_res = client.post(
        "/api/v1/doctors/observations",
        headers=d_headers,
        json={
            "patient_id": p_id,
            "prediction_id": pred_multi["prediction_id"],
            "clinical_observation": "Recommend ECG and lipid profile based on exertional angina notes.",
            "follow_up_recommendation": "Cardiology outpatient review within 1 week.",
        },
    )
    assert obs_res.status_code == 201

    # 8. Analytics overview
    ana = client.get("/api/v1/analytics/overview", headers=d_headers)
    assert ana.status_code == 200
    assert len(ana.json()["dataset_prevalence"]) == 5
    assert "diabetes" in ana.json()["global_feature_importance"]


def _build_pdf_bytes(page_texts: list[str], password: str | None = None) -> bytes:
    """Construct a valid multi-page in-memory PDF document using pypdf."""
    writer = PdfWriter()
    for text in page_texts:
        page = writer.add_blank_page(width=612, height=792)
        if text:
            escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            font_dict = DictionaryObject(
                {
                    NameObject("/Type"): NameObject("/Font"),
                    NameObject("/Subtype"): NameObject("/Type1"),
                    NameObject("/BaseFont"): NameObject("/Helvetica"),
                }
            )
            page[NameObject("/Resources")] = DictionaryObject(
                {NameObject("/Font"): DictionaryObject({NameObject("/F1"): font_dict})}
            )
            stream = DecodedStreamObject()
            stream.set_data(f"BT /F1 12 Tf 72 720 Td ({escaped}) Tj ET".encode("latin-1"))
            page[NameObject("/Contents")] = writer._add_object(stream)
    if password:
        writer.encrypt(password)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def test_pdf_txt_csv_upload_and_multimodal_flow(client: TestClient) -> None:
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "test.patient@example.com", "password": "StrongPassword@123"},
    )
    assert login_res.status_code == 200
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    # 1. Multi-page PDF medical report upload
    pdf_bytes = _build_pdf_bytes(
        [
            "Clinical Lab Report Page 1: Patient reports polyuria, polydipsia, and elevated fasting glucose.",
            "Page 2 Observations: History of hypertension, exertional chest pain, and family history of diabetes.",
        ]
    )
    pdf_res = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("lab_report.pdf", pdf_bytes, "application/pdf")},
        data={"note_type": "upload"},
    )
    assert pdf_res.status_code == 200
    pdf_data = pdf_res.json()
    assert pdf_data["file_type"] == "pdf"
    assert pdf_data["page_count"] == 2
    assert "polyuria" in pdf_data["extracted_text"]
    assert "hypertension" in pdf_data["extracted_text"]

    # Confirm extracted PDF text feeds BioBERT multimodal prediction across Diabetes, Heart, Stroke
    assess_res = client.post(
        "/api/v1/predictions/assess",
        headers=headers,
        json={
            "selected_diseases": ["diabetes", "heart_disease", "stroke"],
            "disease_inputs": {
                d: {k: m["default"] for k, m in DISEASE_SPECS[d].feature_descriptions.items()}
                for d in ["diabetes", "heart_disease", "stroke"]
            },
            "clinical_notes_text": pdf_data["extracted_text"],
        },
    )
    assert assess_res.status_code == 200
    preds = assess_res.json()["predictions"]
    assert len(preds) == 3
    for p in preds:
        assert p["modality_used"] == "multimodal"
        assert p["biobert_details"]["embedding_dim"] == 768
        assert len(p["explanation"]["top_factors"]) > 0
        assert len(p["explanation"]["lime_weights"]) > 0

    # 2. TXT upload compatibility
    txt_res = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("notes.txt", b"Mild dizziness and fatigue noted.", "text/plain")},
    )
    assert txt_res.status_code == 200
    assert txt_res.json()["file_type"] == "txt"
    assert "dizziness" in txt_res.json()["extracted_text"]

    # 3. CSV upload compatibility
    csv_res = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("labs.csv", b"parameter,value,unit\nFasting Glucose,148,mg/dL\n", "text/csv")},
    )
    assert csv_res.status_code == 200
    assert csv_res.json()["file_type"] == "csv"
    assert "Fasting Glucose" in csv_res.json()["extracted_text"]

    # 4. Error handling: empty/no-text PDF, corrupted PDF, encrypted PDF, unsupported extension
    empty_pdf = _build_pdf_bytes([""])
    r_empty = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("scanned.pdf", empty_pdf, "application/pdf")},
    )
    assert r_empty.status_code == 400
    assert "No extractable text" in r_empty.json()["detail"]

    r_corrupt = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("broken.pdf", b"%PDF-1.4\ncorrupted-bytes", "application/pdf")},
    )
    assert r_corrupt.status_code == 400

    enc_pdf = _build_pdf_bytes(["Secret report"], password="password123")
    r_enc = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("locked.pdf", enc_pdf, "application/pdf")},
    )
    assert r_enc.status_code == 400
    assert "Password-protected" in r_enc.json()["detail"]

    r_bad_ext = client.post(
        "/api/v1/patients/me/notes/upload",
        headers=headers,
        files={"file": ("payload.exe", b"MZ", "application/octet-stream")},
    )
    assert r_bad_ext.status_code == 400

