import React, { useState } from "react";
import { Activity, Calculator, CheckSquare, Droplets, HeartPulse, Scale } from "lucide-react";

const VACCINES = [
  { id: "v1", name: "Annual Influenza (Flu) Shot", frequency: "Every Year", done: true },
  { id: "v2", name: "Hepatitis B Vaccination", frequency: "3-Dose Series", done: true },
  { id: "v3", name: "Tetanus / Tdap Booster", frequency: "Every 10 Years", done: false },
  { id: "v4", name: "Annual HbA1c & Lipid Profile", frequency: "Once a Year", done: false },
  { id: "v5", name: "Kidney & Liver Checkup (KFT / LFT)", frequency: "Once a Year", done: false },
];

export default function HealthToolsPage() {
  // BMI Calculator
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(172);
  const bmi = height > 0 ? (weight / Math.pow(height / 100, 2)).toFixed(1) : "0";
  const bmiNum = Number(bmi);
  const bmiStatus =
    bmiNum < 18.5
      ? { label: "Underweight", color: "text-sky-600 bg-sky-50" }
      : bmiNum < 25
      ? { label: "Normal / Healthy", color: "text-emerald-600 bg-emerald-50" }
      : bmiNum < 30
      ? { label: "Overweight", color: "text-amber-600 bg-amber-50" }
      : { label: "Obese (High Risk)", color: "text-rose-600 bg-rose-50" };

  // BP & Sugar Quick Checker
  const [sys, setSys] = useState(124);
  const [dia, setDia] = useState(82);
  const [sugar, setSugar] = useState(105);

  const bpCategory =
    sys >= 140 || dia >= 90
      ? { label: "High BP (Stage 2)", color: "text-rose-700 bg-rose-50" }
      : sys >= 130 || dia >= 80
      ? { label: "Elevated / Borderline", color: "text-amber-700 bg-amber-50" }
      : { label: "Normal Blood Pressure", color: "text-emerald-700 bg-emerald-50" };

  const sugarCategory =
    sugar >= 126
      ? { label: "Diabetes Range (High)", color: "text-rose-700 bg-rose-50" }
      : sugar >= 100
      ? { label: "Pre-Diabetes (Borderline)", color: "text-amber-700 bg-amber-50" }
      : { label: "Normal Fasting Sugar", color: "text-emerald-700 bg-emerald-50" };

  // Water & Preventive Checklist
  const waterLiters = (weight * 0.033).toFixed(1);
  const [vaccines, setVaccines] = useState(VACCINES);

  const toggleVaccine = (id) => {
    setVaccines((prev) => prev.map((v) => (v.id === id ? { ...v, done: !v.done } : v)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Health Calculators &amp; Preventive Care Tools</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Interactive BMI calculator, Blood Pressure &amp; Sugar checker, daily hydration goal, and annual preventive checkup tracker.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* BMI & Daily Water Calculator */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Scale className="w-4 h-4" /> BMI &amp; Daily Hydration Calculator
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium mb-1">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Calculator className="w-3.5 h-3.5" /> Your BMI Score
              </p>
              <p className="text-2xl font-extrabold text-teal-600">{bmi}</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${bmiStatus.color}`}>
                {bmiStatus.label}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/40 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-sky-600" /> Daily Water Target
              </p>
              <p className="text-2xl font-extrabold text-sky-600">{waterLiters} L</p>
              <p className="text-[11px] text-slate-500">~{Math.round((Number(waterLiters) * 1000) / 250)} glasses/day</p>
            </div>
          </div>
        </div>

        {/* BP & Sugar Instant Checker */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold flex items-center gap-2 text-rose-600">
            <HeartPulse className="w-4 h-4" /> Blood Pressure &amp; Sugar Instant Checker
          </h3>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Systolic BP</label>
              <input
                type="number"
                value={sys}
                onChange={(e) => setSys(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Diastolic BP</label>
              <input
                type="number"
                value={dia}
                onChange={(e) => setDia(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Fasting Sugar</label>
              <input
                type="number"
                value={sugar}
                onChange={(e) => setSugar(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <p className="text-slate-500">BP Status ({sys}/{dia} mm Hg)</p>
              <span className={`inline-block px-2.5 py-1 rounded-full font-bold ${bpCategory.color}`}>
                {bpCategory.label}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <p className="text-slate-500">Sugar Status ({sugar} mg/dL)</p>
              <span className={`inline-block px-2.5 py-1 rounded-full font-bold ${sugarCategory.color}`}>
                {sugarCategory.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Preventive Checkup & Vaccination Tracker */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-teal-600" /> Preventive Health Checkup &amp; Vaccination Tracker
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {vaccines.map((v) => (
            <button
              key={v.id}
              onClick={() => toggleVaccine(v.id)}
              className={`text-left p-3.5 rounded-xl border transition flex items-start justify-between gap-2 text-xs ${
                v.done
                  ? "border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 dark:border-emerald-800"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <div>
                <p className="font-bold">{v.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{v.frequency}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  v.done ? "bg-emerald-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                {v.done ? "Done" : "Pending"}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
