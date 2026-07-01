import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

// Inject Clerk token into every request
api.interceptors.request.use(async (config) => {
  try {
    // Clerk token is accessed via window.__clerk if available
    if (window.Clerk?.session) {
      const token = await window.Clerk.session.getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }

    const storedDevAuth =
      window.HIRELATTICE_DEV_AUTH ||
      JSON.parse(window.localStorage.getItem("hirelattice-dev-auth") || "null");
    if (storedDevAuth) {
      config.headers["x-dev-user-id"] = storedDevAuth.userId;
      config.headers["x-dev-user-role"] = storedDevAuth.role;
      config.headers["x-dev-user-email"] =
        storedDevAuth.emailAddresses?.[0]?.emailAddress || storedDevAuth.email || "";
    }
  } catch (_) {}
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;
