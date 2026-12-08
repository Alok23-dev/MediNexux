import React, { useEffect, useState } from "react";
import { Award, ClipboardCheck, Edit3, Eye, Sparkles, Stethoscope, Trash2, UserPlus, Users } from "lucide-react";
import api from "../api/client";
import { RiskBadge } from "../components/RiskBadge";

const DEGREE_TEMPLATES = {
  "DM Cardiology": {
    specialty: "Cardiology & Heart Care",
    department: "Cardiac Sciences",
    fee: "₹1200",
    focus: "ECG, Echo, Hypertension, Coronary Artery Risk & Chest Pain",
  },
  "DM Endocrinology": {
    specialty: "Endocrinology & Diabetes",
    department: "Metabolic & Diabetes Care",
    fee: "₹1000",
    focus: "Type 1/2 Diabetes, HbA1c, Thyroid & Insulin Management",
  },
  "DM Neurology": {
    specialty: "Neurology & Stroke Specialist",
    department: "Neurosciences",
    fee: "₹1400",
    focus: "Stroke Risk (FAST), Migraine, Brain CT/MRI & Neuropathy",
  },
  "MD Hepatology": {
    specialty: "Hepatology & Liver Care",
    department: "Gastro & Liver Sciences",
    fee: "₹1100",
    focus: "LFT, Bilirubin, Fatty Liver & Chronic Liver Disease",
  },
  "DM Nephrology": {
    specialty: "Nephrology & Kidney Care",
    department: "Renal & Dialysis Unit",
    fee: "₹1200",
    focus: "Serum Creatinine, eGFR, CKD & Dialysis Support",
  },
  "MD General Medicine": {
    specialty: "Internal & General Medicine",
    department: "Outpatient & Preventive Care",
    fee: "₹700",
    focus: "Fever, Multi-System Checkup, BP, Sugar & Primary Care",
  },
  "MBBS": {
    specialty: "General Physician",
    department: "Primary Health & Triage",
    fee: "₹500",
    focus: "Initial Screening, Vitals Check & Specialist Referral",
  },
};

const INITIAL_DOCTORS = [
  {
    id: 1,
    name: "Dr. Meera Nair",
    degree: "DM Cardiology",
    specialty: "Cardiology & Heart Care",
    clinic: "CarePulse Heart Center",
    fee: "₹1200",
    focus: "ECG, Echo, Hypertension & Heart Risk",
  },
  {
    id: 2,
    name: "Dr. Rajesh Kulkarni",
    degree: "DM Endocrinology",
    specialty: "Endocrinology & Diabetes",
    clinic: "City Care Diabetes Clinic",
    fee: "₹1000",
    focus: "Diabetes, HbA1c & Metabolic Care",
  },
];

export default function DoctorDashboard() {
  const [patients, setPatients] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [obsText, setObsText] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [selectedPredId, setSelectedPredId] = useState("");
  const [saving, setSaving] = useState(false);

  // Doctor Onboarding State (Manual OR Auto-Profile from Degree)
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [editingId, setEditingId] = useState(null);
  const [docForm, setDocForm] = useState({
    name: "",
    degree: "DM Cardiology",
    specialty: "",
    clinic: "",
    fee: "",
    focus: "",
  });

  useEffect(() => {
    api.get("/doctors/patients").then((res) => {
      setPatients(res.data);
      if (res.data.length > 0) setSelectedId(res.data[0].patient_id);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    api.get(`/doctors/patients/${selectedId}`).then((res) => {
      setDetail(res.data);
      if (res.data.predictions?.length > 0) {
        setSelectedPredId(res.data.predictions[0].prediction_id);
      } else {
        setSelectedPredId("");
      }
    });
  }, [selectedId]);

  const autoBuildFromDegree = () => {
    const tpl = DEGREE_TEMPLATES[docForm.degree] || DEGREE_TEMPLATES["MD General Medicine"];
    setDocForm((prev) => ({
      ...prev,
      name: prev.name.trim() || "Dr. Ananya Sharma",
      specialty: tpl.specialty,
      clinic: prev.clinic.trim() || `${tpl.department} Center`,
      fee: tpl.fee,
      focus: tpl.focus,
    }));
  };

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    if (!docForm.name.trim()) return;
    const tpl = DEGREE_TEMPLATES[docForm.degree] || DEGREE_TEMPLATES["MD General Medicine"];
    const finalDoc = {
      name: docForm.name.trim(),
      degree: docForm.degree,
      specialty: docForm.specialty.trim() || tpl.specialty,
      clinic: docForm.clinic.trim() || `${tpl.department} Center`,
      fee: docForm.fee.trim() || tpl.fee,
      focus: docForm.focus.trim() || tpl.focus,
    };
    if (editingId) {
      setDoctors((prev) => prev.map((d) => (d.id === editingId ? { ...d, ...finalDoc } : d)));
      setEditingId(null);
    } else {
      setDoctors((prev) => [{ id: Date.now(), ...finalDoc }, ...prev]);
    }
    setDocForm({ name: "", degree: "DM Cardiology", specialty: "", clinic: "", fee: "", focus: "" });
  };

  const editDoctor = (doc) => {
    setEditingId(doc.id);
    setDocForm({
      name: doc.name,
      degree: doc.degree,
      specialty: doc.specialty,
      clinic: doc.clinic,
      fee: doc.fee,
      focus: doc.focus,
    });
  };

  const removeDoctor = (id) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  const submitObservation = async (e) => {
    e.preventDefault();
    if (!selectedId || !obsText.trim()) return;
    setSaving(true);
    try {
      await api.post("/doctors/observations", {
        patient_id: selectedId,
        prediction_id: selectedPredId || null,
        clinical_observation: obsText,
        follow_up_recommendation: followUp || null,
      });
      setObsText("");
      setFollowUp("");
      const res = await api.get(`/doctors/patients/${selectedId}`);
      setDetail(res.data);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Doctor Section &amp; Clinical Onboarding</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Onboard doctors manually or auto-build their full profile from their latest medical degree, and review patient AI explanations.
        </p>
      </div>

      {/* INTEGRATED DOCTOR ONBOARDING (MANUAL OR DEGREE AUTO-BUILD) */}
      <div className="rounded-2xl border border-teal-200 dark:border-teal-900 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Doctor Form */}
          <form onSubmit={handleSaveDoctor} className="lg:col-span-5 space-y-3">
            <h3 className="text-sm font-bold text-teal-700 dark:text-teal-400 flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              {editingId ? "Edit Doctor Profile" : "Doctor Onboarding (Manual or By Degree)"}
            </h3>

            {/* Option: Latest Degree Auto-Profile */}
            <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900 space-y-2">
              <label className="block text-[11px] font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Select Latest Degree (Auto-Builds Full Profile)
              </label>
              <div className="flex gap-2">
                <select
                  value={docForm.degree}
                  onChange={(e) => setDocForm({ ...docForm, degree: e.target.value })}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-xs"
                >
                  {Object.keys(DEGREE_TEMPLATES).map((deg) => (
                    <option key={deg} value={deg}>
                      {deg}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={autoBuildFromDegree}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Auto-Build
                </button>
              </div>
            </div>

            <input
              required
              value={docForm.name}
              onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
              placeholder="Doctor Full Name (e.g., Dr. Amit Verma)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={docForm.specialty}
                onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
                placeholder="Specialty (auto or manual)"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
              <input
                value={docForm.fee}
                onChange={(e) => setDocForm({ ...docForm, fee: e.target.value })}
                placeholder="Fee (e.g., ₹1000)"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <input
              value={docForm.clinic}
              onChange={(e) => setDocForm({ ...docForm, clinic: e.target.value })}
              placeholder="Clinic / Medical Center"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              value={docForm.focus}
              onChange={(e) => setDocForm({ ...docForm, focus: e.target.value })}
              placeholder="Clinical Focus / Areas Treated"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm"
            >
              {editingId ? "Update Doctor Profile" : "Add Doctor to Active Panel"}
            </button>
          </form>

          {/* Active Doctors List */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-600" /> Active Doctors Panel ({doctors.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm">{doc.name}</p>
                      <span className="inline-block px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[10px] font-bold mt-0.5">
                        {doc.degree}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => editDoctor(doc)}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-600"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeDoctor(doc.id)}
                        className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="font-semibold text-teal-700 dark:text-teal-400">{doc.specialty}</p>
                  <p className="text-slate-500">{doc.clinic} • Fee: {doc.fee}</p>
                  <p className="text-[11px] text-slate-400">{doc.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PATIENT INSPECTOR & OBSERVATIONS */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Patient Directory */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" /> Authorized Patients ({patients.length})
          </h3>
          <div className="space-y-2 max-h-[520px] overflow-y-auto">
            {patients.map((p) => (
              <button
                key={p.patient_id}
                onClick={() => setSelectedId(p.patient_id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selectedId === p.patient_id
                    ? "border-teal-500 bg-teal-50/70 dark:bg-teal-950/40"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{p.full_name}</span>
                  {p.high_risk_count > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold">
                      {p.high_risk_count} High
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate">{p.email}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Assessments: {p.total_assessments}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Patient Inspector */}
        <div className="lg:col-span-2 space-y-5">
          {!detail ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
              Select a patient record to inspect clinical parameters and XAI explanations.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Eye className="w-4 h-4 text-teal-600" /> {detail.patient.full_name}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {detail.patient.biological_sex || "N/A"} | Blood: {detail.patient.blood_group || "N/A"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Chronic Conditions: {(detail.medical_history.chronic_conditions || []).join(", ") || "None recorded"} | Family History:{" "}
                  {(detail.medical_history.family_history || []).join(", ") || "None recorded"}
                </p>
              </div>

              {/* Predictions List */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h4 className="text-sm font-semibold">Historical Assessments &amp; Model Explanations</h4>
                {detail.predictions.length === 0 ? (
                  <p className="text-xs text-slate-500">No predictions recorded for this patient yet.</p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {detail.predictions.map((pred) => (
                      <div key={pred.prediction_id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wide">{pred.disease_key.replace("_", " ")}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-teal-600">{pred.risk_percentage}%</span>
                            <RiskBadge category={pred.risk_category} />
                          </div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{pred.human_readable_summary}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {(pred.top_factors || []).slice(0, 4).map((f) => (
                            <span
                              key={f.feature}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-mono ${
                                f.shap_value >= 0
                                  ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                                  : "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                              }`}
                            >
                              {f.feature}: {f.shap_value >= 0 ? "+" : ""}
                              {f.shap_value}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Clinical Observation */}
              <form
                onSubmit={submitObservation}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" /> Add Clinical Observation
                </h4>
                {detail.predictions.length > 0 && (
                  <select
                    value={selectedPredId}
                    onChange={(e) => setSelectedPredId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="">General Patient Observation</option>
                    {detail.predictions.map((p) => (
                      <option key={p.prediction_id} value={p.prediction_id}>
                        {p.disease_key} ({p.risk_percentage}% — {p.risk_category})
                      </option>
                    ))}
                  </select>
                )}
                <textarea
                  rows={3}
                  required
                  value={obsText}
                  onChange={(e) => setObsText(e.target.value)}
                  placeholder="Enter clinical observation based on labs and AI explanations..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  placeholder="Follow-up screening recommendation (e.g., Order HbA1c & fasting lipid panel)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  {saving ? "Saving..." : "Save Clinical Observation"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
