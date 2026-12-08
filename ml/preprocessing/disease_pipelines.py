"""Phase 3: Disease-Specific Deterministic Cleaners & Preprocessing Specifications.

Each disease has an isolated schema, deterministic row-level cleaner,
clinical metadata (for UI/API validation), and leakage-free preprocessing spec.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from ml.preprocessing.base import DiseaseSpec


def _strip_common_missing(df: pd.DataFrame) -> pd.DataFrame:
    """Strip string whitespace and normalize missing tokens across object columns."""
    out = df.copy()
    for col in out.select_dtypes(include=["object", "string"]).columns:
        out[col] = out[col].astype(str).str.strip().str.lower()
        out[col] = out[col].replace({"?": np.nan, "nan": np.nan, "none": np.nan, "n/a": np.nan, "": np.nan})
    return out


def clean_diabetes(df: pd.DataFrame) -> pd.DataFrame:
    """Standardize Pima diabetes columns and convert physiological zeros to NaN."""
    rename_map = {
        "preg": "pregnancies",
        "plas": "glucose",
        "pres": "blood_pressure",
        "skin": "skin_thickness",
        "insu": "insulin",
        "mass": "bmi",
        "pedi": "diabetes_pedigree",
        "age": "age",
        "Pregnancies": "pregnancies",
        "Glucose": "glucose",
        "BloodPressure": "blood_pressure",
        "SkinThickness": "skin_thickness",
        "Insulin": "insulin",
        "BMI": "bmi",
        "DiabetesPedigreeFunction": "diabetes_pedigree",
        "Age": "age",
    }
    out = df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns}).copy()
    for col in ["glucose", "blood_pressure", "skin_thickness", "insulin", "bmi"]:
        if col in out.columns:
            out[col] = pd.to_numeric(out[col], errors="coerce")
            out.loc[out[col] == 0, col] = np.nan
    for col in ["pregnancies", "diabetes_pedigree", "age"]:
        out[col] = pd.to_numeric(out[col], errors="coerce")
    return out


def clean_heart_disease(df: pd.DataFrame) -> pd.DataFrame:
    """Clean UCI Heart Disease features and cast discrete clinical codes consistently."""
    out = _strip_common_missing(df)
    num_cols = ["age", "sex", "trestbps", "chol", "fbs", "thalach", "exang", "oldpeak", "ca"]
    for col in num_cols:
        out[col] = pd.to_numeric(out[col], errors="coerce")
    for cat_col in ["cp", "restecg", "slope", "thal"]:
        vals = pd.to_numeric(out[cat_col], errors="coerce")
        out[cat_col] = vals.map(lambda v: str(int(v)) if pd.notna(v) else np.nan)
    return out


def clean_stroke(df: pd.DataFrame) -> pd.DataFrame:
    """Drop non-predictive ID and clean Stroke Prediction features."""
    out = df.drop(columns=["id"], errors="ignore").copy()
    for col in ["age", "hypertension", "heart_disease", "avg_glucose_level", "bmi"]:
        out[col] = pd.to_numeric(out[col], errors="coerce")
    for cat_col in ["gender", "ever_married", "work_type", "Residence_type", "smoking_status"]:
        out[cat_col] = (
            out[cat_col]
            .astype(str)
            .str.strip()
            .replace({"nan": np.nan, "None": np.nan, "": np.nan})
        )
    return out


def clean_liver_disease(df: pd.DataFrame) -> pd.DataFrame:
    """Normalize ILPD column names and coerce numeric liver function panels."""
    rename_map = {
        "Age": "age",
        "Gender": "gender",
        "TB": "total_bilirubin",
        "DB": "direct_bilirubin",
        "Alkphos": "alkaline_phosphatase",
        "Sgpt": "alt_sgpt",
        "Sgot": "ast_sgot",
        "TP": "total_proteins",
        "ALB": "albumin",
        "A/G Ratio": "ag_ratio",
        "Total_Bilirubin": "total_bilirubin",
        "Direct_Bilirubin": "direct_bilirubin",
        "Alkaline_Phosphotase": "alkaline_phosphatase",
        "Alamine_Aminotransferase": "alt_sgpt",
        "Aspartate_Aminotransferase": "ast_sgot",
        "Total_Protiens": "total_proteins",
        "Albumin": "albumin",
        "Albumin_and_Globulin_Ratio": "ag_ratio",
    }
    out = df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns}).copy()
    out["gender"] = out["gender"].astype(str).str.strip().str.title().replace({"Nan": np.nan, "": np.nan})
    num_cols = [
        "age", "total_bilirubin", "direct_bilirubin", "alkaline_phosphatase",
        "alt_sgpt", "ast_sgot", "total_proteins", "albumin", "ag_ratio",
    ]
    for col in num_cols:
        out[col] = pd.to_numeric(out[col], errors="coerce")
    return out


def clean_kidney_disease(df: pd.DataFrame) -> pd.DataFrame:
    """Strip UCI CKD whitespace/tab markers and coerce numeric lab strings."""
    out = _strip_common_missing(df)
    num_cols = ["age", "bp", "sg", "al", "su", "bgr", "bu", "sc", "sod", "pot", "hemo", "pcv", "wbcc", "rbcc"]
    for col in num_cols:
        out[col] = pd.to_numeric(out[col], errors="coerce")
    return out


DISEASE_SPECS: dict[str, DiseaseSpec] = {
    "diabetes": DiseaseSpec(
        disease_key="diabetes",
        display_name="Diabetes Prediction",
        raw_csv_path="ml/data/raw/diabetes.csv",
        target_column="Outcome",
        numeric_features=[
            "pregnancies", "glucose", "blood_pressure", "skin_thickness",
            "insulin", "bmi", "diabetes_pedigree", "age",
        ],
        categorical_features=[],
        cleaner_fn=clean_diabetes,
        use_smote=False,
        feature_descriptions={
            "pregnancies": {"label": "Pregnancies", "type": "number", "unit": "count", "min": 0, "max": 20, "default": 2},
            "glucose": {"label": "Plasma Glucose (2h OGTT)", "type": "number", "unit": "mg/dL", "min": 40, "max": 300, "default": 120},
            "blood_pressure": {"label": "Diastolic Blood Pressure", "type": "number", "unit": "mm Hg", "min": 20, "max": 150, "default": 72},
            "skin_thickness": {"label": "Triceps Skin Fold Thickness", "type": "number", "unit": "mm", "min": 5, "max": 100, "default": 23},
            "insulin": {"label": "2-Hour Serum Insulin", "type": "number", "unit": "mu U/mL", "min": 10, "max": 900, "default": 94},
            "bmi": {"label": "Body Mass Index (BMI)", "type": "number", "unit": "kg/m²", "min": 12, "max": 70, "default": 28.5},
            "diabetes_pedigree": {"label": "Diabetes Pedigree Function", "type": "number", "unit": "score", "min": 0.05, "max": 2.5, "default": 0.45},
            "age": {"label": "Age", "type": "number", "unit": "years", "min": 18, "max": 100, "default": 35},
        },
    ),
    "heart_disease": DiseaseSpec(
        disease_key="heart_disease",
        display_name="Heart Disease Prediction",
        raw_csv_path="ml/data/raw/heart_disease.csv",
        target_column="target",
        numeric_features=["age", "sex", "trestbps", "chol", "fbs", "thalach", "exang", "oldpeak", "ca"],
        categorical_features=["cp", "restecg", "slope", "thal"],
        cleaner_fn=clean_heart_disease,
        use_smote=False,
        feature_descriptions={
            "age": {"label": "Age", "type": "number", "unit": "years", "min": 18, "max": 100, "default": 54},
            "sex": {"label": "Sex", "type": "select", "options": [{"label": "Male", "value": 1}, {"label": "Female", "value": 0}], "default": 1},
            "cp": {"label": "Chest Pain Type", "type": "select", "options": [{"label": "Typical Angina (1)", "value": "1"}, {"label": "Atypical Angina (2)", "value": "2"}, {"label": "Non-Anginal Pain (3)", "value": "3"}, {"label": "Asymptomatic (4)", "value": "4"}], "default": "4"},
            "trestbps": {"label": "Resting Blood Pressure", "type": "number", "unit": "mm Hg", "min": 80, "max": 220, "default": 130},
            "chol": {"label": "Serum Cholesterol", "type": "number", "unit": "mg/dL", "min": 100, "max": 600, "default": 240},
            "fbs": {"label": "Fasting Blood Sugar > 120 mg/dL", "type": "select", "options": [{"label": "No (0)", "value": 0}, {"label": "Yes (1)", "value": 1}], "default": 0},
            "restecg": {"label": "Resting ECG", "type": "select", "options": [{"label": "Normal (0)", "value": "0"}, {"label": "ST-T Abnormality (1)", "value": "1"}, {"label": "LV Hypertrophy (2)", "value": "2"}], "default": "0"},
            "thalach": {"label": "Max Heart Rate Achieved", "type": "number", "unit": "bpm", "min": 60, "max": 220, "default": 150},
            "exang": {"label": "Exercise-Induced Angina", "type": "select", "options": [{"label": "No (0)", "value": 0}, {"label": "Yes (1)", "value": 1}], "default": 0},
            "oldpeak": {"label": "ST Depression (Oldpeak)", "type": "number", "unit": "mm", "min": 0.0, "max": 7.0, "default": 1.0},
            "slope": {"label": "Peak Exercise ST Slope", "type": "select", "options": [{"label": "Upsloping (1)", "value": "1"}, {"label": "Flat (2)", "value": "2"}, {"label": "Downsloping (3)", "value": "3"}], "default": "2"},
            "ca": {"label": "Major Vessels Colored (0-3)", "type": "number", "unit": "vessels", "min": 0, "max": 3, "default": 0},
            "thal": {"label": "Thalassemia", "type": "select", "options": [{"label": "Normal (3)", "value": "3"}, {"label": "Fixed Defect (6)", "value": "6"}, {"label": "Reversible Defect (7)", "value": "7"}], "default": "3"},
        },
    ),
    "stroke": DiseaseSpec(
        disease_key="stroke",
        display_name="Stroke Risk Prediction",
        raw_csv_path="ml/data/raw/stroke.csv",
        target_column="stroke",
        numeric_features=["age", "hypertension", "heart_disease", "avg_glucose_level", "bmi"],
        categorical_features=["gender", "ever_married", "work_type", "Residence_type", "smoking_status"],
        cleaner_fn=clean_stroke,
        use_smote=True,
        feature_descriptions={
            "gender": {"label": "Gender", "type": "select", "options": [{"label": "Male", "value": "Male"}, {"label": "Female", "value": "Female"}, {"label": "Other", "value": "Other"}], "default": "Female"},
            "age": {"label": "Age", "type": "number", "unit": "years", "min": 1, "max": 100, "default": 58},
            "hypertension": {"label": "Hypertension", "type": "select", "options": [{"label": "No (0)", "value": 0}, {"label": "Yes (1)", "value": 1}], "default": 0},
            "heart_disease": {"label": "Prior Heart Disease", "type": "select", "options": [{"label": "No (0)", "value": 0}, {"label": "Yes (1)", "value": 1}], "default": 0},
            "ever_married": {"label": "Ever Married", "type": "select", "options": [{"label": "Yes", "value": "Yes"}, {"label": "No", "value": "No"}], "default": "Yes"},
            "work_type": {"label": "Work Type", "type": "select", "options": [{"label": "Private", "value": "Private"}, {"label": "Self-employed", "value": "Self-employed"}, {"label": "Govt_job", "value": "Govt_job"}, {"label": "children", "value": "children"}, {"label": "Never_worked", "value": "Never_worked"}], "default": "Private"},
            "Residence_type": {"label": "Residence Type", "type": "select", "options": [{"label": "Urban", "value": "Urban"}, {"label": "Rural", "value": "Rural"}], "default": "Urban"},
            "avg_glucose_level": {"label": "Average Glucose Level", "type": "number", "unit": "mg/dL", "min": 50, "max": 300, "default": 105.0},
            "bmi": {"label": "Body Mass Index (BMI)", "type": "number", "unit": "kg/m²", "min": 12, "max": 70, "default": 28.0},
            "smoking_status": {"label": "Smoking Status", "type": "select", "options": [{"label": "never smoked", "value": "never smoked"}, {"label": "formerly smoked", "value": "formerly smoked"}, {"label": "smokes", "value": "smokes"}, {"label": "Unknown", "value": "Unknown"}], "default": "never smoked"},
        },
    ),
    "liver_disease": DiseaseSpec(
        disease_key="liver_disease",
        display_name="Liver Disease Prediction",
        raw_csv_path="ml/data/raw/liver_disease.csv",
        target_column="target",
        numeric_features=[
            "age", "total_bilirubin", "direct_bilirubin", "alkaline_phosphatase",
            "alt_sgpt", "ast_sgot", "total_proteins", "albumin", "ag_ratio",
        ],
        categorical_features=["gender"],
        cleaner_fn=clean_liver_disease,
        use_smote=False,
        feature_descriptions={
            "age": {"label": "Age", "type": "number", "unit": "years", "min": 5, "max": 100, "default": 45},
            "gender": {"label": "Gender", "type": "select", "options": [{"label": "Male", "value": "Male"}, {"label": "Female", "value": "Female"}], "default": "Male"},
            "total_bilirubin": {"label": "Total Bilirubin", "type": "number", "unit": "mg/dL", "min": 0.1, "max": 75.0, "default": 1.1},
            "direct_bilirubin": {"label": "Direct Bilirubin", "type": "number", "unit": "mg/dL", "min": 0.1, "max": 25.0, "default": 0.3},
            "alkaline_phosphatase": {"label": "Alkaline Phosphatase", "type": "number", "unit": "U/L", "min": 40, "max": 2200, "default": 200},
            "alt_sgpt": {"label": "ALT (SGPT)", "type": "number", "unit": "U/L", "min": 5, "max": 2000, "default": 35},
            "ast_sgot": {"label": "AST (SGOT)", "type": "number", "unit": "U/L", "min": 5, "max": 5000, "default": 40},
            "total_proteins": {"label": "Total Proteins", "type": "number", "unit": "g/dL", "min": 2.0, "max": 10.0, "default": 6.8},
            "albumin": {"label": "Albumin", "type": "number", "unit": "g/dL", "min": 0.8, "max": 6.0, "default": 3.5},
            "ag_ratio": {"label": "Albumin / Globulin Ratio", "type": "number", "unit": "ratio", "min": 0.2, "max": 3.0, "default": 1.0},
        },
    ),
    "kidney_disease": DiseaseSpec(
        disease_key="kidney_disease",
        display_name="Chronic Kidney Disease Prediction",
        raw_csv_path="ml/data/raw/kidney_disease.csv",
        target_column="target",
        numeric_features=[
            "age", "bp", "sg", "al", "su", "bgr", "bu", "sc",
            "sod", "pot", "hemo", "pcv", "wbcc", "rbcc",
        ],
        categorical_features=["rbc", "pc", "pcc", "ba", "htn", "dm", "cad", "appet", "pe", "ane"],
        cleaner_fn=clean_kidney_disease,
        use_smote=False,
        feature_descriptions={
            "age": {"label": "Age", "type": "number", "unit": "years", "min": 2, "max": 100, "default": 50},
            "bp": {"label": "Blood Pressure", "type": "number", "unit": "mm Hg", "min": 40, "max": 180, "default": 80},
            "sg": {"label": "Specific Gravity", "type": "number", "unit": "ratio", "min": 1.005, "max": 1.030, "default": 1.020},
            "al": {"label": "Albumin (Urine 0-5)", "type": "number", "unit": "grade", "min": 0, "max": 5, "default": 0},
            "su": {"label": "Sugar (Urine 0-5)", "type": "number", "unit": "grade", "min": 0, "max": 5, "default": 0},
            "rbc": {"label": "Red Blood Cells", "type": "select", "options": [{"label": "normal", "value": "normal"}, {"label": "abnormal", "value": "abnormal"}], "default": "normal"},
            "pc": {"label": "Pus Cell", "type": "select", "options": [{"label": "normal", "value": "normal"}, {"label": "abnormal", "value": "abnormal"}], "default": "normal"},
            "pcc": {"label": "Pus Cell Clumps", "type": "select", "options": [{"label": "notpresent", "value": "notpresent"}, {"label": "present", "value": "present"}], "default": "notpresent"},
            "ba": {"label": "Bacteria", "type": "select", "options": [{"label": "notpresent", "value": "notpresent"}, {"label": "present", "value": "present"}], "default": "notpresent"},
            "bgr": {"label": "Blood Glucose Random", "type": "number", "unit": "mg/dL", "min": 50, "max": 500, "default": 115},
            "bu": {"label": "Blood Urea", "type": "number", "unit": "mg/dL", "min": 5, "max": 400, "default": 32},
            "sc": {"label": "Serum Creatinine", "type": "number", "unit": "mg/dL", "min": 0.3, "max": 25.0, "default": 1.0},
            "sod": {"label": "Sodium", "type": "number", "unit": "mEq/L", "min": 100, "max": 165, "default": 138},
            "pot": {"label": "Potassium", "type": "number", "unit": "mEq/L", "min": 2.0, "max": 10.0, "default": 4.3},
            "hemo": {"label": "Hemoglobin", "type": "number", "unit": "g/dL", "min": 3.0, "max": 18.0, "default": 13.8},
            "pcv": {"label": "Packed Cell Volume", "type": "number", "unit": "%", "min": 10, "max": 55, "default": 42},
            "wbcc": {"label": "White Blood Cell Count", "type": "number", "unit": "cells/cumm", "min": 2000, "max": 26000, "default": 7800},
            "rbcc": {"label": "Red Blood Cell Count", "type": "number", "unit": "millions/cmm", "min": 2.0, "max": 8.0, "default": 4.9},
            "htn": {"label": "Hypertension", "type": "select", "options": [{"label": "no", "value": "no"}, {"label": "yes", "value": "yes"}], "default": "no"},
            "dm": {"label": "Diabetes Mellitus", "type": "select", "options": [{"label": "no", "value": "no"}, {"label": "yes", "value": "yes"}], "default": "no"},
            "cad": {"label": "Coronary Artery Disease", "type": "select", "options": [{"label": "no", "value": "no"}, {"label": "yes", "value": "yes"}], "default": "no"},
            "appet": {"label": "Appetite", "type": "select", "options": [{"label": "good", "value": "good"}, {"label": "poor", "value": "poor"}], "default": "good"},
            "pe": {"label": "Pedal Edema", "type": "select", "options": [{"label": "no", "value": "no"}, {"label": "yes", "value": "yes"}], "default": "no"},
            "ane": {"label": "Anemia", "type": "select", "options": [{"label": "no", "value": "no"}, {"label": "yes", "value": "yes"}], "default": "no"},
        },
    ),
}
