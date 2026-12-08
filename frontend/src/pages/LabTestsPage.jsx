import React, { useState } from "react";
import { FlaskConical, Plus, Printer } from "lucide-react";

const INITIAL_LABS = [
  { id: "LAB-201", patient: "Aarav Sharma", test: "HbA1c (Glycated Hemoglobin)", value: "7.8 %", range: "4.0 – 5.6 %", status: "Critical", date: "2026-12-08" },
  { id: "LAB-202", patient: "Aarav Sharma", test: "Fasting Blood Glucose", value: "148 mg/dL", range: "70 – 99 mg/dL", status: "Borderline", date: "2026-12-08" },
  { id: "LAB-203", patient: "Aarav Sharma", test: "Lipid Profile (Total Cholesterol)", value: "235 mg/dL", range: "< 200 mg/dL", status: "Borderline", date: "2026-12-07" },
  { id: "LAB-204", patient: "Priya Verma", test: "Serum Creatinine (KFT)", value: "0.9 mg/dL", range: "0.6 – 1.2 mg/dL", status: "Normal", date: "2026-12-07" },
  { id: "LAB-205", patient: "Rohan Mehta", test: "Liver Function (ALT / SGPT)", value: "42 U/L", range: "7 – 56 U/L", status: "Normal", date: "2026-12-06" },
  { id: "LAB-206", patient: "Sunita Devi", test: "Complete Blood Count (Hemoglobin)", value: "13.2 g/dL", range: "12.0 – 16.0 g/dL", status: "Normal", date: "2026-12-06" },
];

const TEST_CATALOG = [
  { name: "HbA1c (Glycated Hemoglobin)", range: "4.0 – 5.6 %" },
  { name: "Fasting Blood Glucose", range: "70 – 99 mg/dL" },
  { name: "Lipid Profile (Total Cholesterol)", range: "< 200 mg/dL" },
  { name: "Serum Creatinine (KFT)", range: "0.6 – 1.2 mg/dL" },
  { name: "Liver Function (ALT / SGPT)", range: "7 – 56 U/L" },
  { name: "Cardiac Troponin-I", range: "< 0.04 ng/mL" },
];

export default function LabTestsPage() {
  const [labs, setLabs] = useState(INITIAL_LABS);
  const [form, setForm] = useState({
    patient: "Aarav Sharma",
    test: TEST_CATALOG[0].name,
    value: "",
    status: "Normal",
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.value.trim()) return;
    const ref = TEST_CATALOG.find((t) => t.name === form.test)?.range || "Standard";
    const newLab = {
      id: `LAB-${201 + labs.length}`,
      patient: form.patient.trim(),
      test: form.test,
      value: form.value.trim(),
      range: ref,
      status: form.status,
      date: "2026-12-09",
    };
    setLabs([newLab, ...labs]);
    setForm({ ...form, value: "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Pathology Lab Tests &amp; Reports</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Record diagnostic lab results, compare with normal clinical reference ranges, and print lab reports.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition print:hidden"
        >
          <Printer className="w-4 h-4" /> Print Lab Report
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Add Lab Result Form */}
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 h-fit"
        >
          <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Plus className="w-4 h-4" /> Add New Lab Test Result
          </h3>
          <div>
            <label className="block text-xs font-medium mb-1">Patient Name</label>
            <input
              required
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Diagnostic Test</label>
            <select
              value={form.test}
              onChange={(e) => setForm({ ...form, test: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {TEST_CATALOG.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Observed Value (with unit)</label>
            <input
              required
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder="e.g., 6.4 %"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Clinical Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="Normal">Normal</option>
              <option value="Borderline">Borderline</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
          >
            Save Lab Result
          </button>
        </form>

        {/* Lab Reports Table */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 overflow-x-auto">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-teal-600" /> Recent Diagnostic Reports ({labs.length})
          </h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Patient</th>
                <th className="py-2 pr-3">Test Name</th>
                <th className="py-2 pr-3">Result</th>
                <th className="py-2 pr-3">Normal Range</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {labs.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 pr-3 font-mono font-semibold text-teal-600">{row.id}</td>
                  <td className="py-3 pr-3 font-medium">{row.patient}</td>
                  <td className="py-3 pr-3">{row.test}</td>
                  <td className="py-3 pr-3 font-bold">{row.value}</td>
                  <td className="py-3 pr-3 text-slate-500">{row.range}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        row.status === "Critical"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          : row.status === "Borderline"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
