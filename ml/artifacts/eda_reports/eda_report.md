# Phase 2: Exploratory Data Analysis (EDA) Report

| Disease | Dataset | Rows | Predictors | Positive (%) | Imbalance Ratio | Duplicates | Missing Cols |
|---|---|---:|---:|---:|---:|---:|---:|
| Diabetes Prediction | Pima Indians Diabetes Dataset | 768 | 8 | 34.9% (268/768) | 1.87:1 | 0 | 0 |
| Heart Disease Prediction | UCI Heart Disease Dataset (Cleveland) | 303 | 13 | 45.87% (139/303) | 1.18:1 | 0 | 2 |
| Stroke Risk Prediction | Stroke Prediction Dataset | 5110 | 10 | 4.87% (249/5110) | 19.52:1 | 0 | 1 |
| Liver Disease Prediction | Indian Liver Patient Dataset (ILPD) | 583 | 10 | 71.36% (416/583) | 2.49:1 | 13 | 1 |
| Chronic Kidney Disease Prediction | UCI Chronic Kidney Disease Dataset | 400 | 24 | 62.5% (250/400) | 1.67:1 | 0 | 24 |

## Diabetes Prediction (`diabetes`)
- **Numeric features (8):** preg, plas, pres, skin, insu, mass, pedi, age
- **Categorical features (0):** None
- **Explicit NaN counts:** `{}`
- **Physiological zero counts:** `{"plas": 5, "pres": 35, "skin": 227, "insu": 374, "mass": 11}`

| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |
|---|---:|---:|---:|---:|---|---|---:|---:|
| `preg` | 768 | 3.845 | 3.37 | 3.0 | [1.0, 6.0] | 0.0–17.0 | 0.902 | 4 |
| `plas` | 763 | 121.687 | 30.536 | 117.0 | [99.0, 141.0] | 44.0–199.0 | 0.531 | 0 |
| `pres` | 733 | 72.405 | 12.382 | 72.0 | [64.0, 80.0] | 24.0–122.0 | 0.134 | 14 |
| `skin` | 541 | 29.153 | 10.477 | 29.0 | [22.0, 36.0] | 7.0–99.0 | 0.691 | 3 |
| `insu` | 394 | 155.548 | 118.776 | 125.0 | [76.25, 190.0] | 14.0–846.0 | 2.166 | 24 |
| `mass` | 757 | 32.457 | 6.925 | 32.3 | [27.5, 36.6] | 18.2–67.1 | 0.594 | 8 |
| `pedi` | 768 | 0.472 | 0.331 | 0.372 | [0.244, 0.626] | 0.078–2.42 | 1.92 | 29 |
| `age` | 768 | 33.241 | 11.76 | 29.0 | [24.0, 41.0] | 21.0–81.0 | 1.13 | 9 |

## Heart Disease Prediction (`heart_disease`)
- **Numeric features (13):** age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal
- **Categorical features (0):** None
- **Explicit NaN counts:** `{"ca": 4, "thal": 2}`
- **Physiological zero counts:** `{}`

| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |
|---|---:|---:|---:|---:|---|---|---:|---:|
| `age` | 303 | 54.439 | 9.039 | 56.0 | [48.0, 61.0] | 29.0–77.0 | -0.209 | 0 |
| `sex` | 303 | 0.68 | 0.467 | 1.0 | [0.0, 1.0] | 0.0–1.0 | -0.775 | 0 |
| `cp` | 303 | 3.158 | 0.96 | 3.0 | [3.0, 4.0] | 1.0–4.0 | -0.842 | 23 |
| `trestbps` | 303 | 131.69 | 17.6 | 130.0 | [120.0, 140.0] | 94.0–200.0 | 0.706 | 9 |
| `chol` | 303 | 246.693 | 51.777 | 241.0 | [211.0, 275.0] | 126.0–564.0 | 1.136 | 5 |
| `fbs` | 303 | 0.149 | 0.356 | 0.0 | [0.0, 0.0] | 0.0–1.0 | 1.987 | 45 |
| `restecg` | 303 | 0.99 | 0.995 | 1.0 | [0.0, 2.0] | 0.0–2.0 | 0.02 | 0 |
| `thalach` | 303 | 149.607 | 22.875 | 153.0 | [133.5, 166.0] | 71.0–202.0 | -0.537 | 1 |
| `exang` | 303 | 0.327 | 0.47 | 0.0 | [0.0, 1.0] | 0.0–1.0 | 0.743 | 0 |
| `oldpeak` | 303 | 1.04 | 1.161 | 0.8 | [0.0, 1.6] | 0.0–6.2 | 1.27 | 5 |
| `slope` | 303 | 1.601 | 0.616 | 2.0 | [1.0, 2.0] | 1.0–3.0 | 0.508 | 0 |
| `ca` | 299 | 0.672 | 0.937 | 0.0 | [0.0, 1.0] | 0.0–3.0 | 1.189 | 20 |
| `thal` | 301 | 4.734 | 1.94 | 3.0 | [3.0, 7.0] | 3.0–7.0 | 0.244 | 0 |

## Stroke Risk Prediction (`stroke`)
- **Numeric features (5):** age, hypertension, heart_disease, avg_glucose_level, bmi
- **Categorical features (5):** gender, ever_married, work_type, Residence_type, smoking_status
- **Explicit NaN counts:** `{"bmi": 201}`
- **Physiological zero counts:** `{}`

| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |
|---|---:|---:|---:|---:|---|---|---:|---:|
| `age` | 5110 | 43.227 | 22.613 | 45.0 | [25.0, 61.0] | 0.08–82.0 | -0.137 | 0 |
| `hypertension` | 5110 | 0.097 | 0.297 | 0.0 | [0.0, 0.0] | 0.0–1.0 | 2.715 | 498 |
| `heart_disease` | 5110 | 0.054 | 0.226 | 0.0 | [0.0, 0.0] | 0.0–1.0 | 3.947 | 276 |
| `avg_glucose_level` | 5110 | 106.148 | 45.284 | 91.885 | [77.245, 114.09] | 55.12–271.74 | 1.572 | 627 |
| `bmi` | 4909 | 28.893 | 7.854 | 28.1 | [23.5, 33.1] | 10.3–97.6 | 1.055 | 110 |

## Liver Disease Prediction (`liver_disease`)
- **Numeric features (9):** Age, TB, DB, Alkphos, Sgpt, Sgot, TP, ALB, A/G Ratio
- **Categorical features (1):** Gender
- **Explicit NaN counts:** `{"A/G Ratio": 4}`
- **Physiological zero counts:** `{}`

| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |
|---|---:|---:|---:|---:|---|---|---:|---:|
| `Age` | 583 | 44.746 | 16.19 | 45.0 | [33.0, 58.0] | 4.0–90.0 | -0.029 | 0 |
| `TB` | 583 | 3.299 | 6.21 | 1.0 | [0.8, 2.6] | 0.4–75.0 | 4.907 | 84 |
| `DB` | 583 | 1.486 | 2.808 | 0.3 | [0.2, 1.3] | 0.1–19.7 | 3.212 | 81 |
| `Alkphos` | 583 | 290.576 | 242.938 | 208.0 | [175.5, 298.0] | 63.0–2110.0 | 3.765 | 69 |
| `Sgpt` | 583 | 80.714 | 182.62 | 35.0 | [23.0, 60.5] | 10.0–2000.0 | 6.549 | 73 |
| `Sgot` | 583 | 109.911 | 288.919 | 42.0 | [25.0, 87.0] | 10.0–4929.0 | 10.546 | 66 |
| `TP` | 583 | 6.483 | 1.085 | 6.6 | [5.8, 7.2] | 2.7–9.6 | -0.286 | 8 |
| `ALB` | 583 | 3.142 | 0.796 | 3.1 | [2.6, 3.8] | 0.9–5.5 | -0.044 | 0 |
| `A/G Ratio` | 579 | 0.947 | 0.32 | 0.93 | [0.7, 1.1] | 0.3–2.8 | 0.992 | 10 |

## Chronic Kidney Disease Prediction (`kidney_disease`)
- **Numeric features (14):** age, bp, sg, al, su, bgr, bu, sc, sod, pot, hemo, pcv, wbcc, rbcc
- **Categorical features (10):** rbc, pc, pcc, ba, htn, dm, cad, appet, pe, ane
- **Explicit NaN counts:** `{"age": 9, "bp": 12, "sg": 47, "al": 46, "su": 49, "rbc": 152, "pc": 65, "pcc": 4, "ba": 4, "bgr": 44, "bu": 19, "sc": 17, "sod": 87, "pot": 88, "hemo": 52, "pcv": 71, "wbcc": 106, "rbcc": 131, "htn": 2, "dm": 2, "cad": 2, "appet": 1, "pe": 1, "ane": 1}`
- **Physiological zero counts:** `{}`

| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |
|---|---:|---:|---:|---:|---|---|---:|---:|
| `age` | 391 | 51.483 | 17.17 | 55.0 | [42.0, 64.5] | 2.0–90.0 | -0.668 | 10 |
| `bp` | 388 | 76.469 | 13.684 | 80.0 | [70.0, 80.0] | 50.0–180.0 | 1.605 | 36 |
| `sg` | 353 | 1.017 | 0.006 | 1.02 | [1.01, 1.02] | 1.005–1.025 | -0.172 | 0 |
| `al` | 354 | 1.017 | 1.353 | 0.0 | [0.0, 2.0] | 0.0–5.0 | 0.998 | 0 |
| `su` | 351 | 0.45 | 1.099 | 0.0 | [0.0, 0.0] | 0.0–5.0 | 2.464 | 61 |
| `bgr` | 356 | 148.037 | 79.282 | 121.0 | [99.0, 163.0] | 22.0–490.0 | 2.011 | 34 |
| `bu` | 381 | 57.426 | 50.503 | 42.0 | [27.0, 66.0] | 1.5–391.0 | 2.634 | 38 |
| `sc` | 383 | 3.072 | 5.741 | 1.3 | [0.9, 2.8] | 0.4–76.0 | 7.51 | 51 |
| `sod` | 313 | 137.529 | 10.409 | 138.0 | [135.0, 142.0] | 4.5–163.0 | -6.997 | 16 |
| `pot` | 312 | 4.627 | 3.194 | 4.4 | [3.8, 4.9] | 2.5–47.0 | 11.583 | 4 |
| `hemo` | 348 | 12.526 | 2.913 | 12.65 | [10.3, 15.0] | 3.1–17.8 | -0.335 | 1 |
| `pcv` | 329 | 38.884 | 8.99 | 40.0 | [32.0, 45.0] | 9.0–54.0 | -0.434 | 1 |
| `wbcc` | 294 | 8406.122 | 2944.474 | 8000.0 | [6500.0, 9800.0] | 2200.0–26400.0 | 1.622 | 10 |
| `rbcc` | 269 | 4.707 | 1.025 | 4.8 | [3.9, 5.4] | 2.1–8.0 | -0.183 | 1 |
