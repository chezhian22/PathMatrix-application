import React, { useEffect, useState } from "react";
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
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { adminAPI } from "../services/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [tab, setTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadStudents = async (q = "") => {
    setLoading(true);
    try {
      const res = await adminAPI.getStudents(q);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      const res = await adminAPI.getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadFeedback = async () => {
    try {
      const res = await adminAPI.getFeedback();
      setFeedback(res.data.feedback || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (tab === "students") loadStudents(search);
    if (tab === "analytics") loadAnalytics();
    if (tab === "feedback") loadFeedback();
  }, [tab]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadStudents(search);
  };

  const handleViewStudent = async (id) => {
    try {
      const res = await adminAPI.getStudent(id);
      setSelected(res.data);
    } catch (err) {
      alert(t("error.generic"));
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm(t("admin.confirm_delete"))) return;
    try {
      await adminAPI.deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      if (selected?.user?._id === id) setSelected(null);
    } catch (err) {
      alert(t("error.generic"));
    }
  };

  const chartData = analytics?.top_careers?.length > 0 ? {
    labels: analytics.top_careers.map((c) => c.career),
    datasets: [{
      label: t("admin.recommendations_count"),
      data: analytics.top_careers.map((c) => c.count),
      backgroundColor: "#3b82f6",
      borderRadius: 6
    }]
  } : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-56 bg-white dark:bg-gray-800 border-r dark:border-gray-700 shadow flex flex-col">
        <div className="p-5 border-b dark:border-gray-700">
          <h1 className="text-lg font-bold text-blue-700 dark:text-blue-400">PATHMATRIX</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t("admin.title")}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {[
            { key: "students", icon: "👥", label: t("admin.students") },
            { key: "analytics", icon: "📊", label: t("admin.analytics") },
            { key: "feedback", icon: "💬", label: t("nav.feedback") }
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => { setTab(item.key); setSelected(null); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${tab === item.key ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t dark:border-gray-700 space-y-1">
          <button onClick={toggleTheme}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
            {dark ? "☀️" : "🌙"} {dark ? t("theme.light") : t("theme.dark")}
          </button>
          <button onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
            🚪 {t("auth.logout")}
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-auto p-6">
        {/* Students Tab */}
        {tab === "students" && !selected && (
          <div>
            <h2 className="text-xl font-bold mb-4 dark:text-white">{t("admin.students")}</h2>
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("admin.search_placeholder")}
                className="flex-1 border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                {t("common.search")}
              </button>
            </form>
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      {[t("register.full_name"), t("auth.email"), t("admin.joined"), t("admin.test_status"), t("common.actions")].map((h) => (
                        <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {students.map((s) => (
                      <tr key={s.id} onClick={() => handleViewStudent(s.id)}
                        className="hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer transition">
                        <td className="px-4 py-3 font-medium dark:text-white">{s.full_name || s.username}</td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{s.email}</td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.test_taken ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300" : "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300"}`}>
                            {s.test_taken ? t("admin.completed") : t("admin.pending")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={(e) => handleDelete(s.id, e)}
                            className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                          >
                            {t("common.delete")}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-400">{t("admin.no_students")}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Student Detail */}
        {tab === "students" && selected && (
          <div>
            <button onClick={() => setSelected(null)} className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-4">
              ← {t("common.back")}
            </button>
            <h2 className="text-xl font-bold mb-4 dark:text-white">
              {selected.profile?.full_name || selected.user?.username}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                <h3 className="font-semibold mb-3 dark:text-white">{t("dashboard.profile")}</h3>
                {Object.entries(selected.profile || {}).filter(([k]) => !["_id", "user_id"].includes(k)).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm py-1 border-b dark:border-gray-700">
                    <span className="text-gray-500 dark:text-gray-400 capitalize">{k.replace(/_/g, " ")}</span>
                    <span className="dark:text-white font-medium">{Array.isArray(v) ? v.join(", ") : String(v)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                <h3 className="font-semibold mb-3 dark:text-white">{t("admin.aptitude_scores")}</h3>
                {Object.entries(selected.aptitude || {}).filter(([k]) => k.endsWith("_score")).map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm py-1 border-b dark:border-gray-700">
                    <span className="text-gray-500 dark:text-gray-400 capitalize">{k.replace(/_/g, " ")}</span>
                    <span className="dark:text-white font-bold">{v}%</span>
                  </div>
                ))}
              </div>
              <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow p-5">
                <h3 className="font-semibold mb-3 dark:text-white">{t("recommendations.title")}</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {(selected.recommendations || []).map((rec, i) => (
                    <div key={i} className="border dark:border-gray-700 rounded-lg p-3">
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-sm dark:text-white">{rec.career}</span>
                        <span className="text-blue-600 text-sm font-bold">{rec.suitability_score}%</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {tab === "analytics" && (
          <div>
            <h2 className="text-xl font-bold mb-4 dark:text-white">{t("admin.analytics")}</h2>
            {analytics && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  {[
                    { label: t("admin.total_users"), value: analytics.total_users, icon: "👥" },
                    { label: t("admin.total_tests"), value: analytics.total_tests, icon: "📝" }
                  ].map((card) => (
                    <div key={card.label} className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 flex items-center gap-4">
                      <div className="text-3xl">{card.icon}</div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                        <p className="text-2xl font-bold dark:text-white">{card.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {chartData && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                    <h3 className="font-semibold mb-4 dark:text-white">{t("admin.top_careers")}</h3>
                    <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Feedback Tab */}
        {tab === "feedback" && (
          <div>
            <h2 className="text-xl font-bold mb-4 dark:text-white">{t("nav.feedback")}</h2>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    {[t("register.full_name"), t("feedback.rating"), t("feedback.is_useful"), t("feedback.suggestions"), t("admin.date")].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {feedback.map((f, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 dark:text-white">{f.student_name}</td>
                      <td className="px-4 py-3 text-yellow-500">{"★".repeat(f.rating)}</td>
                      <td className="px-4 py-3 dark:text-gray-300">{f.is_useful ? t("common.yes") : t("common.no")}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-xs truncate">{f.suggestions || "—"}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                        {f.submitted_at ? new Date(f.submitted_at).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))}
                  {feedback.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-gray-400">{t("admin.no_feedback")}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
