import { createContext, useLayoutEffect, useState } from "react";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<{ email: string; username: string }>(null);
  const [isLoading, setIsLoading] = useState(true);

  useLayoutEffect(() => {
    const getUser = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("jwt");

      if (!token) return setUser(null);

      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/me`, {
        headers: { autorization: `Bearer ${token}` },
        credentials: "include",
      });
      const json = await res.json();

      if (!json.success) return setUser(null);

      setUser(json.data.user);
      setIsLoading(false);
    };

    getUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
