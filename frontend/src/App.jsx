import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import PlayPage from './pages/PlayPage';
import FinishLeaderboardPage from './pages/FinishLeaderboardPage';
import GuruDashboardPage from './pages/guru/GuruDashboardPage';
import GuruSoalPage from './pages/guru/GuruSoalPage';
import GuruMonitorPage from './pages/guru/GuruMonitorPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Halaman Publik & Autentikasi */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/admin/login" element={<Navigate to="/auth?tab=guru" replace />} />

          {/* Alur Siswa — Direct-to-Play (Tanpa Dashboard Siswa) */}
          <Route path="/play" element={<PlayPage />} />
          <Route path="/play/:kodeKelas" element={<PlayPage />} />
          <Route path="/play/:kodeKelas/selesai" element={<FinishLeaderboardPage />} />
          <Route path="/ranking/:kodeKelas" element={<FinishLeaderboardPage />} />

          {/* Portal Admin Guru — Dashboard Lengkap */}
          <Route path="/guru/dashboard" element={<GuruDashboardPage />} />
          <Route path="/guru/sesi/:id/soal" element={<GuruSoalPage />} />
          <Route path="/guru/sesi/:id/monitor" element={<GuruMonitorPage />} />
          <Route path="/admin/dashboard" element={<Navigate to="/guru/dashboard" replace />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
