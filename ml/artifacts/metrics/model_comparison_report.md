# Phase 4 & 5: Multi-Disease Model Comparison & Evaluation Report

| Disease | Selected Best Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC | Imbalance Strategy |
|---|---|---:|---:|---:|---:|---:|---|
| Diabetes Prediction | `logistic_regression` | 0.7078 | 0.5672 | 0.7037 | 0.6281 | 0.8080 | Class-weighted loss |
| Heart Disease Prediction | `logistic_regression` | 0.8689 | 0.8125 | 0.9286 | 0.8667 | 0.9578 | Class-weighted loss |
| Stroke Risk Prediction | `logistic_regression` | 0.7495 | 0.1373 | 0.7800 | 0.2335 | 0.8433 | SMOTE (train-fold only) |
| Liver Disease Prediction | `lightgbm` | 0.7105 | 0.7667 | 0.8519 | 0.8070 | 0.7434 | Class-weighted loss |
| Chronic Kidney Disease Prediction | `random_forest` | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 1.0000 | Class-weighted loss |

## Diabetes Prediction (`diabetes`)
- **Split:** {'raw_rows': 768, 'clean_rows': 768, 'duplicates_removed': 0, 'train_rows': 614, 'test_rows': 154, 'train_positive': 214, 'test_positive': 54}

| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |
|---|---:|---:|---:|---:|---:|---:|---:|
| `logistic_regression` | 0.7197 | 0.8490 | 0.7078 | 0.5672 | 0.7037 | 0.6281 | 0.8080 |
| `random_forest` | 0.7288 | 0.8326 | 0.7468 | 0.6154 | 0.7407 | 0.6723 | 0.8235 |
| `xgboost` | 0.6680 | 0.8076 | 0.7338 | 0.6102 | 0.6667 | 0.6372 | 0.8243 |
| `lightgbm` | 0.6262 | 0.7875 | 0.7597 | 0.6491 | 0.6852 | 0.6667 | 0.8220 |

## Heart Disease Prediction (`heart_disease`)
- **Split:** {'raw_rows': 303, 'clean_rows': 303, 'duplicates_removed': 0, 'train_rows': 242, 'test_rows': 61, 'train_positive': 111, 'test_positive': 28}

| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |
|---|---:|---:|---:|---:|---:|---:|---:|
| `logistic_regression` | 0.8190 | 0.9120 | 0.8689 | 0.8125 | 0.9286 | 0.8667 | 0.9578 |
| `random_forest` | 0.7735 | 0.8944 | 0.8852 | 0.8387 | 0.9286 | 0.8814 | 0.9491 |
| `xgboost` | 0.7565 | 0.8641 | 0.8689 | 0.8125 | 0.9286 | 0.8667 | 0.9459 |
| `lightgbm` | 0.7383 | 0.8530 | 0.9180 | 0.8710 | 0.9643 | 0.9153 | 0.9600 |

## Stroke Risk Prediction (`stroke`)
- **Split:** {'raw_rows': 5110, 'clean_rows': 5110, 'duplicates_removed': 0, 'train_rows': 4088, 'test_rows': 1022, 'train_positive': 199, 'test_positive': 50}

| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |
|---|---:|---:|---:|---:|---:|---:|---:|
| `logistic_regression` | 0.7742 | 0.8358 | 0.7495 | 0.1373 | 0.7800 | 0.2335 | 0.8433 |
| `random_forest` | 0.5678 | 0.8023 | 0.7945 | 0.1396 | 0.6200 | 0.2279 | 0.7989 |
| `xgboost` | 0.3221 | 0.8039 | 0.8699 | 0.1327 | 0.3000 | 0.1840 | 0.7909 |
| `lightgbm` | 0.2110 | 0.7981 | 0.9012 | 0.1852 | 0.3000 | 0.2290 | 0.7887 |

## Liver Disease Prediction (`liver_disease`)
- **Split:** {'raw_rows': 583, 'clean_rows': 570, 'duplicates_removed': 13, 'train_rows': 456, 'test_rows': 114, 'train_positive': 325, 'test_positive': 81}

| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |
|---|---:|---:|---:|---:|---:|---:|---:|
| `logistic_regression` | 0.5692 | 0.7172 | 0.7368 | 0.9322 | 0.6790 | 0.7857 | 0.8111 |
| `random_forest` | 0.6677 | 0.7185 | 0.7105 | 0.8429 | 0.7284 | 0.7815 | 0.7946 |
| `xgboost` | 0.7538 | 0.6829 | 0.7018 | 0.7701 | 0.8272 | 0.7976 | 0.7389 |
| `lightgbm` | 0.7415 | 0.6958 | 0.7105 | 0.7667 | 0.8519 | 0.8070 | 0.7434 |

## Chronic Kidney Disease Prediction (`kidney_disease`)
- **Split:** {'raw_rows': 400, 'clean_rows': 400, 'duplicates_removed': 0, 'train_rows': 320, 'test_rows': 80, 'train_positive': 200, 'test_positive': 50}

| Model | CV Recall | CV ROC-AUC | Test Acc | Test Prec | Test Recall | Test F1 | Test AUC |
|---|---:|---:|---:|---:|---:|---:|---:|
| `logistic_regression` | 0.9800 | 0.9998 | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 1.0000 |
| `random_forest` | 0.9950 | 0.9996 | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 1.0000 |
| `xgboost` | 0.9850 | 0.9983 | 1.0000 | 1.0000 | 1.0000 | 1.0000 | 1.0000 |
| `lightgbm` | 0.9900 | 0.9994 | 0.9875 | 1.0000 | 0.9800 | 0.9899 | 1.0000 |
