import React, { useState } from "react";
import { Ambulance, BedDouble, Building2, Droplet, HeartPulse, PhoneCall, ShieldAlert } from "lucide-react";

const INITIAL_BLOOD = [
  { group: "A+", units: 14 },
  { group: "A-", units: 4 },
  { group: "B+", units: 18 },
  { group: "B-", units: 3 },
  { group: "O+", units: 22 },
  { group: "O-", units: 5 },
  { group: "AB+", units: 9 },
  { group: "AB-", units: 2 },
];

const INITIAL_WARDS = [
  { id: "ward-gen", name: "General Medicine Ward", total: 40, occupied: 28, floor: "2nd Floor" },
  { id: "ward-icu", name: "Cardiac Intensive Care (ICU)", total: 12, occupied: 9, floor: "3rd Floor" },
  { id: "ward-stroke", name: "Neuro & Stroke Unit", total: 10, occupied: 6, floor: "3rd Floor" },
  { id: "ward-dialysis", name: "Nephrology & Dialysis Unit", total: 14, occupied: 10, floor: "1st Floor" },
  { id: "ward-er", name: "24x7 Emergency & Trauma (ER)", total: 16, occupied: 7, floor: "Ground Floor" },
];

const DEPARTMENTS = [
  { name: "Cardiology", head: "Dr. Meera Nair, MD", ext: "Ext. 201", focus: "Heart Disease, ECG & Echo" },
  { name: "Endocrinology", head: "Dr. Rajesh Kulkarni, DM", ext: "Ext. 204", focus: "Diabetes & Metabolic Care" },
  { name: "Neurology", head: "Dr. Vikram Rao, DM", ext: "Ext. 208", focus: "Stroke & Neurovascular Care" },
  { name: "Hepatology", head: "Dr. Kavita Joshi, MD", ext: "Ext. 212", focus: "Liver Function & Care" },
  { name: "Nephrology", head: "Dr. Ananya Sen, DM", ext: "Ext. 215", focus: "Kidney & Dialysis Support" },
  { name: "Pathology & Diagnostics", head: "Dr. Suresh Iyer, MD", ext: "Ext. 220", focus: "Blood Labs & Biomarkers" },
];

export default function HospitalPage() {
  const [wards, setWards] = useState(INITIAL_WARDS);
  const [bloodStock, setBloodStock] = useState(INITIAL_BLOOD);

  const adjustBlood = (group, delta) => {
    setBloodStock((prev) =>
      prev.map((b) => (b.group === group ? { ...b, units: Math.max(0, b.units + delta) } : b))
    );
  };

  const adjustBed = (id, delta) => {
    setWards((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const next = Math.max(0, Math.min(w.total, w.occupied + delta));
        return { ...w, occupied: next };
      })
    );
  };

  const totalBeds = wards.reduce((s, w) => s + w.total, 0);
  const occupiedBeds = wards.reduce((s, w) => s + w.occupied, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Hospital Wards, ICU &amp; Emergency Desk</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live bed availability across hospital wards, medical departments, and 24x7 emergency protocols.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold">
          <PhoneCall className="w-4 h-4" />
          24x7 Emergency &amp; Ambulance: 108 / +91-1800-111-911
        </div>
      </div>

      {/* Top Hospital KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Total Hospital Beds</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">{totalBeds}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Occupied Beds</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{occupiedBeds}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Available Beds Now</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{totalBeds - occupiedBeds}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Active Departments</p>
          <p className="text-2xl font-bold text-sky-600 mt-1">{DEPARTMENTS.length}</p>
        </div>
      </div>

      {/* Live Ward & ICU Occupancy */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-teal-600" /> Live Ward &amp; ICU Bed Availability
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wards.map((w) => {
            const free = w.total - w.occupied;
            const pct = Math.round((w.occupied / w.total) * 100);
            return (
              <div
                key={w.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm">{w.name}</h4>
                    <p className="text-[11px] text-slate-400">{w.floor}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      free <= 3
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    }`}
                  >
                    {free} Free
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Occupied: {w.occupied} / {w.total}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct > 80 ? "bg-rose-500" : "bg-teal-600"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => adjustBed(w.id, 1)}
                    className="flex-1 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300 text-xs font-semibold"
                  >
                    + Admit Patient
                  </button>
                  <button
                    onClick={() => adjustBed(w.id, -1)}
                    className="flex-1 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 text-xs font-semibold"
                  >
                    - Discharge
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Emergency First-Aid & Medical Departments */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2 text-rose-600">
            <Ambulance className="w-4 h-4" /> Emergency First-Aid &amp; Triage Guide
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900">
              <p className="font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5" /> Suspected Heart Attack
              </p>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                Chest pain, sweating, or left-arm pain: Keep patient seated, call Ambulance (108), and get immediate ECG.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900">
              <p className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Stroke Warning (FAST Rule)
              </p>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                <strong>F</strong>ace drooping, <strong>A</strong>rm weakness, <strong>S</strong>peech difficulty,{" "}
                <strong>T</strong>ime to rush to Neuro Emergency immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-600" /> Hospital Medical Departments
          </h3>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {DEPARTMENTS.map((dept) => (
              <div
                key={dept.name}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-700 dark:text-teal-400">{dept.name}</span>
                  <span className="text-[10px] text-slate-400">{dept.ext}</span>
                </div>
                <p className="font-medium">{dept.head}</p>
                <p className="text-[11px] text-slate-500">{dept.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Blood Bank Stock */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold flex items-center gap-2 text-rose-600">
            <Droplet className="w-4 h-4" /> Live Blood Bank Inventory (Units Available)
          </h3>
          <span className="text-xs text-slate-500">Request or donate blood units in 1 click</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {bloodStock.map((b) => (
            <div
              key={b.group}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-center space-y-2"
            >
              <p className="text-base font-extrabold text-rose-600">{b.group}</p>
              <p className="text-xs font-semibold">{b.units} Units</p>
              <div className="flex gap-1">
                <button
                  onClick={() => adjustBlood(b.group, -1)}
                  className="flex-1 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 text-[10px] font-bold"
                >
                  Request
                </button>
                <button
                  onClick={() => adjustBlood(b.group, 1)}
                  className="flex-1 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 text-[10px] font-bold"
                >
                  +Donate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
