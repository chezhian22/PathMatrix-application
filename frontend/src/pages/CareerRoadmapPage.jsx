import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar";

export default function CareerRoadmapPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { roadmap, careerName } = location.state || {};

  if (!roadmap) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <p className="dark:text-white">{t("roadmap.no_data")}</p>
          <button onClick={() => navigate("/recommendations")}
            className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg">{t("common.back")}</button>
        </div>
      </div>
    );
  }

  const rm = roadmap.roadmap || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button onClick={() => navigate("/recommendations")}
          className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-4 flex items-center gap-1">
          ← {t("common.back")}
        </button>
        <h1 className="text-3xl font-bold mb-2 dark:text-white">{careerName}</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">{t("roadmap.subtitle")}</p>

        {/* Steps — Vertical Timeline */}
        {rm.steps?.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-semibold mb-5 dark:text-white">{t("roadmap.steps")}</h2>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-200 dark:bg-blue-900" />
              <div className="space-y-6">
                {rm.steps.map((step, i) => (
                  <div key={i} className="flex gap-4 relative">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0 z-10">
                      {i + 1}
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex-1">
                      <p className="text-gray-700 dark:text-gray-200">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Courses */}
          {rm.courses?.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 dark:text-white">
                <span>🎓</span> {t("roadmap.courses")}
              </h2>
              <ul className="space-y-2">
                {rm.courses.map((course, i) => (
                  <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>{course}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Books */}
          {rm.books?.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 dark:text-white">
                <span>📚</span> {t("roadmap.books")}
              </h2>
              <ul className="space-y-2">
                {rm.books.map((book, i) => (
                  <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">•</span>
                    <span>{book}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills Required */}
          {rm.skills_required?.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 dark:text-white">
                <span>🛠️</span> {t("roadmap.skills_required")}
              </h2>
              <div className="flex flex-wrap gap-2">
                {rm.skills_required.map((skill, i) => (
                  <span key={i} className="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs px-2 py-1 rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
