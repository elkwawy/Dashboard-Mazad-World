import { createContext } from "react";

/**
 * The shared user context (role, setUser). Lives in its own file so
 * UserProvider.jsx exports only the provider component and the
 * fast-refresh rule `only-export-components` stays green
 * (QA mandate 2026-11-30, L2). Import from here, not from
 * UserProvider.jsx.
 */
export const UserContext = createContext();
