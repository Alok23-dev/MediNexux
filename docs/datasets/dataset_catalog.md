# Healthcare Dataset Catalog & Preprocessing Plan

> **Empirical Integrity Note:** Exact row counts, missing-value percentages, duplicate counts, and class-imbalance ratios will be measured programmatically in **Phase 2 (EDA)** after downloading and verifying each raw CSV file. No placeholder statistics are fabricated below.

---

## 1. Disease-to-Dataset Mapping

| Disease Key | Disease Module | Public Dataset | Primary Source / Repository | Target Variable |
|---|---|---|---|---|
| `diabetes` | Diabetes Prediction | **Pima Indians Diabetes Dataset** | NIDDK / UCI ML Repository / OpenML (`diabetes`) | `Outcome` (`0` = No Diabetes, `1` = Diabetes) |
| `heart_disease` | Heart Disease Prediction | **UCI Heart Disease Dataset (Cleveland / Combined)** | UCI Machine Learning Repository (`heart-disease`, ID 45) / OpenML | `target` / `num` (`0` = Absent, `>0` binarized to `1` = Present) |
| `stroke` | Stroke Risk Prediction | **Stroke Prediction Dataset** | Kaggle / Public Healthcare Stroke Benchmark (`healthcare-dataset-stroke-data.csv`) | `stroke` (`0` = No Stroke, `1` = Stroke) |
| `liver_disease` | Liver Disease Prediction | **Indian Liver Patient Dataset (ILPD)** | UCI Machine Learning Repository (ID 225) / OpenML (`ilpd`) | `Selector` / `Dataset` (raw `1` = Liver Patient, `2` = Non-Patient -> mapped to `1`/`0`) |
| `kidney_disease` | Chronic Kidney Disease Prediction | **Chronic Kidney Disease (CKD) Dataset** | UCI Machine Learning Repository (ID 336) / OpenML (`chronic_kidney_disease`) | `classification` (`ckd` -> `1`, `notckd` -> `0`) |

---

## 2. Dataset Details & Known Preprocessing Considerations

### 2.1 Diabetes (`diabetes`) — Pima Indians Diabetes Dataset
- **Expected Clinical Features:** `Pregnancies`, `Glucose`, `BloodPressure`, `SkinThickness`, `Insulin`, `BMI`, `DiabetesPedigreeFunction`, `Age`.
- **Known Data Quirks to Verify in Phase 2:**
  - Physiological zeros (`0` in `Glucose`, `BloodPressure`, `SkinThickness`, `Insulin`, `BMI`) represent missing measurements rather than valid biological readings and must be converted to `NaN` prior to train-only imputation.
  - **Bias / Scope Limitation:** Cohort consists exclusively of females of Pima Indian heritage aged >= 21; model generalizations outside this demographic must be surfaced as a dataset limitation.

### 2.2 Heart Disease (`heart_disease`) — UCI Heart Disease Dataset
- **Expected Clinical Features:** `age`, `sex`, `cp` (chest pain type), `trestbps` (resting blood pressure), `chol` (serum cholesterol), `fbs` (fasting blood sugar > 120 mg/dl), `restecg` (resting ECG), `thalach` (max heart rate), `exang` (exercise-induced angina), `oldpeak` (ST depression), `slope`, `ca` (major vessels), `thal`.
- **Known Data Quirks to Verify in Phase 2:**
  - Raw UCI `num` ranges `0..4` (severity); must be explicitly documented and binarized (`0` vs `1..4`) for screening risk.
  - Missing values (`?`) often appear in `ca` and `thal`.

### 2.3 Stroke Risk (`stroke`) — Stroke Prediction Dataset
- **Expected Clinical Features:** `gender`, `age`, `hypertension`, `heart_disease`, `ever_married`, `work_type`, `Residence_type`, `avg_glucose_level`, `bmi`, `smoking_status` (with `id` dropped as non-predictive identifier).
- **Known Data Quirks to Verify in Phase 2:**
  - `bmi` commonly contains string `"N/A"` values; must be coerced to numeric `NaN`.
  - Strong class imbalance (minority positive stroke cases) requires stratified splitting and recall-focused evaluation with class weights / training-fold-only SMOTE.
  - `smoking_status` contains `"Unknown"` as a valid informative category (never impute away silently without inspection).

### 2.4 Liver Disease (`liver_disease`) — Indian Liver Patient Dataset (ILPD)
- **Expected Clinical Features:** `Age`, `Gender`, `Total_Bilirubin`, `Direct_Bilirubin`, `Alkaline_Phosphotase`, `Alamine_Aminotransferase`, `Aspartate_Aminotransferase`, `Total_Protiens`, `Albumin`, `Albumin_and_Globulin_Ratio`.
- **Known Data Quirks to Verify in Phase 2:**
  - Target labels in raw UCI/ILPD are often `1` (liver patient) and `2` (non-patient); normalize carefully to `1` (positive) and `0` (negative) and verify label direction during EDA!
  - `Albumin_and_Globulin_Ratio` contains missing values; bilirubin and transaminase distributions are typically heavily right-skewed.

### 2.5 Chronic Kidney Disease (`kidney_disease`) — UCI CKD Dataset
- **Expected Clinical Features (24 predictors):** `age`, `bp`, `sg`, `al`, `su`, `rbc`, `pc`, `pcc`, `ba`, `bgr`, `bu`, `sc`, `sod`, `pot`, `hemo`, `pcv`, `wc`, `rc`, `htn`, `dm`, `cad`, `appet`, `pe`, `ane`.
- **Known Data Quirks to Verify in Phase 2:**
  - Raw ARFF/CSV files frequently contain leading/trailing tabs or whitespace (`"ckd\t"`, `"\t?"`), `"?"` missing markers, and numeric fields (`pcv`, `wc`, `rc`) stored as strings.
  - High missingness across several lab columns requires disciplined imputation and checking for leakage/separability artifacts.

---

## 3. Dataset Isolation & Anti-Leakage Rules

1. **Separate Pipelines:** Each disease dataset has its own raw folder (`ml/data/raw/<disease>.csv`), EDA script/report, and preprocessing `ColumnTransformer`. Features are never merged or assumed identical across diseases.
2. **Train-Only Fitting:** Train/test splitting (`StratifiedKFold` / stratified holdout) occurs **before** missing-value imputation, outlier capping, scaling, encoding, feature selection, or SMOTE resampling.
3. **Documented Limitations:** Every dataset's sample size, demographic coverage, and imbalance ratio discovered in Phase 2 will be stored in `ModelMetadata.limitations` and surfaced in the Analytics Dashboard.
