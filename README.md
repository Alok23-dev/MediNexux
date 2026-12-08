# Multi-Modal Health Risk & Disease Prediction Engine with Explainable AI

An industry-grade, modular healthcare decision-support platform combining **disease-specific tabular ML models** (XGBoost, LightGBM, Random Forest, Logistic Regression), **Biomedical NLP** (BioBERT), **Multimodal Feature Fusion** (with structured-only fallback), and **Explainable AI** (**SHAP** & **LIME**), served via a **FastAPI + PostgreSQL** backend and a **React + Tailwind + Recharts** dashboard.

> **Medical Disclaimer:** This system provides preliminary AI-based health-risk assessments for educational and decision-support purposes. It is not a substitute for professional medical diagnosis or treatment.

---

## Supported Disease Modules (Extensible Registry)

1. **Diabetes Prediction** (`diabetes`)
2. **Heart Disease Prediction** (`heart_disease`)
3. **Stroke Risk Prediction** (`stroke`)
4. **Liver Disease Prediction** (`liver_disease`)
5. **Chronic Kidney Disease Prediction** (`kidney_disease`)

New disease modules can be registered via [diseases.yaml](file:///c:/Users/naman/Desktop/Multi_Disease/ml/config/diseases.yaml) without altering core API or UI routing.

---

## Phase-by-Phase Roadmap

- [x] **Phase 1:** Research methodology & gap analysis, system architecture, database ER design, dataset catalog, and modular project scaffolding
- [ ] **Phase 2:** Dataset collection & exploratory data analysis (EDA)
- [ ] **Phase 3:** Disease-specific data preprocessing & feature engineering
- [ ] **Phase 4–5:** Individual disease model training, stratified CV, comparison & evaluation
- [ ] **Phase 6:** BioBERT biomedical text processing
- [ ] **Phase 7:** Multimodal feature fusion (structured + BioBERT with fallback)
- [ ] **Phase 8:** SHAP & LIME explainability engine
- [ ] **Phase 9–10:** FastAPI backend, JWT RBAC & PostgreSQL integration
- [ ] **Phase 11–12:** React frontend, patient & doctor dashboards, analytics
- [ ] **Phase 13–14:** End-to-end testing, Docker deployment & final report/presentation

---

## Documentation Index

- [Research Methodology & Gaps](docs/research/paper_analysis_and_gaps.md)
- [System Architecture](docs/architecture/system_architecture.md)
- [Database ER Diagram](docs/architecture/database_er_diagram.md)
- [Healthcare Dataset Catalog](docs/datasets/dataset_catalog.md)

---

## Quick Environment Setup (Python Backend & ML)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
