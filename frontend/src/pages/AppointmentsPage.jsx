import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock, Plus, Stethoscope, UserCheck } from "lucide-react";

const INITIAL_APPOINTMENTS = [
  {
    id: "OPD-101",
    patient: "Aarav Sharma",
    doctor: "Dr. Meera Nair (Cardiology)",
    department: "Cardiology",
    date: "2026-12-09",
    time: "10:30 AM",
    reason: "Chest tightness & high blood pressure follow-up",
    priority: "Urgent",
    status: "In Consultation",
  },
  {
    id: "OPD-102",
    patient: "Priya Verma",
    doctor: "Dr. Rajesh Kulkarni (Endocrinology)",
    department: "Endocrinology",
    date: "2026-12-09",
    time: "11:15 AM",
    reason: "Fasting blood sugar & HbA1c review",
    priority: "Routine",
    status: "Waiting",
  },
  {
    id: "OPD-103",
    patient: "Rohan Mehta",
    doctor: "Dr. Ananya Sen (Nephrology)",
    department: "Nephrology",
    date: "2026-12-09",
    time: "12:00 PM",
    reason: "Serum creatinine & kidney function check",
    priority: "Routine",
    status: "Waiting",
  },
  {
    id: "OPD-104",
    patient: "Sunita Devi",
    doctor: "Dr. Vikram Rao (Neurology)",
    department: "Neurology",
    date: "2026-12-08",
    time: "04:00 PM",
    reason: "Dizziness & stroke risk screening",
    priority: "Urgent",
    status: "Completed",
  },
];

const DOCTORS = [
  "Dr. Meera Nair (Cardiology)",
  "Dr. Rajesh Kulkarni (Endocrinology)",
  "Dr. Vikram Rao (Neurology)",
  "Dr. Kavita Joshi (Hepatology)",
  "Dr. Ananya Sen (Nephrology)",
  "Dr. Arjun Kapoor (General Medicine)",
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [filterStatus, setFilterStatus] = useState("All");
  const [form, setForm] = useState({
    patient: "",
    doctor: DOCTORS[0],
    date: "2026-12-10",
    time: "10:00 AM",
    reason: "",
    priority: "Routine",
  });

  const handleBook = (e) => {
    e.preventDefault();
    if (!form.patient.trim() || !form.reason.trim()) return;
    const deptMatch = form.doctor.match(/\(([^)]+)\)/);
    const newAppt = {
      id: `OPD-${101 + appointments.length}`,
      patient: form.patient.trim(),
      doctor: form.doctor,
      department: deptMatch ? deptMatch[1] : "General Medicine",
      date: form.date,
      time: form.time,
      reason: form.reason.trim(),
      priority: form.priority,
      status: "Waiting",
    };
    setAppointments([newAppt, ...appointments]);
    setForm({ ...form, patient: "", reason: "" });
  };

  const updateStatus = (id, nextStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a))
    );
  };

  const visible =
    filterStatus === "All"
      ? appointments
      : appointments.filter((a) => a.status === filterStatus);

  const counts = {
    total: appointments.length,
    waiting: appointments.filter((a) => a.status === "Waiting").length,
    active: appointments.filter((a) => a.status === "In Consultation").length,
    done: appointments.filter((a) => a.status === "Completed").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Doctor Appointments &amp; OPD Queue</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Book new hospital appointments, manage live OPD tokens, and track patient check-in status.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Total Appointments</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">{counts.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Waiting in OPD</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{counts.waiting}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">In Consultation</p>
          <p className="text-2xl font-bold text-sky-600 mt-1">{counts.active}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Completed Today</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{counts.done}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Book Appointment Form */}
        <form
          onSubmit={handleBook}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 h-fit"
        >
          <h3 className="text-sm font-bold flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Plus className="w-4 h-4" /> Book New Appointment
          </h3>

          <div>
            <label className="block text-xs font-medium mb-1">Patient Name</label>
            <input
              required
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
              placeholder="e.g., Rahul Sharma"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Select Doctor &amp; Department</label>
            <select
              value={form.doctor}
              onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              {DOCTORS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Time Slot</label>
              <select
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option>09:30 AM</option>
                <option>10:00 AM</option>
                <option>11:30 AM</option>
                <option>02:00 PM</option>
                <option>04:30 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="Routine">Routine Checkup</option>
              <option value="Urgent">Urgent / Priority</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Symptoms / Reason for Visit</label>
            <textarea
              required
              rows={2}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g., High blood sugar, headache..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
          >
            Confirm Appointment
          </button>
        </form>

        {/* Live OPD Queue */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-600" /> Live OPD Token Queue
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Waiting", "In Consultation", "Completed"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    filterStatus === st
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visible.map((appt) => (
              <div
                key={appt.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                      {appt.id}
                    </span>
                    <span className="font-bold text-sm">{appt.patient}</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                        appt.priority === "Urgent"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {appt.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    {appt.doctor}
                  </p>
                  <p className="text-xs text-slate-500">{appt.reason}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {appt.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {appt.time}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {appt.status === "Waiting" && (
                    <button
                      onClick={() => updateStatus(appt.id, "In Consultation")}
                      className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300 text-xs font-semibold flex items-center gap-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" /> Call Patient
                    </button>
                  )}
                  {appt.status === "In Consultation" && (
                    <button
                      onClick={() => updateStatus(appt.id, "Completed")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Done
                    </button>
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      appt.status === "Completed"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : appt.status === "In Consultation"
                        ? "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
