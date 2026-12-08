# Research Paper Analysis, Methodology Extraction & Gap Analysis

> **Workspace Status Note:** No uploaded PDF/DOCX research paper file was found in `C:\Users\naman\Desktop\Multi_Disease` during Phase 1 initialization. The methodology framework below synthesizes the healthcare ML, Biomedical NLP (BioBERT), Multimodal Fusion, and Explainable AI (SHAP/LIME) architecture specified in the project brief. Once the source paper is placed in `docs/research/`, exact bibliographic metadata, baseline citations, and paper-specific figures can be appended directly to Section 1.

---

## 1. Paper Metadata & Scope Filtering

- **Working Title:** Multi-Modal Health Risk & Disease Prediction Engine with Explainable AI
- **Domain:** Clinical Decision Support / Preventive Health Risk Assessment
- **Scope Boundary:** Strictly focused on clinical healthcare risk modeling (structured physiological/lab biomarkers + unstructured clinical text). Any unrelated non-healthcare material (such as traffic-prediction examples or benchmarks if present in a multi-domain survey/draft) is explicitly excluded from architecture, datasets, and evaluation.

---

## 2. Core Healthcare Methodology

1. **Disease-Specific Supervised Modeling (Structured Tabular Branch)**
   - Separate pipelines per condition rather than a single monolithic multi-label classifier, because clinical datasets (Diabetes, Heart Disease, Stroke, Liver Disease, Chronic Kidney Disease) have distinct feature schemas, sample sizes, missingness mechanisms, and target definitions.
   - Candidate classifiers evaluated per disease: **Logistic Regression** (interpretable linear baseline), **Random Forest**, **XGBoost**, and **LightGBM**.
   - Model selection prioritizes **Recall (Sensitivity)** and **ROC-AUC** alongside Precision and F1-Score, reflecting the asymmetric clinical cost of false negatives in preliminary screening.

2. **Biomedical NLP Branch (Unstructured Text)**
   - Uses **BioBERT** (`dmis-lab/biobert-base-cased-v1.2` or compatible biomedical Transformer) to encode unstructured clinical inputs: patient medical history, symptom descriptions, doctor observations, and uploaded clinical notes.
   - Converts free-text clinical narratives into dense contextual embeddings (and optional dimensionality-reduced representations via PCA/projection fitted strictly on training splits) and extracts clinically relevant signal without brittle keyword-only matching.

3. **Multimodal Feature Fusion with Graceful Fallback**
   - Combines normalized/encoded structured clinical features with BioBERT text representations prior to classification.
   - **Graceful Degradation Requirement:** When clinical notes/text are unavailable (e.g., structured-only lab intake or public datasets without free-text notes), the engine must operate seamlessly on the structured branch without failing or fabricating text inputs.

4. **Post-Hoc Explainable AI (SHAP & LIME)**
   - **SHAP** (TreeExplainer for tree ensembles; Linear/KernelExplainer as appropriate) provides consistent global feature importance (summary plots) and local additive attributions (waterfall / top-contributor breakdowns).
   - **LIME** provides local surrogate explanations per individual patient prediction to cross-validate feature contributions.
   - **Zero-Fabrication Rule:** Every explanation, risk factor, and contribution weight is computed directly from the serialized trained model and actual patient feature vector.

---

## 3. Identified Research Gaps & Project Improvements

| # | Common Research Gap in Baseline Papers | How This Platform Addresses & Improves It |
|---|---|---|
| 1 | **Single-disease scope or naive feature concatenation** assuming uniform schemas across diseases | Modular **disease registry (`ml/config/diseases.yaml`)** with isolated preprocessing, feature selection, and model artifacts per disease. |
| 2 | **Data leakage** (fitting scalers, imputers, or SMOTE on the full dataset prior to train/test split) | Strict `Pipeline` / `ColumnTransformer` encapsulation fitted **only on training folds** during stratified cross-validation and holdout evaluation. |
| 3 | **Hardcoded or unverified accuracy claims** (e.g., claiming 98–99% without confusion matrices or leakage checks) | Automated experimental logging saving exact **Accuracy, Precision, Recall, F1, ROC-AUC, and Confusion Matrices** from real test splits. |
| 4 | **Structured-only models ignoring clinician notes** | Dual-path **Multimodal Fusion** combining structured lab values with **BioBERT** embeddings, while maintaining a validated structured-only fallback path. |
| 5 | **Black-box predictions without patient-level interpretability** | Dual XAI layer (**SHAP + LIME**) rendered per prediction in the UI with positive/negative factor directions and plain-language factor summaries. |
| 6 | **Arbitrary risk cutoffs** labeled as clinical diagnoses | Explicit probability calibration & transparent risk tier thresholds documented per model, paired with a mandatory non-diagnostic disclaimer. |
| 7 | **Lack of production clinical workflow** (notebook-only prototypes) | Full-stack **FastAPI + PostgreSQL + React** platform with RBAC (Patient vs. Doctor), longitudinal assessment history, doctor clinical observations, and audit logging. |

---

## 4. Responsible AI & Clinical Safety Guardrails

- **Advisory Disclaimer:** Every prediction view and API response notes that assessments are preliminary educational/decision-support tools and **not** a medical diagnosis or treatment prescription.
- **No Prescriptive Output:** The system never generates drug dosages or treatment plans; educational lifestyle suggestions remain general and non-prescriptive.
- **Bias & Dataset Limitation Tracking:** Each disease module documents demographic skews (e.g., Pima dataset female-only cohort bias, small sample sizes in ILPD/CKD) in `docs/datasets/dataset_catalog.md` and `ModelMetadata`.
