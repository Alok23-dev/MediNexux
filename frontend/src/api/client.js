import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("medai_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("medai_token");
      localStorage.removeItem("medai_user");
    }
    return Promise.reject(error);
  }
);

export default api;
