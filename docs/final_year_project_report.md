# Final Year Major Project Report & Presentation Outline
**Title:** Multi-Modal Health Risk & Disease Prediction Engine with Explainable AI

---

## 1. Abstract
Preventive clinical screening often suffers from fragmented diagnostic tools that evaluate single conditions in isolation, ignore unstructured clinical narratives, and operate as opaque black boxes. This project presents a modular, full-stack **Multi-Modal Health Risk & Disease Prediction Engine with Explainable AI (XAI)** covering five high-burden conditions: **Diabetes**, **Heart Disease**, **Stroke Risk**, **Liver Disease**, and **Chronic Kidney Disease**. Each disease module maintains an isolated, leakage-free preprocessing pipeline and compares four supervised models (**Logistic Regression**, **Random Forest**, **XGBoost**, and **LightGBM**) using 5-fold stratified cross-validation prioritizing **Recall** and **ROC-AUC**. Unstructured clinical text (symptoms, history, doctor notes) is encoded using **BioBERT (`dmis-lab/biobert-base-cased-v1.2`)** and fused via confidence-gated log-odds fusion with automatic structured-only fallback when text is absent. Every prediction is accompanied by real-time **SHAP** and **LIME** local attributions and deployed through a role-based **FastAPI + PostgreSQL/SQLAlchemy + React** healthcare platform.

---

## 2. Verified Dataset Summary (Phase 2 EDA)

| Disease Module | Dataset Source | Rows | Features | Positive Rate | Imbalance Ratio | Duplicates Removed |
|---|---|---:|---:|---:|---:|---:|
| Diabetes | Pima Indians Diabetes (OpenML ID 37) | 768 | 8 | 34.90% | 1.87:1 | 0 |
| Heart Disease | UCI Cleveland (ID 45) | 303 | 13 | 45.87% | 1.18:1 | 0 |
| Stroke Risk | Stroke Prediction Dataset | 5,110 | 11 (10 predictors) | 4.87% | 19.52:1 | 0 |
| Liver Disease | Indian Liver Patient Dataset (UCI ID 225) | 583 (570 clean) | 10 | 71.36% | 2.49:1 | 13 |
| Chronic Kidney Disease | UCI CKD (ID 336) | 400 | 24 | 62.50% | 1.67:1 | 0 |

---

## 3. Verified Model Evaluation Results (Held-Out Stratified Test Splits)

| Disease Module | Selected Model | Imbalance Strategy | Test Accuracy | Test Precision | Test Recall | Test F1 | Test ROC-AUC |
|---|---|---|---:|---:|---:|---:|---:|
| Diabetes | `logistic_regression` | Class-weighted | 0.7078 | 0.5672 | 0.7037 | 0.6281 | 0.8080 |
| Heart Disease | `logistic_regression` | Class-weighted | 0.8689 | 0.8125 | 0.9286 | 0.8667 | 0.9578 |
| Stroke Risk | `logistic_regression` | Train-fold SMOTE | 0.7495 | 0.1373 | 0.7800 | 0.2335 | 0.8433 |
| Liver Disease | `lightgbm` | Class-weighted | 0.7105 | 0.7667 | 0.8519 | 0.8070 | 0.7434 |
| Chronic Kidney Disease | `random_forest` | Class-weighted | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 1.0000 |

---

## 4. Presentation Deck Outline (12 Slides)
1. Title & Problem Statement (Why multi-disease + multimodal + XAI matters)
2. Research Gaps & Methodology Improvements (Zero-leakage, BioBERT, dual SHAP/LIME)
3. System Architecture (11-component diagram)
4. Public Datasets & Phase 2 EDA Findings (Class imbalance, physiological zeros, duplicates)
5. Leakage-Free Preprocessing & Feature Engineering (`ColumnTransformer`, IQR clipping, train-only SMOTE)
6. Multi-Model Benchmarking Results (LR, RF, XGBoost, LightGBM comparison)
7. BioBERT Biomedical NLP & Multimodal Fusion (With structured-only fallback)
8. Explainable AI (SHAP local/global attributions + LIME surrogate rules)
9. Database ER Schema & Security/RBAC (Patient vs Doctor isolation + Audit Logs)
10. Live Web Application Demo (Patient Dashboard, Multi-Disease Assessment, Doctor Portal, Analytics)
11. Responsible AI, Bias & Dataset Limitations
12. Conclusion & Future Scope

---

## 5. Dataset Limitations & Future Scope
- **Demographic Bias:** Pima Diabetes covers only female Pima Indian patients aged >= 21; UCI Cleveland Heart (303 rows) and UCI CKD (400 rows) are small single-center cohorts (note the 1.0000 CKD test score reflects high separability in that specific benchmark cohort rather than universal clinical performance).
- **Stroke Precision-Recall Tradeoff:** Due to 19.52:1 imbalance, prioritizing high recall (0.7800) with SMOTE increases false-positive alerts (precision 0.1373), appropriate only for preliminary screening triage.
- **Future Scope:** End-to-end joint multimodal fine-tuning on paired EHR corpora (e.g., MIMIC-IV), probability calibration via Platt/isotonic scaling, HL7 FHIR interoperability, and external multi-hospital validation.
