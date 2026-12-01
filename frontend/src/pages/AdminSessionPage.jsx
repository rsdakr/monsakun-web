import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import QuestionTable from '../components/admin/QuestionTable.jsx';
import QuestionForm from '../components/admin/QuestionForm.jsx';

export default function AdminSessionPage() {
  const { sessionId } = useParams();
  const [activeTab, setActiveTab] = useState('questions');

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin/dashboard" className="text-sm text-blue-600 hover:underline">
              ← Kembali ke Daftar Sesi
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-slate-800">
              Kelola Sesi #{sessionId}
            </h1>
          </div>
        </div>

        {/* Tab Navigasi Bank Soal vs Progres Siswa */}
        <div className="flex gap-2 border-b text-sm">
          <button
            type="button"
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'questions'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-slate-600'
            }`}
          >
            Bank Soal (Level 1–3)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'progress'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-slate-600'
            }`}
          >
            Progres Siswa (t_progress)
          </button>
        </div>

        {activeTab === 'questions' ? (
          <div className="space-y-4">
            <QuestionTable />
            <QuestionForm />
          </div>
        ) : (
          <div className="overflow-x-auto rounded border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">Nama Siswa</th>
                  <th className="px-4 py-2">Total Skor</th>
                  <th className="px-4 py-2">Soal Benar</th>
                  <th className="px-4 py-2">Jumlah Percobaan</th>
                  <th className="px-4 py-2">Waktu Selesai</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    Kerangka tabel monitoring progres siswa per soal (t_siswa &amp; t_progress).
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
