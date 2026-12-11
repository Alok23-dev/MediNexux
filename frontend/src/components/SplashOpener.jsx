import React from "react";
import {
  Activity,
  Brain,
  ChevronRight,
  ClipboardPlus,
  Cpu,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export default function SplashOpener({ onEnter }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top White Navigation Bar */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left Logo */}
          <div className="flex items-center gap-3">
            <BrandLogo size={38} />
            <div>
              <h1 className="font-black text-xl tracking-wider text-slate-900 leading-none">
                MEDNEXUS
              </h1>
              <p className="text-[9px] font-bold tracking-[0.18em] text-[#0A4D9B] uppercase mt-1">
                PRECISION CARE • TRUSTED HEALING
              </p>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button onClick={() => onEnter("/overview")} className="hover:text-[#0A4D9B] transition">
              Home
            </button>
            <button onClick={() => onEnter("/predict")} className="hover:text-[#0A4D9B] transition">
              Services
            </button>
            <button onClick={() => onEnter("/dashboard")} className="hover:text-[#0A4D9B] transition">
              About Us
            </button>
            <button onClick={() => onEnter("/doctor-login")} className="hover:text-[#0A4D9B] transition">
              Our Doctor
            </button>
            <button onClick={() => onEnter("/appointments")} className="hover:text-[#0A4D9B] transition">
              Appointment
            </button>
            <button onClick={() => onEnter("/hospitals-near-me")} className="hover:text-[#0A4D9B] transition">
              Contact
            </button>
          </nav>

          {/* Right Coral CTA Button */}
          <button
            onClick={() => onEnter("/appointments")}
            className="inline-flex items-center bg-[#F43F5E] hover:bg-[#E11D48] text-white text-xs sm:text-sm font-bold rounded-md overflow-hidden shadow-sm transition"
          >
            <span className="px-4 py-2.5">Book An Appointment</span>
            <span className="px-2.5 py-2.5 bg-white/15 flex items-center justify-center">
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </header>

      {/* Main Blue Gradient Hero Banner */}
      <section className="relative bg-gradient-to-r from-[#0A4D9B] via-[#2563EB] to-[#93C5FD] text-white overflow-hidden">
        {/* Subtle decorative dot grid */}
        <div
          className="absolute right-[26%] top-12 w-24 h-24 opacity-25 pointer-events-none hidden md:block"
          style={{
            backgroundImage: "radial-gradient(#ffffff 2px, transparent 2px)",
            backgroundSize: "12px 12px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-24 md:py-16 md:pb-28 grid lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Hero Typography */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight">
              Your Health Is
              <span
                className="block mt-1"
                style={{
                  color: "transparent",
                  WebkitTextStroke: "1.8px #FFFFFF",
                }}
              >
                Our Priority.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-blue-50/95 leading-relaxed max-w-lg">
              MedNexus brings together expert doctors, smart disease risk screening, digital lab reports,
              medicine guidance, and nearby hospital care — making quality healthcare simple and accessible
              for every patient.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onEnter("/appointments")}
                className="inline-flex items-center bg-[#F43F5E] hover:bg-[#E11D48] text-white text-sm font-bold rounded-md overflow-hidden shadow-lg transition"
              >
                <span className="px-5 py-3">Book An Appointment</span>
                <span className="px-3 py-3 bg-white text-[#F43F5E] flex items-center justify-center">
                  <ChevronRight className="w-4 h-4" />
                </span>
              </button>

              <button
                onClick={() => onEnter("/overview")}
                className="px-5 py-3 rounded-md bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-bold transition"
              >
                Enter Full Portal →
              </button>
            </div>
          </div>

          {/* Right Doctors Team Photo */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20">
              <img
                src="/doctors-hero.jpg"
                alt="MedNexus Medical Specialists"
                className="w-full h-72 sm:h-80 object-cover object-top"
              />
            </div>
          </div>
        </div>

        {/* Right Floating Coral Quick-Action Strip */}
        <div className="hidden md:flex flex-col gap-3 bg-[#F43F5E] text-white py-3.5 px-2.5 rounded-l-xl shadow-lg absolute right-0 top-1/2 -translate-y-1/2 z-20">
          <button onClick={() => onEnter("/hospital")} title="Emergency & ICU" className="hover:scale-110 transition">
            <PhoneCall className="w-4 h-4" />
          </button>
          <button onClick={() => onEnter("/hospitals-near-me")} title="Nearby Hospitals" className="hover:scale-110 transition">
            <MapPin className="w-4 h-4" />
          </button>
          <button onClick={() => onEnter("/predict")} title="Disease Prediction" className="hover:scale-110 transition">
            <HeartPulse className="w-4 h-4" />
          </button>
          <button onClick={() => onEnter("/doctor-login")} title="Doctor Login" className="hover:scale-110 transition">
            <Stethoscope className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Overlapping White 3-Column Feature Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 -mt-12 relative z-20 w-full">
        <div className="bg-white rounded-xl shadow-xl border border-slate-100 grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <button
            onClick={() => onEnter("/predict")}
            className="p-6 flex items-start gap-4 text-left hover:bg-slate-50/80 transition rounded-t-xl md:rounded-l-xl md:rounded-tr-none"
          >
            <div className="w-12 h-12 rounded-full bg-[#F43F5E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Disease Risk &amp; Lab Check</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Check risk for 5 major diseases and understand your blood &amp; lab reports in simple words.
              </p>
            </div>
          </button>

          <button
            onClick={() => onEnter("/dashboard")}
            className="p-6 flex items-start gap-4 text-left hover:bg-slate-50/80 transition"
          >
            <div className="w-12 h-12 rounded-full bg-[#F43F5E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <ClipboardPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Patient &amp; Medicine Care</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Fill health details or upload a prescription to get a clear report, medicine guide &amp; dosage.
              </p>
            </div>
          </button>

          <button
            onClick={() => onEnter("/hospitals-near-me")}
            className="p-6 flex items-start gap-4 text-left hover:bg-slate-50/80 transition rounded-b-xl md:rounded-r-xl md:rounded-bl-none"
          >
            <div className="w-12 h-12 rounded-full bg-[#F43F5E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Best Doctors &amp; Hospitals</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Find top specialists in Delhi NCR, Lucknow, or your city with Google Maps &amp; 24x7 ICU info.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* HALF-PAGE SCROLLABLE LOWER SECTION: MOTIVATION, TECHNOLOGY & MEDICAL TERMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-10 w-full">
        {/* Motivation + Core Technology */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl bg-blue-50/70 border border-blue-100 p-6 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A4D9B] text-white text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" /> Our Motivation
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Why We Built MedNexus
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Many patients struggle to understand complex lab reports, handwritten prescriptions, and early warning
              signs of chronic illnesses like Diabetes, Heart Disease, Stroke, Liver, and Kidney conditions.
              MedNexus bridges this gap by combining transparent clinical risk scoring, plain-language medicine
              explanations, and direct access to nearby specialists.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {[
              {
                icon: Cpu,
                title: "5 Disease ML Models",
                desc: "Trained XGBoost, LightGBM & Random Forest models for Diabetes, Heart, Stroke, Liver & Kidney risk.",
              },
              {
                icon: Brain,
                title: "BioBERT Clinical NLP",
                desc: "Reads patient symptoms, medical history, and uploaded PDF/TXT reports to add clinical context.",
              },
              {
                icon: Sparkles,
                title: "SHAP & LIME Explainability",
                desc: "Shows clear charts explaining exactly why a risk score is Low, Moderate, or High.",
              },
              {
                icon: Activity,
                title: "Complete Hospital Suite",
                desc: "Includes OPD Appointments, Lab Tests, Pharmacy E-Rx, Wards/ICU, Blood Bank & Nearby Maps.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start gap-3.5 shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A4D9B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Common Medical Terms Strip */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Key Medical Terms Explained Simply</h3>
            <button
              onClick={() => onEnter("/ai-portal")}
              className="text-xs font-bold text-[#F43F5E] hover:underline"
            >
              Open AI Report &amp; Medicine Portal →
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <p className="font-bold text-[#0A4D9B]">HbA1c</p>
              <p className="text-slate-500 mt-1">3-month average blood sugar test. Below 5.7% is normal.</p>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <p className="font-bold text-[#0A4D9B]">Blood Pressure (BP)</p>
              <p className="text-slate-500 mt-1">Normal is ~120/80 mm Hg. Above 140/90 needs medical care.</p>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <p className="font-bold text-[#0A4D9B]">Lipid / Cholesterol</p>
              <p className="text-slate-500 mt-1">Blood fat levels; keeping LDL low protects heart arteries.</p>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <p className="font-bold text-[#0A4D9B]">Serum Creatinine</p>
              <p className="text-slate-500 mt-1">Key kidney filter test. Normal range is ~0.6–1.2 mg/dL.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            <strong className="text-[#0A4D9B]">MEDNEXUS</strong> — Precision Care • Trusted Healing
          </span>
          <span>
            Preliminary clinical decision-support only. Always consult a qualified doctor for treatment.
          </span>
        </div>
      </footer>
    </div>
  );
}
