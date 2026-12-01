import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import QuestionBoard from '../components/game/QuestionBoard.jsx';
import CardSlot from '../components/game/CardSlot.jsx';
import OptionCard from '../components/game/OptionCard.jsx';
import Mascot from '../components/game/Mascot.jsx';

// Contoh daftar soal dalam sesi (level melekat statis pada masing-masing soal)
const PLACEHOLDER_QUESTIONS = [
  { id_soal: 1, level: 1, soal: 'Susunlah cerita matematika yang sesuai dengan ekspresi: 2 + 3 = 5' },
  { id_soal: 2, level: 2, soal: 'Susunlah cerita matematika yang sesuai dengan ekspresi: 12 - 4 = 8' },
  { id_soal: 3, level: 3, soal: 'Susunlah cerita matematika yang sesuai dengan ekspresi: 3 x 4 = 12' },
];

const PLACEHOLDER_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export default function PlayPage() {
  const { kodeKelas = 'SD4A' } = useParams();
  const [searchParams] = useSearchParams();
  const namaSiswa = searchParams.get('nama') || 'Siswa Tamu';

  const [activeIndex, setActiveIndex] = useState(0);
  const currentQuestion = PLACEHOLDER_QUESTIONS[activeIndex] || PLACEHOLDER_QUESTIONS[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        {/* Info Sesi & Siswa */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border bg-white p-4 text-sm">
          <div>
            <span className="font-bold text-slate-800">Kelas: {kodeKelas}</span>
            <span className="mx-2 text-slate-300">|</span>
            <span className="text-slate-700">Siswa: {namaSiswa}</span>
            <span className="mx-2 text-slate-300">|</span>
            <span className="text-slate-700">Total Skor: 0</span>
          </div>
          <div className="flex gap-3">
            <Link to={`/ranking/${kodeKelas}`} className="text-blue-600 hover:underline">
              Leaderboard Kelas
            </Link>
            <Link to="/" className="text-slate-600 hover:underline">
              Ganti Kelas
            </Link>
          </div>
        </div>

        {/* Navigasi Daftar Soal dalam Sesi (tanpa pemilihan level) */}
        <div className="rounded border bg-white p-4">
          <div className="mb-2 text-xs font-medium text-slate-500">
            Daftar Soal Sesi ({PLACEHOLDER_QUESTIONS.length} soal)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PLACEHOLDER_QUESTIONS.map((q, idx) => (
              <button
                key={q.id_soal}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-8 rounded border px-3 text-xs font-medium ${
                  activeIndex === idx
                    ? 'border-slate-800 bg-slate-800 text-white'
                    : 'bg-white text-slate-700'
                }`}
              >
                Soal {idx + 1} (Lv.{q.level})
              </button>
            ))}
          </div>
        </div>

        {/* Area Pengerjaan Soal */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <QuestionBoard
              level={currentQuestion.level}
              nomorUrut={activeIndex + 1}
              soalText={currentQuestion.soal}
            />
            <Mascot />

            <div className="space-y-2 rounded border bg-white p-4">
              <h2 className="text-sm font-semibold text-slate-700">
                Susunan 3 Kartu (Atas ke Bawah)
              </h2>
              <CardSlot slotNumber={1} />
              <CardSlot slotNumber={2} />
              <CardSlot slotNumber={3} />

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  className="rounded border px-3 py-2 text-sm text-slate-700"
                >
                  Reset Slot
                </button>
                <button
                  type="button"
                  className="flex-1 rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white"
                >
                  Cek Jawaban
                </button>
              </div>
            </div>
          </div>

          {/* Pilihan Kartu A-J */}
          <div className="space-y-2 rounded border bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-700">
              Pilihan Kartu Kalimat (Maks. A–J)
            </h2>
            <div className="space-y-2">
              {PLACEHOLDER_OPTIONS.map((label) => (
                <OptionCard
                  key={label}
                  label={label}
                  opsi={`Contoh opsi kalimat kartu ${label}`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
