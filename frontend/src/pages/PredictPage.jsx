import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Brain, CheckCircle2, FileText, FileUp, Printer, Sparkles, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";
import { RiskBadge } from "../components/RiskBadge";
import { useAuth } from "../context/AuthContext";

export default function PredictPage() {
  const { user } = useAuth();
  const [diseases, setDiseases] = useState([]);
  const [selected, setSelected] = useState(["diabetes", "heart_disease"]);
  const [inputsByDisease, setInputsByDisease] = useState({});
  const [symptomsText, setSymptomsText] = useState("");
  const [historyText, setHistoryText] = useState("");
  const [notesText, setNotesText] = useState("");
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);
  const [patientIdForDoc, setPatientIdForDoc] = useState("");
  const [patientsList, setPatientsList] = useState(() => {
    const saved = localStorage.getItem("carepulse_custom_patients");
    return saved
      ? JSON.parse(saved)
      : [{ patient_id: "demo-1", full_name: "Aarav Sharma", email: "patient@medai.local" }];
  });
  const [addingPatient, setAddingPatient] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);

  useEffect(() => {
    api.get("/diseases").then((res) => {
      setDiseases(res.data);
      const defaults = {};
      res.data.forEach((d) => {
        const vals = {};
        Object.entries(d.feature_schema || {}).forEach(([k, meta]) => {
          vals[k] = meta.default;
        });
        defaults[d.disease_key] = vals;
      });
      setInputsByDisease(defaults);
    });

    if (user?.role === "doctor" || user?.role === "admin") {
      api.get("/doctors/patients").then((res) => {
        if (res.data?.length > 0) {
          setPatientsList((prev) => {
            const existingNames = new Set(prev.map((p) => p.full_name));
            const merged = [...res.data, ...prev.filter((p) => !res.data.some((r) => r.full_name === p.full_name))];
            return merged;
          });
          setPatientIdForDoc(res.data[0].patient_id);
        }
      });
    } else if (patientsList.length > 0 && !patientIdForDoc) {
      setPatientIdForDoc(patientsList[0].patient_id);
    }
  }, [user]);

  const handleAddPatient = () => {
    const clean = newPatientName.trim();
    if (!clean) return;
    const newEntry = {
      patient_id: `custom-${Date.now()}`,
      full_name: clean,
      email: `${clean.toLowerCase().replace(/\s+/g, ".")}@carepulse.local`,
    };
    const updated = [newEntry, ...patientsList];
    setPatientsList(updated);
    localStorage.setItem("carepulse_custom_patients", JSON.stringify(updated));
    setPatientIdForDoc(newEntry.patient_id);
    setNewPatientName("");
    setAddingPatient(false);
  };

  const toggleDisease = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const applyPreset = (presetType) => {
    setError("");
    if (presetType === "default") {
      const defaults = {};
      diseases.forEach((d) => {
        const vals = {};
        Object.entries(d.feature_schema || {}).forEach(([k, meta]) => {
          vals[k] = meta.default;
        });
        defaults[d.disease_key] = vals;
      });
      setInputsByDisease(defaults);
      setSymptomsText("");
      setHistoryText("");
      setNotesText("");
      return;
    }

    const overrides =
      presetType === "high_risk"
        ? {
            diabetes: { pregnancies: 4, glucose: 186, blood_pressure: 88, skin_thickness: 34, insulin: 210, bmi: 36.4, diabetes_pedigree: 0.95, age: 54 },
            heart_disease: { age: 63, sex: 1, cp: "4", trestbps: 158, chol: 295, fbs: 1, restecg: "2", thalach: 112, exang: 1, oldpeak: 2.6, slope: "3", ca: 2, thal: "7" },
            stroke: { gender: "Male", age: 71, hypertension: 1, heart_disease: 1, ever_married: "Yes", work_type: "Private", Residence_type: "Urban", avg_glucose_level: 215, bmi: 33.5, smoking_status: "smokes" },
            liver_disease: { age: 56, gender: "Male", total_bilirubin: 4.8, direct_bilirubin: 2.3, alkaline_phosphatase: 420, alt_sgpt: 145, ast_sgot: 180, total_proteins: 5.8, albumin: 2.6, ag_ratio: 0.65 },
            kidney_disease: { age: 64, bp: 100, sg: 1.01, al: 3, su: 2, rbc: "abnormal", pc: "abnormal", pcc: "present", ba: "notpresent", bgr: 230, bu: 88, sc: 3.8, sod: 131, pot: 5.4, hemo: 9.2, pcv: 28, wbcc: 11200, rbcc: 3.4, htn: "yes", dm: "yes", cad: "yes", appet: "poor", pe: "yes", ane: "yes" },
          }
        : {
            diabetes: { pregnancies: 1, glucose: 92, blood_pressure: 70, skin_thickness: 20, insulin: 78, bmi: 22.8, diabetes_pedigree: 0.25, age: 29 },
            heart_disease: { age: 34, sex: 0, cp: "1", trestbps: 114, chol: 175, fbs: 0, restecg: "0", thalach: 174, exang: 0, oldpeak: 0.0, slope: "1", ca: 0, thal: "3" },
            stroke: { gender: "Female", age: 32, hypertension: 0, heart_disease: 0, ever_married: "No", work_type: "Private", Residence_type: "Urban", avg_glucose_level: 88, bmi: 22.1, smoking_status: "never smoked" },
            liver_disease: { age: 30, gender: "Female", total_bilirubin: 0.7, direct_bilirubin: 0.2, alkaline_phosphatase: 165, alt_sgpt: 22, ast_sgot: 24, total_proteins: 7.2, albumin: 4.3, ag_ratio: 1.4 },
            kidney_disease: { age: 31, bp: 74, sg: 1.02, al: 0, su: 0, rbc: "normal", pc: "normal", pcc: "notpresent", ba: "notpresent", bgr: 95, bu: 24, sc: 0.8, sod: 140, pot: 4.1, hemo: 14.5, pcv: 44, wbcc: 6800, rbcc: 5.1, htn: "no", dm: "no", cad: "no", appet: "good", pe: "no", ane: "no" },
          };

    setInputsByDisease((prev) => {
      const next = { ...prev };
      Object.entries(overrides).forEach(([k, vals]) => {
        next[k] = { ...(prev[k] || {}), ...vals };
      });
      return next;
    });

    if (presetType === "high_risk") {
      setSymptomsText("Persistent fatigue, frequent urination, chest tightness on exertion, shortness of breath, and mild ankle swelling.");
      setHistoryText("Long-standing hypertension and family history of type 2 diabetes.");
      setNotesText("Elevated fasting glucose and blood pressure noted during recent outpatient screening.");
    } else {
      setSymptomsText("Routine annual preventive checkup. No chest pain, no excessive thirst, good energy levels.");
      setHistoryText("No known chronic conditions or major family history.");
      setNotesText("Vitals and baseline lab values within normal reference range.");
    }
  };

  const handleFieldChange = (diseaseKey, fieldKey, rawVal, type) => {
    const value = type === "number" ? (rawVal === "" ? "" : Number(rawVal)) : rawVal;
    setInputsByDisease((prev) => ({
      ...prev,
      [diseaseKey]: {
        ...(prev[diseaseKey] || {}),
        [fieldKey]: value,
      },
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadSuccess("");
    setError("");

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["txt", "md", "csv", "json", "pdf"].includes(ext)) {
      setUploadError(`Unsupported file type '.${ext}'. Please upload a TXT, CSV, or PDF file.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File exceeds the 5 MB maximum upload size.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("note_type", "upload");
    setUploading(true);
    try {
      const res = await api.post("/patients/me/notes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadedDoc({
        filename: res.data.filename,
        fileType: res.data.file_type,
        pageCount: res.data.page_count,
        charCount: res.data.char_count,
        extractedText: res.data.extracted_text,
      });
      const pageLabel = res.data.page_count ? ` (${res.data.page_count} page${res.data.page_count > 1 ? "s" : ""})` : "";
      setUploadSuccess(`Extracted ${res.data.char_count} characters from ${res.data.filename}${pageLabel}. Review below before predicting.`);
    } catch (err) {
      setUploadedDoc(null);
      setUploadError(err.response?.data?.detail || "Medical report upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveUploadedFile = () => {
    setUploadedDoc(null);
    setUploadSuccess("");
    setUploadError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const runAssessment = async (e) => {
    e.preventDefault();
    if (selected.length === 0) {
      setError("Select at least one disease module.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const combinedNotes = [notesText.trim(), uploadedDoc?.extractedText?.trim()]
        .filter(Boolean)
        .join("\n\n");

      const payload = {
        selected_diseases: selected,
        disease_inputs: selected.reduce((acc, k) => {
          acc[k] = inputsByDisease[k] || {};
          return acc;
        }, {}),
        symptoms_text: symptomsText || null,
        medical_history_text: historyText || null,
        clinical_notes_text: combinedNotes || null,
        patient_id: user?.role === "doctor" ? patientIdForDoc : null,
      };
      const res = await api.post("/predictions/assess", payload);
      setResults(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Prediction assessment failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Multi-Disease Multimodal Assessment</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Combine disease-specific laboratory biomarkers with BioBERT biomedical text analysis and real-time SHAP + LIME explainability.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={runAssessment} className="space-y-6">
        {/* Editable Target Patient Selector */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-semibold">Target Patient (Editable)</label>
            <button
              type="button"
              onClick={() => setAddingPatient((v) => !v)}
              className="px-3 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 text-xs font-semibold transition"
            >
              {addingPatient ? "Cancel" : "+ Add Patient"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={patientIdForDoc}
              onChange={(e) => setPatientIdForDoc(e.target.value)}
              className="w-full md:w-96 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {patientsList.map((p) => (
                <option key={p.patient_id} value={p.patient_id}>
                  {p.full_name} ({p.email})
                </option>
              ))}
            </select>
            {addingPatient && (
              <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                <input
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  placeholder="Enter new patient name..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddPatient}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Disease Module Selection */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h3 className="text-sm font-semibold">1. Select Disease Prediction Modules</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset("high_risk")}
                className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 text-xs font-semibold border border-rose-200 dark:border-rose-800 transition"
              >
                Load High-Risk Demo
              </button>
              <button
                type="button"
                onClick={() => applyPreset("low_risk")}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800 transition"
              >
                Load Healthy Demo
              </button>
              <button
                type="button"
                onClick={() => applyPreset("default")}
                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 text-xs font-semibold transition"
              >
                Reset Defaults
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {diseases.map((d) => {
              const active = selected.includes(d.disease_key);
              return (
                <button
                  type="button"
                  key={d.disease_key}
                  onClick={() => toggleDisease(d.disease_key)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {d.display_name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Structured Clinical Forms */}
        <div className="space-y-4">
          {diseases
            .filter((d) => selected.includes(d.disease_key))
            .map((d) => (
              <div
                key={d.disease_key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="font-semibold text-sm">{d.display_name} — Clinical Parameters</h3>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Active Model: {d.best_model} (AUC: {d.metrics?.roc_auc})
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {Object.entries(d.feature_schema || {}).map(([fieldKey, meta]) => (
                    <div key={fieldKey}>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                        {meta.label} {meta.unit ? <span className="text-slate-400">({meta.unit})</span> : ""}
                      </label>
                      {meta.type === "select" ? (
                        <select
                          value={inputsByDisease[d.disease_key]?.[fieldKey] ?? meta.default}
                          onChange={(e) => {
                            const opt = meta.options.find((o) => String(o.value) === e.target.value);
                            handleFieldChange(d.disease_key, fieldKey, opt ? opt.value : e.target.value, "select");
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        >
                          {meta.options.map((opt) => (
                            <option key={String(opt.value)} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          step="any"
                          value={inputsByDisease[d.disease_key]?.[fieldKey] ?? ""}
                          onChange={(e) => handleFieldChange(d.disease_key, fieldKey, e.target.value, "number")}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>

        {/* Unstructured Clinical Text (BioBERT Branch) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Brain className="w-4 h-4 text-sky-600" />
                2. Clinical Notes &amp; Symptoms (Optional BioBERT Multimodal Input)
              </h3>
              <p className="text-xs text-slate-500">
                Leave blank to run validated structured-only inference, or enter symptoms/notes for BioBERT multimodal fusion.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
              <FileUp className="w-3.5 h-3.5" />
              {uploading ? "Extracting..." : "Upload Report (TXT, CSV, PDF)"}
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv,.json,.pdf,application/pdf,text/plain,text/csv"
                className="hidden"
                disabled={uploading}
                onChange={handleFileUpload}
              />
            </label>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Supported medical report formats: <span className="font-semibold">TXT</span> (clinical notes &amp; symptoms),{" "}
            <span className="font-semibold">CSV</span> (structured records), and <span className="font-semibold">PDF</span> (lab &amp; medical reports, max 5 MB).
          </p>

          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {uploadError}
            </div>
          )}

          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {uploadedDoc && (
            <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/30 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-900 dark:text-sky-200">
                  <FileText className="w-4 h-4 text-sky-600" />
                  <span>{uploadedDoc.filename}</span>
                  <span className="px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-900/60 text-[10px] uppercase">
                    {uploadedDoc.fileType}
                  </span>
                  {uploadedDoc.pageCount && (
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {uploadedDoc.pageCount} page{uploadedDoc.pageCount > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleRemoveUploadedFile}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 transition"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove File
                </button>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Extracted Report Preview (review or edit before prediction)
                </label>
                <textarea
                  rows={5}
                  value={uploadedDoc.extractedText}
                  onChange={(e) =>
                    setUploadedDoc((prev) => (prev ? { ...prev, extractedText: e.target.value } : null))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                />
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Symptoms Description</label>
              <textarea
                rows={3}
                value={symptomsText}
                onChange={(e) => setSymptomsText(e.target.value)}
                placeholder="e.g., polyuria, polydipsia, fatigue, exertional chest pain..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Medical &amp; Family History</label>
              <textarea
                rows={3}
                value={historyText}
                onChange={(e) => setHistoryText(e.target.value)}
                placeholder="e.g., family history of type 2 diabetes, hypertension..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Doctor Observations / Uploaded Report</label>
              <textarea
                rows={3}
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Additional clinician observations..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          {submitting ? "Running ML + BioBERT + SHAP/LIME..." : "Generate Risk Predictions & Explanations"}
        </button>
      </form>

      {/* Results Section */}
      {results && (
        <div className="space-y-6 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold tracking-tight">Assessment Results &amp; XAI Explanations</h3>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold shadow-sm transition print:hidden"
            >
              <Printer className="w-4 h-4 text-sky-600" />
              Print / Save PDF Report
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{results.disclaimer}</span>
          </div>

          {results.predictions.map((pred) => {
            const shapData = (pred.explanation.top_factors || []).map((f) => ({
              feature: f.feature,
              shap: f.shap_value,
            }));

            return (
              <div
                key={pred.prediction_id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold">{pred.display_name}</h3>
                    <p className="text-xs text-slate-500">
                      Model: <span className="font-mono">{pred.best_model_name}</span> | Modality:{" "}
                      <span className="font-semibold capitalize">{pred.modality_used.replace("_", " ")}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-sky-600">{pred.risk_percentage}%</p>
                      <p className="text-[11px] text-slate-400">
                        Structured: {(pred.structured_probability * 100).toFixed(1)}%
                      </p>
                    </div>
                    <RiskBadge category={pred.risk_category} size="lg" />
                  </div>
                </div>

                {/* Plain-language XAI summary */}
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl">
                  <strong>Explanation Summary:</strong> {pred.explanation.human_readable_summary}
                </p>

                {/* BioBERT insights if multimodal */}
                {pred.biobert_details && (
                  <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs space-y-1">
                    <p className="font-semibold text-sky-800 dark:text-sky-300">
                      BioBERT Semantic Alignment ({pred.biobert_details.biobert_model})
                    </p>
                    <p>
                      Semantic Differential: {pred.biobert_details.semantic_differential} | Matched Concepts:{" "}
                      {pred.biobert_details.matched_clinical_concepts?.length
                        ? pred.biobert_details.matched_clinical_concepts.join(", ")
                        : "Semantic contextual embedding only"}
                    </p>
                  </div>
                )}

                {/* SHAP + LIME Grid */}
                <div className="grid lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                      SHAP Feature Attributions (Red = Increases Risk, Blue = Protective)
                    </h4>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={shapData} layout="vertical" margin={{ left: 30 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis type="category" dataKey="feature" width={110} tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <ReferenceLine x={0} stroke="#64748b" />
                          <Bar dataKey="shap">
                            {shapData.map((entry, idx) => (
                              <Cell key={idx} fill={entry.shap >= 0 ? "#ef4444" : "#0ea5e9"} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                      LIME Local Surrogate Rules
                    </h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {(pred.explanation.lime_weights || []).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs"
                        >
                          <span className="font-mono truncate">{item.rule}</span>
                          <span
                            className={`font-semibold shrink-0 ${
                              item.weight >= 0 ? "text-rose-600" : "text-sky-600"
                            }`}
                          >
                            {item.weight >= 0 ? "+" : ""}
                            {item.weight}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Educational Suggestions */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Educational &amp; Preventive Guidance
                  </h4>
                  <ul className="list-disc pl-5 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                    {(pred.educational_suggestions || []).map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
