import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import PlayPage from './pages/PlayPage.jsx';
import RankingPage from './pages/RankingPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminSessionPage from './pages/AdminSessionPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* Rute Mode Siswa (Passwordless via Kode_Kelas) */}
      <Route path="/" element={<HomePage />} />
      <Route path="/play" element={<PlayPage />} />
      <Route path="/play/:kodeKelas" element={<PlayPage />} />
      <Route path="/ranking" element={<RankingPage />} />
      <Route path="/ranking/:kodeKelas" element={<RankingPage />} />

      {/* Rute Mode Guru / Admin */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/sessions/:sessionId" element={<AdminSessionPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
