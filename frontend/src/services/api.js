import axios from 'axios';

/**
 * Layer Layanan Data & API "Lock In!" (Monsakun)
 * Terhubung ke Express Backend + PostgreSQL (Raw SQL).
 */

const STUDENT_SESSION_KEY = 'lockin_student_session_v1';
const GURU_SESSION_KEY = 'lockin_guru_session_v1';
const GURU_TOKEN_KEY = 'guru_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(GURU_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error?.response?.data?.message;
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      // Jangan hapus sesi saat login gagal di /auth/login
      const reqUrl = error?.config?.url || '';
      if (!reqUrl.includes('/auth/login') && !reqUrl.includes('/game/join')) {
        if (reqUrl.includes('/admin/')) {
          logoutGuru();
        }
      }
    }
    return Promise.reject(new Error(serverMessage || error.message || 'Terjadi kesalahan jaringan.'));
  }
);

// =========================================================================
// SESI LOCALSTORAGE (AUTO-RESUME SISWA & AUTH GURU)
// =========================================================================

export function getStudentSession() {
  try {
    const raw = localStorage.getItem(STUDENT_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStudentSession(session) {
  try {
    localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function updateStudentResumePosition(patch) {
  const current = getStudentSession();
  if (!current) return null;
  const updated = { ...current, ...patch };
  saveStudentSession(updated);
  return updated;
}

export function clearStudentSession() {
  try {
    localStorage.removeItem(STUDENT_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function getGuruSession() {
  try {
    const raw = localStorage.getItem(GURU_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveGuruSession(guru, token) {
  try {
    localStorage.setItem(GURU_SESSION_KEY, JSON.stringify(guru));
    if (token) {
      localStorage.setItem(GURU_TOKEN_KEY, token);
    }
  } catch {
    // ignore
  }
}

export function logoutGuru() {
  try {
    localStorage.removeItem(GURU_SESSION_KEY);
    localStorage.removeItem(GURU_TOKEN_KEY);
  } catch {
    // ignore
  }
}

// =========================================================================
// AUTH GURU (/api/auth/*)
// =========================================================================

export async function loginGuru({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  saveGuruSession(data.guru, data.token);
  return data.guru;
}

export async function registerGuru({ nama_guru, email, password }) {
  const { data } = await api.post('/auth/register', { nama_guru, email, password });
  saveGuruSession(data.guru, data.token);
  return data.guru;
}

// =========================================================================
// ALUR SISWA & PENGERJAAN SOAL (/api/game/*)
// =========================================================================

export async function previewKelasByCode(kodeKelas) {
  const cleanCode = (kodeKelas || '').trim().toUpperCase();
  if (cleanCode.length < 3) return null;
  const { data } = await api.get(`/game/preview/${encodeURIComponent(cleanCode)}`);
  return data;
}

export async function joinKelas({ nama_siswa, kode_kelas }) {
  const { data } = await api.post('/game/join', { nama_siswa, kode_kelas });
  saveStudentSession(data.session);
  return data;
}

export async function getGamePayload(kodeKelas, idSiswa) {
  const { data } = await api.get(
    `/game/sessions/${encodeURIComponent(kodeKelas)}/questions`,
    { params: { id_siswa: idSiswa } }
  );
  return data;
}

export async function checkJawaban({ id_siswa, id_soal, jawaban }) {
  const { data } = await api.post('/game/check-answer', {
    id_siswa,
    id_soal,
    jawaban,
  });

  const currentSession = getStudentSession();
  if (currentSession && currentSession.id_siswa === Number(id_siswa)) {
    saveStudentSession({
      ...currentSession,
      total_skor: data.total_skor,
    });
  }

  return data;
}

export async function getLeaderboard(kodeKelas) {
  const { data } = await api.get(`/game/leaderboard/${encodeURIComponent(kodeKelas)}`);
  return data;
}

// =========================================================================
// PORTAL ADMIN GURU (/api/admin/*)
// =========================================================================

export async function getGuruDashboardData() {
  const { data } = await api.get('/admin/sessions');
  return data;
}

export function generateUniqueClassCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'LK';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createSesi({ judul_sesi, kode_kelas, is_active = true }) {
  const { data } = await api.post('/admin/sessions', {
    judul_sesi,
    kode_kelas,
    is_active,
  });
  return data;
}

export async function updateSesi(idSesi, patch) {
  const { data } = await api.patch(`/admin/sessions/${idSesi}`, patch);
  return data;
}

export async function deleteSesi(idSesi) {
  const { data } = await api.delete(`/admin/sessions/${idSesi}`);
  return data;
}

export async function duplicateSesi(idSesi) {
  const { data } = await api.post(`/admin/sessions/${idSesi}/duplicate`);
  return data;
}

export async function getSoalBySesiAdmin(idSesi) {
  const { data } = await api.get(`/admin/sessions/${idSesi}/questions`);
  return data;
}

export async function createSoal(idSesi, payload) {
  const { data } = await api.post(`/admin/sessions/${idSesi}/questions`, payload);
  return data;
}

export async function updateSoal(idSoal, payload) {
  const { data } = await api.put(`/admin/questions/${idSoal}`, payload);
  return data;
}

export async function deleteSoal(idSoal) {
  const { data } = await api.delete(`/admin/questions/${idSoal}`);
  return data;
}

export async function getMonitoringData(idSesi) {
  const { data } = await api.get(`/admin/sessions/${idSesi}/progress`);
  return data;
}

export function buildMonitoringCsv(monitoringData) {
  const { sesi, levelTotals, students } = monitoringData;
  const header = [
    'Peringkat',
    'ID Siswa',
    'Nama Siswa',
    'Kode Kelas',
    'Progres Level 1',
    'Progres Level 2',
    'Progres Level 3',
    'Total Soal Benar',
    'Total Percobaan',
    'Total Skor',
    'Waktu Bergabung',
    'Waktu Selesai Terakhir',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = students.map((s) => [
    s.rank,
    s.id_siswa,
    s.nama_siswa,
    sesi.kode_kelas,
    `${s.solved_by_level[1]}/${levelTotals[1]}`,
    `${s.solved_by_level[2]}/${levelTotals[2]}`,
    `${s.solved_by_level[3]}/${levelTotals[3]}`,
    s.total_benar,
    s.total_percobaan,
    s.total_skor,
    s.joined_at,
    s.waktu_selesai_terakhir || '-',
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
}

export default api;
