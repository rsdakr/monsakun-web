import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import GuruLayout from '../../components/guru/GuruLayout';
import RetroCard from '../../components/ui/RetroCard';
import RetroButton from '../../components/ui/RetroButton';
import LeaderboardView from '../../components/game/LeaderboardView';
import { useToast } from '../../components/ui/Toast';
import { buildMonitoringCsv, getMonitoringData } from '../../services/api';
import { sfx } from '../../utils/sfx';

function formatDateTime(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

export default function GuruMonitorPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [expandedStudentId, setExpandedStudentId] = useState(null);
  const [activeView, setActiveView] = useState('table'); // 'table' | 'leaderboard'

  const fetchMonitor = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await getMonitoringData(id);
      setData(res);
    } catch (err) {
      if (!silent) showToast(err.message || 'Gagal memuat data monitoring.', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitor(false);
  }, [id]);

  // Auto-Sync berkala setiap 10 detik dari PostgreSQL
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchMonitor(true);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [id]);

  const handleExportCsv = () => {
    if (!data) return;
    sfx.click();
    const csvContent = '\uFEFF' + buildMonitoringCsv(data); // UTF-8 BOM agar rapi di Excel
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-lockin-${data.sesi.kode_kelas}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('File Rekap CSV berhasil diunduh!', 'success');
  };

  const leaderboardList =
    data?.students.map((s) => ({
      ...s,
      jumlah_benar: s.total_benar,
      total_soal: data.totalSoal,
    })) || [];

  return (
    <GuruLayout
      pageTitle={
        data
          ? `Monitoring • ${data.sesi.kode_kelas}`
          : 'Monitoring Siswa'
      }
      pageSubtitle={data ? data.sesi.judul_sesi : ''}
      actions={
        <>
          <Link
            to="/guru/dashboard"
            className="retro-btn inline-flex items-center gap-2 bg-white px-3.5 py-2 text-sm font-extrabold text-[#242B35]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Daftar Sesi</span>
          </Link>
          <span
            title="Sinkronisasi otomatis aktif saat siswa menjawab"
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#E3F3EC] px-3 py-2 font-display text-xs font-extrabold text-[#3D8B68]"
          >
            <span className="h-2 w-2 rounded-full bg-[#3D8B68] animate-pulse" />
            <span>Live</span>
          </span>
          <RetroButton variant="white" size="sm" onClick={() => fetchMonitor(false)}>
            <RefreshCw className="h-4 w-4 text-[#4F5D8A]" />
            <span>Segarkan</span>
          </RetroButton>
          <RetroButton
            variant="student"
            size="sm"
            onClick={handleExportCsv}
            disabled={!data || data.students.length === 0}
          >
            <Download className="h-4 w-4" />
            <span>Export Rekap CSV</span>
          </RetroButton>
        </>
      }
    >
      {loading || !data ? (
        <RetroCard className="p-10 text-center text-sm text-[#5A6577]">
          Memuat data analitik dan progres siswa...
        </RetroCard>
      ) : (
        <>
          {/* Ringkasan Analitik Kelas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <RetroCard className="p-4 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#DCE4F2] text-[#4F5D8A]">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#5A6577]">Jumlah Peserta</p>
                <p className="font-display text-2xl font-black text-[#242B35]">
                  {data.analytics.jumlah_peserta}{' '}
                  <span className="text-sm font-bold text-[#5A6577]">Siswa</span>
                </p>
              </div>
            </RetroCard>

            <RetroCard className="p-4 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#FFF8E7] text-[#D99B26]">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#5A6577]">Rata-rata Skor Kelas</p>
                <p className="font-display text-2xl font-black text-[#242B35]">
                  {data.analytics.rata_rata_skor}{' '}
                  <span className="text-sm font-bold text-[#D99B26]">pts</span>
                </p>
              </div>
            </RetroCard>

            <RetroCard className="p-4 space-y-2">
              <p className="text-xs font-bold text-[#5A6577]">
                Persentase Kelulusan per Level
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((lvl) => (
                  <div
                    key={lvl}
                    className="rounded-lg border border-[#242B35] bg-[#F5F8FC] px-2 py-1.5 text-center"
                  >
                    <span className="block text-[10px] font-bold text-[#5A6577]">
                      Level {lvl}
                    </span>
                    <span className="font-display text-base font-black text-[#2B7A78]">
                      {data.analytics.level_completion_pct[lvl]}%
                    </span>
                  </div>
                ))}
              </div>
            </RetroCard>
          </div>

          {/* Highlight Soal Paling Sulit (Berdasarkan rata-rata jumlah_percobaan tertinggi) */}
          {data.analytics.hardest_question && (
            <RetroCard variant="rose" className="p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-white text-[#C95353]">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xs font-black uppercase tracking-wider text-[#C95353]">
                        Highlight Soal Paling Sulit
                      </span>
                      <span className="rounded-md border border-[#242B35] bg-white px-2 py-0.5 font-display text-xs font-black text-[#242B35]">
                        Level {data.analytics.hardest_question.level} • Soal #
                        {data.analytics.hardest_question.urutan_tampil}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#242B35]">
                      {data.analytics.hardest_question.soal}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 rounded-xl border-2 border-[#242B35] bg-white px-3.5 py-2 text-center shadow-[2px_2px_0px_#242B35]">
                  <span className="block font-display text-xl font-black text-[#C95353]">
                    {data.analytics.hardest_question.avg_percobaan}×
                  </span>
                  <span className="text-[11px] font-semibold text-[#5A6577]">
                    Rata-rata percobaan
                  </span>
                </div>
              </div>
            </RetroCard>
          )}

          {/* Switch Tab: Tabel Progres Expandable vs Podium Leaderboard */}
          <div className="flex items-center gap-2.5">
            <RetroButton
              variant={activeView === 'table' ? 'teacher' : 'white'}
              size="sm"
              onClick={() => setActiveView('table')}
            >
              <Users className="h-4 w-4" />
              <span>Tabel Progres Siswa (Detail)</span>
            </RetroButton>
            <RetroButton
              variant={activeView === 'leaderboard' ? 'gold' : 'white'}
              size="sm"
              onClick={() => setActiveView('leaderboard')}
            >
              <Trophy className="h-4 w-4" />
              <span>Leaderboard & Podium Kelas</span>
            </RetroButton>
          </div>

          {activeView === 'leaderboard' ? (
            <RetroCard className="p-5">
              <LeaderboardView leaderboard={leaderboardList} />
            </RetroCard>
          ) : (
            <RetroCard className="overflow-hidden">
              <div className="border-b-2 border-[#242B35] bg-[#F5F8FC] px-5 py-3.5 flex items-center justify-between">
                <p className="font-display text-base font-black text-[#242B35]">
                  Progres Siswa ({data.students.length})
                </p>
                <span className="text-xs font-semibold text-[#5A6577]">
                  Klik baris untuk melihat rincian jawaban
                </span>
              </div>

              {data.students.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#5A6577]">
                  Belum ada siswa yang bergabung ke kelas ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-[#242B35] bg-[#E6EEF5] text-xs font-bold uppercase text-[#5A6577]">
                      <tr>
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Nama Siswa</th>
                        <th className="px-3 py-3 text-center">Level 1</th>
                        <th className="px-3 py-3 text-center">Level 2</th>
                        <th className="px-3 py-3 text-center">Level 3</th>
                        <th className="px-3 py-3 text-center">Percobaan</th>
                        <th className="px-4 py-3 text-right">Total Skor</th>
                        <th className="px-3 py-3 text-center">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE5EE]">
                      {data.students.map((student) => {
                        const isExpanded = expandedStudentId === student.id_siswa;
                        return (
                          <React.Fragment key={student.id_siswa}>
                            <tr
                              onClick={() =>
                                setExpandedStudentId(isExpanded ? null : student.id_siswa)
                              }
                              className={`cursor-pointer transition ${
                                isExpanded ? 'bg-[#FFF8E7]/60' : 'hover:bg-[#F5F8FC]'
                              }`}
                            >
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#242B35] font-display text-xs font-black ${
                                    student.rank === 1
                                      ? 'bg-[#D99B26] text-[#242B35]'
                                      : student.rank === 2
                                      ? 'bg-[#C7D0E8] text-[#242B35]'
                                      : student.rank === 3
                                      ? 'bg-[#EED4A6] text-[#242B35]'
                                      : 'bg-white text-[#5A6577]'
                                  }`}
                                >
                                  {student.rank}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-bold text-[#242B35]">
                                  {student.nama_siswa}
                                </p>
                                <p className="text-[11px] text-[#5A6577]">
                                  Gabung: {formatDateTime(student.joined_at)}
                                </p>
                              </td>
                              {[1, 2, 3].map((lvl) => (
                                <td key={lvl} className="px-3 py-3 text-center">
                                  <span
                                    className={`inline-block rounded-md border px-2 py-0.5 font-display text-xs font-bold ${
                                      data.levelTotals[lvl] > 0 &&
                                      student.solved_by_level[lvl] >= data.levelTotals[lvl]
                                        ? 'border-[#3D8B68] bg-[#E3F3EC] text-[#3D8B68]'
                                        : 'border-[#DCE5EE] bg-white text-[#5A6577]'
                                    }`}
                                  >
                                    {student.solved_by_level[lvl]}/{data.levelTotals[lvl]}
                                  </span>
                                </td>
                              ))}
                              <td className="px-3 py-3 text-center font-semibold text-[#5A6577]">
                                {student.total_percobaan}×
                              </td>
                              <td className="px-4 py-3 text-right">
                                <span className="rounded-lg border-2 border-[#242B35] bg-[#FFF8E7] px-2.5 py-1 font-display text-sm font-black text-[#242B35]">
                                  {student.total_skor}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <button
                                  type="button"
                                  aria-label="Lihat rincian progres"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#242B35] bg-white text-[#242B35]"
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                            </tr>

                            {/* Baris Expandable Rincian T_Progress per Nomor Soal */}
                            {isExpanded && (
                              <tr className="bg-[#F9FBFD]">
                                <td colSpan={8} className="px-4 py-4">
                                  <div className="rounded-xl border-2 border-[#242B35] bg-white p-3.5">
                                    <p className="mb-2.5 font-display text-xs font-black uppercase tracking-wider text-[#4F5D8A]">
                                      Rincian Jawaban — {student.nama_siswa}
                                    </p>

                                    {student.progresses.length === 0 ? (
                                      <p className="text-xs italic text-[#5A6577]">
                                        Siswa ini belum mencoba menjawab soal apa pun.
                                      </p>
                                    ) : (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {student.progresses.map((pr, idx) => (
                                          <div
                                            key={pr.id_progress}
                                            className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-xs ${
                                              pr.is_benar
                                                ? 'border-[#3D8B68]/50 bg-[#E3F3EC]/50'
                                                : 'border-[#C95353]/50 bg-[#FBE9E9]/50'
                                            }`}
                                          >
                                            <div className="min-w-0">
                                              <div className="flex items-center gap-1.5 font-bold text-[#242B35]">
                                                {pr.is_benar ? (
                                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#3D8B68] shrink-0" />
                                                ) : (
                                                  <XCircle className="h-3.5 w-3.5 text-[#C95353] shrink-0" />
                                                )}
                                                <span>
                                                  L{pr.level} • Soal #{idx + 1}
                                                </span>
                                              </div>
                                              <p className="mt-0.5 text-[11px] text-[#5A6577]">
                                                Jawaban:{' '}
                                                <strong className="font-display text-[#242B35]">
                                                  {pr.jawaban_terakhir || '-'}
                                                </strong>{' '}
                                                • {pr.jumlah_percobaan}× coba
                                              </p>
                                              {pr.waktu_selesai && (
                                                <p className="text-[10px] text-[#8A99AD]">
                                                  Selesai: {formatDateTime(pr.waktu_selesai)}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </RetroCard>
          )}
        </>
      )}
    </GuruLayout>
  );
}
