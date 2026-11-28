import axios from "axios";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";
import { getRetryAfterSeconds } from "@/utils/api";

// Phase 1 (new backend): the API base URL comes from the environment
// (VITE_API_URL) so the same build can point at local / staging /
// production. Default is the local backend.
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
});

// The token is read from the cookie on EVERY request (not once at
// import time) - otherwise the token stored by login is never used
// until a full page reload.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = Cookies.get(path.token);
    // Accept: application/json is required: without it Laravel's
    // auth middleware redirects to a (non-existent) login route and
    // the API answers 500 instead of 401.
    config.headers.Accept = "application/json";
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// The new backend wraps every response in the envelope
// {success, message, data, meta}. Unwrap it centrally so every hook
// sees the payload directly: response.data is the payload (array for
// lists, object for single items), response.meta is the pagination
// info (null for non-paginated responses).
axiosInstance.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      response.data = payload.data ?? null;
      response.meta = payload.meta ?? null;
      response.envelopeMessage = payload.message ?? null;
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const payload = error?.response?.data;

    // Validation errors (422) carry the field errors in
    // data.errors: {field: [msg, ...]}. Flatten them into the
    // message so the existing error display shows the real reasons
    // instead of the generic "Validation error".
    if (status === 422 && payload?.data?.errors) {
      const messages = Object.values(payload.data.errors).flat();
      if (messages.length > 0) {
        payload.message = messages.join(" ");
      }
    }

    // H3: 403 / 429 are surfaced with clear messages by
    // getErrorMessage() (utils/api.js) — 403 needs owner /
    // super_admin permission, 429 carries a wait time from the
    // Retry-After header. Attach the parsed wait here so pages
    // (login / forgot password) can show a live countdown.
    if (status === 429) {
      error.retryAfterSeconds = getRetryAfterSeconds(error);
    }

    // A 401 on a protected call means the token is gone/expired:
    // clear the session and send the user back to the login page.
    // Auth endpoints themselves (login / forgot-password) are
    // excluded - a failed login must stay on the login page and
    // show its own error.
    const url = String(error?.config?.url || "");
    const isAuthCall =
      url.includes("login") ||
      url.includes("forgot-password") ||
      url.includes("reset-password");
    if (status === 401 && !isAuthCall) {
      Cookies.remove(path.token);
      Cookies.remove(path.user);
      if (!window.location.pathname.includes("authentication")) {
        window.location.assign(`/${path.main}/authentication`);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
