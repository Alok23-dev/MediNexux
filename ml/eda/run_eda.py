"""Phase 2: Comprehensive Exploratory Data Analysis (EDA) for All Disease Datasets.

Inspects every dataset in `ml/config/diseases.yaml` independently, computes
shape, missing values (explicit NaNs & physiological zeros), duplicates, class
imbalance, numerical summary statistics (mean, std, median, quartiles, skewness,
IQR outlier counts), categorical target rates, and generates publication-ready
EDA visualizations + JSON/Markdown reports in `ml/artifacts/eda_reports/`.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import yaml

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CONFIG_PATH = PROJECT_ROOT / "ml" / "config" / "diseases.yaml"
EDA_OUT_DIR = PROJECT_ROOT / "ml" / "artifacts" / "eda_reports"
EDA_OUT_DIR.mkdir(parents=True, exist_ok=True)

PHYSIOLOGICAL_ZERO_COLS = {
    "diabetes": ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI", "plas", "pres", "skin", "insu", "mass"],
}


def load_disease_config() -> dict[str, Any]:
    """Load the disease registry YAML."""
    with CONFIG_PATH.open("r", encoding="utf-8") as fh:
        return yaml.safe_load(fh)["diseases"]


def _clean_whitespace_markers(df: pd.DataFrame) -> pd.DataFrame:
    """Strip string whitespace and convert common missing string tokens to NaN for inspection."""
    out = df.copy()
    for col in out.select_dtypes(include=["object", "string"]).columns:
        out[col] = out[col].astype(str).str.strip()
        out[col] = out[col].replace({"?": np.nan, "nan": np.nan, "None": np.nan, "N/A": np.nan, "": np.nan})
    return out


def _compute_numeric_stats(df: pd.DataFrame, numeric_cols: list[str], disease_key: str) -> dict[str, dict[str, Any]]:
    """Compute real descriptive stats, skewness, and 1.5*IQR outlier counts."""
    stats: dict[str, dict[str, Any]] = {}
    zero_cols = set(PHYSIOLOGICAL_ZERO_COLS.get(disease_key, []))
    for col in numeric_cols:
        series = pd.to_numeric(df[col], errors="coerce")
        if col in zero_cols:
            series_valid = series.replace(0, np.nan).dropna()
        else:
            series_valid = series.dropna()
        if series_valid.empty:
            continue
        q1 = float(series_valid.quantile(0.25))
        median = float(series_valid.median())
        q3 = float(series_valid.quantile(0.75))
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        outliers = int(((series_valid < lower) | (series_valid > upper)).sum())
        stats[col] = {
            "count_valid": int(series_valid.shape[0]),
            "mean": round(float(series_valid.mean()), 3),
            "std": round(float(series_valid.std(ddof=1)) if len(series_valid) > 1 else 0.0, 3),
            "min": round(float(series_valid.min()), 3),
            "q25": round(q1, 3),
            "median": round(median, 3),
            "q75": round(q3, 3),
            "max": round(float(series_valid.max()), 3),
            "skewness": round(float(series_valid.skew()) if len(series_valid) > 2 else 0.0, 3),
            "iqr_outliers_1_5x": outliers,
        }
    return stats


def analyze_dataset(disease_key: str, cfg: dict[str, Any]) -> dict[str, Any]:
    """Run full EDA and plot generation for a single disease dataset."""
    raw_path = PROJECT_ROOT / cfg["raw_file"]
    if not raw_path.exists():
        raise FileNotFoundError(f"Raw dataset missing for {disease_key}: {raw_path}")

    df_raw = pd.read_csv(raw_path)
    df = _clean_whitespace_markers(df_raw)
    target_col = cfg["target_column"]

    # Coerce string-encoded numeric columns (e.g., UCI CKD pcv/wbcc/rbcc) before typing
    for col in df.columns:
        if col != target_col and df[col].dtype == object:
            non_null = df[col].dropna()
            if not non_null.empty:
                coerced = pd.to_numeric(non_null, errors="coerce")
                if coerced.notna().mean() > 0.8:
                    df[col] = pd.to_numeric(df[col], errors="coerce")

    disease_dir = EDA_OUT_DIR / disease_key
    disease_dir.mkdir(parents=True, exist_ok=True)

    # Target distribution
    target_counts = df[target_col].value_counts(dropna=False).to_dict()
    total_rows = int(len(df))
    pos_count = int(target_counts.get(1, 0))
    neg_count = int(target_counts.get(0, 0))
    pos_rate = round((pos_count / total_rows) * 100, 2) if total_rows else 0.0
    imbalance_ratio = round(max(pos_count, neg_count) / max(1, min(pos_count, neg_count)), 2)

    # Missingness (and physiological zeros for diabetes)
    missing_counts = {col: int(cnt) for col, cnt in df.isna().sum().items() if cnt > 0}
    zero_as_missing: dict[str, int] = {}
    for col in PHYSIOLOGICAL_ZERO_COLS.get(disease_key, []):
        if col in df.columns:
            zero_cnt = int((pd.to_numeric(df[col], errors="coerce") == 0).sum())
            if zero_cnt > 0:
                zero_as_missing[col] = zero_cnt

    duplicate_rows = int(df.duplicated().sum())
    feature_df = df.drop(columns=[target_col])
    numeric_cols = [c for c in feature_df.select_dtypes(include=[np.number]).columns if c != "id"]
    categorical_cols = [c for c in feature_df.columns if c not in numeric_cols and c != "id"]

    numeric_stats = _compute_numeric_stats(df, numeric_cols, disease_key)

    # Categorical summary & target positive rates
    categorical_summary: dict[str, dict[str, Any]] = {}
    for col in categorical_cols:
        vc = df[col].fillna("MISSING").value_counts()
        pos_by_cat = (
            df.assign(_cat=df[col].fillna("MISSING"))
            .groupby("_cat")[target_col]
            .mean()
            .round(4)
            .to_dict()
        )
        categorical_summary[col] = {
            "unique_values": int(df[col].nunique(dropna=True)),
            "counts": {str(k): int(v) for k, v in vc.items()},
            "positive_rate_by_category": {str(k): float(v) for k, v in pos_by_cat.items()},
        }

    # Plot 1: Class Distribution
    fig, ax = plt.subplots(figsize=(6, 4))
    counts_series = df[target_col].value_counts().sort_index()
    sns.barplot(
        x=counts_series.index.astype(str),
        y=counts_series.values,
        hue=counts_series.index.astype(str),
        palette=["#0ea5e9", "#ef4444"],
        legend=False,
        ax=ax,
    )
    ax.set_title(f"{cfg['display_name']} — Class Distribution (n={total_rows})")
    ax.set_xlabel(f"Target ({target_col}: 0=Negative, 1=Positive)")
    ax.set_ylabel("Count")
    for idx, val in enumerate(counts_series.values):
        ax.text(idx, val + max(counts_series.values) * 0.015, str(val), ha="center", fontweight="bold")
    fig.tight_layout()
    fig.savefig(disease_dir / "class_distribution.png", dpi=150)
    plt.close(fig)

    # Plot 2: Missing Values (including physiological zeros if applicable)
    combined_missing = df.isna().sum().to_dict()
    for col, zcnt in zero_as_missing.items():
        combined_missing[f"{col} (zero)"] = zcnt
    missing_series = pd.Series(combined_missing).sort_values(ascending=False)
    missing_nonzero = missing_series[missing_series > 0]
    fig, ax = plt.subplots(figsize=(7, 4))
    if not missing_nonzero.empty:
        sns.barplot(x=missing_nonzero.values, y=missing_nonzero.index, color="#f59e0b", ax=ax)
        ax.set_title(f"{cfg['display_name']} — Missing / Invalid Values")
        ax.set_xlabel("Missing Count")
    else:
        ax.text(0.5, 0.5, "No Missing Values Detected", ha="center", va="center", fontsize=12)
        ax.set_axis_off()
        ax.set_title(f"{cfg['display_name']} — Missing Values")
    fig.tight_layout()
    fig.savefig(disease_dir / "missing_values.png", dpi=150)
    plt.close(fig)

    # Plot 3: Numeric Correlation Heatmap
    num_for_corr = df[numeric_cols + [target_col]].select_dtypes(include=[np.number])
    fig, ax = plt.subplots(figsize=(9, 7))
    if num_for_corr.shape[1] >= 2:
        corr = num_for_corr.corr()
        sns.heatmap(corr, annot=num_for_corr.shape[1] <= 14, fmt=".2f", cmap="coolwarm", center=0, ax=ax)
        ax.set_title(f"{cfg['display_name']} — Feature Correlation Heatmap")
    else:
        ax.text(0.5, 0.5, "Insufficient numeric columns for correlation", ha="center", va="center")
        ax.set_axis_off()
    fig.tight_layout()
    fig.savefig(disease_dir / "correlation_heatmap.png", dpi=150)
    plt.close(fig)

    # Plot 4: Key Feature Distributions by Target Class (up to top 6 correlated numeric features)
    top_num_cols = numeric_cols[:6]
    if target_col in num_for_corr.columns and len(numeric_cols) > 1:
        target_corr = num_for_corr.corr()[target_col].drop(labels=[target_col], errors="ignore").abs().sort_values(ascending=False)
        top_num_cols = [c for c in target_corr.index if c in numeric_cols][:6]

    if top_num_cols:
        ncols = 3
        nrows = int(np.ceil(len(top_num_cols) / ncols))
        fig, axes = plt.subplots(nrows, ncols, figsize=(13, 3.8 * nrows))
        axes_flat = np.atleast_1d(axes).ravel()
        for i, col in enumerate(top_num_cols):
            plot_df = df[[col, target_col]].dropna()
            sns.kdeplot(
                data=plot_df,
                x=col,
                hue=target_col,
                common_norm=False,
                fill=True,
                alpha=0.35,
                palette=["#0ea5e9", "#ef4444"],
                ax=axes_flat[i],
                warn_singular=False,
            )
            axes_flat[i].set_title(col)
        for j in range(len(top_num_cols), len(axes_flat)):
            axes_flat[j].set_axis_off()
        fig.suptitle(f"{cfg['display_name']} — Top Feature Distributions by Target", y=1.01, fontsize=13)
        fig.tight_layout()
        fig.savefig(disease_dir / "feature_distributions.png", dpi=140, bbox_inches="tight")
        plt.close(fig)

        # Plot 5: Standardized Boxplots for Outlier Inspection
        norm_df = (df[top_num_cols] - df[top_num_cols].median()) / (df[top_num_cols].std().replace(0, 1))
        melted = norm_df.melt(var_name="Feature", value_name="Z-Score")
        fig, ax = plt.subplots(figsize=(9, 4.5))
        sns.boxplot(data=melted, x="Feature", y="Z-Score", color="#38bdf8", ax=ax)
        ax.set_title(f"{cfg['display_name']} — Standardized Outlier Inspection (Top Features)")
        ax.tick_params(axis="x", rotation=25)
        fig.tight_layout()
        fig.savefig(disease_dir / "outlier_boxplots.png", dpi=140)
        plt.close(fig)

    # Plot 6: Categorical Risk Rate Breakdown (if categorical columns exist)
    plots_dict = {
        "class_distribution": f"ml/artifacts/eda_reports/{disease_key}/class_distribution.png",
        "missing_values": f"ml/artifacts/eda_reports/{disease_key}/missing_values.png",
        "correlation_heatmap": f"ml/artifacts/eda_reports/{disease_key}/correlation_heatmap.png",
        "feature_distributions": f"ml/artifacts/eda_reports/{disease_key}/feature_distributions.png",
        "outlier_boxplots": f"ml/artifacts/eda_reports/{disease_key}/outlier_boxplots.png",
    }
    if categorical_cols:
        cat_show = categorical_cols[:4]
        fig, axes = plt.subplots(1, len(cat_show), figsize=(4.2 * len(cat_show), 3.8))
        axes_cat = np.atleast_1d(axes).ravel()
        for idx, c_col in enumerate(cat_show):
            rates = pd.Series(categorical_summary[c_col]["positive_rate_by_category"]).sort_values(ascending=False)
            sns.barplot(x=rates.index, y=rates.values * 100, color="#6366f1", ax=axes_cat[idx])
            axes_cat[idx].set_title(f"{c_col} (% Positive)")
            axes_cat[idx].set_ylabel("Positive %")
            axes_cat[idx].tick_params(axis="x", rotation=30)
        fig.tight_layout()
        fig.savefig(disease_dir / "categorical_target_rates.png", dpi=140)
        plt.close(fig)
        plots_dict["categorical_target_rates"] = f"ml/artifacts/eda_reports/{disease_key}/categorical_target_rates.png"

    return {
        "disease_key": disease_key,
        "display_name": cfg["display_name"],
        "dataset_name": cfg["dataset_name"],
        "rows": total_rows,
        "feature_count": int(len(numeric_cols) + len(categorical_cols)),
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols,
        "target_column": target_col,
        "class_counts": {"negative_0": neg_count, "positive_1": pos_count},
        "positive_rate_pct": pos_rate,
        "imbalance_ratio": imbalance_ratio,
        "missing_values": missing_counts,
        "physiological_zero_counts": zero_as_missing,
        "duplicate_rows": duplicate_rows,
        "numeric_statistics": numeric_stats,
        "categorical_summary": categorical_summary,
        "plots": plots_dict,
    }


def run_all_eda() -> dict[str, Any]:
    """Run EDA across all configured diseases and write JSON + Markdown reports."""
    diseases = load_disease_config()
    results: dict[str, Any] = {}
    for key, cfg in diseases.items():
        logger.info("Running comprehensive EDA for '%s'...", key)
        results[key] = analyze_dataset(key, cfg)

    summary_json_path = EDA_OUT_DIR / "eda_summary.json"
    summary_json_path.write_text(json.dumps(results, indent=2), encoding="utf-8")

    lines = [
        "# Phase 2: Exploratory Data Analysis (EDA) Report",
        "",
        "| Disease | Dataset | Rows | Predictors | Positive (%) | Imbalance Ratio | Duplicates | Missing Cols |",
        "|---|---|---:|---:|---:|---:|---:|---:|",
    ]
    for key, r in results.items():
        lines.append(
            f"| {r['display_name']} | {r['dataset_name']} | {r['rows']} | {r['feature_count']} | "
            f"{r['positive_rate_pct']}% ({r['class_counts']['positive_1']}/{r['rows']}) | "
            f"{r['imbalance_ratio']}:1 | {r['duplicate_rows']} | {len(r['missing_values'])} |"
        )
    lines.append("")
    for key, r in results.items():
        lines.extend([
            f"## {r['display_name']} (`{key}`)",
            f"- **Numeric features ({len(r['numeric_columns'])}):** {', '.join(r['numeric_columns']) or 'None'}",
            f"- **Categorical features ({len(r['categorical_columns'])}):** {', '.join(r['categorical_columns']) or 'None'}",
            f"- **Explicit NaN counts:** `{json.dumps(r['missing_values'])}`",
            f"- **Physiological zero counts:** `{json.dumps(r['physiological_zero_counts'])}`",
            "",
            "| Feature | Valid | Mean | Std | Median | IQR [Q25, Q75] | Min–Max | Skew | 1.5x IQR Outliers |",
            "|---|---:|---:|---:|---:|---|---|---:|---:|",
        ])
        for f_name, st in r["numeric_statistics"].items():
            lines.append(
                f"| `{f_name}` | {st['count_valid']} | {st['mean']} | {st['std']} | {st['median']} | "
                f"[{st['q25']}, {st['q75']}] | {st['min']}–{st['max']} | {st['skewness']} | {st['iqr_outliers_1_5x']} |"
            )
        lines.append("")

    md_path = EDA_OUT_DIR / "eda_report.md"
    md_path.write_text("\n".join(lines), encoding="utf-8")
    logger.info("Comprehensive Phase 2 EDA complete. Written to %s and %s", summary_json_path, md_path)
    return results


if __name__ == "__main__":
    run_all_eda()
