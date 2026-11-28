import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { UserProvider } from "@/context/UserProvider";
import { BrowserRouter as Router } from "react-router-dom";

// M22: never retry 4xx/5xx responses (a failed request is a failed
// request — retrying a 500 three times only floods a struggling
// backend). Retry at most once, and only on network errors (no
// response at all, e.g. the backend briefly unreachable).
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error?.response) return false;
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <UserProvider>
      <Router>
        {/* The single ConfigProvider lives in App.jsx (with the theme
            token) — M20: the duplicate wrapper that used to be here
            is removed. */}
        <App />
      </Router>
    </UserProvider>
  </QueryClientProvider>
);
