import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pm_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email })
};

// Student
export const studentAPI = {
  getProfile: () => api.get("/student/profile"),
  updateProfile: (data) => api.put("/student/profile", data),
  updateAcademicScores: (data) => api.put("/student/academic-scores", data)
};

// Aptitude
export const aptitudeAPI = {
  getQuestions: () => api.get("/aptitude/questions"),
  submitTest: (answers) => api.post("/aptitude/submit", { answers })
};

// Careers
export const careersAPI = {
  getRecommendations: () => api.get("/careers/recommendations"),
  getRoadmap: (career_name) => api.post("/careers/roadmap", { career_name })
};

// Chatbot
export const chatbotAPI = {
  sendMessage: (message) => api.post("/chatbot/message", { message }),
  getHistory: () => api.get("/chatbot/history")
};

// Feedback
export const feedbackAPI = {
  submit: (data) => api.post("/feedback/submit", data),
  myFeedback: () => api.get("/feedback/my-feedback")
};

// Admin
export const adminAPI = {
  getStudents: (search = "") => api.get("/admin/students", { params: { search } }),
  getStudent: (id) => api.get(`/admin/students/${id}`),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),
  getAnalytics: () => api.get("/admin/analytics"),
  getFeedback: () => api.get("/admin/feedback")
};

export default api;
