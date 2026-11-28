import dayjs from "dayjs";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";

/** One consistent date format across the whole dashboard (L9). */
export function formatDate(value) {
  if (!value) return "—";
  const d = dayjs(value);
  return d.isValid() ? d.format("YYYY-MM-DD") : "—";
}

/** One consistent date-time format across the whole dashboard (L9). */
export function formatDateTime(value) {
  if (!value) return "—";
  const d = dayjs(value);
  return d.isValid() ? d.format("YYYY-MM-DD HH:mm") : "—";
}

/**
 * Read the logged-in user's role from UserContext's cookie fallback.
 * Used where a component has no access to the context (e.g. the
 * role tag before the context finishes loading — L2/A9).
 */
export function readUserRole() {
  try {
    return JSON.parse(Cookies.get(path.user) || "null")?.role;
  } catch {
    return undefined;
  }
}

/** Safely read the logged-in user object from its cookie (C1). */
export function readUserFromCookie() {
  try {
    return JSON.parse(Cookies.get(path.user) || "null");
  } catch {
    Cookies.remove(path.user);
    return null;
  }
}
