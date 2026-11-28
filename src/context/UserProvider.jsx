import { createContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";

export const UserContext = createContext();
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // NOTE: the user cookie is written by login (useAuthHook) with the
  // remember-me lifetime (7 days when checked, session otherwise).
  // It is deliberately NOT rewritten here — rewriting it would
  // reset a session cookie to the default lifetime and break
  // "remember me".

  useEffect(() => {
    const userCookie = Cookies.get(path.user);
    if (userCookie) {
      // C1: a corrupted user cookie used to throw during render and
      // blank the whole app. Drop it and send the user to login.
      try {
        const parsedUser = JSON.parse(userCookie);
        setUser(parsedUser);
      } catch {
        Cookies.remove(path.user);
        Cookies.remove(path.token);
        if (!window.location.pathname.includes("authentication")) {
          window.location.assign(`/${path.main}/authentication`);
        }
      }
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};
