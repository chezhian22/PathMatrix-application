import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authAPI } from "../services/api";

const INTERESTS = ["Technology", "Science", "Arts", "Business", "Healthcare", "Education", "Law", "Sports", "Music", "Design"];
const SKILLS = ["Programming", "Communication", "Leadership", "Analytical Thinking", "Creativity", "Mathematics", "Writing", "Problem Solving", "Teamwork", "Research"];

const TENTH_SUBJECTS = ["Mathematics", "Science", "Social Studies", "English", "Second Language"];
const TWELFTH_SUBJECTS = {
  Science: ["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science", "English"],
  Commerce: ["Accountancy", "Business Studies", "Economics", "Mathematics", "English"],
  Arts: ["History", "Geography", "Political Science", "Sociology", "English"]
};

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [stream, setStream] = useState("Science");

  const [form, setForm] = useState({
    username: "", email: "", password: "", full_name: "",
    phone: "", date_of_birth: "", gender: "", address: "",
    interests: [], skills: [], extracurricular: "",
    tenth: {}, twelfth: {}
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleArray = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((v) => v !== value)
        : [...prev[field], value]
    }));
  };

  const handleMarkChange = (grade, subject, value) => {
    setForm((prev) => ({
      ...prev,
      [grade]: { ...prev[grade], [subject]: value }
    }));
  };

  const computeOverall = (marks) => {
    const vals = Object.values(marks).filter((v) => v !== "" && !isNaN(Number(v))).map(Number);
    if (!vals.length) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const tenth = { ...form.tenth, overall_percentage: computeOverall(form.tenth) };
      const twelfth = { ...form.twelfth, overall_percentage: computeOverall(form.twelfth), stream };
      await authAPI.register({ ...form, tenth, twelfth });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.response?.data?.error || t("error.generic"));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-10 text-center max-w-md">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-green-600 mb-2">{t("auth.account_created")}</h2>
          <p className="text-gray-500 dark:text-gray-400">{t("auth.redirecting_login")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 py-8">
      <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-bold text-blue-700 dark:text-blue-400">PATHMATRIX</h1>
          <Link to="/login" className="text-sm text-blue-500 hover:underline">{t("auth.login")}</Link>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-500"}`}>{s}</div>
              {s < 3 && <div className={`flex-1 h-1 ${step > s ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1 — Personal Details */}
        {step === 1 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold dark:text-white">{t("register.personal_details")}</h2>
            {[
              { name: "full_name", label: t("register.full_name") },
              { name: "username", label: t("auth.username") },
              { name: "email", label: t("auth.email"), type: "email" },
              { name: "password", label: t("auth.password"), type: "password" },
              { name: "phone", label: t("register.phone") },
              { name: "date_of_birth", label: t("register.dob"), type: "date" }
            ].map(({ name, label, type = "text" }) => (
              <div key={name}>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{label}</label>
                <input name={name} type={type} value={form[name]} onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t("register.gender")}</label>
              <select name="gender" value={form.gender} onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">{t("common.select")}</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t("register.address")}</label>
              <textarea name="address" value={form.address} onChange={handleChange} rows={2}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button onClick={() => setStep(2)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition mt-2">
              {t("common.next")}
            </button>
          </div>
        )}

        {/* Step 2 — Academic Marks */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold dark:text-white">{t("register.academic_marks")}</h2>
            <div>
              <h3 className="font-medium mb-2 text-blue-600">{t("register.tenth_marks")}</h3>
              {TENTH_SUBJECTS.map((sub) => (
                <div key={sub} className="flex items-center gap-2 mb-2">
                  <label className="w-40 text-sm dark:text-gray-300">{sub}</label>
                  <input type="number" min="0" max="100" placeholder="0-100"
                    value={form.tenth[sub] || ""}
                    onChange={(e) => handleMarkChange("tenth", sub, e.target.value)}
                    className="flex-1 border rounded px-2 py-1 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-medium mb-2 text-blue-600">{t("register.twelfth_marks")}</h3>
              <div className="mb-2">
                <label className="text-sm font-medium dark:text-gray-300 mr-2">{t("register.stream")}:</label>
                <select value={stream} onChange={(e) => setStream(e.target.value)}
                  className="border rounded px-2 py-1 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                  {Object.keys(TWELFTH_SUBJECTS).map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {TWELFTH_SUBJECTS[stream].map((sub) => (
                <div key={sub} className="flex items-center gap-2 mb-2">
                  <label className="w-40 text-sm dark:text-gray-300">{sub}</label>
                  <input type="number" min="0" max="100" placeholder="0-100"
                    value={form.twelfth[sub] || ""}
                    onChange={(e) => handleMarkChange("twelfth", sub, e.target.value)}
                    className="flex-1 border rounded px-2 py-1 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 border border-blue-600 text-blue-600 font-semibold py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition">
                {t("common.back")}
              </button>
              <button onClick={() => setStep(3)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition">
                {t("common.next")}
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Interests & Skills */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold dark:text-white">{t("register.interests_skills")}</h2>
            <div>
              <h3 className="font-medium mb-2 dark:text-gray-300">{t("register.interests")}</h3>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((item) => (
                  <button key={item} type="button"
                    onClick={() => toggleArray("interests", item)}
                    className={`px-3 py-1 rounded-full text-sm border transition ${form.interests.includes(item) ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 dark:border-gray-600 dark:text-gray-300 hover:border-blue-400"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-medium mb-2 dark:text-gray-300">{t("register.skills")}</h3>
              <div className="flex flex-wrap gap-2">
                {SKILLS.map((item) => (
                  <button key={item} type="button"
                    onClick={() => toggleArray("skills", item)}
                    className={`px-3 py-1 rounded-full text-sm border transition ${form.skills.includes(item) ? "bg-green-600 text-white border-green-600" : "border-gray-300 dark:border-gray-600 dark:text-gray-300 hover:border-green-400"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t("register.extracurricular")}</label>
              <textarea name="extracurricular" value={form.extracurricular} onChange={handleChange} rows={2}
                className="w-full border rounded-lg px-3 py-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 border border-blue-600 text-blue-600 font-semibold py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition">
                {t("common.back")}
              </button>
              <button onClick={handleSubmit} disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50">
                {loading ? t("common.loading") : t("auth.register")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
