import React, { useState } from "react";
import { ClipboardCheck, Edit3, FileText, Plus, Printer, Trash2, UserPlus, Users } from "lucide-react";

const INITIAL_DOCTORS = [
  { id: 1, name: "Dr. Meera Nair, MD", specialty: "Cardiology", hospital: "Medanta Hospital", experience: "18 yrs", fee: "₹1200" },
  { id: 2, name: "Dr. Rajesh Kulkarni, DM", specialty: "Endocrinology (Diabetes)", hospital: "AIIMS / City Care", experience: "15 yrs", fee: "₹1000" },
  { id: 3, name: "Dr. Vikram Rao, DM", specialty: "Neurology (Stroke)", hospital: "Apex Neuro Center", experience: "20 yrs", fee: "₹1500" },
];

const TEST_OPTIONS = [
  "Complete Blood Count (CBC)",
  "Fasting Blood Sugar & HbA1c",
  "Lipid Profile (Cholesterol)",
  "ECG & Echocardiogram",
  "Liver Function Test (LFT)",
  "Kidney Function Test (KFT / Creatinine)",
  "Urine Routine Examination",
  "CT / MRI Brain Scan",
];

const REPORT_OPTIONS = [
  "Previous Blood Lab Report",
  "Cardiology ECG / Echo Strip",
  "Past Discharge Summary",
  "Current Medicine Prescription",
  "Ultrasound / Imaging Report",
];

export default function OnboardingPage() {
  // Editable Doctors List
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [docForm, setDocForm] = useState({ name: "", specialty: "", hospital: "", experience: "", fee: "" });
  const [editingDocId, setEditingDocId] = useState(null);

  // Editable Patient Onboarding & Complete Medical Report Form
  const [patient, setPatient] = useState({
    name: "Aarav Sharma",
    age: "54",
    sex: "Male",
    bloodGroup: "O+",
    phone: "+91-9876543210",
    assignedDoctor: INITIAL_DOCTORS[0].name,
    takleef: "Frequent urination, persistent tiredness, mild chest heaviness on walking.",
    bp: "145/92 mm Hg",
    sugar: "178 mg/dL",
    spo2: "97 %",
    temp: "98.6 °F",
    weight: "78 kg",
    selectedTests: ["Fasting Blood Sugar & HbA1c", "Lipid Profile (Cholesterol)", "ECG & Echocardiogram"],
    selectedReports: ["Previous Blood Lab Report", "Current Medicine Prescription"],
    doctorAdvice: "Get fasting blood tests & ECG done before next review. Reduce salt & sugar.",
  });

  const [generatedReport, setGeneratedReport] = useState(null);

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    if (!docForm.name.trim() || !docForm.specialty.trim()) return;
    if (editingDocId) {
      setDoctors((prev) =>
        prev.map((d) => (d.id === editingDocId ? { ...d, ...docForm } : d))
      );
      setEditingDocId(null);
    } else {
      setDoctors((prev) => [...prev, { id: Date.now(), ...docForm }]);
    }
    setDocForm({ name: "", specialty: "", hospital: "", experience: "", fee: "" });
  };

  const startEditDoctor = (doc) => {
    setEditingDocId(doc.id);
    setDocForm({
      name: doc.name,
      specialty: doc.specialty,
      hospital: doc.hospital,
      experience: doc.experience,
      fee: doc.fee,
    });
  };

  const removeDoctor = (id) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  const toggleItem = (field, value) => {
    setPatient((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== value) : [...prev[field], value],
      };
    });
  };

  const handleGenerateReport = (e) => {
    e.preventDefault();
    setGeneratedReport({
      ...patient,
      reportId: `MED-RPT-${Math.floor(1000 + Math.random() * 9000)}`,
      generatedAt: new Date().toLocaleString(),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Editable Patient &amp; Doctor Onboarding</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add or edit doctors freely, record what problem (takleef) the patient has, which tests &amp; reports are needed, and generate a complete printable Medical Report.
        </p>
      </div>

      {/* SECTION 1: EDITABLE DOCTOR ONBOARDING */}
      <section className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSaveDoctor}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
        >
          <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <UserPlus className="w-4 h-4" />
            {editingDocId ? "Edit Doctor Profile" : "Add New Doctor (Onboarding)"}
          </h3>
          <input
            required
            placeholder="Doctor Name (e.g., Dr. Amit Verma)"
            value={docForm.name}
            onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <input
            required
            placeholder="Specialty (e.g., Cardiology, Diabetes)"
            value={docForm.specialty}
            onChange={(e) => setDocForm({ ...docForm, specialty: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <input
            placeholder="Hospital Name (e.g., Medanta)"
            value={docForm.hospital}
            onChange={(e) => setDocForm({ ...docForm, hospital: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Experience (e.g., 12 yrs)"
              value={docForm.experience}
              onChange={(e) => setDocForm({ ...docForm, experience: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
            <input
              placeholder="Fee (e.g., ₹800)"
              value={docForm.fee}
              onChange={(e) => setDocForm({ ...docForm, fee: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition"
          >
            {editingDocId ? "Update Doctor" : "Add Doctor"}
          </button>
        </form>

        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" /> Active Doctors Registry ({doctors.length})
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-start justify-between gap-2"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-sm">{doc.name}</p>
                  <p className="text-teal-700 dark:text-teal-400 font-semibold">{doc.specialty}</p>
                  <p className="text-slate-500">
                    {doc.hospital || "Hospital"} • {doc.experience || "Experienced"} • {doc.fee || "Standard"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => startEditDoctor(doc)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-600"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => removeDoctor(doc.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: EDITABLE PATIENT ONBOARDING & FULL MEDICAL REPORT */}
      <form
        onSubmit={handleGenerateReport}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <h3 className="text-base font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
          <ClipboardCheck className="w-5 h-5" /> Patient Onboarding &amp; Complete Medical Report Builder
        </h3>

        {/* Patient Basic Info */}
        <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Patient Name</label>
            <input
              required
              value={patient.name}
              onChange={(e) => setPatient({ ...patient, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Age</label>
            <input
              value={patient.age}
              onChange={(e) => setPatient({ ...patient, age: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Gender</label>
            <select
              value={patient.sex}
              onChange={(e) => setPatient({ ...patient, sex: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Blood Group</label>
            <input
              value={patient.bloodGroup}
              onChange={(e) => setPatient({ ...patient, bloodGroup: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Assigned Doctor</label>
            <select
              value={patient.assignedDoctor}
              onChange={(e) => setPatient({ ...patient, assignedDoctor: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Patient Problem / Takleef */}
        <div>
          <label className="block text-xs font-semibold mb-1">
            Patient Problem / Symptoms (Takleef)
          </label>
          <textarea
            rows={2}
            value={patient.takleef}
            onChange={(e) => setPatient({ ...patient, takleef: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>

        {/* Necessary Vitals */}
        <div>
          <p className="text-xs font-semibold mb-2">Necessary Clinical Vitals (Required for Full Report)</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Blood Pressure</label>
              <input
                value={patient.bp}
                onChange={(e) => setPatient({ ...patient, bp: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Blood Sugar</label>
              <input
                value={patient.sugar}
                onChange={(e) => setPatient({ ...patient, sugar: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Oxygen (SpO2)</label>
              <input
                value={patient.spo2}
                onChange={(e) => setPatient({ ...patient, spo2: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Temperature</label>
              <input
                value={patient.temp}
                onChange={(e) => setPatient({ ...patient, temp: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Weight</label>
              <input
                value={patient.weight}
                onChange={(e) => setPatient({ ...patient, weight: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
              />
            </div>
          </div>
        </div>

        {/* Required Tests & Reports */}
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <p className="text-xs font-semibold mb-2">Tests Recommended for Patient</p>
            <div className="flex flex-wrap gap-2">
              {TEST_OPTIONS.map((t) => {
                const active = patient.selectedTests.includes(t);
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleItem("selectedTests", t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      active
                        ? "bg-teal-600 text-white border-teal-600"
                        : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold mb-2">Reports Needed to Check</p>
            <div className="flex flex-wrap gap-2">
              {REPORT_OPTIONS.map((r) => {
                const active = patient.selectedReports.includes(r);
                return (
                  <button
                    type="button"
                    key={r}
                    onClick={() => toggleItem("selectedReports", r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      active
                        ? "bg-sky-600 text-white border-sky-600"
                        : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Doctor Instructions / Plan</label>
          <input
            value={patient.doctorAdvice}
            onChange={(e) => setPatient({ ...patient, doctorAdvice: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Generate Complete Medical Report
        </button>
      </form>

      {/* GENERATED COMPLETE MEDICAL REPORT */}
      {generatedReport && (
        <div className="rounded-2xl border-2 border-teal-500 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-teal-800 dark:text-teal-300 flex items-center gap-2">
                <FileText className="w-5 h-5" /> Complete Patient Medical Report
              </h3>
              <p className="text-xs text-slate-500">
                Report ID: {generatedReport.reportId} • Date: {generatedReport.generatedAt}
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold print:hidden"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
            <p><strong>Patient:</strong> {generatedReport.name}</p>
            <p><strong>Age / Gender:</strong> {generatedReport.age} yrs / {generatedReport.sex}</p>
            <p><strong>Blood Group:</strong> {generatedReport.bloodGroup}</p>
            <p><strong>Consulting Doctor:</strong> {generatedReport.assignedDoctor}</p>
          </div>

          <div className="text-xs space-y-2">
            <p><strong>Chief Complaint (Takleef):</strong> {generatedReport.takleef}</p>
            <p>
              <strong>Recorded Vitals:</strong> BP {generatedReport.bp} | Sugar {generatedReport.sugar} | SpO2 {generatedReport.spo2} | Temp {generatedReport.temp} | Weight {generatedReport.weight}
            </p>
            <p><strong>Recommended Lab Tests:</strong> {generatedReport.selectedTests.join(", ") || "None"}</p>
            <p><strong>Reports to Review:</strong> {generatedReport.selectedReports.join(", ") || "None"}</p>
            <p className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200">
              <strong>Doctor Advice:</strong> {generatedReport.doctorAdvice}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
