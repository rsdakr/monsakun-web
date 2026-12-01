import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Placeholder navigasi ke dashboard guru
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-md p-6">
        <div className="rounded border bg-white p-6">
          <div className="mb-4 flex border-b text-sm">
            <button
              type="button"
              onClick={() => setIsRegisterMode(false)}
              className={`flex-1 pb-2 font-medium ${
                !isRegisterMode ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'
              }`}
            >
              Login Guru
            </button>
            <button
              type="button"
              onClick={() => setIsRegisterMode(true)}
              className={`flex-1 pb-2 font-medium ${
                isRegisterMode ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'
              }`}
            >
              Daftar Guru
            </button>
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            {isRegisterMode ? 'Registrasi Akun Guru' : 'Login Portal Guru'}
          </h1>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-sm">
            {isRegisterMode && (
              <label className="block">
                <span className="text-slate-700">Nama Lengkap (t_guru.nama_guru)</span>
                <input
                  type="text"
                  placeholder="Contoh: Ibu Sari"
                  className="mt-1 w-full rounded border px-3 py-2"
                />
              </label>
            )}

            <label className="block">
              <span className="text-slate-700">Email (t_guru.email)</span>
              <input
                type="email"
                placeholder="guru@monsakun.id"
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>

            <label className="block">
              <span className="text-slate-700">Password</span>
              <input
                type="password"
                placeholder="••••••••"
                className="mt-1 w-full rounded border px-3 py-2"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700"
            >
              {isRegisterMode ? 'Daftar (Placeholder)' : 'Masuk ke Dashboard (Placeholder)'}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-slate-500">
            <Link to="/" className="hover:underline">
              ← Kembali ke Halaman Siswa
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
