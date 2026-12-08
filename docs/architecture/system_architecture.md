# System Architecture — Multi-Modal Health Risk & Disease Prediction Engine

## 1. High-Level Modular Architecture

The platform is organized into 11 decoupled, API-driven subsystems spanning the **Presentation Layer (React)**, **Application & Security Layer (FastAPI)**, **AI/ML Inference & Explainability Layer (Scikit-learn / XGBoost / LightGBM / BioBERT / SHAP / LIME)**, and **Persistence Layer (PostgreSQL)**.

```mermaid
flowchart TB
    subgraph Client["1. React Frontend (Vite + Tailwind + Recharts)"]
        AuthUI["Auth Views (Patient / Doctor)"]
        PatientDash["Patient Dashboard & History"]
        PredictUI["Multi-Disease Assessment Form & Upload"]
        ResultUI["Prediction Results + SHAP/LIME Views"]
        DoctorDash["Doctor Review & Observations"]
        AnalyticsUI["Analytics & Model Comparison"]
    end

    subgraph API["2. FastAPI Backend (REST + JWT + RBAC)"]
        AuthMod["3. Auth & RBAC (JWT + bcrypt + Audit)"]
        PatientSvc["4. Patient Data & Medical Notes Service"]
        PredictOrch["Prediction Orchestrator"]
        AnalyticsSvc["11. Analytics & Visualization Service"]
    end

    subgraph ML["AI / ML & Explainability Engine"]
        Registry["Disease Registry (ml/config/diseases.yaml)"]
        Preproc["5. Dataset Preprocessing Engine"]
        DiseaseModels["6. Disease-Specific ML Modules\n(Diabetes, Heart, Stroke, Liver, Kidney)"]
        BioBERT["7. BioBERT NLP Module\n(Medical Notes & Symptoms)"]
        Fusion["8. Multimodal Feature Fusion\n(With Structured-Only Fallback)"]
        XAI["9. SHAP & LIME Explanation Engine"]
    end

    subgraph Data["10. Persistence & Artifact Storage"]
        PG[("PostgreSQL Database\n(10+ Clinical & Audit Tables)")]
        Artifacts[("Model Artifacts\n(joblib, metrics JSON, SHAP plots)")]
    end

    Client <-->|"HTTPS / JSON (Axios + Bearer JWT)"| API
    AuthMod --> PG
    PatientSvc --> PG
    AnalyticsSvc --> PG
    AnalyticsSvc --> Artifacts

    PredictOrch --> Registry
    PredictOrch --> Preproc
    Preproc --> DiseaseModels
    PredictOrch --> BioBERT
    DiseaseModels --> Fusion
    BioBERT --> Fusion
    Fusion --> XAI
    DiseaseModels --> Artifacts
    XAI --> PredictOrch
    PredictOrch --> PG
```

---

## 2. Component Responsibilities (11 Core Modules)

| # | Component | Location | Responsibility |
|---|---|---|---|
| 1 | **React Frontend** | `frontend/` | Role-aware healthcare SaaS UI (light/dark mode), patient intake forms, clinical note uploads, Recharts/Plotly-style risk & SHAP/LIME visualizations, doctor review portal. |
| 2 | **FastAPI Backend** | `backend/app/main.py`, `api/` | Async REST API with Pydantic v2 validation, OpenAPI docs, structured error handling, and CORS/security middleware. |
| 3 | **Authentication & Authorization** | `backend/app/core/security.py` | Password hashing (`passlib`/`bcrypt`), JWT access tokens, RBAC (`patient`, `doctor`, `admin`), and security audit logging. |
| 4 | **Patient Data Management** | `backend/app/services/patient_service.py` | CRUD for patient demographics, medical history, vitals/lab records, and validated clinical note uploads. |
| 5 | **Dataset Preprocessing Engine** | `ml/preprocessing/` | Disease-isolated `ColumnTransformer` pipelines (median/mode imputation, outlier clipping/analysis, scaling, encoding, leakage-free train-only fitting). |
| 6 | **Disease-Specific ML Modules** | `ml/training/`, `ml/config/diseases.yaml` | Independent training, stratified CV, imbalance handling, comparison (LogReg, RF, XGBoost, LightGBM), and `joblib` serialization per disease. |
| 7 | **BioBERT NLP Module** | `ml/nlp/` | Encodes symptoms, history, and clinical notes using BioBERT (`dmis-lab/biobert-base-cased-v1.2`) into numerical embeddings + clinical keyword/entity signals. |
| 8 | **Multimodal Feature Fusion** | `ml/fusion/` | Late/intermediate fusion combining structured clinical vectors and projected BioBERT embeddings; automatically falls back to structured-only inference when text is absent. |
| 9 | **SHAP & LIME Explanation Engine** | `ml/explainability/` | Computes real-time SHAP attributions & waterfall/summary plots plus LIME local surrogate weights directly from the loaded model and patient input. |
| 10 | **PostgreSQL Database** | `backend/app/db/`, `models/` | Stores normalized clinical profiles, longitudinal assessments, prediction scores, XAI payloads, model metadata, doctor notes, and audit logs. |
| 11 | **Analytics & Visualization Module** | `backend/app/services/analytics_service.py` | Aggregates dataset prevalence, model benchmark metrics, patient risk trends, and global feature importance for the Analytics Dashboard. |

---

## 3. Multimodal Prediction & Fallback Request Flow

```mermaid
sequenceDiagram
    actor User as Patient / Doctor
    participant UI as React Frontend
    participant API as FastAPI Predict Endpoint
    participant Pre as Disease Preprocessor
    participant NLP as BioBERT NLP Engine
    participant Fus as Multimodal Fusion / Classifier
    participant XAI as SHAP & LIME Engine
    participant DB as PostgreSQL

    User->>UI: Select diseases + enter labs & optional clinical notes
    UI->>API: POST /api/v1/predictions/assess (JWT)
    API->>DB: Save PatientHealthRecord & MedicalNote (if provided)
    loop For each selected disease
        API->>Pre: Transform structured features
        alt Clinical text provided
            API->>NLP: Encode medical text with BioBERT
            NLP-->>Fus: BioBERT embedding vector
            Pre-->>Fus: Scaled structured vector
            Fus-->>API: Multimodal risk score + category
        else No clinical text
            Pre-->>Fus: Scaled structured vector
            Fus-->>API: Structured-only fallback score + category
        end
        API->>XAI: Compute SHAP values & LIME weights
        XAI-->>API: Top factors + plot data
        API->>DB: Store DiseasePrediction & PredictionExplanation
    end
    API-->>UI: Return assessment bundle + medical disclaimer
```

---

## 4. Extensibility Pattern (Adding a 6th Disease)

To add a new disease module (e.g., Hypertension or Thyroid Disease) without modifying core routing or UI architecture:
1. Register the disease ID, display name, required input schema, and artifact paths in `ml/config/diseases.yaml`.
2. Add dataset-specific cleaning/feature mapping in `ml/preprocessing/<disease>.py`.
3. Train and benchmark candidate models via `ml/training/train_disease.py --disease <disease>`.
4. The FastAPI prediction service and React dynamic assessment form discover registered diseases from the disease registry endpoint (`GET /api/v1/diseases`).
