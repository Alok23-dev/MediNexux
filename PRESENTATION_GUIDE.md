# College Project Presentation Guide

## 1-Click Start
Double-click **`start_project.bat`** in this folder. It will automatically:
1. Start the **FastAPI Backend** (`http://localhost:8000`)
2. Start the **React Frontend** (`http://localhost:5173`)
3. Open the app directly in your browser (no login/signup required!).

*(To stop the project later, just close the two terminal windows that opened.)*

---

## Live Demo Flow (For Teacher Presentation)

1. **Project Overview (`/overview` — Landing Page)**
   - Shows the project title, **4-Step AI Pipeline** (Clinical Input -> BioBERT + ML -> Ensemble Prediction -> SHAP/LIME XAI), **1-Click Module Cards**, and all **5 Supported Disease Modules** with live ROC-AUC & Accuracy scores.

2. **Disease Prediction (`/predict`)**
   - Select any combination of the **5 disease modules** (Diabetes, Heart Disease, Stroke, Liver Disease, Chronic Kidney Disease).
   - Click **"Load High-Risk Demo"** (or **"Load Healthy Demo"**) to auto-fill clinical biomarkers + symptoms + medical notes.
   - Click **"Generate Risk Predictions & Explanations"** to show:
     - **Risk Score & Category** (Low / Moderate / High)
     - **Multimodal Fusion** (Tabular ML + BioBERT clinical text embeddings)
     - **Explainable AI (SHAP + LIME)** feature-level charts
     - **"Print / Save PDF Report"** button for exporting clinical reports.

3. **Patient Section (`/dashboard`)**
   - Dedicated patient portal showing Patient Profile, Medical History, Risk Overview Chart, Assessment History, and Doctor Observations.

4. **Doctor Section (`/doctor`)**
   - Dedicated doctor portal for inspecting patient records, reviewing SHAP/LIME explanations, and writing clinical observations & follow-up recommendations.

5. **Model Analytics (`/analytics`)**
   - Dataset prevalence, live risk distribution, model comparison charts (XGBoost, LightGBM, Random Forest, Logistic Regression), and global SHAP feature importance.
