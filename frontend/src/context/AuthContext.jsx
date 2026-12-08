import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

const DEMO_CREDS = {
  patient: { email: "patient@medai.local", password: "PatientDemo@123" },
  doctor: { email: "doctor@medai.local", password: "DoctorDemo@123" },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("medai_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("medai_token"));
  const [loading, setLoading] = useState(true);

  const loginAsDemo = async (role = "patient") => {
    const creds = DEMO_CREDS[role] || DEMO_CREDS.patient;
    const res = await api.post("/auth/login", creds);
    const { access_token, user: userObj } = res.data;
    localStorage.setItem("medai_token", access_token);
    localStorage.setItem("medai_user", JSON.stringify(userObj));
    setToken(access_token);
    setUser(userObj);
    return userObj;
  };

  useEffect(() => {
    let active = true;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    const initSession = async () => {
      for (let attempt = 0; attempt < 15; attempt++) {
        if (!active) return;
        try {
          if (token) {
            const res = await api.get("/auth/me");
            if (active) {
              setUser(res.data);
              localStorage.setItem("medai_user", JSON.stringify(res.data));
              setLoading(false);
            }
            return;
          }
          await loginAsDemo("patient");
          if (active) setLoading(false);
          return;
        } catch (err) {
          const isAuthError = err?.response?.status === 401 || err?.response?.status === 403;
          if (isAuthError) {
            try {
              await loginAsDemo("patient");
              if (active) setLoading(false);
              return;
            } catch {
              // retry if backend is still starting
            }
          }
          await sleep(2000);
        }
      }
      if (active) {
        setUser(null);
        setToken(null);
        setLoading(false);
      }
    };

    initSession();
    return () => {
      active = false;
    };
  }, []);

  const setSession = (accessToken, userObj) => {
    localStorage.setItem("medai_token", accessToken);
    localStorage.setItem("medai_user", JSON.stringify(userObj));
    setToken(accessToken);
    setUser(userObj);
  };

  const logout = () => {
    localStorage.removeItem("medai_token");
    localStorage.removeItem("medai_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, setSession, loginAsDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
