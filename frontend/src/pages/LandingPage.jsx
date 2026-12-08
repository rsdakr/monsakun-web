import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { GraduationCap, Play, ArrowRight, Gamepad2 } from 'lucide-react';
import AnimatedLockInLogo from '../assets/AnimatedLockInLogo';
import NotebookContainer from '../components/ui/NotebookContainer';
import RetroButton from '../components/ui/RetroButton';
import Modal from '../components/ui/Modal';
import InteractivePuzzleMascot from '../components/mascot/InteractivePuzzleMascot';
import { getStudentSession } from '../services/api';
import { sfx } from '../utils/sfx';

export default function LandingPage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const activeSession = getStudentSession();
  const [showAbout, setShowAbout] = useState(false);
  const [hoverStart, setHoverStart] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleStart = () => {
    if (isUnlocking) return;
    sfx.unlock();
    if (prefersReducedMotion) {
      navigate('/auth?tab=siswa');
      return;
    }
    setIsUnlocking(true);
    setTimeout(() => {
      navigate('/auth?tab=siswa');
    }, 480);
  };

  return (
    <div className="sky-dot-bg relative flex min-h-screen flex-col overflow-hidden text-[#242B35]">
      {/* Dekorasi Scrapbook Halus di Layar Lebar */}
      <svg
        aria-hidden="true"
        viewBox="0 0 60 60"
        className="pointer-events-none absolute top-28 left-[22%] hidden lg:block h-9 w-9 opacity-80"
        fill="none"
      >
        <path
          d="M30 6 L35 24 L54 30 L35 36 L30 54 L25 36 L6 30 L25 24 Z"
          fill="#D99B26"
          stroke="#242B35"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 90 36"
        className="pointer-events-none absolute top-[46%] left-6 xl:left-12 hidden xl:block h-8 w-20 opacity-75"
        fill="none"
      >
        <path
          d="M6 12 Q18 2 30 12 T54 12 T78 12"
          stroke="#4F5D8A"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M6 26 Q18 16 30 26 T54 26 T78 26"
          stroke="#2B7A78"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 70 70"
        className="pointer-events-none absolute top-[42%] right-6 xl:right-12 hidden xl:block h-14 w-14 opacity-75"
        fill="none"
      >
        <circle cx="35" cy="35" r="9" fill="#FFF8E7" stroke="#242B35" strokeWidth="2.5" />
        <path
          d="M35 8 V19 M35 51 V62 M8 35 H19 M51 35 H62 M16 16 L24 24 M46 46 L54 54 M54 16 L46 24 M24 46 L16 54"
          stroke="#4F5D8A"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Top Navigation Bar: Tombol Info (!) di kiri atas + Masuk sebagai Guru di kanan atas */}
      <header className="relative z-30 flex w-full items-center justify-between px-5 py-4 sm:px-8 sm:py-5 lg:px-12">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowAbout(true);
          }}
          title="Apa itu Lock In!?"
          aria-label="Informasi tentang Lock In!"
          className="retro-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF8E7] font-display text-2xl font-black text-[#242B35] hover:bg-[#FCEEC5]"
        >
          !
        </button>

        <Link
          to="/auth?tab=guru"
          onClick={() => sfx.click()}
          className="retro-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 text-sm font-extrabold text-[#4F5D8A] hover:bg-[#F4F6FB]"
        >
          <GraduationCap className="h-4 w-4" />
          <span>Masuk sebagai Guru</span>
        </Link>
      </header>

      {/* Main Full-Viewport Notebook Stage (Bersih & Proporsional seperti Hal. 1 PDF) */}
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-4 pt-2 pb-16 sm:px-10 lg:px-16">
        {/* MASKOT 1: Kiri Atas — Biru Canva */}
        <div className="pointer-events-none absolute top-2 left-3 sm:top-4 sm:left-8 lg:top-4 lg:left-12 xl:left-16 z-20">
          <InteractivePuzzleMascot
            variant="indigo"
            size={112}
            mood="idle"
            rotation={0}
            floatDelay={0}
            className="sm:!h-[160px] sm:!w-[160px] lg:!h-[195px] lg:!w-[195px] xl:!h-[220px] xl:!w-[220px]"
            ariaLabel="Maskot Puzzle Biru mengikuti kursor"
          />
        </div>

        {/* Dekorasi Geometris Scrapbook Kanan Atas */}
        <svg
          aria-hidden="true"
          viewBox="0 0 150 150"
          className="pointer-events-none absolute top-2 right-3 sm:top-4 sm:right-8 lg:top-4 lg:right-12 xl:right-16 h-24 w-24 sm:h-32 sm:w-32 lg:h-40 lg:w-40 z-20"
          fill="none"
        >
          <rect
            x="32"
            y="24"
            width="54"
            height="46"
            rx="8"
            transform="rotate(-14 32 24)"
            fill="#8A99C8"
            stroke="#242B35"
            strokeWidth="3"
          />
          <path
            d="M58 50 L114 36 L120 98 Z"
            fill="#EED4A6"
            stroke="#242B35"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M44 102 C52 64 78 36 112 30"
            stroke="#242B35"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="116" cy="92" r="14" fill="#E6EEF5" stroke="#242B35" strokeWidth="3.2" />
        </svg>

        {/* CLUSTER KIRI BAWAH: Geometris + Maskot Emas Canva */}
        <div className="pointer-events-none absolute bottom-2 left-2 sm:bottom-5 sm:left-6 lg:bottom-6 lg:left-10 xl:left-14 z-20 flex items-end">
          <svg
            aria-hidden="true"
            viewBox="0 0 190 190"
            className="pointer-events-none absolute -right-12 sm:-right-20 -top-8 sm:-top-14 -z-10 hidden sm:block h-44 w-44 lg:h-56 lg:w-56"
            fill="none"
          >
            <path
              d="M22 44 L144 32 L92 168 Z"
              fill="#C7D0E8"
              stroke="#242B35"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M64 38 C72 8 92 10 88 38 C84 68 42 120 58 124 C74 128 118 72 126 86 C134 100 98 154 92 170"
              stroke="#242B35"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>

          <InteractivePuzzleMascot
            variant="gold"
            size={115}
            mood="idle"
            rotation={0}
            floatDelay={0.9}
            className="sm:!h-[172px] sm:!w-[172px] lg:!h-[210px] lg:!w-[210px] xl:!h-[235px] xl:!w-[235px]"
            ariaLabel="Maskot Puzzle Emas mengikuti kursor"
          />
        </div>

        {/* MASKOT 3: Kanan Bawah — Coral Canva */}
        <div className="pointer-events-none absolute right-2 bottom-2 sm:right-6 sm:bottom-4 lg:right-10 lg:bottom-5 xl:right-16 z-20">
          <InteractivePuzzleMascot
            variant="coral"
            size={124}
            mood="idle"
            rotation={0}
            floatDelay={1.6}
            className="sm:!h-[185px] sm:!w-[185px] lg:!h-[225px] lg:!w-[225px] xl:!h-[250px] xl:!w-[250px]"
            ariaLabel="Maskot Puzzle Coral mengikuti kursor"
          />
        </div>

        {/* KERTAS BUKU CATATAN UTAMA DI TENGAH (Fokus penuh ke Logo & Start, tanpa teks menumpuk) */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative w-full max-w-[920px] xl:max-w-[1000px]"
        >
          <NotebookContainer
            showHoles
            holeCount={9}
            tapes="top-corners"
            showCloud
            innerClassName="relative px-6 pt-14 pb-20 sm:px-14 sm:pt-18 sm:pb-24 lg:px-20 lg:pt-20 lg:pb-28 flex flex-col items-center text-center"
          >
            {/* Panah doodle melengkung di kiri atas logo (persis Hal. 1 PDF) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 90 64"
              className="pointer-events-none hidden md:block absolute top-14 left-8 lg:left-14 h-12 w-16"
              fill="none"
            >
              <path
                d="M44 52 C14 58 8 24 34 16 C52 10 66 20 76 32"
                stroke="#242B35"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M64 16 L80 34 L60 36"
                fill="#FFFFFF"
                stroke="#242B35"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* 3 Garis tinta doodle di kanan bawah kertas (persis Hal. 1 PDF) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 42"
              className="pointer-events-none hidden md:block absolute right-8 bottom-8 lg:right-12 lg:bottom-10 h-9 w-24"
              fill="none"
            >
              <path
                d="M8 10 L92 13 M18 22 L76 24 M30 34 L58 35"
                stroke="#242B35"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </svg>

            {/* Logo Utama LOCK IN! Interaktif (Kunci Mengkilap & Gembok Terbuka saat Start) */}
            <div className="my-2 flex w-full justify-center px-2">
              <AnimatedLockInLogo
                previewUnlock={hoverStart}
                unlocked={isUnlocking}
                className="!max-w-[680px] lg:!max-w-[740px]"
              />
            </div>

            <p className="mt-4 font-display text-base sm:text-lg lg:text-xl font-bold text-[#5A6577]">
              Susun Cerita Matematika • Kelas 4–6 SD
            </p>
          </NotebookContainer>

          {/* Tombol "Start" menempel rapi di tepi bawah buku */}
          <div className="relative z-30 -mt-9 flex flex-col items-center gap-3.5">
            <RetroButton
              variant="student"
              size="xl"
              onClick={handleStart}
              onMouseEnter={() => setHoverStart(true)}
              onMouseLeave={() => setHoverStart(false)}
              onFocus={() => setHoverStart(true)}
              onBlur={() => setHoverStart(false)}
              className="min-w-[240px] sm:min-w-[290px] rounded-[20px] border-[3px] py-4 text-2xl sm:text-3xl tracking-wider shadow-[5px_5px_0px_#242B35]"
            >
              <Play className="h-7 w-7 fill-current" />
              <span>{isUnlocking ? 'Membuka...' : 'Start'}</span>
            </RetroButton>

            {activeSession?.kode_kelas && activeSession?.nama_siswa && (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  navigate(`/play/${activeSession.kode_kelas}`);
                }}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#242B35] bg-[#FFF8E7] px-4 py-1.5 text-sm font-semibold text-[#242B35] shadow-[2px_2px_0px_#242B35] transition hover:-translate-y-0.5 hover:bg-[#FCEEC5]"
              >
                <span>
                  Lanjutkan: <strong>{activeSession.nama_siswa}</strong> ({activeSession.kode_kelas})
                </span>
                <ArrowRight className="h-4 w-4 text-[#2B7A78]" />
              </button>
            )}
          </div>
        </motion.div>
      </main>

      {/* Modal Info: Tentang Web Lock In! (Monsakun) */}
      <Modal
        open={showAbout}
        onClose={() => setShowAbout(false)}
        title="Apa itu Lock In!?"
        maxWidth="max-w-lg"
        headerAccent="bg-[#FFF8E7]"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl border-2 border-[#242B35] bg-[#E6EEF5] p-4">
            <InteractivePuzzleMascot variant="teal" size={92} mood="encouraging" />
            <p className="text-sm sm:text-base font-medium leading-relaxed text-[#242B35]">
              <strong>Lock In!</strong> adalah web permainan edukasi matematika berbasis metode{' '}
              <strong>Monsakun</strong> untuk siswa <strong>kelas 4–6 SD</strong>. Siswa berlatih
              memahami soal cerita dengan menyusun <strong>3 kartu kalimat</strong> agar cocok
              dengan operasi matematikanya.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border-2 border-[#242B35] bg-[#E3F3EC]/70 p-3.5 shadow-[2px_2px_0px_#242B35]">
              <div className="flex items-center gap-2 font-display text-sm font-black text-[#2B7A78]">
                <Gamepad2 className="h-4 w-4" />
                <span>Untuk Siswa</span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#242B35] leading-snug">
                Masuk pakai nama & kode kelas tanpa password, kerjakan soal dari tingkat kesulitan
                mudah hingga menantang, dan raih peringkat terbaik!
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#242B35] bg-[#DCE4F2]/75 p-3.5 shadow-[2px_2px_0px_#242B35]">
              <div className="flex items-center gap-2 font-display text-sm font-black text-[#4F5D8A]">
                <GraduationCap className="h-4 w-4" />
                <span>Untuk Guru</span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#242B35] leading-snug">
                Buat kelas dengan kode & QR proyektor, kelola bank soal berdasarkan tingkat
                kesulitan, dan pantau hasil siswa real-time.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <RetroButton variant="white" size="sm" onClick={() => setShowAbout(false)}>
              Tutup
            </RetroButton>
            <RetroButton
              variant="student"
              size="sm"
              onClick={() => {
                setShowAbout(false);
                handleStart();
              }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Ayo Mulai</span>
            </RetroButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
