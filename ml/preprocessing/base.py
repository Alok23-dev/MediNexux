"""Phase 3: Reusable, Leakage-Free Tabular Preprocessing Engine.

Provides deterministic row-level cleaning helpers and train-only scikit-learn
ColumnTransformer builders so imputers, scalers, encoders, and resamplers are
strictly fitted on training data only.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, RobustScaler


class IQRClipper(BaseEstimator, TransformerMixin):
    """Clip extreme numeric outliers using IQR fences fitted on training data only."""

    def __init__(self, factor: float = 3.0) -> None:
        self.factor = factor
        self.lower_bounds_: np.ndarray | None = None
        self.upper_bounds_: np.ndarray | None = None

    def fit(self, X: np.ndarray, y: np.ndarray | None = None) -> "IQRClipper":
        arr = np.asarray(X, dtype=float)
        q1 = np.nanpercentile(arr, 25, axis=0)
        q3 = np.nanpercentile(arr, 75, axis=0)
        iqr = q3 - q1
        self.lower_bounds_ = q1 - self.factor * iqr
        self.upper_bounds_ = q3 + self.factor * iqr
        return self

    def transform(self, X: np.ndarray) -> np.ndarray:
        if self.lower_bounds_ is None or self.upper_bounds_ is None:
            raise RuntimeError("IQRClipper must be fitted before transform().")
        arr = np.asarray(X, dtype=float)
        return np.clip(arr, self.lower_bounds_, self.upper_bounds_)

    def get_feature_names_out(self, input_features: list[str] | None = None) -> np.ndarray:
        if input_features is None:
            raise ValueError("input_features must be provided.")
        return np.asarray(input_features, dtype=object)


@dataclass
class DiseaseSpec:
    """Configuration & deterministic cleaning spec for a single disease dataset."""

    disease_key: str
    display_name: str
    raw_csv_path: str
    target_column: str
    numeric_features: list[str]
    categorical_features: list[str]
    cleaner_fn: Callable[[pd.DataFrame], pd.DataFrame]
    feature_descriptions: dict[str, dict[str, object]] = field(default_factory=dict)
    use_smote: bool = False
    clip_outliers: bool = True


def build_tabular_preprocessor(
    numeric_features: list[str],
    categorical_features: list[str],
    clip_outliers: bool = True,
) -> ColumnTransformer:
    """Construct an unfitted ColumnTransformer for numeric & categorical features."""
    num_steps: list[tuple[str, object]] = [("imputer", SimpleImputer(strategy="median"))]
    if clip_outliers:
        num_steps.append(("clipper", IQRClipper(factor=3.0)))
    num_steps.append(("scaler", RobustScaler()))

    transformers: list[tuple[str, object, list[str]]] = []
    if numeric_features:
        transformers.append(("num", Pipeline(steps=num_steps), numeric_features))
    if categorical_features:
        cat_pipe = Pipeline(
            steps=[
                ("imputer", SimpleImputer(strategy="most_frequent")),
                ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
            ]
        )
        transformers.append(("cat", cat_pipe, categorical_features))

    return ColumnTransformer(transformers=transformers, remainder="drop", verbose_feature_names_out=False)


def clean_and_split_dataset(
    df_raw: pd.DataFrame,
    spec: DiseaseSpec,
    test_size: float = 0.2,
    random_state: int = 42,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, dict[str, int]]:
    """Apply deterministic format cleaning, drop exact duplicates, and stratified-split."""
    df_clean = spec.cleaner_fn(df_raw.copy())
    rows_before_dedup = len(df_clean)
    df_clean = df_clean.drop_duplicates().reset_index(drop=True)
    duplicates_removed = rows_before_dedup - len(df_clean)

    expected_cols = spec.numeric_features + spec.categorical_features
    missing_cols = [c for c in expected_cols if c not in df_clean.columns]
    if missing_cols:
        raise KeyError(f"[{spec.disease_key}] Missing expected columns after cleaning: {missing_cols}")

    X = df_clean[expected_cols].copy()
    y = df_clean[spec.target_column].astype(int).copy()

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, stratify=y, random_state=random_state
    )

    stats = {
        "raw_rows": int(len(df_raw)),
        "clean_rows": int(len(df_clean)),
        "duplicates_removed": int(duplicates_removed),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "train_positive": int(y_train.sum()),
        "test_positive": int(y_test.sum()),
    }
    return X_train, X_test, y_train, y_test, stats
