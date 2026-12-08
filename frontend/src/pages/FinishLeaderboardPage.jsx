import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Award, Home, RotateCcw, Trophy } from 'lucide-react';
import LockInLogo from '../assets/LockInLogo';
import ScrapbookBackdrop from '../components/ui/ScrapbookBackdrop';
import NotebookContainer from '../components/ui/NotebookContainer';
import RetroButton from '../components/ui/RetroButton';
import InteractivePuzzleMascot from '../components/mascot/InteractivePuzzleMascot';
import LeaderboardView from '../components/game/LeaderboardView';
import { clearStudentSession, getLeaderboard, getStudentSession } from '../services/api';
import { sfx } from '../utils/sfx';

export default function FinishLeaderboardPage() {
  const { kodeKelas } = useParams();
  const navigate = useNavigate();
  const session = getStudentSession();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const code = (kodeKelas || session?.kode_kelas || '').toUpperCase();
    if (!code) {
      navigate('/', { replace: true });
      return;
    }

    (async () => {
      try {
        const res = await getLeaderboard(code);
        setData(res);
      } catch {
        navigate('/', { replace: true });
      } finally {
        setLoading(false);
      }
    })();
  }, [kodeKelas, navigate]);

  const myRow = data?.leaderboard?.find(
    (item) => Number(item.id_siswa) === Number(session?.id_siswa)
  );

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#E6EEF5]">
        <InteractivePuzzleMascot variant="gold" size={110} mood="celebrate" />
      </div>
    );
  }

  return (
    <div className="sky-dot-bg relative min-h-screen px-4 py-6 sm:px-8 overflow-x-hidden">
      <ScrapbookBackdrop subtle />
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between mb-6">
        <LockInLogo compact className="!h-10" />
        <RetroButton
          variant="white"
          size="md"
          onClick={() => {
            sfx.click();
            navigate(`/play/${data.sesi.kode_kelas}`);
          }}
        >
          <RotateCcw className="h-4 w-4" />
          <span>Lihat Soal Lagi</span>
        </RetroButton>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl space-y-6 pb-12">
        {/* Kartu Selebrasi Notebook (Inspirasi Hal. 13 & 14 PDF Canva) */}
        <NotebookContainer
          showHoles
          holeCount={6}
          tapes="top-corners"
          showCloud
          innerClassName="px-5 py-7 sm:px-10 sm:py-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#242B35] bg-[#E3F3EC] px-3 py-1 font-display text-xs font-extrabold text-[#3D8B68]">
                <Trophy className="h-3.5 w-3.5" />
                Semua Soal Selesai!
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-black text-[#242B35]">
                Hebat Banget{myRow ? `, ${myRow.nama_siswa}` : ''}!
              </h1>
              <p className="text-sm sm:text-base text-[#5A6577]">
                Kamu telah menuntaskan sesi <strong>{data.sesi.judul_sesi}</strong> (
                <span className="font-display font-extrabold text-[#2B7A78]">
                  {data.sesi.kode_kelas}
                </span>
                ).
              </p>

              {myRow && (
                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#FFF8E7] px-3.5 py-1.5 font-display text-sm font-black text-[#242B35] shadow-[2px_2px_0px_#242B35]">
                    <Award className="h-4 w-4 text-[#D99B26]" />
                    Skor Akhir: {myRow.total_skor} pts
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#E3F3EC] px-3.5 py-1.5 font-display text-sm font-black text-[#3D8B68] shadow-[2px_2px_0px_#242B35]">
                    Peringkat #{myRow.rank} dari {data.leaderboard.length}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <InteractivePuzzleMascot variant="gold" size={94} mood="celebrate" rotation={-8} />
              <InteractivePuzzleMascot variant="teal" size={108} mood="celebrate" rotation={6} />
            </div>
          </div>
        </NotebookContainer>

        {/* Podium Top 3 + Daftar Peringkat Lengkap */}
        <section className="retro-card-lg p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-black text-[#242B35]">
              Papan Peringkat Kelas {data.sesi.kode_kelas}
            </h2>
          </div>

          <LeaderboardView
            leaderboard={data.leaderboard}
            currentStudentId={session?.id_siswa}
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pt-4 border-t-2 border-[#E6EEF5]">
            <RetroButton
              variant="student"
              size="md"
              onClick={() => {
                sfx.click();
                navigate(`/play/${data.sesi.kode_kelas}`);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Kembali ke Soal</span>
            </RetroButton>
            <RetroButton
              variant="white"
              size="md"
              onClick={() => {
                sfx.click();
                clearStudentSession();
                navigate('/');
              }}
            >
              <Home className="h-4 w-4" />
              <span>Selesai & Ke Beranda</span>
            </RetroButton>
          </div>
        </section>
      </main>
    </div>
  );
}
