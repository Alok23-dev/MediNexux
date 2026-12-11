import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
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
    return <Navigate to="/doctor-login" replace />;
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
