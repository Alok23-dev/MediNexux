import React, { useEffect, useState } from "react";
import { BarChart3, Database, Layers } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [selectedDisease, setSelectedDisease] = useState("diabetes");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/analytics/overview")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading model benchmarks &amp; SHAP analytics...</div>;
  }
  if (!data) return null;

  const diseaseBench = data.model_benchmarks?.[selectedDisease];
  const benchRows = diseaseBench
    ? Object.entries(diseaseBench.models || {}).map(([modelName, m]) => ({
        model: modelName.replace("_", " "),
        Accuracy: Number((m.test_metrics.accuracy * 100).toFixed(1)),
        Precision: Number((m.test_metrics.precision * 100).toFixed(1)),
        Recall: Number((m.test_metrics.recall * 100).toFixed(1)),
        "ROC-AUC": Number((m.test_metrics.roc_auc * 100).toFixed(1)),
      }))
    : [];

  const globalShapRows = data.global_feature_importance?.[selectedDisease] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Model Benchmarks &amp; Clinical Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verified test-split validation metrics, dataset prevalence, global SHAP drivers, and live platform risk distribution.
          </p>
        </div>
        <select
          value={selectedDisease}
          onChange={(e) => setSelectedDisease(e.target.value)}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
        >
          {Object.keys(data.model_benchmarks || {}).map((k) => (
            <option key={k} value={k}>
              {data.model_benchmarks[k].display_name}
            </option>
          ))}
        </select>
      </div>

      {/* Dataset Prevalence & Live Distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-sky-600" /> Benchmark Dataset Prevalence (%)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dataset_prevalence}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="disease_key" tick={{ fontSize: 11 }} />
                <YAxis unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="positive_rate_pct" name="Positive Class %" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-amber-500" /> Live Platform Risk Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.live_risk_distribution}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Assessments" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Comparison & Global SHAP */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" /> Model Comparison ({diseaseBench?.best_model} selected)
            </h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchRows}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="model" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Accuracy" fill="#94a3b8" />
                <Bar dataKey="Recall" fill="#ef4444" />
                <Bar dataKey="ROC-AUC" fill="#0284c7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <h3 className="text-sm font-semibold mb-4">Global SHAP Feature Importance (mean |SHAP|)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={globalShapRows} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="feature" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mean_abs_shap" name="Mean |SHAP|" fill="#0284c7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
