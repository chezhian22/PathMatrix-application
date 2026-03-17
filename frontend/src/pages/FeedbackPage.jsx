import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar";
import { feedbackAPI } from "../services/api";

export default function FeedbackPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    rating: 0,
    is_useful: null,
    recommendation_helpful: null,
    suggestions: ""
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) {
      setError(t("feedback.rating_required"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      await feedbackAPI.submit(form);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || t("error.generic"));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-10">
            <div className="text-5xl mb-4">🙏</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">{t("feedback.thank_you")}</h2>
            <p className="text-gray-500 dark:text-gray-400">{t("feedback.submitted_msg")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 dark:text-white">{t("feedback.title")}</h1>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Star Rating */}
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">{t("feedback.rating")}</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setForm({ ...form, rating: star })}
                    className={`text-3xl transition hover:scale-110 ${form.rating >= star ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Is Useful Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">{t("feedback.is_useful")}</label>
              <div className="flex gap-3">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setForm({ ...form, is_useful: val })}
                    className={`px-6 py-2 rounded-lg border-2 text-sm font-medium transition ${
                      form.is_useful === val
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 dark:border-gray-600 dark:text-gray-300 hover:border-blue-400"
                    }`}
                  >
                    {val ? t("common.yes") : t("common.no")}
                  </button>
                ))}
              </div>
            </div>

            {/* Recommendation Helpful */}
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">{t("feedback.rec_helpful")}</label>
              <div className="flex gap-3">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setForm({ ...form, recommendation_helpful: val })}
                    className={`px-6 py-2 rounded-lg border-2 text-sm font-medium transition ${
                      form.recommendation_helpful === val
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300 dark:border-gray-600 dark:text-gray-300 hover:border-blue-400"
                    }`}
                  >
                    {val ? t("common.yes") : t("common.no")}
                  </button>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">{t("feedback.suggestions")}</label>
              <textarea
                value={form.suggestions}
                onChange={(e) => setForm({ ...form, suggestions: e.target.value })}
                rows={4}
                placeholder={t("feedback.suggestions_placeholder")}
                className="w-full border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
            >
              {loading ? t("common.loading") : t("feedback.submit")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
