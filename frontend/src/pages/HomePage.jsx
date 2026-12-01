import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';

export default function HomePage() {
  const navigate = useNavigate();
  const [kodeKelas, setKodeKelas] = useState('SD4A');
  const [namaSiswa, setNamaSiswa] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    const cleanCode = (kodeKelas || 'SD4A').trim().toUpperCase();
    const cleanName = namaSiswa.trim() || 'Siswa';
    navigate(`/play/${encodeURIComponent(cleanCode)}?nama=${encodeURIComponent(cleanName)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-xl p-6">
        <div className="rounded border bg-white p-6">
          <h1 className="text-2xl font-bold text-slate-800">Gabung Sesi MONSAKUN</h1>
          <p className="mt-1 text-sm text-slate-600">
            Masuk tanpa password menggunakan kode kelas dari guru dan nama kamu.
          </p>

          <form onSubmit={handleJoin} className="mt-5 space-y-4 text-sm">
            <label className="block">
              <span className="font-medium text-slate-700">Kode Kelas (t_sesi.kode_kelas)</span>
              <input
                type="text"
                value={kodeKelas}
                onChange={(e) => setKodeKelas(e.target.value)}
                placeholder="Contoh: SD4A"
                className="mt-1 w-full rounded border px-3 py-2 uppercase"
              />
            </label>

            <label className="block">
              <span className="font-medium text-slate-700">Nama Siswa (t_siswa.nama_siswa)</span>
              <input
                type="text"
                value={namaSiswa}
                onChange={(e) => setNamaSiswa(e.target.value)}
                placeholder="Masukkan nama kamu"
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500"
            >
              Mulai Bermain
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t pt-4 text-sm">
            <Link
              to={`/ranking/${encodeURIComponent((kodeKelas || 'SD4A').trim().toUpperCase())}`}
              className="text-blue-600 hover:underline"
            >
              Lihat Leaderboard Kelas →
            </Link>
            <Link to="/admin/login" className="text-slate-600 hover:underline">
              Portal Guru
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
