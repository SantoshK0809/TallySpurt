import axios from "axios";

const AUTH_EXEMPT_401_PATHS = [
  "/auth/me",
  "/auth/login",
  "/auth/admin/login",
  "/auth/logout",
  "/auth/admin/logout",
];

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? null;
    const payload = error.response?.data;
    const requestUrl = error.config?.url || "";

    const normalizedError = {
      status,
      message:
        payload?.message ||
        (error.response
          ? "Request failed. Please try again."
          : "Unable to reach the server. Please check your connection."),
      errors: Array.isArray(payload?.errors) ? payload.errors : [],
      code: error.code || null,
      isNetworkError: !error.response,
      originalError: error,
    };

    const isAuthExempt = AUTH_EXEMPT_401_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (status === 401 && !isAuthExempt && typeof unauthorizedHandler === "function") {
      unauthorizedHandler(normalizedError);
    }

    return Promise.reject(normalizedError);
  }
);

export default api;
