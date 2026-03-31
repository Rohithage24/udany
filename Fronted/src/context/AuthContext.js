import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authId, setAuthId] = useState(localStorage.getItem("Authid"));

  const login = (id) => {
    localStorage.setItem("Authid", id);
    setAuthId(id);
  };

  const logout = () => {
    localStorage.removeItem("Authid");
    setAuthId(null);
  };

  // Automatically sync if localStorage changes in another tab
  useEffect(() => {
    const handleStorageChange = () => {
      setAuthId(localStorage.getItem("Authid"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <AuthContext.Provider value={{ authId, login, logout, isAuthenticated: !!authId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);