import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import LockInLogo from '../../assets/LockInLogo';
import InteractivePuzzleMascot from '../mascot/InteractivePuzzleMascot';
import { ConfirmModal } from '../ui/Modal';
import { getGuruDashboardData, getGuruSession, logoutGuru } from '../../services/api';
import { useToast } from '../ui/Toast';
import { sfx } from '../../utils/sfx';

export default function GuruLayout({ children, pageTitle, pageSubtitle, actions }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { showToast } = useToast();

  const guru = getGuruSession();
  const [kelasList, setKelasList] = useState([]);
  const [defaultClassId, setDefaultClassId] = useState(id || 1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (!guru) {
      navigate('/auth?tab=guru', { replace: true });
      return;
    }
    getGuruDashboardData()
      .then((res) => {
        setKelasList(res.kelasList);
        if (id) {
          setDefaultClassId(Number(id));
        } else if (res.kelasList.length > 0) {
          setDefaultClassId(res.kelasList[0].id_sesi);
        }
      })
      .catch(() => {});
  }, [guru?.id_guru, id, location.pathname, navigate]);

  if (!guru) return null;

  const navItems = [
    {
      key: 'dashboard',
      label: 'Daftar Kelas',
      to: '/guru/dashboard',
      icon: LayoutGrid,
      active: location.pathname === '/guru/dashboard',
    },
    {
      key: 'soal',
      label: 'Bank Soal',
      to: `/guru/sesi/${defaultClassId}/soal`,
      icon: BookOpenCheck,
      active: location.pathname.includes('/soal'),
    },
    {
      key: 'monitor',
      label: 'Monitoring & Ranking',
      to: `/guru/sesi/${defaultClassId}/monitor`,
      icon: BarChart3,
      active: location.pathname.includes('/monitor'),
    },
  ];

  const handleLogout = () => {
    logoutGuru();
    setShowLogoutConfirm(false);
    showToast('Berhasil keluar dari Portal Guru.', 'info');
    navigate('/auth?tab=guru');
  };

  return (
    <div className="sky-dot-bg min-h-screen text-[#242B35] flex flex-col lg:flex-row">
      {/* Sidebar Desktop — Gaya Buku Agenda Guru Lock In! */}
      <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:fixed lg:inset-y-0 border-r-[2.5px] border-[#242B35] bg-[#FFFFFF] z-30">
        {/* Header Brand dengan Logo LOCK IN! Asli dari Canva */}
        <div className="relative border-b-2 border-[#242B35] bg-[#F7FAFD] px-5 pt-5 pb-4 overflow-hidden">
          {/* Washi tape hiasan kecil di pojok atas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-5 h-5 w-14 rotate-6 border-2 border-[#242B35] bg-[#EED4A6]"
          />

          <Link
            to="/guru/dashboard"
            onClick={() => sfx.click()}
            className="block group"
            title="Kembali ke Dashboard Guru"
          >
            <LockInLogo className="!max-w-[196px] h-auto transition-transform group-hover:-rotate-1" />
          </Link>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#242B35] bg-[#4F5D8A] px-2.5 py-0.5 font-display text-[11px] font-extrabold tracking-wide text-white shadow-[2px_2px_0px_#242B35]">
              PORTAL GURU
            </span>
            <Link
              to="/"
              onClick={() => sfx.click()}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A6577] hover:text-[#2B7A78]"
              title="Buka Halaman Depan Siswa"
            >
              <span>Landing</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Navigasi Utama (Gaya Tab Pembatas Buku) */}
        <nav className="p-4 space-y-2">
          <p className="px-2 pb-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#8A99AD]">
            Menu Utama
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={() => sfx.click()}
                className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 font-display text-sm font-extrabold transition ${
                  item.active
                    ? 'border-[#242B35] bg-[#4F5D8A] text-white shadow-[3px_3px_0px_#242B35]'
                    : 'border-transparent text-[#5A6577] hover:border-[#242B35] hover:bg-[#E6EEF5]/80 hover:text-[#242B35]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Pintasan Cepat Kelas (agar guru mudah lompat antar kelas) */}
        {kelasList.length > 0 && (
          <div className="px-4 py-2 flex-1 overflow-y-auto">
            <p className="px-2 pb-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#8A99AD]">
              Pintasan Kelas ({kelasList.length})
            </p>
            <div className="space-y-1.5">
              {kelasList.slice(0, 6).map((k) => {
                const isSelected = Number(id) === k.id_sesi;
                const targetPath = location.pathname.includes('/monitor')
                  ? `/guru/sesi/${k.id_sesi}/monitor`
                  : `/guru/sesi/${k.id_sesi}/soal`;
                return (
                  <Link
                    key={k.id_sesi}
                    to={targetPath}
                    onClick={() => sfx.click()}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs transition ${
                      isSelected
                        ? 'border-[#242B35] bg-[#FFF8E7] font-bold text-[#242B35] shadow-[2px_2px_0px_#242B35]'
                        : 'border-[#DCE5EE] bg-[#F9FBFD] font-medium text-[#5A6577] hover:border-[#242B35] hover:bg-white hover:text-[#242B35]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#4F5D8A]" />
                      <span className="truncate">{k.kode_kelas}</span>
                    </span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        k.is_active ? 'bg-[#3D8B68]' : 'bg-[#8A99AD]'
                      }`}
                      title={k.is_active ? 'Sesi Aktif' : 'Sesi Ditutup'}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Profil Guru + Maskot Mini Mengintip */}
        <div className="mt-auto border-t-2 border-[#242B35] bg-[#F5F8FC] p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="relative -my-1 shrink-0">
              <InteractivePuzzleMascot
                variant="indigo"
                size={46}
                mood="idle"
                ariaLabel="Maskot Pendamping Guru"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#242B35]">{guru.nama_guru}</p>
              <p className="truncate text-xs text-[#5A6577]">{guru.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="retro-btn flex w-full items-center justify-center gap-2 bg-[#FBE9E9] px-3 py-2 text-xs font-extrabold text-[#C95353] hover:bg-[#F5D6D6]"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Mobile Topbar dengan Logo LOCK IN! Asli */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-[#242B35] bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Link to="/guru/dashboard">
            <LockInLogo compact />
          </Link>
          <span className="rounded-md border border-[#242B35] bg-[#4F5D8A] px-2 py-0.5 font-display text-[10px] font-bold text-white">
            Portal Guru
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle menu navigasi guru"
          className="retro-btn inline-flex h-9 w-9 items-center justify-center bg-[#E6EEF5] text-[#242B35]"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b-2 border-[#242B35] bg-white p-4 space-y-2 lg:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 font-display text-sm font-extrabold ${
                  item.active
                    ? 'border-[#242B35] bg-[#4F5D8A] text-white shadow-[2px_2px_0px_#242B35]'
                    : 'border-transparent bg-[#F5F8FC] text-[#242B35]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="flex items-center justify-between pt-2 border-t border-[#DCE5EE]">
            <span className="text-xs font-semibold text-[#5A6577]">{guru.nama_guru}</span>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowLogoutConfirm(true);
              }}
              className="text-xs font-bold text-[#C95353] underline"
            >
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area (Proporsi Lega & Penuh Karakter Buku Catatan) */}
      <div className="flex-1 lg:pl-[272px] flex flex-col min-w-0">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-7 lg:px-10 space-y-6">
          {(pageTitle || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                {pageTitle && (
                  <h1 className="font-display text-2xl sm:text-3xl font-black text-[#242B35]">
                    {pageTitle}
                  </h1>
                )}
                {pageSubtitle && (
                  <p className="mt-1 text-sm text-[#5A6577]">{pageSubtitle}</p>
                )}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
            </div>
          )}

          {children}
        </main>
      </div>

      <ConfirmModal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Keluar dari Portal Guru?"
        message="Anda akan keluar dari akun guru di perangkat ini. Semua data kelas dan soal tetap tersimpan aman."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="danger"
      />
    </div>
  );
}
