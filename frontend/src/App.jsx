import React from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import SplashOpener from "./components/SplashOpener";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import AIPortalPage from "./pages/AIPortalPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import AuthPage from "./pages/AuthPage";
import DoctorDashboard from "./pages/DoctorDashboard";
import HealthToolsPage from "./pages/HealthToolsPage";
import HospitalPage from "./pages/HospitalPage";
import LabTestsPage from "./pages/LabTestsPage";
import NearbyHospitalsPage from "./pages/NearbyHospitalsPage";
import OverviewPage from "./pages/OverviewPage";
import PatientDashboard from "./pages/PatientDashboard";
import PharmacyPage from "./pages/PharmacyPage";
import PredictPage from "./pages/PredictPage";

function HomeLandingRoute({ onEnter }) {
  return <SplashOpener onEnter={onEnter} />;
}

function OpenRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Layout>
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0A4D9B]">
            Loading MedNexus Medical Portal...
          </p>
          <p className="text-xs text-slate-500">
            Connecting to clinical server...
          </p>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="p-8 text-center text-sm text-rose-600">
          Backend server is starting or not reachable at http://localhost:8000. Please wait a moment and refresh.
        </div>
      </Layout>
    );
  }

  return <Layout>{children}</Layout>;
}

function DoctorRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Layout>
        <div className="p-10 text-center text-sm text-[#0A4D9B]">Verifying Doctor access...</div>
      </Layout>
    );
  }

  if (!user || (user.role !== "doctor" && user.role !== "admin")) {
    return (
      <Layout>
        <div className="max-w-lg mx-auto mt-12 rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-md">
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto font-extrabold text-xl">
            🔒
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Doctor Panel — Access Restricted
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Patient accounts cannot access the Doctor Panel. Only verified Doctors can view this section (and Doctors can access both Doctor &amp; Patient panels).
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/doctor-login"
              className="px-5 py-2.5 rounded-xl bg-[#0A4D9B] hover:bg-[#083D7D] text-white text-xs font-bold transition"
            >
              Sign In / Sign Up as Doctor
            </Link>
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Back to Patient Panel
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAsDemo } = useAuth();

  React.useEffect(() => {
    if (location.pathname !== "/" && location.pathname !== "/doctor-login") {
      navigate("/", { replace: true });
    }
  }, []);

  const handleEnter = async (targetPath = "/overview") => {
    if (targetPath === "/dashboard") {
      try {
        await loginAsDemo("patient");
      } catch {
        // fallback handled by AuthContext
      }
    }
    navigate(targetPath);
  };

  return (
    <Routes>
      <Route path="/" element={<HomeLandingRoute onEnter={handleEnter} />} />
      <Route path="/doctor-login" element={<AuthPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/overview"
        element={
          <OpenRoute>
            <OverviewPage />
          </OpenRoute>
        }
      />
      <Route
        path="/predict"
        element={
          <OpenRoute>
            <PredictPage />
          </OpenRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <OpenRoute>
            <PatientDashboard />
          </OpenRoute>
        }
      />
      <Route
        path="/doctor"
        element={
          <DoctorRoute>
            <DoctorDashboard />
          </DoctorRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <OpenRoute>
            <AnalyticsPage />
          </OpenRoute>
        }
      />
      <Route
        path="/appointments"
        element={
          <OpenRoute>
            <AppointmentsPage />
          </OpenRoute>
        }
      />
      <Route
        path="/lab-tests"
        element={
          <OpenRoute>
            <LabTestsPage />
          </OpenRoute>
        }
      />
      <Route
        path="/pharmacy"
        element={
          <OpenRoute>
            <PharmacyPage />
          </OpenRoute>
        }
      />
      <Route
        path="/hospital"
        element={
          <OpenRoute>
            <HospitalPage />
          </OpenRoute>
        }
      />
      <Route
        path="/health-tools"
        element={
          <OpenRoute>
            <HealthToolsPage />
          </OpenRoute>
        }
      />
      <Route
        path="/ai-portal"
        element={
          <OpenRoute>
            <AIPortalPage />
          </OpenRoute>
        }
      />
      <Route
        path="/hospitals-near-me"
        element={
          <OpenRoute>
            <NearbyHospitalsPage />
          </OpenRoute>
        }
      />
      <Route path="/onboarding" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
