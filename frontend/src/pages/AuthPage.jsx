import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, ShieldCheck, Stethoscope, UserPlus } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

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
    biological_sex: "Male",
    blood_group: "O+",
    specialization: "Internal Medicine",
    license_number: "",
    hospital_name: "",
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
          password: form.password,
          full_name: form.full_name,
          biological_sex: form.biological_sex,
          blood_group: form.blood_group,
        });
      } else {
        res = await api.post("/auth/register/doctor", {
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          specialization: form.specialization,
          license_number: form.license_number,
          hospital_name: form.hospital_name,
        });
      }
      const { access_token, user } = res.data;
      setSession(access_token, user);
      navigate(user.role === "doctor" ? "/doctor" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed. Please verify your inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* Left Hero */}
        <div className="p-8 bg-gradient-to-br from-sky-600 to-cyan-700 text-white flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-6">
              <Activity className="w-3.5 h-3.5" />
              BioBERT + Multimodal ML + SHAP/LIME
            </div>
            <h1 className="text-2xl font-bold leading-snug">
              Multi-Modal Health Risk &amp; Disease Prediction Engine
            </h1>
            <p className="mt-3 text-sm text-sky-100 leading-relaxed">
              Analyze structured clinical biomarkers alongside unstructured symptoms and clinical notes across Diabetes, Heart Disease, Stroke, Liver, and Kidney modules with transparent SHAP &amp; LIME explainability.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
              1-Click Presentation Demo Access
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("patient")}
                className="px-3.5 py-2 rounded-xl bg-white text-sky-700 hover:bg-sky-50 text-xs font-bold shadow-sm transition disabled:opacity-60"
              >
                Enter as Demo Patient
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("doctor")}
                className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition disabled:opacity-60"
              >
                Enter as Demo Doctor
              </button>
            </div>
            <p className="text-[11px] text-sky-100/80 pt-2">
              Preliminary decision-support &amp; educational platform only. Not a substitute for medical diagnosis.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="p-8">
          <div className="flex gap-2 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded-lg transition ${
                mode === "login" ? "bg-white dark:bg-slate-900 shadow-sm text-sky-600" : "text-slate-500"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register_patient")}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1 ${
                mode === "register_patient" ? "bg-white dark:bg-slate-900 shadow-sm text-sky-600" : "text-slate-500"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Patient
            </button>
            <button
              type="button"
              onClick={() => setMode("register_doctor")}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1 ${
                mode === "register_doctor" ? "bg-white dark:bg-slate-900 shadow-sm text-sky-600" : "text-slate-500"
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
                  placeholder="Dr. Meera Nair / Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-sky-500 outline-none"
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
                placeholder="name@hospital.org"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Password</label>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            {mode === "register_patient" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Biological Sex</label>
                  <select
                    name="biological_sex"
                    value={form.biological_sex}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Blood Group</label>
                  <input
                    name="blood_group"
                    value={form.blood_group}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                </div>
              </div>
            )}

            {mode === "register_doctor" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Specialization</label>
                    <input
                      name="specialization"
                      required
                      value={form.specialization}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">License Number</label>
                    <input
                      name="license_number"
                      required
                      value={form.license_number}
                      onChange={handleChange}
                      placeholder="MED-12345"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Hospital / Clinic</label>
                  <input
                    name="hospital_name"
                    value={form.hospital_name}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {loading ? "Authenticating..." : mode === "login" ? "Sign In Securely" : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
