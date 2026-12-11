import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  MapPin,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import api from "../api/client";
import { BrandLogo } from "../components/BrandLogo";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Patient Info & Reports",
    desc: "Enter simple blood/health values, symptoms, or upload a PDF/TXT medical report.",
    icon: FileText,
    color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60",
  },
  {
    step: "02",
    title: "BioBERT Text Analysis",
    desc: "AI reads patient symptoms & doctor notes to understand clinical risk clues.",
    icon: Brain,
    color: "text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60",
  },
  {
    step: "03",
    title: "5 Disease ML Models",
    desc: "Runs trained XGBoost, LightGBM & Random Forest models for accurate risk scoring.",
    icon: Cpu,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60",
  },
  {
    step: "04",
    title: "Clear XAI Explanation",
    desc: "Shows SHAP & LIME charts in simple words so doctors & patients know why.",
    icon: Sparkles,
    color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60",
  },
];

const PLATFORM_MODULES = [
  {
    to: "/predict",
    title: "Disease Prediction (AI)",
    desc: "Check risk for 5 diseases with 1-click demo cases, BioBERT & SHAP/LIME.",
    icon: Activity,
    badge: "Core AI",
    color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60",
  },
  {
    to: "/ai-portal",
    title: "AI Report & Medicine Portal",
    desc: "Upload or paste reports/prescriptions to understand lab values & medicines.",
    icon: Brain,
    badge: "AI Portal",
    color: "text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60",
  },
  {
    to: "/hospitals-near-me",
    title: "Nearby Hospitals & Map",
    desc: "Find best hospitals & specialist doctors in Delhi NCR, Lucknow, or via GPS.",
    icon: MapPin,
    badge: "Google Maps",
    color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60",
  },
  {
    to: "/dashboard",
    title: "Patient Section & Onboarding",
    desc: "Fill minimum details OR upload doctor prescription to get a quick report.",
    icon: LayoutDashboard,
    badge: "Patient",
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60",
  },
  {
    to: "/doctor",
    title: "Doctor Section & Degree Setup",
    desc: "Onboard doctors manually or auto-build profile from latest degree.",
    icon: Stethoscope,
    badge: "Doctor",
    color: "text-sky-600 bg-sky-50 dark:bg-sky-950/60",
  },
  {
    to: "/appointments",
    title: "Appointments & OPD",
    desc: "Book doctor visits, manage live OPD tokens, and track consultation status.",
    icon: Calendar,
    badge: "Hospital",
    color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60",
  },
  {
    to: "/lab-tests",
    title: "Lab Tests & Reports",
    desc: "Record blood tests (HbA1c, KFT, LFT, Lipids) and print diagnostic reports.",
    icon: FlaskConical,
    badge: "Pathology",
    color: "text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60",
  },
  {
    to: "/pharmacy",
    title: "Pharmacy & E-Prescription",
    desc: "Search medicines, check stock & dosage, and print digital prescriptions.",
    icon: Pill,
    badge: "Pharmacy",
    color: "text-rose-600 bg-rose-50 dark:bg-rose-950/60",
  },
  {
    to: "/hospital",
    title: "Hospital Wards & ICU",
    desc: "Live ICU & ward bed tracker, medical departments, and 24x7 emergency guide.",
    icon: Building2,
    badge: "Wards & ER",
    color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60",
  },
  {
    to: "/analytics",
    title: "Model Analytics",
    desc: "Compare Accuracy, ROC-AUC, dataset stats, and top SHAP risk factors.",
    icon: BarChart3,
    badge: "Metrics",
    color: "text-violet-600 bg-violet-50 dark:bg-violet-950/60",
  },
];

export default function OverviewPage() {
  const [diseases, setDiseases] = useState([]);
  const { user } = useAuth();
  const { t } = useLanguage();
  const isDoctor = user?.role === "doctor" || user?.role === "admin";

  useEffect(() => {
    api
      .get("/diseases")
      .then((res) => setDiseases(res.data || []))
      .catch(() => setDiseases([]));
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0A4D9B] via-[#2563EB] to-[#60A5FA] text-white p-6 md:p-10 shadow-lg">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/15 text-xs font-semibold tracking-wide">
            <BrandLogo size={22} />
            {t.overview.badge}
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight leading-tight">
            {t.overview.heroTitle}
          </h1>
          <p className="text-sm md:text-base text-blue-50 leading-relaxed">
            {t.overview.heroDesc}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/predict"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white font-bold text-sm shadow-sm transition"
            >
              <Activity className="w-4 h-4" />
              {t.overview.btnPredict}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/hospitals-near-me"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition"
            >
              <MapPin className="w-4 h-4" />
              {t.overview.btnHospitals}
            </Link>
          </div>
        </div>
      </section>

      {/* All 8 Platform Modules */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight">{t.overview.modulesTitle}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.overview.modulesSub}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLATFORM_MODULES.map(({ to, title, desc, icon: Icon, badge, color }) => {
            const isLocked = to === "/doctor" && !isDoctor;
            return (
              <Link
                key={to}
                to={to}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-teal-500 hover:shadow-md transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      isLocked
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {isLocked ? "Doctor Only 🔒" : badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-sm group-hover:text-teal-600 transition">{title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Simple 4-Step AI Pipeline */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">{t.overview.pipelineTitle}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.overview.pipelineSub}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PIPELINE_STEPS.map(({ step, title, desc, icon: Icon, color }) => (
            <div
              key={step}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">STEP {step}</span>
              </div>
              <h3 className="text-sm font-bold">{title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Supported Disease Modules */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-rose-500" />
            5 Trained Disease Prediction Models
          </h2>
          <Link to="/predict" className="text-xs font-semibold text-teal-600 hover:underline">
            Test All Models →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {diseases.map((d) => {
            const auc = d.metrics?.roc_auc ? `${(d.metrics.roc_auc * 100).toFixed(1)}%` : "Trained";
            const acc = d.metrics?.accuracy ? `${(d.metrics.accuracy * 100).toFixed(1)}%` : "Ready";
            return (
              <div
                key={d.disease_key}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm">{d.display_name}</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Best Model: <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{d.best_model}</span>
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex gap-3">
                    <span>
                      ROC-AUC: <strong className="text-teal-600">{auc}</strong>
                    </span>
                    <span>
                      Accuracy: <strong>{acc}</strong>
                    </span>
                  </div>
                  <Link to="/predict" className="font-semibold text-teal-600 hover:underline">
                    Check Risk →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
