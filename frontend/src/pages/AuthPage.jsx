import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Stethoscope, UserPlus } from "lucide-react";
import api from "../api/client";
import { BrandLogo } from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";

const DOCTOR_POSITIONS = [
  "Senior Consultant",
  "Specialist Doctor",
  "Resident Doctor",
  "Chief Medical Officer",
  "Surgeon",
];

const DOCTOR_SPECIALTIES = [
  "Cardiology",
  "Therapist",
  "General Medicine",
  "Endocrinology (Diabetes)",
  "Neurology",
  "Nephrology",
  "Hepatology",
];

export default function AuthPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // login | register_patient | register_doctor
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    phone: "",
    location: "",
    position: DOCTOR_POSITIONS[0],
    specialization: DOCTOR_SPECIALTIES[0],
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const quickDemoLogin = async (role) => {
    setMode("login");
    setError("");
    setLoading(true);
    const creds =
      role === "patient"
        ? { email: "patient@medai.local", password: "PatientDemo@123" }
        : { email: "doctor@medai.local", password: "DoctorDemo@123" };
    setForm((f) => ({ ...f, ...creds }));
    try {
      const res = await api.post("/auth/login", creds);
      const { access_token, user } = res.data;
      setSession(access_token, user);
      navigate(user.role === "doctor" ? "/doctor" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Demo login failed. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let res;
      if (mode === "login") {
        res = await api.post("/auth/login", { email: form.email, password: form.password });
      } else if (mode === "register_patient") {
        res = await api.post("/auth/register/patient", {
          email: form.email,
          password: form.password || "MedNexus@123",
          full_name: form.full_name,
          phone: form.phone || "+91-9876543210",
          biological_sex: "Not specified",
          blood_group: "O+",
        });
        localStorage.setItem(
          "carepulse_patient_meta",
          JSON.stringify({ phone: form.phone, location: form.location })
        );
      } else {
        res = await api.post("/auth/register/doctor", {
          email: form.email,
          password: form.password || "MedNexus@123",
          full_name: form.full_name,
          specialization: `${form.position} — ${form.specialization}`,
          license_number: `MED-${Date.now().toString().slice(-6)}`,
          hospital_name: "MedNexus Medical Center",
        });
      }
      const { access_token, user } = res.data;
      setSession(access_token, user);
      navigate(user.role === "doctor" ? "/doctor" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Sign in / Sign up failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* Left Hero */}
        <div className="p-8 bg-gradient-to-br from-[#0A4D9B] to-[#2563EB] text-white flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-6">
              <BrandLogo size={20} />
              MEDNEXUS • Easy Access Portal
            </div>
            <h1 className="text-2xl font-bold leading-snug">
              Simple Patient &amp; Doctor Sign In / Sign Up
            </h1>
            <p className="mt-3 text-sm text-blue-100 leading-relaxed">
              • <strong>Doctors</strong> can access both the Doctor Panel and Patient Panel.<br />
              • <strong>Patients</strong> can access the Patient Panel and medical services (Doctor Panel stays protected).
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
              1-Click Instant Access
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("doctor")}
                className="px-4 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
              >
                Enter as Demo Doctor
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("patient")}
                className="px-4 py-2.5 rounded-xl bg-white text-[#0A4D9B] hover:bg-blue-50 text-xs font-bold shadow-sm transition disabled:opacity-60"
              >
                Enter as Demo Patient
              </button>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-blue-100 hover:text-white pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to MedNexus Home
            </Link>
          </div>
        </div>

        {/* Right Form */}
        <div className="p-8">
          <div className="flex gap-1.5 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded-lg transition ${
                mode === "login" ? "bg-white dark:bg-slate-900 shadow-sm text-[#0A4D9B]" : "text-slate-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register_patient")}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1 ${
                mode === "register_patient" ? "bg-white dark:bg-slate-900 shadow-sm text-[#0A4D9B]" : "text-slate-500"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Patient
            </button>
            <button
              type="button"
              onClick={() => setMode("register_doctor")}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1 ${
                mode === "register_doctor" ? "bg-white dark:bg-slate-900 shadow-sm text-[#0A4D9B]" : "text-slate-500"
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" /> Doctor
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== "login" && (
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  name="full_name"
                  required
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder={mode === "register_doctor" ? "Dr. Ananya Sharma" : "Rahul Verma"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-[#0A4D9B] outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-[#0A4D9B] outline-none"
              />
            </div>

            {mode === "login" && (
              <div>
                <label className="block text-xs font-medium mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-[#0A4D9B] outline-none"
                />
              </div>
            )}

            {mode === "register_patient" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Phone Number</label>
                  <input
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91-9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Location / City</label>
                  <input
                    name="location"
                    required
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g., Lucknow, Delhi NCR"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                </div>
              </div>
            )}

            {mode === "register_doctor" && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Doctor Position</label>
                  <select
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {DOCTOR_POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Department / Specialty</label>
                  <select
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {DOCTOR_SPECIALTIES.map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#0A4D9B] hover:bg-[#083D7D] text-white font-semibold text-sm shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : mode === "register_patient"
                ? "Create Patient Account"
                : "Create Doctor Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
