import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Brain,
  Building2,
  Calculator,
  Calendar,
  FlaskConical,
  Home,
  Languages,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Pill,
  ShieldAlert,
  Stethoscope,
  Sun,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import ProjectChatbot from "./ProjectChatbot";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

export default function Layout({ children }) {
  const { user, loginAsDemo } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const isDoctor = user?.role === "doctor" || user?.role === "admin";

  const handleDoctorLogout = async () => {
    await loginAsDemo("patient");
    navigate("/dashboard");
  };

  const navGroups = [
    {
      title: t.groups.ai,
      items: [
        { to: "/overview", label: t.nav.overview, icon: Home },
        { to: "/predict", label: t.nav.predict, icon: Activity },
        { to: "/ai-portal", label: t.nav.aiPortal, icon: Brain },
        { to: "/analytics", label: t.nav.analytics, icon: BarChart3 },
      ],
    },
    {
      title: t.groups.portals,
      items: [
        { to: "/dashboard", label: t.nav.patient, icon: LayoutDashboard },
        { to: "/doctor", label: t.nav.doctor, icon: Stethoscope, locked: !isDoctor },
      ],
    },
    {
      title: t.groups.medical,
      items: [
        { to: "/hospitals-near-me", label: t.nav.nearby, icon: MapPin },
        { to: "/appointments", label: t.nav.appointments, icon: Calendar },
        { to: "/lab-tests", label: t.nav.labTests, icon: FlaskConical },
        { to: "/pharmacy", label: t.nav.pharmacy, icon: Pill },
        { to: "/hospital", label: t.nav.hospital, icon: Building2 },
        { to: "/health-tools", label: t.nav.healthTools, icon: Calculator },
      ],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar - Independently Scrollable */}
      <aside className="w-64 hidden md:flex flex-col h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:hidden shrink-0">
        <Link
          to="/"
          className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition"
          title="Return to MedNexus Welcome Page"
        >
          <BrandLogo size={38} />
          <div>
            <h1 className="font-black text-sm tracking-wider text-slate-900 dark:text-white">
              MEDNEXUS
            </h1>
            <p className="text-[10px] font-semibold text-[#0A4D9B] dark:text-sky-400">
              Precision Care • Trusted Healing
            </p>
          </div>
        </Link>

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
              {group.items.map(({ to, label, icon: Icon, locked }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-[#0A4D9B] dark:bg-blue-950/60 dark:text-sky-300 font-semibold border-l-4 border-[#F43F5E]"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {label}
                  </span>
                  {locked && <Lock className="w-3.5 h-3.5 text-rose-500 shrink-0" title="Doctor Login Required" />}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 p-3">
            <p className="text-xs font-semibold truncate text-[#0A4D9B] dark:text-sky-200">
              {user?.full_name || "MedNexus Portal"}
            </p>
            <p className="text-[11px] text-blue-700 dark:text-sky-400 capitalize">
              Role: {user?.role || "patient"}
            </p>
          </div>
          {isDoctor ? (
            <button
              onClick={handleDoctorLogout}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout Doctor Panel
            </button>
          ) : (
            <Link
              to="/doctor-login"
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0A4D9B] hover:bg-[#083D7D] text-white transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              Doctor Login
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content - Independently Scrollable */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 print:hidden">
          <Link to="/" className="flex items-center gap-2 md:hidden">
            <BrandLogo size={26} />
            <span className="font-black text-sm tracking-wider text-slate-900 dark:text-white">MEDNEXUS</span>
          </Link>
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldAlert className="w-4 h-4 text-[#F43F5E] shrink-0" />
            <span>{t.headerNote}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* English / Hindi Toggle */}
            <button
              onClick={toggleLang}
              title="Switch English / Hindi"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/50 text-[#0A4D9B] dark:text-sky-200 text-xs font-bold hover:bg-blue-100 transition"
            >
              <Languages className="w-3.5 h-3.5 text-[#0A4D9B] dark:text-sky-300" />
              {lang === "en" ? "EN → हिंदी" : "हिंदी → EN"}
            </button>

            <button
              onClick={toggleTheme}
              title="Toggle light/dark theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Mobile Nav */}
        <div className="md:hidden flex gap-2 px-4 py-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 print:hidden">
          {allItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                  isActive ? "bg-[#0A4D9B] text-white" : "bg-slate-100 dark:bg-slate-800"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
      <ProjectChatbot />
    </div>
  );
}
