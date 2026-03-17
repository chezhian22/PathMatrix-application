import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "../components/Navbar";
import { aptitudeAPI } from "../services/api";

export default function AptitudeTestPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [scores, setScores] = useState(null);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    aptitudeAPI.getQuestions()
      .then((res) => setQuestions(res.data.questions || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (scores !== null) {
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearInterval(timer);
            navigate("/recommendations");
          }
          return c - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [scores, navigate]);

  const handleSelect = (option) => {
    setAnswers({ ...answers, [questions[current].id]: option });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await aptitudeAPI.submitTest(answers);
      localStorage.setItem("pm_scores", JSON.stringify(res.data.scores));
      setScores(res.data.scores);
    } catch (err) {
      alert(err.response?.data?.error || t("error.generic"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (scores) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-6 dark:text-white">{t("aptitude.test_complete")}</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: t("aptitude.logical"), value: scores.logical_score },
                { label: t("aptitude.numerical"), value: scores.numerical_score },
                { label: t("aptitude.analytical"), value: scores.analytical_score },
                { label: t("aptitude.interest"), value: scores.interest_score },
                { label: t("aptitude.overall"), value: scores.overall_score }
              ].map((s) => (
                <div key={s.label} className="bg-blue-50 dark:bg-gray-700 rounded-lg p-3">
                  <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{s.value}%</p>
                </div>
              ))}
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {t("aptitude.redirecting")} {countdown}s...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
            <span>{t("aptitude.question")} {current + 1} / {questions.length}</span>
            <span>{q?.category}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {q && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold mb-6 dark:text-white">{q.question}</h2>
            <div className="space-y-3">
              {Object.entries(q.options).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => handleSelect(key)}
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition font-medium ${
                    answers[q.id] === key
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      : "border-gray-200 dark:border-gray-600 hover:border-blue-400 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
                >
                  <span className="font-bold mr-2">{key}.</span> {val}
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setCurrent((c) => c - 1)}
                disabled={current === 0}
                className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-40"
              >
                {t("common.previous")}
              </button>
              {current < questions.length - 1 ? (
                <button
                  onClick={() => setCurrent((c) => c + 1)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  {t("common.next")}
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
                >
                  {submitting ? t("common.loading") : t("aptitude.submit")}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-1">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-8 h-8 rounded text-xs font-medium transition ${
                i === current ? "bg-blue-600 text-white" :
                answers[questions[i]?.id] ? "bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200" :
                "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
