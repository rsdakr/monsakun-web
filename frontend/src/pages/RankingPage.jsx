import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';

export default function RankingPage() {
  const { kodeKelas = 'SD4A' } = useParams();
  const navigate = useNavigate();
  const [searchCode, setSearchCode] = useState(kodeKelas);

  const handleFilter = (e) => {
    e.preventDefault();
    const clean = (searchCode || 'SD4A').trim().toUpperCase();
    navigate(`/ranking/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Leaderboard Kelas {kodeKelas}
            </h1>
            <p className="text-sm text-slate-600">
              Peringkat siswa berdasarkan Total_Skor dan Waktu_Selesai (tie-breaker).
            </p>
          </div>
          <Link to={`/play/${kodeKelas}`} className="text-sm text-blue-600 hover:underline">
            ← Kembali ke Papan Main
          </Link>
        </div>

        <form onSubmit={handleFilter} className="flex gap-2 rounded border bg-white p-4 text-sm">
          <input
            type="text"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            placeholder="Masukkan Kode Kelas (misal: SD4A)"
            className="flex-1 rounded border px-3 py-2 uppercase"
          />
          <button type="submit" className="rounded bg-slate-800 px-4 py-2 text-white">
            Tampilkan
          </button>
        </form>

        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Peringkat</th>
                <th className="px-4 py-2">Nama Siswa</th>
                <th className="px-4 py-2">Soal Selesai</th>
                <th className="px-4 py-2">Total Skor</th>
                <th className="px-4 py-2">Waktu Selesai Terakhir</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Kerangka tabel leaderboard untuk kelas {kodeKelas} (menunggu data API).
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
