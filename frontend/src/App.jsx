import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Layout from "./components/Layout";
import SplashOpener from "./components/SplashOpener";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import AIPortalPage from "./pages/AIPortalPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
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

function OpenRoute({ children, requiredRole }) {
  const { user, loading, loginAsDemo } = useAuth();
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!loading && requiredRole && user?.role !== requiredRole) {
      setSwitching(true);
      loginAsDemo(requiredRole).finally(() => setSwitching(false));
    }
  }, [loading, requiredRole, user?.role]);

  if (loading || switching || (requiredRole && user?.role !== requiredRole)) {
    return (
      <Layout>
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0A4D9B]">
            Loading MedNexus Medical Portal...
          </p>
          <p className="text-xs text-slate-500">
            First startup takes ~10–15 seconds. Connecting automatically...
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

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/") {
      navigate("/", { replace: true });
    }
  }, []);

  const handleEnter = (targetPath = "/overview") => {
    navigate(targetPath);
  };

  return (
    <Routes>
      <Route path="/" element={<HomeLandingRoute onEnter={handleEnter} />} />
              <Route path="/auth" element={<Navigate to="/" replace />} />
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
                  <OpenRoute requiredRole="patient">
                    <PatientDashboard />
                  </OpenRoute>
                }
              />
              <Route
                path="/doctor"
                element={
                  <OpenRoute requiredRole="doctor">
                    <DoctorDashboard />
                  </OpenRoute>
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
