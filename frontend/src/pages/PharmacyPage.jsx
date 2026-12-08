import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Info, Pill, Plus, Printer, Search, ShieldAlert, Trash2, X } from "lucide-react";

const GENERIC_MEDICINES = [
  {
    id: "gen-1",
    name: "Paracetamol 500 mg",
    condition: "Fever & Body Ache (Bukhar / Badan Dard)",
    color: "from-teal-500 to-emerald-600",
    dosage: "1 tablet every 6–8 hours after food (Max 3–4 tablets/day)",
    about: "Most widely used generic medicine for reducing fever and relieving mild-to-moderate body pain.",
    pros: ["Fast relief from fever and body ache", "Gentle on the stomach compared to other painkillers", "Safe for most adults when taken in proper dose"],
    cons: ["Overdose can harm the liver", "Does not treat the root infection", "Avoid alcohol while taking Paracetamol"],
  },
  {
    id: "gen-2",
    name: "Cetirizine 10 mg",
    condition: "Cold, Sneezing & Skin Itching (Sardi / Jukam / Khujli)",
    color: "from-sky-500 to-cyan-600",
    dosage: "1 tablet once daily at night after dinner",
    about: "Common antihistamine medicine that stops sneezing, runny nose, watery eyes, and skin itching/allergy.",
    pros: ["Works quickly for cold allergies and skin itching", "Single daily dose lasts 24 hours", "Affordable and widely available"],
    cons: ["Can cause mild drowsiness or sleepiness", "Dry mouth in some people", "Avoid driving if you feel sleepy"],
  },
  {
    id: "gen-3",
    name: "Ibuprofen 400 mg",
    condition: "Headache & Muscle Pain (Sar Dard / Dard)",
    color: "from-indigo-500 to-sky-600",
    dosage: "1 tablet after food when needed (every 8 hours)",
    about: "Anti-inflammatory pain reliever used for headache, toothache, joint pain, and muscle swelling.",
    pros: ["Reduces both pain and inflammation/swelling", "Effective for tension headache and muscle ache", "Fast onset within 30–45 minutes"],
    cons: ["Can cause stomach acidity if taken empty stomach", "Avoid in kidney disease or stomach ulcer patients", "Not recommended for frequent daily use without doctor advice"],
  },
  {
    id: "gen-4",
    name: "Pantoprazole 40 mg",
    condition: "Stomach Pain, Gas & Acidity (Pet Dard / Acidity)",
    color: "from-amber-500 to-orange-600",
    dosage: "1 tablet once daily 30 minutes before breakfast",
    about: "Reduces excess stomach acid to relieve heartburn, gas, upper stomach pain, and acid reflux.",
    pros: ["Long-lasting 24-hour acid control", "Protects stomach lining from acidity", "Helps heal gastritis and reflux"],
    cons: ["Long-term use may lower Vitamin B12 or magnesium", "Does not relieve sudden cramping pain immediately", "Take before meals for best effect"],
  },
  {
    id: "gen-5",
    name: "Calamine + Antihistamine",
    condition: "Skin Itching, Rashes & Allergy (Khujli)",
    color: "from-rose-500 to-pink-600",
    dosage: "Apply lotion gently on affected skin 2–3 times daily",
    about: "Soothing topical lotion that cools irritated skin and reduces itching, redness, and minor rashes.",
    pros: ["Instant cooling and soothing effect on skin", "Non-greasy and safe for external use", "Reduces urge to scratch"],
    cons: ["For external skin use only", "Does not cure fungal or severe bacterial infections", "Stop if skin irritation increases"],
  },
  {
    id: "gen-6",
    name: "ORS (Oral Rehydration Salts)",
    condition: "Weakness, Dehydration & Loose Motion",
    color: "from-emerald-500 to-teal-600",
    dosage: "Dissolve 1 packet in 1 liter clean water; sip throughout the day",
    about: "WHO-recommended salt and glucose formula to restore lost body fluids and electrolytes.",
    pros: ["Safely restores hydration and energy", "Prevents dangerous dehydration in fever or diarrhea", "Safe for children and adults"],
    cons: ["Use within 24 hours after mixing in water", "Do not boil ORS after mixing", "Consult a doctor if vomiting persists"],
  },
];

const INITIAL_MEDICINES = [
  { id: 1, name: "Metformin 500 mg", category: "Diabetes", form: "Tablet", stock: 240, dosage: "1-0-1 After Food", notes: "First-line blood sugar control" },
  { id: 2, name: "Atorvastatin 20 mg", category: "Heart Disease", form: "Tablet", stock: 185, dosage: "0-0-1 At Night", notes: "Lowers LDL cholesterol" },
  { id: 3, name: "Amlodipine 5 mg", category: "Heart & Stroke", form: "Tablet", stock: 310, dosage: "1-0-0 Morning", notes: "Controls high blood pressure" },
  { id: 4, name: "Aspirin 75 mg", category: "Stroke Risk", form: "Tablet", stock: 420, dosage: "0-1-0 After Lunch", notes: "Antiplatelet preventive care" },
  { id: 5, name: "Ursodeoxycholic Acid 300 mg", category: "Liver Disease", form: "Tablet", stock: 95, dosage: "1-0-1 After Food", notes: "Supports liver & bile health" },
  { id: 6, name: "Furosemide 40 mg", category: "Kidney Disease", form: "Tablet", stock: 140, dosage: "1-0-0 Morning", notes: "Reduces fluid overload & edema" },
  { id: 7, name: "Lisinopril 10 mg", category: "Kidney & Heart", form: "Tablet", stock: 160, dosage: "1-0-0 Morning", notes: "Protects kidney & blood pressure" },
  { id: 8, name: "Insulin Glargine 100 IU/mL", category: "Diabetes", form: "Injection", stock: 35, dosage: "10 Units at Bedtime", notes: "Long-acting basal insulin" },
];

export default function PharmacyPage() {
  const [medicines] = useState(INITIAL_MEDICINES);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedGeneric, setSelectedGeneric] = useState(null);

  // E-Prescription State
  const [patientName, setPatientName] = useState("Aarav Sharma");
  const [doctorName, setDoctorName] = useState("Dr. Meera Nair, MD");
  const [rxItems, setRxItems] = useState([
    { id: 1, name: "Metformin 500 mg", dosage: "1-0-1 After Food", days: "30 Days" },
    { id: 3, name: "Amlodipine 5 mg", dosage: "1-0-0 Morning", days: "30 Days" },
  ]);

  const categories = ["All", "Diabetes", "Heart Disease", "Stroke Risk", "Liver Disease", "Kidney Disease"];

  const filtered = medicines.filter((m) => {
    const matchText =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.notes.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || m.category.includes(category.split(" ")[0]);
    return matchText && matchCat;
  });

  const addToRx = (med) => {
    if (rxItems.some((item) => item.id === med.id)) return;
    setRxItems([...rxItems, { id: med.id, name: med.name, dosage: med.dosage, days: "15 Days" }]);
  };

  const removeFromRx = (id) => {
    setRxItems(rxItems.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Medicines Guide, Pharmacy &amp; E-Prescription</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore common generic medicines (Fever, Cold, Headache, Stomach Pain, Itching) with Dosage &amp; Pros/Cons, plus Digital E-Prescription.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition print:hidden"
        >
          <Printer className="w-4 h-4" /> Print E-Prescription
        </button>
      </div>

      {/* SECTION 1: COMMON EVERYDAY / GENERIC MEDICINES CARDS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Pill className="w-5 h-5 text-teal-600" /> Common Everyday &amp; Generic Medicines
          </h3>
          <span className="text-xs text-slate-500">Click any button to view Dosage, Pros, Cons &amp; Doctor Advice</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GENERIC_MEDICINES.map((gm) => (
            <div
              key={gm.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              {/* Visual Photo-style Medicine Banner */}
              <div className={`bg-gradient-to-r ${gm.color} p-4 text-white flex items-center justify-between`}>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-white/80">Generic Medicine</p>
                  <h4 className="font-bold text-base mt-0.5">{gm.name}</h4>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Pill className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-teal-700 dark:text-teal-400">{gm.condition}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{gm.about}</p>
                </div>
                <button
                  onClick={() => setSelectedGeneric(gm)}
                  className="w-full py-2 rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Info className="w-3.5 h-3.5" /> View Dosage, Pros &amp; Cons
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* POPUP MODAL FOR GENERIC MEDICINE DETAILS */}
      {selectedGeneric && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className={`bg-gradient-to-r ${selectedGeneric.color} p-5 text-white flex items-center justify-between`}>
              <div>
                <p className="text-xs text-white/80 font-semibold">{selectedGeneric.condition}</p>
                <h3 className="text-xl font-bold mt-0.5">{selectedGeneric.name}</h3>
              </div>
              <button
                onClick={() => setSelectedGeneric(null)}
                className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-100 mb-1">About This Medicine</p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedGeneric.about}</p>
              </div>

              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
                <p className="font-bold text-sky-800 dark:text-sky-300">Standard Dosage:</p>
                <p className="text-sky-900 dark:text-sky-200 mt-0.5">{selectedGeneric.dosage}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Pros (Benefits)
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {selectedGeneric.pros.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1.5">
                  <p className="font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Cons (Side Effects)
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {selectedGeneric.cons.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex items-start gap-2 text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <p>
                  <strong>Doctor Advice:</strong> Please consult your doctor before taking this medicine to confirm the right dose for your age and health condition.
                </p>
              </div>

              <button
                onClick={() => setSelectedGeneric(null)}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: HOSPITAL PHARMACY INVENTORY & E-PRESCRIPTION */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chronic care medicine..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {filtered.map((med) => (
              <div
                key={med.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm flex items-center gap-1.5">
                      <Pill className="w-4 h-4 text-teal-600 shrink-0" />
                      {med.name}
                    </h4>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold shrink-0">
                      {med.stock} in stock
                    </span>
                  </div>
                  <p className="text-xs text-teal-600 font-medium">
                    {med.category} • {med.form}
                  </p>
                  <p className="text-xs text-slate-500">{med.notes}</p>
                  <p className="text-[11px] text-slate-400">Standard Dosage: {med.dosage}</p>
                </div>

                <button
                  onClick={() => addToRx(med)}
                  className="w-full py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 text-xs font-semibold flex items-center justify-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to Prescription
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* E-Prescription Builder */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 h-fit">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
              <FileText className="w-4 h-4" /> Digital E-Prescription (Rx)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">CarePulse XAI Clinical Pharmacy</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Patient Name</label>
              <input
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Prescribing Doctor</label>
              <input
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-semibold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold">Prescribed Medicines ({rxItems.length})</p>
            {rxItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Click "Add to Prescription" on any medicine.
              </p>
            ) : (
              rxItems.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.dosage} • {item.days}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromRx(item.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg print:hidden"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            Note: Always confirm dosage with a licensed physician before dispensing.
          </p>
        </div>
      </div>
    </div>
  );
}
