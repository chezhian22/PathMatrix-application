import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import Navbar from "../components/Navbar";
import { studentAPI, aptitudeAPI, careersAPI } from "../services/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function StudentDashboard() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState({});
  const [aptitude, setAptitude] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, recsRes] = await Promise.all([
          studentAPI.getProfile(),
          careersAPI.getRecommendations()
        ]);
        setProfile(profileRes.data.profile || {});
        setRecommendations(recsRes.data.recommendations || []);

        // Check if aptitude taken by seeing if recommendations exist or checking scores
        if (recsRes.data.recommendations?.length > 0) {
          setAptitude(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Dummy aptitude scores from localStorage if available
  const scores = JSON.parse(localStorage.getItem("pm_scores") || "null");

  const chartData = scores
    ? {
        labels: [t("aptitude.logical"), t("aptitude.numerical"), t("aptitude.analytical"), t("aptitude.interest")],
        datasets: [{
          label: t("dashboard.aptitude_scores"),
          data: [scores.logical_score, scores.numerical_score, scores.analytical_score, scores.interest_score],
          backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"],
          borderRadius: 6
        }]
      }
    : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 dark:text-white">{t("dashboard.welcome")}, {profile.full_name || t("common.student")} 👋</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Profile Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-2xl font-bold text-blue-700 dark:text-blue-300">
                {(profile.full_name || "S").charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-semibold dark:text-white">{profile.full_name || "—"}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{profile.gender || "—"}</p>
              </div>
            </div>
            <div className="text-sm space-y-1 dark:text-gray-300">
              <p><span className="font-medium">{t("register.interests")}:</span> {(profile.interests || []).slice(0, 3).join(", ") || "—"}</p>
              <p><span className="font-medium">{t("register.skills")}:</span> {(profile.skills || []).slice(0, 3).join(", ") || "—"}</p>
            </div>
          </div>

          {/* Aptitude Status */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 flex flex-col justify-between">
            <h3 className="font-semibold mb-3 dark:text-white">{t("dashboard.aptitude_status")}</h3>
            {aptitude || scores ? (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-green-500 text-xl">✓</span>
                  <span className="text-green-600 dark:text-green-400 font-medium">{t("dashboard.test_completed")}</span>
                </div>
                {scores && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t("aptitude.overall")}: <strong>{scores.overall_score}%</strong></p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{t("dashboard.test_not_taken")}</p>
                <Link to="/aptitude" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                  {t("dashboard.take_test")}
                </Link>
              </div>
            )}
          </div>

          {/* Quick Navigation */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
            <h3 className="font-semibold mb-3 dark:text-white">{t("dashboard.quick_links")}</h3>
            <div className="space-y-2">
              {[
                { to: "/aptitude", label: t("nav.aptitude"), icon: "📝" },
                { to: "/recommendations", label: t("nav.recommendations"), icon: "🎯" },
                { to: "/chatbot", label: t("nav.chatbot"), icon: "💬" },
                { to: "/feedback", label: t("nav.feedback"), icon: "⭐" }
              ].map((link) => (
                <Link key={link.to} to={link.to}
                  className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Aptitude Chart */}
        {chartData && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4 dark:text-white">{t("dashboard.aptitude_scores")}</h2>
            <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100 } } }} />
          </div>
        )}

        {/* Top Career Recommendations */}
        {recommendations.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4 dark:text-white">{t("dashboard.top_careers")}</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {recommendations.slice(0, 3).map((rec, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold dark:text-white">{rec.career}</h3>
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{rec.suitability_score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                    <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${rec.suitability_score}%` }} />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{rec.reason}</p>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link to="/recommendations" className="text-blue-600 dark:text-blue-400 hover:underline text-sm">
                {t("dashboard.view_all_recommendations")} →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
