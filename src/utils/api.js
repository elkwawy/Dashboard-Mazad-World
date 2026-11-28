import { message } from "antd";

// Shared API helpers for the new backend envelope
// {success, message, data, meta} (+ data.errors on 422).

/** Flatten an axios error into a list of human-readable messages. */
export function getErrorMessages(error, fallback = "An unexpected error occurred!") {
  const payload = error?.response?.data;
  if (payload?.data?.errors) {
    const messages = Object.values(payload.data.errors).flat().filter(Boolean);
    if (messages.length > 0) return messages.map(String);
  }
  if (payload?.message) return [String(payload.message)];
  if (error?.message) return [String(error.message)];
  return [fallback];
}

/** Show an axios error as antd error message(s). */
export function showApiError(error, fallback) {
  getErrorMessages(error, fallback).forEach((msg) => message.error(msg));
}

/**
 * Seconds to wait after a 429, from the Retry-After header, the
 * response body (retry_after / seconds), or the message text
 * ("... in 42 seconds"). Defaults to 60 (the auth throttle window).
 */
export function getRetryAfterSeconds(error) {
  const headers = error?.response?.headers || {};
  const rawHeader = headers["retry-after"] ?? headers["Retry-After"];
  if (rawHeader != null) {
    const n = Number(rawHeader);
    if (Number.isFinite(n) && n > 0) return Math.ceil(n);
    const date = Date.parse(String(rawHeader));
    if (Number.isFinite(date)) {
      return Math.max(1, Math.ceil((date - Date.now()) / 1000));
    }
  }
  const payload = error?.response?.data;
  const fromBody =
    payload?.retry_after ?? payload?.data?.retry_after ?? payload?.seconds;
  if (fromBody != null && Number.isFinite(Number(fromBody)) && Number(fromBody) > 0) {
    return Math.ceil(Number(fromBody));
  }
  const text = String(payload?.message || error?.message || "");
  const match = text.match(/(\d+)\s*(?:seconds?|secs?|s\b)/i);
  if (match) return Math.max(1, Number(match[1]));
  return 60;
}

/** One message string (joined) for places that need a single string. */
export function getErrorMessage(error, fallback) {
  const status = error?.response?.status;
  // H3: 403 / 429 get a clear, actionable message instead of the
  // generic axios / backend wording.
  if (status === 403) {
    const backend = error?.response?.data?.message;
    return backend
      ? `Access denied: ${backend} (this action needs owner / super_admin permission).`
      : "Access denied: this action needs owner / super_admin permission.";
  }
  if (status === 429) {
    const wait = getRetryAfterSeconds(error);
    return `Too many requests. Please wait ${wait} second${wait === 1 ? "" : "s"} before trying again.`;
  }
  return getErrorMessages(error, fallback).join(" ");
}

/**
 * Structured 422 field errors: {field: [msg, ...]} from the
 * envelope's data.errors (the interceptor also merges them into
 * payload.message, but the structured form is what binds to fields).
 */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.data?.errors;
  if (!errors || typeof errors !== "object") return null;
  const out = {};
  Object.entries(errors).forEach(([field, msgs]) => {
    const list = (Array.isArray(msgs) ? msgs : [msgs]).filter(Boolean).map(String);
    if (list.length > 0) out[field] = list;
  });
  return Object.keys(out).length > 0 ? out : null;
}

/**
 * Bind 422 errors to an antd Form (H2): every backend field error
 * highlights its field (e.g. a duplicate email highlights the email
 * field). Returns true when at least one field was bound.
 * Field names the backend does not know (e.g. `password_confirmation`
 * vs `password`) are mapped where the form uses a different name.
 */
export function applyFieldErrors(form, error, fieldMap = {}) {
  if (!form || typeof form.setFields !== "function") return false;
  const errors = getFieldErrors(error);
  if (!errors) return false;
  const fields = Object.entries(errors).map(([field, msgs]) => ({
    name: fieldMap[field] || field,
    errors: msgs,
  }));
  if (fields.length === 0) return false;
  form.setFields(fields);
  return true;
}
