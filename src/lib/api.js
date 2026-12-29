import axios from "axios";
import { auth } from "./firebase";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? "http://localhost:3000"
    : "https://travel-guru-server-seven.vercel.app")
).replace(/\/$/, "");

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30_000,
});

// Attach a fresh Firebase ID token to every request (the SDK refreshes it).
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;

    // Token may have been revoked/expired between requests: force-refresh once.
    if (response?.status === 401 && auth.currentUser && config && !config._retried) {
      config._retried = true;
      config.headers.Authorization = `Bearer ${await auth.currentUser.getIdToken(true)}`;
      return api(config);
    }

    error.status = response?.status;
    error.details = response?.data?.details;
    error.message =
      response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "The server took too long to respond."
        : !response
          ? "Cannot reach the JR Tour & Travels server. Check your connection."
          : error.message);
    return Promise.reject(error);
  },
);

export const errorMessage = (error, fallback = "Something went wrong.") =>
  error?.message || fallback;

export default api;
