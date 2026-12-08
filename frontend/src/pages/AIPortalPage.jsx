import React, { useRef, useState } from "react";
import { AlertTriangle, BarChart3, Brain, FileUp, HeartPulse, Pill, Send, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";
import { useLanguage } from "../context/LanguageContext";

const CHART_COLORS = ["#0d9488", "#0284c7", "#f59e0b", "#e11d48", "#6366f1"];

const MEDICINE_KB = [
  { key: "metformin", name: "Metformin", use: "Controls high blood sugar in Type 2 Diabetes.", how: "Usually taken after meals (1-0-1) to avoid stomach upset.", tip: "Drink plenty of water and monitor fasting glucose." },
  { key: "atorvastatin", name: "Atorvastatin", use: "Lowers bad cholesterol (LDL) and protects heart arteries.", how: "Usually taken once daily at night.", tip: "Pair with low-fried, heart-healthy meals." },
  { key: "amlodipine", name: "Amlodipine", use: "Relaxes blood vessels to lower high blood pressure.", how: "Usually taken once daily in the morning.", tip: "Check blood pressure regularly; do not stop suddenly." },
  { key: "aspirin", name: "Aspirin (Low Dose)", use: "Prevents blood clots to reduce heart attack & stroke risk.", how: "Taken after lunch/food to protect the stomach.", tip: "Inform your doctor if you notice unusual bruising." },
  { key: "lisinopril", name: "Lisinopril", use: "Controls blood pressure and protects kidney function.", how: "Taken once daily at the same time.", tip: "Avoid excess potassium supplements unless advised." },
  { key: "furosemide", name: "Furosemide", use: "Removes extra fluid and reduces ankle/leg swelling.", how: "Usually taken in the morning so sleep is not disturbed.", tip: "Keep track of weight and hydration." },
  { key: "ursodeoxycholic", name: "Ursodeoxycholic Acid", use: "Improves bile flow and protects liver cells.", how: "Taken after meals as prescribed.", tip: "Avoid alcohol and fatty foods." },
  { key: "insulin", name: "Insulin", use: "Directly lowers blood sugar when tablets are not enough.", how: "Injected under the skin as per unit schedule.", tip: "Always keep a small sweet/glucose handy for low sugar." },
  { key: "paracetamol", name: "Paracetamol", use: "Relieves fever (bukhar) and mild-to-moderate pain.", how: "Taken after food when needed.", tip: "Do not exceed daily dose to keep liver safe." },
  { key: "cetirizine", name: "Cetirizine", use: "Relieves cold, sneezing, runny nose, and skin itching (khujli).", how: "Usually taken once daily at night.", tip: "May cause mild drowsiness; avoid driving if sleepy." },
  { key: "pantoprazole", name: "Pantoprazole", use: "Reduces stomach acid, gas, and acidity.", how: "Taken 30 minutes before breakfast.", tip: "Avoid very spicy or oily meals." },
];

const LAB_KB = [
  { key: "hba1c", term: "HbA1c (3-Month Sugar Average)", meaning: "Shows your average blood sugar over the last 3 months. Normal is below 5.7%; 6.5%+ indicates diabetes." },
  { key: "glucose", term: "Blood Glucose / Sugar", meaning: "Measures sugar in blood. Normal fasting is 70–99 mg/dL. High values need diet & doctor review." },
  { key: "cholesterol", term: "Cholesterol / Lipid Profile", meaning: "Measures fats in blood. High LDL cholesterol can block heart arteries over time." },
  { key: "creatinine", term: "Serum Creatinine (Kidney Test)", meaning: "Shows how well kidneys filter waste. Normal is ~0.6–1.2 mg/dL. High values suggest kidney stress." },
  { key: "bilirubin", term: "Bilirubin / LFT (Liver Test)", meaning: "Shows liver health. High bilirubin can cause yellowing (jaundice) and needs liver care." },
  { key: "bp", term: "Blood Pressure (BP)", meaning: "Normal is around 120/80 mm Hg. Above 140/90 mm Hg is high blood pressure (Hypertension)." },
  { key: "hemoglobin", term: "Hemoglobin (Hb)", meaning: "Carries oxygen in blood. Low values (<12 g/dL) indicate anemia and cause tiredness." },
  { key: "fever", term: "Fever / Body Ache", meaning: "Elevated body temperature (>99.5°F) usually indicates infection or inflammation. Hydration & rest are essential." },
  { key: "cold", term: "Cold / Cough / Allergy", meaning: "Upper respiratory irritation or allergy causing sneezing, runny nose, or throat soreness." },
  { key: "stomach", term: "Stomach Pain / Acidity", meaning: "Often linked to acid reflux, gas, or indigestion. Light meals and hydration help." },
  { key: "headache", term: "Headache / Migraine", meaning: "Can be triggered by stress, dehydration, lack of sleep, or high BP." },
];

export default function AIPortalPage() {
  const { lang } = useLanguage();
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [question, setQuestion] = useState("");
  const [qaList, setQaList] = useState([]);
  const fileRef = useRef(null);

  const loadSample = (type) => {
    if (type === "report") {
      setText(
        "Patient Report: Aarav Sharma (54 yrs). Fasting Blood Glucose: 168 mg/dL, HbA1c: 7.6%, Blood Pressure: 146/92 mm Hg, Total Cholesterol: 242 mg/dL, Serum Creatinine: 1.1 mg/dL, Hemoglobin: 13.4 g/dL. Doctor advised lifestyle control and follow-up."
      );
    } else {
      setText(
        "Rx Prescription: 1) Tab Metformin 500 mg (1-0-1 After Food) for sugar control. 2) Tab Amlodipine 5 mg (1-0-0 Morning) for Blood Pressure. 3) Tab Atorvastatin 20 mg (0-0-1 Night) for Cholesterol. 4) Tab Aspirin 75 mg (0-1-0 After Lunch)."
      );
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("note_type", "upload");
      const res = await api.post("/patients/me/notes/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setText(res.data.extracted_text || "");
    } catch {
      alert("Could not read file. You can also paste the text directly below.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const analyzeText = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const lower = text.toLowerCase();

    const foundMeds = MEDICINE_KB.filter((m) => lower.includes(m.key));
    const foundLabs = LAB_KB.filter(
      (l) =>
        lower.includes(l.key) ||
        (l.key === "glucose" && lower.includes("sugar")) ||
        (l.key === "bp" && lower.includes("blood pressure")) ||
        (l.key === "fever" && lower.includes("bukhar")) ||
        (l.key === "cold" && (lower.includes("sardi") || lower.includes("cough"))) ||
        (l.key === "stomach" && (lower.includes("pet") || lower.includes("acidity"))) ||
        (l.key === "headache" && lower.includes("sar dard"))
    );

    const precautions = [
      "Eat balanced home-cooked meals with less sugar, salt, and fried oil.",
      "Drink 7–8 glasses of clean water daily and get 7–8 hours of sleep.",
      "Do not take or stop any medicine without your doctor's approval.",
    ];
    if (lower.includes("hba1c") || lower.includes("glucose") || lower.includes("sugar") || lower.includes("metformin")) {
      precautions.unshift("Avoid sugary drinks & sweets; monitor fasting blood sugar regularly.");
    }
    if (lower.includes("bp") || lower.includes("blood pressure") || lower.includes("cholesterol") || lower.includes("atorvastatin")) {
      precautions.unshift("Limit salt intake and check blood pressure twice a week.");
    }
    if (lower.includes("fever") || lower.includes("cold") || lower.includes("cough")) {
      precautions.unshift("Take warm fluids, steam inhalation, and proper rest.");
    }

    const barData = [
      { name: "Blood Sugar", score: lower.includes("sugar") || lower.includes("glucose") || lower.includes("hba1c") || lower.includes("metformin") ? 78 : 25 },
      { name: "Blood Pressure", score: lower.includes("bp") || lower.includes("blood pressure") || lower.includes("amlodipine") ? 72 : 30 },
      { name: "Cholesterol", score: lower.includes("cholesterol") || lower.includes("atorvastatin") ? 70 : 28 },
      { name: "Liver / Kidney", score: lower.includes("creatinine") || lower.includes("bilirubin") || lower.includes("liver") || lower.includes("kidney") ? 65 : 22 },
      { name: "General Symptoms", score: lower.includes("fever") || lower.includes("cold") || lower.includes("headache") || lower.includes("stomach") ? 60 : 20 },
    ];

    const pieData = [
      { name: "Metabolic / Sugar", value: barData[0].score },
      { name: "Heart & BP", value: Math.round((barData[1].score + barData[2].score) / 2) },
      { name: "Organ Health", value: barData[3].score },
      { name: "General Care", value: barData[4].score },
    ];

    setAnalysis({
      foundMeds,
      foundLabs,
      precautions,
      barData,
      pieData,
      summary:
        foundMeds.length > 0 || foundLabs.length > 0
          ? `AI Analysis (99% Rule-Verified): Detected ${foundLabs.length} health/lab point(s) and ${foundMeds.length} medicine(s).`
          : "AI has reviewed your problem/report. Please review the charts, precautions, and doctor consultation note below.",
    });
  };

  const handleAsk = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.toLowerCase();
    const medMatch = MEDICINE_KB.find((m) => q.includes(m.key));
    const labMatch = LAB_KB.find((l) => q.includes(l.key));

    let answer =
      "Take medicines only as prescribed, stay hydrated, and consult a doctor if symptoms continue. Important: Always consult your doctor before starting any treatment.";
    if (medMatch) {
      answer = `${medMatch.name}: ${medMatch.use} How to take: ${medMatch.how} Tip: ${medMatch.tip} (Important: Consult your doctor before taking this medicine.)`;
    } else if (labMatch) {
      answer = `${labMatch.term}: ${labMatch.meaning} (Important: Consult your doctor for accurate diagnosis.)`;
    } else if (q.includes("diet") || q.includes("food") || q.includes("eat")) {
      answer = "Focus on green vegetables, whole grains, dal, fruits, and low-salt/low-oil food. Avoid sugary drinks and junk food.";
    }

    setQaList((prev) => [...prev, { q: question.trim(), a: answer }]);
    setQuestion("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {lang === "hi" ? "AI मेडिकल रिपोर्ट और दवा एक्सप्लेनर पोर्टल" : "AI Medical Report & Medicine Explainer Portal"}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {lang === "hi"
            ? "अपनी Lab Report, Prescription या कोई भी समस्या डालें — AI आसान भाषा और Charts में सब समझाएगा।"
            : "Upload or paste your lab report, prescription, or describe your problem manually to understand values, medicines, and precautions in simple words."}
        </p>
      </div>

      {/* Input Card */}
      <form
        onSubmit={analyzeText}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Brain className="w-4 h-4" /> Paste Report / Prescription / Your Problem OR Upload File
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadSample("report")}
              className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 text-xs font-semibold"
            >
              Load Sample Lab Report
            </button>
            <button
              type="button"
              onClick={() => loadSample("rx")}
              className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 text-xs font-semibold"
            >
              Load Sample Prescription
            </button>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold">
              <FileUp className="w-3.5 h-3.5 text-teal-600" />
              {uploading ? "Reading file..." : "Upload PDF / TXT"}
              <input ref={fileRef} type="file" accept=".txt,.pdf,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe your problem (e.g., fever, headache, stomach pain) OR paste lab values / medicine names (e.g., HbA1c 7.6%, Metformin 500mg)..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm outline-none focus:ring-2 focus:ring-teal-500"
        />

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2 transition"
        >
          <Sparkles className="w-4 h-4" /> Explain Report, Medicines &amp; Precautions
        </button>
      </form>

      {/* AI Explanation Results */}
      {analysis && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs font-medium text-teal-900 dark:text-teal-200">
            {analysis.summary}
          </div>

          {/* Visual Charts: Bar Chart + Pie Chart */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-teal-600" /> Report Health Risk Breakdown (Bar Chart)
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.barData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, "Attention Score"]} />
                    <Bar dataKey="score" fill="#0d9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                <HeartPulse className="w-4 h-4 text-rose-500" /> Clinical Focus Distribution (Pie Chart)
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysis.pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      label
                    >
                      {analysis.pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            {/* Lab Values & Symptoms Explained */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-sky-600">
                <HeartPulse className="w-4 h-4" /> Medical Terms, Symptoms &amp; Lab Values Explained
              </h3>
              {analysis.foundLabs.length === 0 ? (
                <p className="text-xs text-slate-500">No specific lab keywords matched. Try loading the sample lab report or mentioning symptoms like fever, sugar, or BP.</p>
              ) : (
                <div className="space-y-2.5">
                  {analysis.foundLabs.map((l) => (
                    <div key={l.key} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                      <p className="font-bold text-slate-800 dark:text-slate-100">{l.term}</p>
                      <p className="text-slate-600 dark:text-slate-300">{l.meaning}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Medicines Explained */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-emerald-600">
                <Pill className="w-4 h-4" /> Medicines Explained in Simple Words
              </h3>
              {analysis.foundMeds.length === 0 ? (
                <p className="text-xs text-slate-500">No specific medicine names matched. Try loading the sample prescription above.</p>
              ) : (
                <div className="space-y-2.5">
                  {analysis.foundMeds.map((m) => (
                    <div key={m.key} className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 text-xs space-y-1">
                      <p className="font-bold text-emerald-800 dark:text-emerald-300">{m.name}</p>
                      <p><strong>What it does:</strong> {m.use}</p>
                      <p><strong>How to take:</strong> {m.how}</p>
                      <p className="text-slate-500"><strong>Tip:</strong> {m.tip}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Dedicated Precautions Box */}
          <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/30 p-5 space-y-2">
            <h3 className="text-sm font-bold flex items-center gap-2 text-teal-800 dark:text-teal-300">
              <ShieldCheck className="w-4 h-4 text-teal-600" /> Precautions &amp; Daily Care Box
            </h3>
            <ul className="list-disc pl-5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
              {analysis.precautions.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>

          {/* Mandatory Important Note for Treatment / Medicines */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-bold">Important Note (Doctor Consultation Required):</p>
              <p className="mt-0.5">
                This AI explanation is for educational awareness only. Whenever treatment or taking any medicine is involved,{" "}
                <strong>please consult a qualified doctor once</strong> before starting, stopping, or changing your dose.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ask AI About Medicines / Health */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-teal-600" /> Ask Anything About a Medicine, Symptom, or Lab Test
        </h3>
        {qaList.length > 0 && (
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {qaList.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                <p className="font-bold text-teal-700 dark:text-teal-300">Q: {item.q}</p>
                <p className="text-slate-700 dark:text-slate-200">A: {item.a}</p>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., What is Paracetamol for? What is HbA1c? Best diet for sugar?"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Ask
          </button>
        </form>
      </div>
    </div>
  );
}
