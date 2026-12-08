import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  GraduationCap,
  Gamepad2,
  User,
  Mail,
  Lock,
  LockOpen,
  AlertCircle,
} from 'lucide-react';
import LockInLogo from '../assets/LockInLogo';
import ScrapbookBackdrop from '../components/ui/ScrapbookBackdrop';
import RetroButton from '../components/ui/RetroButton';
import InteractivePuzzleMascot from '../components/mascot/InteractivePuzzleMascot';
import MascotSpeechBubble from '../components/mascot/MascotSpeechBubble';
import { joinKelas, loginGuru, previewKelasByCode, registerGuru } from '../services/api';
import { useToast } from '../components/ui/Toast';
import { sfx } from '../utils/sfx';

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialTab = searchParams.get('tab') === 'guru' ? 'guru' : 'siswa';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [guruMode, setGuruMode] = useState('login');

  // Form Siswa
  const [namaSiswa, setNamaSiswa] = useState('');
  const [kodeKelas, setKodeKelas] = useState(
    (searchParams.get('kode') || '').toUpperCase().slice(0, 10)
  );
  const [siswaError, setSiswaError] = useState('');
  const [siswaLoading, setSiswaLoading] = useState(false);

  // Form Guru
  const [namaGuru, setNamaGuru] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [guruError, setGuruError] = useState('');
  const [guruLoading, setGuruLoading] = useState(false);

  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'guru' || paramTab === 'siswa') {
      setActiveTab(paramTab);
    }
    const paramKode = searchParams.get('kode');
    if (paramKode) {
      setKodeKelas(paramKode.toUpperCase().slice(0, 10));
    }
  }, [searchParams]);

  const [classPreview, setClassPreview] = useState(null);

  // Pratinjau kelas & animasi gembok hidup saat mengetik kode kelas
  useEffect(() => {
    if (activeTab !== 'siswa') {
      setClassPreview(null);
      return undefined;
    }
    const clean = (kodeKelas || '').trim().toUpperCase();
    if (clean.length < 3) {
      setClassPreview(null);
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const preview = await previewKelasByCode(clean);
        if (!cancelled) setClassPreview(preview);
      } catch {
        if (!cancelled) setClassPreview(null);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeTab, kodeKelas]);

  const isCodeUnlocked = Boolean(classPreview?.found && classPreview?.is_active);

  const switchTab = (tab) => {
    sfx.click();
    setActiveTab(tab);
    setSiswaError('');
    setGuruError('');
    setSearchParams(tab === 'guru' ? { tab: 'guru' } : { tab: 'siswa' });
  };

  const handleJoinSiswa = async (e) => {
    e.preventDefault();
    setSiswaError('');
    setSiswaLoading(true);
    try {
      const result = await joinKelas({
        nama_siswa: namaSiswa,
        kode_kelas: kodeKelas,
      });
      sfx.correct();
      showToast(
        result.isReturning
          ? `Selamat datang kembali, ${result.siswa.nama_siswa}!`
          : `Berhasil masuk kelas ${result.sesi.kode_kelas}!`,
        'success'
      );
      navigate(`/play/${result.sesi.kode_kelas}`);
    } catch (err) {
      sfx.wrong();
      setSiswaError(err.message || 'Gagal masuk ke kelas.');
    } finally {
      setSiswaLoading(false);
    }
  };

  const handleGuruSubmit = async (e) => {
    e.preventDefault();
    setGuruError('');
    setGuruLoading(true);
    try {
      if (guruMode === 'login') {
        const guru = await loginGuru({ email, password });
        sfx.correct();
        showToast(`Halo, ${guru.nama_guru}!`, 'success');
      } else {
        const guru = await registerGuru({ nama_guru: namaGuru, email, password });
        sfx.correct();
        showToast(`Akun ${guru.nama_guru} siap digunakan!`, 'success');
      }
      navigate('/guru/dashboard');
    } catch (err) {
      sfx.wrong();
      setGuruError(err.message || 'Gagal autentikasi guru.');
    } finally {
      setGuruLoading(false);
    }
  };

  const mascotMood =
    siswaError || guruError
      ? 'thinking'
      : isCodeUnlocked
      ? 'happy'
      : focusedField
      ? 'encouraging'
      : 'curious';

  const mascotMessage =
    siswaError || guruError
      ? 'Ups, cek lagi isiannya ya!'
      : isCodeUnlocked
      ? `Kunci cocok! Siap masuk ke ${classPreview.kode_kelas}!`
      : classPreview?.found && !classPreview.is_active
      ? 'Sesi kelas ini sedang ditutup oleh guru.'
      : activeTab === 'siswa'
      ? focusedField === 'kode'
        ? 'Ketik kode kelas dari gurumu!'
        : 'Tulis namamu & kode kelas, lalu langsung main!'
      : guruMode === 'login'
      ? 'Selamat datang kembali, Guru!'
      : 'Yuk buat akun guru baru!';

  const mascotGlance = focusedField ? { x: 3.4, y: 1.5 } : null;

  return (
    <div className="sky-dot-bg relative min-h-screen flex flex-col overflow-hidden">
      <ScrapbookBackdrop />

      {/* Top Bar Full-Width */}
      <header className="relative z-20 flex w-full items-center justify-between px-5 py-4 sm:px-8 sm:py-5 lg:px-12">
        <Link
          to="/"
          onClick={() => sfx.click()}
          className="retro-btn inline-flex items-center gap-2 bg-white px-4 py-2 text-sm font-extrabold text-[#242B35]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Beranda</span>
        </Link>
        <Link to="/" className="lg:hidden">
          <LockInLogo compact />
        </Link>
      </header>

      {/* BUKU CATATAN 2 HALAMAN TERBUKA (Open Scrapbook Spread — Utuh, Terpijak, Anti-Kosong) */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-1 items-center justify-center px-4 pb-12 sm:px-8">
        <div className="relative w-full">
          {/* Awan Scallop Soft Lavender Besar di Belakang Buku Terbuka */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1100 620"
            preserveAspectRatio="none"
            className="pointer-events-none hidden lg:block absolute -inset-x-14 -inset-y-10 -z-10 h-[calc(100%+5rem)] w-[calc(100%+7rem)]"
            fill="none"
          >
            <path
              d="M 140 70 C 180 18, 280 18, 320 65 C 370 14, 480 14, 530 65 C 580 14, 690 14, 740 65 C 790 14, 895 14, 940 70 C 1010 38, 1070 95, 1055 168 C 1100 218, 1100 325, 1055 375 C 1090 435, 1060 535, 985 545 C 950 605, 845 610, 795 562 C 740 612, 625 612, 575 562 C 520 612, 410 612, 360 562 C 300 612, 195 610, 150 555 C 75 580, 18 525, 38 452 C -8 398, -8 290, 38 240 C 0 182, 22 88, 96 74 C 108 55, 125 56, 140 70 Z"
              fill="#D8E2F0"
              opacity="0.88"
            />
          </svg>

          {/* 2 Tab Pembatas Buku di Atas Halaman Kanan */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="hidden lg:block lg:col-span-5" />
            <div className="lg:col-span-7 flex items-end gap-2.5 px-5 sm:px-8 relative z-20">
              <button
                type="button"
                onClick={() => switchTab('siswa')}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-t-[16px] border-[3px] border-b-0 border-[#242B35] px-4 py-3.5 font-display text-base sm:text-lg font-extrabold transition ${
                  activeTab === 'siswa'
                    ? 'bg-[#2B7A78] text-white -mb-[3px] pb-4'
                    : 'bg-[#DCE5EE] text-[#5A6577] hover:bg-[#D2DFEC]'
                }`}
              >
                <Gamepad2 className="h-5 w-5" />
                <span>Siswa</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('guru')}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-t-[16px] border-[3px] border-b-0 border-[#242B35] px-4 py-3.5 font-display text-base sm:text-lg font-extrabold transition ${
                  activeTab === 'guru'
                    ? 'bg-[#4F5D8A] text-white -mb-[3px] pb-4'
                    : 'bg-[#DCE5EE] text-[#5A6577] hover:bg-[#D2DFEC]'
                }`}
              >
                <GraduationCap className="h-5 w-5" />
                <span>Guru</span>
              </button>
            </div>
          </div>

          {/* Washi tape sudut kiri atas buku (di luar overflow-hidden agar bentuknya utuh) */}
          <div
            aria-hidden="true"
            className="washi-tape pointer-events-none hidden lg:block absolute top-11 left-8 z-30 h-7 w-16 -rotate-6 rounded-[2px] bg-[#EED4A6]"
          />

          {/* Badan Buku 2 Halaman (Tinggi Statis di Desktop agar tidak memanjang/loncat saat dialog/pratinjau muncul) */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 lg:h-[600px] rounded-[20px] border-[3px] border-[#242B35] bg-white shadow-[8px_8px_0px_#242B35] overflow-hidden">

            {/* HALAMAN KIRI (5/12): Panggung Brand, Maskot Besar & Animasi Gembok */}
            <div
              className="hidden lg:flex lg:col-span-5 relative flex-col items-center justify-between bg-[#F4F8FC] border-r-[3px] border-[#242B35] p-8 xl:p-10 text-center"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 33px, #E3ECF5 33px, #E3ECF5 34.5px)',
              }}
            >
              {/* Cincin Spiral Tengah Buku (Spine Rings) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-6 bottom-6 -right-[14px] z-30 flex flex-col justify-between"
              >
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className="block h-3.5 w-7 rounded-full border-[2.5px] border-[#242B35] bg-[#DCE5EE] shadow-[1px_1px_0px_#242B35]"
                  />
                ))}
              </div>

              <div className="pt-2">
                <LockInLogo className="!max-w-[330px] mx-auto" />
              </div>

              {/* Maskot Duo Besar + Slot Balon Dialog Bertinggi Tetap (Anti-Geser) */}
              <div className="my-auto flex flex-col items-center">
                <div className="mb-4 flex min-h-[76px] w-[310px] items-end justify-center">
                  <MascotSpeechBubble
                    message={mascotMessage}
                    mood={mascotMood}
                    tailPosition="bottom"
                    className="w-full px-4 py-3 text-left [&_p]:text-[15px] [&_p]:font-semibold"
                  />
                </div>

                <div className="flex items-end justify-center">
                  <InteractivePuzzleMascot
                    variant={activeTab === 'siswa' ? 'teal' : 'indigo'}
                    size={220}
                    mood={mascotMood}
                    glanceOffset={mascotGlance}
                    rotation={0}
                    ariaLabel="Maskot Utama Halaman Masuk"
                  />
                  <div className="-ml-6 mb-2">
                    <InteractivePuzzleMascot
                      variant="gold"
                      size={122}
                      mood={isCodeUnlocked ? 'happy' : 'idle'}
                      floatDelay={0.8}
                      ariaLabel="Maskot Emas"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* HALAMAN KANAN (7/12): Form Siswa / Guru (Tinggi Tetap, Anti-Geser) */}
            <div
              className="lg:col-span-7 relative p-6 sm:p-10 lg:pl-12 xl:p-12 flex flex-col justify-center lg:overflow-y-auto"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 33px, #EAF0F7 33px, #EAF0F7 34.5px)',
              }}
            >
              {/* Maskot versi ringkas khusus layar mobile/tablet */}
              <div className="mb-5 flex lg:hidden items-center justify-center gap-3">
                <MascotSpeechBubble
                  message={mascotMessage}
                  mood={mascotMood}
                  tailPosition="right"
                  className="max-w-[260px]"
                />
                <InteractivePuzzleMascot
                  variant={activeTab === 'siswa' ? 'teal' : 'indigo'}
                  size={88}
                  mood={mascotMood}
                  glanceOffset={mascotGlance}
                />
              </div>

              {activeTab === 'siswa' ? (
                <form onSubmit={handleJoinSiswa} className="space-y-6 max-w-lg mx-auto w-full">
                  <div className="flex items-center justify-between gap-3">
                    <h1 className="font-display text-3xl sm:text-4xl font-black text-[#242B35]">
                      Masuk Kelas
                    </h1>
                    <motion.span
                      key={isCodeUnlocked ? 'open' : 'locked'}
                      initial={{ scale: 0.85, rotate: -8 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#242B35] shadow-[3px_3px_0px_#242B35] ${
                        isCodeUnlocked
                          ? 'bg-[#E3F3EC] text-[#3D8B68]'
                          : 'bg-[#FFF8E7] text-[#D99B26]'
                      }`}
                    >
                      {isCodeUnlocked ? (
                        <LockOpen className="h-6 w-6" />
                      ) : (
                        <Lock className="h-6 w-6" />
                      )}
                    </motion.span>
                  </div>

                  {siswaError && (
                    <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#C95353] bg-[#FBE9E9] p-3.5 text-sm font-semibold text-[#242B35]">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C95353]" />
                      <span>{siswaError}</span>
                    </div>
                  )}

                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="nama_siswa"
                        className="mb-2 block text-base font-bold text-[#242B35]"
                      >
                        Namamu
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5A6577]" />
                        <input
                          id="nama_siswa"
                          type="text"
                          required
                          maxLength={60}
                          value={namaSiswa}
                          onFocus={() => setFocusedField('nama')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => setNamaSiswa(e.target.value)}
                          placeholder="Contoh: Raka"
                          className="w-full rounded-xl border-2 border-[#242B35] bg-white py-3.5 pr-4 pl-12 text-base sm:text-lg font-medium text-[#242B35] shadow-[3px_3px_0px_#242B35] outline-none focus:border-[#2B7A78]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label
                          htmlFor="kode_kelas"
                          className="block text-base font-bold text-[#242B35]"
                        >
                          Kode Kelas
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            setKodeKelas('SD4A');
                            setSiswaError('');
                          }}
                          className="text-xs font-bold text-[#2B7A78] underline hover:text-[#242B35]"
                        >
                          Pakai kode demo: SD4A
                        </button>
                      </div>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-[#D99B26]" />
                        <input
                          id="kode_kelas"
                          type="text"
                          required
                          maxLength={10}
                          value={kodeKelas}
                          onFocus={() => setFocusedField('kode')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => {
                            setKodeKelas(
                              e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)
                            );
                            setSiswaError('');
                          }}
                          placeholder="SD4A"
                          className={`w-full rounded-xl border-2 py-4 pr-4 pl-13 font-display text-2xl sm:text-3xl font-black tracking-[0.25em] uppercase text-[#242B35] shadow-[3px_3px_0px_#242B35] outline-none placeholder:text-[#8A99AD]/55 transition ${
                            isCodeUnlocked
                              ? 'border-[#3D8B68] bg-[#E3F3EC]/55'
                              : 'border-[#242B35] bg-[#FFFDF7] focus:border-[#D99B26]'
                          }`}
                        />
                      </div>

                      {/* Slot Bertinggi Tetap untuk Pratinjau Kelas (Tidak mendorong tombol / memanjangkan buku) */}
                      <div className="mt-2.5 h-10 flex items-center">
                        <AnimatePresence mode="wait">
                          {classPreview?.found && (
                            <motion.div
                              key={classPreview.kode_kelas}
                              initial={{ opacity: 0, y: -3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              transition={{ duration: 0.16 }}
                              className={`flex w-full items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold ${
                                classPreview.is_active
                                  ? 'border-[#3D8B68] bg-[#E3F3EC] text-[#242B35]'
                                  : 'border-[#C95353] bg-[#FBE9E9] text-[#242B35]'
                              }`}
                            >
                              {classPreview.is_active ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3D8B68]" />
                                  <span className="truncate">{classPreview.judul_sesi}</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-4 w-4 shrink-0 text-[#C95353]" />
                                  <span className="truncate">
                                    {classPreview.judul_sesi} (Sesi ditutup)
                                  </span>
                                </>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  <RetroButton
                    type="submit"
                    variant="student"
                    size="xl"
                    loading={siswaLoading}
                    className="w-full"
                  >
                    {isCodeUnlocked ? (
                      <LockOpen className="h-6 w-6" />
                    ) : (
                      <KeyRound className="h-6 w-6" />
                    )}
                    <span>Buka Kelas & Mulai Main</span>
                  </RetroButton>
                </form>
              ) : (
                <form onSubmit={handleGuruSubmit} className="space-y-6 max-w-lg mx-auto w-full">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-display text-3xl sm:text-4xl font-black text-[#242B35]">
                      {guruMode === 'login' ? 'Portal Guru' : 'Daftar Guru'}
                    </h1>

                    <div className="inline-flex rounded-xl border-2 border-[#242B35] bg-[#E6EEF5] p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setGuruMode('login');
                          setGuruError('');
                        }}
                        className={`rounded-lg px-3.5 py-1.5 font-display text-xs font-extrabold transition ${
                          guruMode === 'login'
                            ? 'bg-[#4F5D8A] text-white shadow-[1px_1px_0px_#242B35]'
                            : 'text-[#5A6577] hover:text-[#242B35]'
                        }`}
                      >
                        Masuk
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGuruMode('register');
                          setGuruError('');
                        }}
                        className={`rounded-lg px-3.5 py-1.5 font-display text-xs font-extrabold transition ${
                          guruMode === 'register'
                            ? 'bg-[#4F5D8A] text-white shadow-[1px_1px_0px_#242B35]'
                            : 'text-[#5A6577] hover:text-[#242B35]'
                        }`}
                      >
                        Daftar
                      </button>
                    </div>
                  </div>

                  {guruError && (
                    <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#C95353] bg-[#FBE9E9] p-3.5 text-sm font-semibold text-[#242B35]">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C95353]" />
                      <span>{guruError}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    {guruMode === 'register' && (
                      <div>
                        <label
                          htmlFor="nama_guru"
                          className="mb-1.5 block text-base font-bold text-[#242B35]"
                        >
                          Nama Guru
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5A6577]" />
                          <input
                            id="nama_guru"
                            type="text"
                            required
                            value={namaGuru}
                            onFocus={() => setFocusedField('nama_guru')}
                            onBlur={() => setFocusedField(null)}
                            onChange={(e) => setNamaGuru(e.target.value)}
                            placeholder="Ibu Sari Rahmawati"
                            className="w-full rounded-xl border-2 border-[#242B35] bg-white py-3.5 pr-4 pl-12 text-base font-medium shadow-[3px_3px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="email_guru"
                          className="block text-base font-bold text-[#242B35]"
                        >
                          Email
                        </label>
                        {guruMode === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEmail('guru@monsakun.id');
                              setPassword('guru123');
                              setGuruError('');
                            }}
                            className="text-xs font-bold text-[#4F5D8A] underline hover:text-[#242B35]"
                          >
                            Isi akun demo
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5A6577]" />
                        <input
                          id="email_guru"
                          type="email"
                          required
                          value={email}
                          onFocus={() => setFocusedField('email')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="guru@monsakun.id"
                          className="w-full rounded-xl border-2 border-[#242B35] bg-white py-3.5 pr-4 pl-12 text-base font-medium shadow-[3px_3px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="password_guru"
                        className="mb-1.5 block text-base font-bold text-[#242B35]"
                      >
                        Kata Sandi
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#5A6577]" />
                        <input
                          id="password_guru"
                          type="password"
                          required
                          value={password}
                          onFocus={() => setFocusedField('password')}
                          onBlur={() => setFocusedField(null)}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border-2 border-[#242B35] bg-white py-3.5 pr-4 pl-12 text-base font-medium shadow-[3px_3px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
                        />
                      </div>
                    </div>
                  </div>

                  <RetroButton
                    type="submit"
                    variant="teacher"
                    size="xl"
                    loading={guruLoading}
                    className="w-full"
                  >
                    <GraduationCap className="h-6 w-6" />
                    <span>{guruMode === 'login' ? 'Masuk Dashboard' : 'Buat Akun Guru'}</span>
                  </RetroButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
