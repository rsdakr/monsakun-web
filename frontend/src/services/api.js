import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk menyisipkan token JWT guru secara otomatis jika tersedia
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('guru_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Auth Endpoints (Guru) ---
export const registerGuru = (payload) => api.post('/auth/register', payload);
export const loginGuru = (credentials) => api.post('/auth/login', credentials);
export const fetchCurrentGuru = () => api.get('/auth/me');

// --- Game Endpoints (Siswa) ---
export const joinSession = (payload) => api.post('/game/join', payload);
export const fetchSessionQuestions = (kodeKelas, params) =>
  api.get(`/game/sessions/${kodeKelas}/questions`, { params });
export const checkAnswer = (payload) => api.post('/game/check-answer', payload);
export const fetchLeaderboard = (kodeKelas) => api.get(`/game/leaderboard/${kodeKelas}`);

// --- Admin Endpoints (Kelola Sesi, Soal & Progres oleh Guru) ---
export const fetchSessions = () => api.get('/admin/sessions');
export const createSession = (payload) => api.post('/admin/sessions', payload);
export const updateSession = (id, payload) => api.patch(`/admin/sessions/${id}`, payload);
export const deleteSession = (id) => api.delete(`/admin/sessions/${id}`);

export const fetchSessionQuestionsAdmin = (sessionId) =>
  api.get(`/admin/sessions/${sessionId}/questions`);
export const createQuestion = (sessionId, payload) =>
  api.post(`/admin/sessions/${sessionId}/questions`, payload);
export const updateQuestion = (id, payload) => api.put(`/admin/questions/${id}`, payload);
export const deleteQuestion = (id) => api.delete(`/admin/questions/${id}`);
export const fetchSessionProgress = (sessionId) =>
  api.get(`/admin/sessions/${sessionId}/progress`);

export default api;
