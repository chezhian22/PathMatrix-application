import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const location = useLocation();

  const links = [
    { to: "/dashboard", label: t("nav.dashboard") },
    { to: "/aptitude", label: t("nav.aptitude") },
    { to: "/recommendations", label: t("nav.recommendations") },
    { to: "/chatbot", label: t("nav.chatbot") },
    { to: "/feedback", label: t("nav.feedback") }
  ];

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold text-blue-700 dark:text-blue-400">PATHMATRIX</Link>
        <div className="flex items-center gap-1 flex-wrap">
          {links.map((link) => (
            <Link key={link.to} to={link.to}
              className={`px-3 py-1 rounded text-sm font-medium transition ${location.pathname === link.to ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}>
              {link.label}
            </Link>
          ))}
          <button onClick={toggleTheme} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
            {dark ? "☀️" : "🌙"}
          </button>
          <button onClick={logout} className="px-3 py-1 rounded text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition">
            {t("auth.logout")}
          </button>
        </div>
      </div>
    </nav>
  );
}
