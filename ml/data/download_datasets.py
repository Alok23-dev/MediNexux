"""Phase 2: Public Healthcare Dataset Collection & Verification.

Downloads the 5 real public healthcare datasets into `ml/data/raw/` and records
source provenance and basic shape/column diagnostics in `dataset_provenance.json`.
"""

from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import openml
import pandas as pd
import requests
from ucimlrepo import fetch_ucirepo

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

RAW_DIR = Path(__file__).resolve().parent / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OPENML_CACHE_DIR = Path(__file__).resolve().parent / ".openml_cache"
OPENML_CACHE_DIR.mkdir(parents=True, exist_ok=True)
openml.config.set_root_cache_directory(str(OPENML_CACHE_DIR))


def _download_csv_from_urls(urls: list[str], read_kwargs: dict[str, Any] | None = None) -> tuple[pd.DataFrame, str]:
    """Try downloading a CSV from a prioritized list of verified public URLs."""
    read_kwargs = read_kwargs or {}
    last_err: Exception | None = None
    for url in urls:
        try:
            resp = requests.get(url, timeout=30)
            resp.raise_for_status()
            from io import StringIO

            df = pd.read_csv(StringIO(resp.text), **read_kwargs)
            if len(df) > 0:
                return df, url
        except Exception as exc:  # pragma: no cover - network fallback
            last_err = exc
            logger.warning("URL failed (%s): %s", url, exc)
    raise RuntimeError(f"All dataset URLs failed: {urls}") from last_err


def download_diabetes() -> dict[str, Any]:
    """Download Pima Indians Diabetes Dataset (OpenML ID 37 / UCI mirror)."""
    out_path = RAW_DIR / "diabetes.csv"
    try:
        ds = openml.datasets.get_dataset(37, download_data=True, download_qualities=False)
        X, y, _, _ = ds.get_data(target=ds.default_target_attribute)
        df = X.copy()
        df["Outcome"] = y.map({"tested_positive": 1, "tested_negative": 0}).astype(int)
        source = "OpenML dataset ID 37 (Pima Indians Diabetes / NIDDK)"
    except Exception as exc:
        logger.warning("OpenML diabetes fetch failed (%s); falling back to public CSV mirror.", exc)
        cols = [
            "Pregnancies",
            "Glucose",
            "BloodPressure",
            "SkinThickness",
            "Insulin",
            "BMI",
            "DiabetesPedigreeFunction",
            "Age",
            "Outcome",
        ]
        df, source = _download_csv_from_urls(
            [
                "https://raw.githubusercontent.com/jbrownlee/Datasets/master/pima-indians-diabetes.data.csv",
            ],
            read_kwargs={"names": cols, "header": None},
        )
    df.to_csv(out_path, index=False)
    return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}


def download_heart_disease() -> dict[str, Any]:
    """Download UCI Heart Disease Dataset (Cleveland, ID 45)."""
    out_path = RAW_DIR / "heart_disease.csv"
    try:
        heart = fetch_ucirepo(id=45)
        df = heart.data.features.copy()
        raw_target = heart.data.targets.iloc[:, 0]
        df["target"] = (pd.to_numeric(raw_target, errors="coerce") > 0).astype(int)
        source = "UCI Machine Learning Repository ID 45 (Heart Disease - Cleveland)"
    except Exception as exc:
        logger.warning("ucimlrepo heart fetch failed (%s); falling back to UCI archive URL.", exc)
        cols = [
            "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg",
            "thalach", "exang", "oldpeak", "slope", "ca", "thal", "num",
        ]
        df, source = _download_csv_from_urls(
            ["https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"],
            read_kwargs={"names": cols, "header": None, "na_values": "?"},
        )
        df["target"] = (pd.to_numeric(df.pop("num"), errors="coerce") > 0).astype(int)
    df.to_csv(out_path, index=False)
    return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}


def download_stroke() -> dict[str, Any]:
    """Download Stroke Prediction Dataset."""
    out_path = RAW_DIR / "stroke.csv"
    try:
        df, source = _download_csv_from_urls(
            [
                "https://raw.githubusercontent.com/chandanverma07/DataSets/master/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/georgemelrose/Patient-Level-Stroke-Prediction-Models/main/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/georgemelrose/Patient-Level-Stroke-Prediction-Models/main/data/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/NIRMAL1508/STROKE-DISEASE-PREDICTION/main/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/Aduomas/stroke_prediction/main/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/Aduomas/stroke_prediction/master/healthcare-dataset-stroke-data.csv",
                "https://raw.githubusercontent.com/Aduomas/stroke_prediction/main/data/healthcare-dataset-stroke-data.csv",
            ]
        )
    except Exception as exc:
        logger.warning("Direct stroke CSV mirrors failed (%s); querying GitHub/OpenML.", exc)
        # Fallback to GitHub code/repo search or OpenML full listing
        resp = requests.get(
            "https://api.github.com/search/repositories?q=healthcare-dataset-stroke-data+in:readme,description&per_page=5",
            timeout=20,
        )
        if resp.ok:
            for item in resp.json().get("items", []):
                full_name = item["full_name"]
                branch = item.get("default_branch", "main")
                for candidate in [
                    f"https://raw.githubusercontent.com/{full_name}/{branch}/healthcare-dataset-stroke-data.csv",
                    f"https://raw.githubusercontent.com/{full_name}/{branch}/data/healthcare-dataset-stroke-data.csv",
                    f"https://raw.githubusercontent.com/{full_name}/{branch}/dataset/healthcare-dataset-stroke-data.csv",
                ]:
                    try:
                        df, source = _download_csv_from_urls([candidate])
                        df.to_csv(out_path, index=False)
                        return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}
                    except Exception:
                        pass
        raise RuntimeError("Could not locate Stroke Prediction Dataset on mirrors or GitHub.") from exc
    df.to_csv(out_path, index=False)
    return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}


def download_liver_disease() -> dict[str, Any]:
    """Download Indian Liver Patient Dataset (UCI ID 225)."""
    out_path = RAW_DIR / "liver_disease.csv"
    try:
        ilpd = fetch_ucirepo(id=225)
        df = ilpd.data.features.copy()
        raw_target = pd.to_numeric(ilpd.data.targets.iloc[:, 0], errors="coerce")
        # UCI ILPD: 1 = liver patient, 2 = non liver patient -> normalize to 1/0
        df["target"] = raw_target.map({1: 1, 2: 0}).astype(int)
        source = "UCI Machine Learning Repository ID 225 (Indian Liver Patient Dataset)"
    except Exception as exc:
        logger.warning("ucimlrepo ILPD fetch failed (%s); falling back to OpenML ID 1480.", exc)
        ds = openml.datasets.get_dataset(1480, download_data=True, download_qualities=False)
        X, y, _, _ = ds.get_data(target=ds.default_target_attribute)
        df = X.copy()
        y_num = pd.to_numeric(y.astype(str), errors="coerce")
        df["target"] = y_num.map({1: 1, 2: 0}).astype(int)
        source = "OpenML dataset ID 1480 (ILPD)"
    df.to_csv(out_path, index=False)
    return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}


def download_kidney_disease() -> dict[str, Any]:
    """Download UCI Chronic Kidney Disease Dataset (UCI ID 336)."""
    out_path = RAW_DIR / "kidney_disease.csv"
    try:
        ckd = fetch_ucirepo(id=336)
        df = ckd.data.features.copy()
        raw_target = ckd.data.targets.iloc[:, 0].astype(str).str.strip().str.lower()
        df["target"] = raw_target.map({"ckd": 1, "notckd": 0})
        if df["target"].isna().any():
            raise ValueError(f"Unexpected CKD target labels: {raw_target.unique().tolist()}")
        df["target"] = df["target"].astype(int)
        source = "UCI Machine Learning Repository ID 336 (Chronic Kidney Disease)"
    except Exception as exc:
        logger.warning("ucimlrepo CKD fetch failed (%s); falling back to public CSV mirror.", exc)
        df, source = _download_csv_from_urls(
            [
                "https://raw.githubusercontent.com/mansoordaku/ckdisease/master/kidney_disease.csv",
                "https://raw.githubusercontent.com/ArjunAnilPillai/Chronic-Kidney-Disease-dataset/master/kidney_disease.csv",
            ]
        )
        if "classification" in df.columns:
            raw_target = df.pop("classification").astype(str).str.strip().str.lower()
            df["target"] = raw_target.map({"ckd": 1, "notckd": 0}).astype(int)
        if "id" in df.columns:
            df = df.drop(columns=["id"])
    df.to_csv(out_path, index=False)
    return {"file": str(out_path), "source": source, "rows": len(df), "columns": list(df.columns)}


def download_all() -> dict[str, Any]:
    """Download all 5 datasets and save provenance metadata."""
    tasks = {
        "diabetes": download_diabetes,
        "heart_disease": download_heart_disease,
        "stroke": download_stroke,
        "liver_disease": download_liver_disease,
        "kidney_disease": download_kidney_disease,
    }
    provenance: dict[str, Any] = {
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
        "datasets": {},
    }
    for key, fn in tasks.items():
        logger.info("Downloading dataset for '%s'...", key)
        info = fn()
        provenance["datasets"][key] = info
        logger.info("Saved %s (%d rows, %d cols) from %s", key, info["rows"], len(info["columns"]), info["source"])

    prov_path = RAW_DIR / "dataset_provenance.json"
    prov_path.write_text(json.dumps(provenance, indent=2), encoding="utf-8")
    logger.info("Dataset provenance saved to %s", prov_path)
    return provenance


if __name__ == "__main__":
    download_all()
