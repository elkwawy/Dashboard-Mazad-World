import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { UserContext } from "@/context/UserProvider";
import { message } from "antd";
import { path } from "@/constant/paths";
import axiosInstance from "@/hooks/axiosInstance";
import { getErrorMessage, applyFieldErrors } from "@/utils/api";

const useAuthHook = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  // H3 / A1: seconds left on a 429 lockout (login shares the auth
  // throttle with forgot/reset password). The Login page shows this
  // as an inline alert with a live countdown.
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const { user, setUser } = useContext(UserContext);

  const handleLogin = async (values, form) => {
    setLoading(true);
    setRateLimitSeconds(0);
    try {
      // New backend envelope: response.data is {user, token}
      // (unwrapped by the axios interceptor). user carries `role`
      // ('admin' | 'super_admin').
      const response = await axiosInstance.post("login", values);
      const userData = response.data;
      const accessToken = userData?.token;

      if (!accessToken) throw new Error("Invalid token received!");

      setUser(userData.user);
      // M2: real "remember me". Checked → the cookies live 7 days
      // (matching the backend token lifetime). Unchecked → session
      // cookies, gone when the browser closes. `secure` only on
      // https - a secure cookie is never stored over plain http,
      // which would break login on local development.
      const cookieOptions = {
        secure: window.location.protocol === "https:",
        ...(values.remember ? { expires: 7 } : {}),
      };
      Cookies.set(path.token, accessToken, cookieOptions);
      Cookies.set(path.user, JSON.stringify(userData.user), cookieOptions);

      message.success("Login successful!");
      navigate(`/${path.main}/dashboard`);
    } catch (error) {
      console.error("Login Error:", error);
      if (error?.response?.status === 429) {
        setRateLimitSeconds(error.retryAfterSeconds || 60);
      }
      // H2 / A3: bind 422 field errors to the form (e.g. a bad email
      // highlights the email field) instead of toast-only.
      const bound = form ? applyFieldErrors(form, error) : false;
      if (!bound) message.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const clearSession = () => {
    Cookies.remove(path.token);
    Cookies.remove(path.user);
    setUser(null);
  };

  const handleLogout = async () => {
    try {
      // Revoke the current token server-side (new backend).
      await axiosInstance.post("/logout");
    } catch (error) {
      // Logging out locally is still fine if the call fails
      // (e.g. the token already expired).
      console.warn("Logout request failed:", error);
    } finally {
      clearSession();
      navigate(`/${path.main}/authentication`);
      message.success("Logout successful!");
    }
  };

  const handleLogoutAll = async () => {
    try {
      await axiosInstance.post("/logout-all");
    } catch (error) {
      console.warn("Logout-all request failed:", error);
    } finally {
      clearSession();
      navigate(`/${path.main}/authentication`);
      message.success("Logged out from all devices!");
    }
  };

  return { handleLogin, loading, handleLogout, handleLogoutAll, user, rateLimitSeconds, setRateLimitSeconds };
};

export default useAuthHook;
