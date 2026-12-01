import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';

const PLACEHOLDER_SESSIONS = [
  {
    id_sesi: 1,
    kode_kelas: 'SD4A',
    judul_sesi: 'Latihan Cerita Kelas 4A',
    is_active: true,
  },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard Guru</h1>
            <p className="text-sm text-slate-600">
              Kelola sesi kelas (t_sesi), kode kelas, bank soal, dan pantau siswa.
            </p>
          </div>
          <Link to="/admin/login" className="text-sm text-red-600 hover:underline">
            Keluar
          </Link>
        </div>

        {/* Form Kerangka Buat Sesi Baru */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid gap-3 rounded border bg-white p-4 text-sm sm:grid-cols-3"
        >
          <input
            type="text"
            placeholder="Judul Sesi (misal: Latihan Kelas 4A)"
            className="rounded border px-3 py-2"
          />
          <input
            type="text"
            placeholder="Kode Kelas (misal: SD4A)"
            className="rounded border px-3 py-2 uppercase"
          />
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500"
          >
            + Buat Sesi Kelas (Placeholder)
          </button>
        </form>

        {/* Daftar Sesi */}
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Kode Kelas</th>
                <th className="px-4 py-2">Judul Sesi</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Navigasi</th>
              </tr>
            </thead>
            <tbody>
              {PLACEHOLDER_SESSIONS.map((s) => (
                <tr key={s.id_sesi} className="border-b">
                  <td className="px-4 py-3 font-bold text-slate-800">{s.kode_kelas}</td>
                  <td className="px-4 py-3">{s.judul_sesi}</td>
                  <td className="px-4 py-3">
                    {s.is_active ? 'Aktif (Dibuka)' : 'Ditutup'}
                  </td>
                  <td className="space-x-3 px-4 py-3">
                    <Link
                      to={`/admin/sessions/${s.id_sesi}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Kelola Soal &amp; Progres
                    </Link>
                    <Link
                      to={`/ranking/${s.kode_kelas}`}
                      className="text-slate-600 hover:underline"
                    >
                      Leaderboard
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
