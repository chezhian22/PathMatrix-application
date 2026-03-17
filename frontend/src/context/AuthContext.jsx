import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("pm_token"));
  const [role, setRole] = useState(() => localStorage.getItem("pm_role"));
  const navigate = useNavigate();

  const login = (newToken, newRole) => {
    localStorage.setItem("pm_token", newToken);
    localStorage.setItem("pm_role", newRole);
    setToken(newToken);
    setRole(newRole);
  };

  const logout = () => {
    localStorage.removeItem("pm_token");
    localStorage.removeItem("pm_role");
    setToken(null);
    setRole(null);
    navigate("/login");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, role, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
