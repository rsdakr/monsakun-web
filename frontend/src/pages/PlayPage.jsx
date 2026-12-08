import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  HelpCircle,
  KeyRound,
  LogOut,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import LockInLogo from '../assets/LockInLogo';
import ScrapbookBackdrop from '../components/ui/ScrapbookBackdrop';
import ConfettiBurst from '../components/ui/ConfettiBurst';
import RetroButton from '../components/ui/RetroButton';
import Modal, { ConfirmModal } from '../components/ui/Modal';
import InteractivePuzzleMascot from '../components/mascot/InteractivePuzzleMascot';
import MonsakunBoard from '../components/game/MonsakunBoard';
import LeaderboardView from '../components/game/LeaderboardView';
import {
  checkJawaban,
  clearStudentSession,
  getGamePayload,
  getLeaderboard,
  getStudentSession,
  updateStudentResumePosition,
} from '../services/api';
import { isSfxMuted, setSfxMuted, sfx } from '../utils/sfx';
import { useToast } from '../components/ui/Toast';
import { pickRandomDialogue } from '../components/mascot/mascotDialogues';

export default function PlayPage() {
  const { kodeKelas } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [sesi, setSesi] = useState(null);
  const [siswa, setSiswa] = useState(null);
  const [soalList, setSoalList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [checking, setChecking] = useState(false);
  const [boardFeedback, setBoardFeedback] = useState(null);
  const [correctModal, setCorrectModal] = useState(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [muted, setMuted] = useState(() => isSfxMuted());
  const [confettiKey, setConfettiKey] = useState(0);
  const [firstTryStreak, setFirstTryStreak] = useState(0);

  useEffect(() => {
    let active = true;
    const session = getStudentSession();
    const targetCode = (kodeKelas || session?.kode_kelas || '').toUpperCase();

    if (!session || !targetCode || session.kode_kelas.toUpperCase() !== targetCode) {
      navigate(targetCode ? `/auth?tab=siswa&kode=${targetCode}` : '/auth?tab=siswa', {
        replace: true,
      });
      return undefined;
    }

    (async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const data = await getGamePayload(targetCode, session.id_siswa);
        if (!active) return;

        setSesi(data.sesi);
        setSiswa(data.siswa);
        setSoalList(data.soalList);

        let resumeIdx = -1;
        if (session.lastSoalId) {
          resumeIdx = data.soalList.findIndex((s) => s.id_soal === session.lastSoalId);
        }
        if (resumeIdx === -1) {
          resumeIdx = data.soalList.findIndex((s) => !s.progress?.is_benar);
        }
        if (resumeIdx === -1) {
          resumeIdx = Math.max(0, data.soalList.length - 1);
        }

        setCurrentIndex(resumeIdx);

        if (!session.hasSeenTutorial && resumeIdx === 0) {
          setShowTutorial(true);
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.message || 'Gagal memuat sesi.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [kodeKelas, navigate]);

  const currentSoal = soalList[currentIndex] || null;

  useEffect(() => {
    if (!currentSoal) return;
    updateStudentResumePosition({
      lastSoalId: currentSoal.id_soal,
    });
  }, [currentSoal?.id_soal]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
    if (!next) sfx.click();
  };

  const handleCloseTutorial = () => {
    sfx.click();
    setShowTutorial(false);
    updateStudentResumePosition({ hasSeenTutorial: true });
  };

  const handleOpenLeaderboard = async () => {
    sfx.click();
    setShowLeaderboard(true);
    setLeaderboardLoading(true);
    try {
      const res = await getLeaderboard(sesi.kode_kelas);
      setLeaderboardData(res.leaderboard);
    } catch {
      showToast('Gagal memuat peringkat kelas.', 'error');
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const handleCheckAnswer = async (jawabanCode) => {
    if (!currentSoal || !siswa || checking) return;
    setChecking(true);
    try {
      const res = await checkJawaban({
        id_siswa: siswa.id_siswa,
        id_soal: currentSoal.id_soal,
        jawaban: jawabanCode,
      });

      setSiswa((prev) => (prev ? { ...prev, total_skor: res.total_skor } : prev));
      setSoalList((prev) =>
        prev.map((item) =>
          item.id_soal === currentSoal.id_soal ? { ...item, progress: res.progress } : item
        )
      );

      if (res.is_benar) {
        const message = res.already_solved
          ? pickRandomDialogue('correctRepeat')
          : pickRandomDialogue('correct');

        setBoardFeedback({ type: 'correct', message, nonce: Date.now() });
        setConfettiKey((k) => k + 1);

        if (!res.already_solved) {
          if (res.progress.jumlah_percobaan === 1) {
            setFirstTryStreak((s) => s + 1);
          } else {
            setFirstTryStreak(0);
          }
        }

        const isFinalQuestion = currentIndex + 1 >= soalList.length;
        sfx.correct();
        setCorrectModal({
          poinDidapat: res.poin_didapat,
          alreadySolved: res.already_solved,
          totalSkor: res.total_skor,
          isFinalQuestion,
          message,
        });
      } else {
        sfx.wrong();
        setFirstTryStreak(0);
        setBoardFeedback({
          type: 'wrong',
          message: pickRandomDialogue('wrong'),
          nonce: Date.now(),
        });
      }
    } catch (err) {
      showToast(err.message || 'Terjadi kesalahan saat mengecek jawaban.', 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleNextAfterCorrect = () => {
    sfx.click();
    const isFinal = correctModal?.isFinalQuestion;
    setCorrectModal(null);
    setBoardFeedback(null);

    if (isFinal) {
      sfx.levelComplete();
      navigate(`/play/${sesi.kode_kelas}/selesai`);
    } else if (currentIndex + 1 < soalList.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleConfirmExit = () => {
    clearStudentSession();
    setShowExitConfirm(false);
    showToast('Kamu telah keluar dari sesi siswa.', 'info');
    navigate('/auth?tab=siswa');
  };

  useEffect(() => {
    if (!correctModal) return undefined;
    const onEnter = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleNextAfterCorrect();
      }
    };
    window.addEventListener('keydown', onEnter);
    return () => window.removeEventListener('keydown', onEnter);
  }, [correctModal]);

  const anyModalOpen = Boolean(
    showTutorial || correctModal || showLeaderboard || showExitConfirm
  );

  if (loading) {
    return (
      <div className="sky-dot-bg flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <InteractivePuzzleMascot variant="teal" size={140} mood="curious" />
        <p className="mt-4 font-display text-xl font-black text-[#242B35]">
          Membuka kelas...
        </p>
      </div>
    );
  }

  if (errorMsg || !currentSoal) {
    return (
      <div className="sky-dot-bg flex min-h-screen flex-col items-center justify-center p-6 text-center">
        <InteractivePuzzleMascot variant="coral" size={140} mood="thinking" />
        <h1 className="mt-4 font-display text-2xl font-black text-[#242B35]">
          Sesi Tidak Bisa Dibuka
        </h1>
        <p className="mt-2 max-w-md text-base text-[#5A6577]">
          {errorMsg || 'Belum ada soal di sesi ini.'}
        </p>
        <RetroButton
          variant="student"
          size="lg"
          className="mt-5"
          onClick={() => navigate('/auth?tab=siswa')}
        >
          Kembali
        </RetroButton>
      </div>
    );
  }

  return (
    <div className="sky-dot-bg relative min-h-screen flex flex-col overflow-x-hidden">
      <ScrapbookBackdrop subtle />
      <ConfettiBurst triggerKey={confettiKey} />

      {/* TOP BAR TUNGGAL & BERSIH */}
      <header className="sticky top-0 z-30 border-b-[2.5px] border-[#242B35] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Kiri: Logo LOCK IN! + Nama Siswa & Kode */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <LockInLogo compact className="!h-9 sm:!h-11" />
            <div className="hidden sm:block h-7 w-[2px] bg-[#DCE5EE]" />
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate max-w-[130px] sm:max-w-[180px] font-bold text-sm sm:text-base text-[#242B35]">
                {siswa.nama_siswa}
              </span>
              <span className="shrink-0 rounded-lg border-2 border-[#242B35] bg-[#E6EEF5] px-2 py-0.5 font-display text-xs font-black text-[#2B7A78]">
                {sesi.kode_kelas}
              </span>
            </div>
          </div>

          {/* Tengah: Badge Tingkat Kesulitan Statis Soal + Stepper Semua Soal Sesi */}
          <div className="order-3 w-full xl:order-2 xl:w-auto flex flex-wrap items-center justify-center gap-2 max-w-full">
            <span
              title="Tingkat kesulitan melekat pada soal ini"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#4F5D8A] px-3 py-1.5 font-display text-xs sm:text-sm font-black text-white shadow-[2px_2px_0px_#242B35]"
            >
              <KeyRound className="h-4 w-4 text-[#D99B26]" />
              Level {currentSoal.level}
            </span>

            <div className="flex max-w-[440px] sm:max-w-[520px] items-center gap-1.5 overflow-x-auto py-0.5 px-1">
              {soalList.map((q, idx) => {
                const isActive = idx === currentIndex;
                const isDone = Boolean(q.progress?.is_benar);
                return (
                  <button
                    key={q.id_soal}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setBoardFeedback(null);
                      setCurrentIndex(idx);
                    }}
                    title={`Soal ${idx + 1} (Level ${q.level})`}
                    className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] font-display text-sm font-black transition ${
                      isActive
                        ? 'bg-[#D99B26] text-[#242B35] shadow-[2px_2px_0px_#242B35] -translate-y-0.5'
                        : isDone
                        ? 'bg-[#3D8B68] text-white hover:opacity-90'
                        : 'bg-[#DCE5EE] text-[#5A6577] hover:bg-[#CBD8E6]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kanan: Streak + Skor Besar + Tombol Ikon */}
          <div className="order-2 xl:order-3 flex items-center gap-2">
            {firstTryStreak >= 2 && (
              <div
                title="Benar berturut-turut di percobaan pertama!"
                className="hidden sm:inline-flex items-center gap-1 rounded-xl border-2 border-[#242B35] bg-[#FBE9E9] px-3 py-1.5 shadow-[2px_2px_0px_#242B35]"
              >
                <Flame className="h-4 w-4 text-[#C95353] fill-[#D99B26]" />
                <span className="font-display text-sm font-black text-[#242B35]">
                  {firstTryStreak}×
                </span>
              </div>
            )}

            <div
              title="Total Skor"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#FFF8E7] px-3.5 py-1.5 shadow-[2px_2px_0px_#242B35]"
            >
              <Award className="h-5 w-5 text-[#D99B26]" />
              <span className="font-display text-base font-black text-[#242B35]">
                {siswa.total_skor}
              </span>
            </div>

            <button
              type="button"
              onClick={handleOpenLeaderboard}
              title="Peringkat Kelas"
              aria-label="Lihat Leaderboard"
              className="retro-btn inline-flex h-10 w-10 items-center justify-center bg-[#FFF8E7] text-[#D99B26] hover:bg-[#FCEEC5]"
            >
              <Trophy className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowTutorial(true);
              }}
              title="Cara Bermain"
              aria-label="Panduan cara bermain"
              className="retro-btn inline-flex h-10 w-10 items-center justify-center bg-white text-[#4F5D8A]"
            >
              <HelpCircle className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
              aria-label={muted ? 'Unmute SFX' : 'Mute SFX'}
              className="retro-btn inline-flex h-10 w-10 items-center justify-center bg-white text-[#242B35]"
            >
              {muted ? (
                <VolumeX className="h-5 w-5 text-[#8A99AD]" />
              ) : (
                <Volume2 className="h-5 w-5 text-[#2B7A78]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowExitConfirm(true);
              }}
              title="Keluar / Ganti Siswa"
              aria-label="Keluar atau Ganti Siswa"
              className="retro-btn inline-flex h-10 items-center gap-1.5 bg-[#FBE9E9] px-3.5 text-sm font-extrabold text-[#C95353] hover:bg-[#F7D7D7]"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* PAPAN PENGERJAAN SOAL MONSAKUN */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-center px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <MonsakunBoard
          soal={currentSoal}
          questionNumber={currentIndex + 1}
          isSolved={Boolean(currentSoal.progress?.is_benar)}
          checking={checking}
          onSubmitAnswer={handleCheckAnswer}
          externalFeedback={boardFeedback}
          keyboardEnabled={!anyModalOpen}
        />
      </main>

      {/* MODAL 1: Cara Bermain */}
      <Modal
        open={showTutorial}
        onClose={handleCloseTutorial}
        title="Cara Bermain Lock In!"
        maxWidth="max-w-lg"
        headerAccent="bg-[#FFF8E7]"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-xl border-2 border-[#242B35] bg-[#E6EEF5] p-3.5">
            <InteractivePuzzleMascot variant="teal" size={88} mood="encouraging" />
            <p className="text-sm sm:text-base font-semibold text-[#242B35]">
              Halo <strong>{siswa.nama_siswa}</strong>! Yuk susun 3 kartu cerita yang cocok dengan angka misinya!
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              { step: '1', text: 'Baca angka & tanda matematika di Kotak Misi.', bg: 'bg-[#FFF8E7]' },
              { step: '2', text: 'Klik atau seret 3 kartu cerita ke Slot 1, 2, dan 3.', bg: 'bg-[#E3F3EC]' },
              { step: '3', text: 'Klik Cek Jawaban untuk buka kunci & dapat +100 Poin!', bg: 'bg-[#DCE4F2]' },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-center gap-3 rounded-xl border-2 border-[#242B35] bg-white p-3 shadow-[2px_2px_0px_#242B35]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#242B35] font-display text-base font-black text-[#242B35] ${item.bg}`}
                >
                  {item.step}
                </span>
                <p className="text-sm sm:text-base font-semibold text-[#242B35]">{item.text}</p>
              </div>
            ))}
          </div>

          <RetroButton
            variant="student"
            size="lg"
            onClick={handleCloseTutorial}
            className="w-full"
          >
            <Sparkles className="h-5 w-5" />
            <span>Mulai Soal {currentIndex + 1}!</span>
          </RetroButton>
        </div>
      </Modal>

      {/* MODAL 2: Feedback Jawaban Benar */}
      <Modal
        open={Boolean(correctModal)}
        onClose={handleNextAfterCorrect}
        hideClose
        maxWidth="max-w-md"
        headerAccent="bg-[#E3F3EC]"
        title="Kunci Terbuka!"
      >
        {correctModal && (
          <div className="flex flex-col items-center text-center space-y-4">
            <InteractivePuzzleMascot variant="teal" size={130} mood="happy" />

            <div className="rounded-2xl border-2 border-[#3D8B68] bg-[#E3F3EC] px-4 py-3.5 w-full">
              <div className="inline-flex items-center gap-1.5 font-display text-xl font-black text-[#3D8B68]">
                <CheckCircle2 className="h-6 w-6" />
                <span>
                  {correctModal.poinDidapat > 0
                    ? `+${correctModal.poinDidapat} Poin!`
                    : 'Tetap Benar!'}
                </span>
              </div>
              <p className="mt-1 text-sm sm:text-base font-semibold text-[#242B35]">
                {correctModal.message}
              </p>
            </div>

            <RetroButton
              variant="student"
              size="lg"
              onClick={handleNextAfterCorrect}
              className="w-full"
            >
              <span>
                {correctModal.isFinalQuestion ? 'Lihat Podium Akhir' : 'Soal Berikutnya'}
              </span>
              <ArrowRight className="h-5 w-5" />
            </RetroButton>
          </div>
        )}
      </Modal>

      {/* MODAL 3: Leaderboard */}
      <Modal
        open={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        title={`Peringkat Kelas ${sesi.kode_kelas}`}
        maxWidth="max-w-2xl"
        headerAccent="bg-[#FFF8E7]"
      >
        {leaderboardLoading ? (
          <p className="py-10 text-center text-sm font-medium text-[#5A6577]">
            Memuat papan peringkat...
          </p>
        ) : (
          <LeaderboardView
            leaderboard={leaderboardData}
            currentStudentId={siswa.id_siswa}
            compact
          />
        )}
      </Modal>

      {/* MODAL 4: Konfirmasi Keluar */}
      <ConfirmModal
        open={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        onConfirm={handleConfirmExit}
        title="Keluar atau Ganti Siswa?"
        message={`Skormu (${siswa.total_skor} pts) sudah tersimpan otomatis di kelas ${sesi.kode_kelas}.`}
        confirmLabel="Ya, Keluar"
        cancelLabel="Lanjut Bermain"
        variant="danger"
      />
    </div>
  );
}
