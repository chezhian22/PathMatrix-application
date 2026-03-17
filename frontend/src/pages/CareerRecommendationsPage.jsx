import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar";
import { careersAPI } from "../services/api";

export default function CareerRecommendationsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingRoadmap, setGeneratingRoadmap] = useState("");

  useEffect(() => {
    careersAPI.getRecommendations()
      .then((res) => setRecommendations(res.data.recommendations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleViewRoadmap = async (careerName) => {
    setGeneratingRoadmap(careerName);
    try {
      const res = await careersAPI.getRoadmap(careerName);
      navigate("/roadmap", { state: { roadmap: res.data, careerName } });
    } catch (err) {
      alert(err.response?.data?.error || t("error.generic"));
    } finally {
      setGeneratingRoadmap("");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2 dark:text-white">{t("recommendations.title")}</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{t("recommendations.subtitle")}</p>

        {recommendations.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-10 text-center">
            <div className="text-5xl mb-4">🎯</div>
            <h2 className="text-xl font-semibold mb-2 dark:text-white">{t("recommendations.no_results")}</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4">{t("recommendations.take_test_first")}</p>
            <button onClick={() => navigate("/aptitude")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition">
              {t("dashboard.take_test")}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-bold text-blue-200 dark:text-blue-900">#{i + 1}</span>
                      <h2 className="text-xl font-bold dark:text-white">{rec.career}</h2>
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all"
                          style={{ width: `${rec.suitability_score}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400 w-12 text-right">
                        {rec.suitability_score}%
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">{rec.reason}</p>
                  </div>
                  <button
                    onClick={() => handleViewRoadmap(rec.career)}
                    disabled={!!generatingRoadmap}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 whitespace-nowrap"
                  >
                    {generatingRoadmap === rec.career ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        {t("common.loading")}
                      </span>
                    ) : t("recommendations.view_roadmap")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
