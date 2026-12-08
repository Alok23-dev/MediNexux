import React from "react";

export function RiskBadge({ category, size = "sm" }) {
  const palette = {
    Low: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    Moderate: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    High: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  };
  const cls = palette[category] || palette.Moderate;
  const pad = size === "lg" ? "px-3 py-1 text-sm font-semibold" : "px-2.5 py-0.5 text-xs font-semibold";
  return <span className={`inline-flex items-center rounded-full border ${cls} ${pad}`}>{category} Risk</span>;
}
