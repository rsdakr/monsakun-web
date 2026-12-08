import React from 'react';
import { Trophy, Medal, Clock, CheckCircle2 } from 'lucide-react';

function formatShortTime(iso) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Komponen Podium Top 3 & Daftar Peringkat Lengkap Kelas
 * Dipakai di Modal Leaderboard (PlayPage) maupun Layar Selesai (/play/:kodeKelas/selesai)
 */
export default function LeaderboardView({
  leaderboard = [],
  currentStudentId = null,
  compact = false,
}) {
  if (!leaderboard.length) {
    return (
      <div className="rounded-xl border-2 border-dashed border-[#8A99AD] bg-[#E6EEF5]/60 p-8 text-center">
        <Trophy className="mx-auto h-10 w-10 text-[#8A99AD]" />
        <p className="mt-2 font-display text-base font-bold text-[#242B35]">
          Belum ada peserta di kelas ini
        </p>
        <p className="text-sm text-[#5A6577]">
          Peringkat akan muncul otomatis saat siswa mulai menjawab soal.
        </p>
      </div>
    );
  }

  const top3 = leaderboard.slice(0, 3);
  // Susunan podium visual: #2 (kiri), #1 (tengah tinggi), #3 (kanan)
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  const podiumStyles = {
    1: {
      height: compact ? 'h-24' : 'h-32',
      bg: 'bg-[#D99B26]',
      badgeBg: 'bg-[#FFF8E7] text-[#242B35]',
      crown: 'text-[#D99B26]',
      label: 'Juara 1',
    },
    2: {
      height: compact ? 'h-18' : 'h-24',
      bg: 'bg-[#C7D0E8]',
      badgeBg: 'bg-[#E6EEF5] text-[#242B35]',
      crown: 'text-[#4F5D8A]',
      label: 'Juara 2',
    },
    3: {
      height: compact ? 'h-14' : 'h-20',
      bg: 'bg-[#EED4A6]',
      badgeBg: 'bg-[#FFF8E7] text-[#242B35]',
      crown: 'text-[#9C6E21]',
      label: 'Juara 3',
    },
  };

  return (
    <div className="space-y-5">
      {/* Podium Top 3 */}
      <div className="rounded-2xl border-2 border-[#242B35] bg-[#E6EEF5]/70 px-3 pt-5 pb-0 shadow-[3px_3px_0px_#242B35]">
        <div className="grid grid-cols-3 items-end gap-2 sm:gap-4 max-w-xl mx-auto">
          {podiumOrder.map((student) => {
            const style = podiumStyles[student.rank] || podiumStyles[3];
            const isMe = Number(student.id_siswa) === Number(currentStudentId);
            return (
              <div key={student.id_siswa} className="flex flex-col items-center text-center">
                <div className="mb-1.5 flex flex-col items-center">
                  <div
                    className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-[#242B35] shadow-[2px_2px_0px_#242B35] ${
                      student.rank === 1 ? 'bg-[#FFF8E7]' : 'bg-white'
                    }`}
                  >
                    {student.rank === 1 ? (
                      <Trophy className={`h-5 w-5 ${style.crown}`} />
                    ) : (
                      <Medal className={`h-5 w-5 ${style.crown}`} />
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-1 max-w-[110px] sm:max-w-[140px] text-xs sm:text-sm font-bold text-[#242B35]">
                    {student.nama_siswa}
                  </p>
                  {isMe && (
                    <span className="mt-0.5 rounded-full border border-[#242B35] bg-[#2B7A78] px-2 py-0.2 text-[10px] font-bold text-white">
                      Kamu
                    </span>
                  )}
                  <span className="mt-0.5 font-display text-xs sm:text-sm font-black text-[#D99B26]">
                    {student.total_skor} pts
                  </span>
                </div>

                <div
                  className={`w-full rounded-t-xl border-2 border-b-0 border-[#242B35] ${style.bg} ${style.height} flex flex-col items-center justify-center px-1`}
                >
                  <span className="font-display text-xl sm:text-2xl font-black text-[#242B35]">
                    #{student.rank}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-[#242B35]/80">
                    {student.jumlah_benar}/{student.total_soal} soal
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daftar Peringkat Lengkap */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs font-semibold text-[#5A6577]">
          <span>Daftar Peringkat Lengkap ({leaderboard.length} siswa)</span>
          <span>Urut: Skor Tertinggi • Selesai Tercepat</span>
        </div>

        <div className="space-y-2">
          {leaderboard.map((student) => {
            const isMe = Number(student.id_siswa) === Number(currentStudentId);
            return (
              <div
                key={student.id_siswa}
                className={`flex items-center justify-between gap-3 rounded-xl border-2 border-[#242B35] px-3.5 py-2.5 shadow-[2px_2px_0px_#242B35] transition ${
                  isMe ? 'bg-[#E3F3EC]' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#242B35] font-display text-sm font-black ${
                      student.rank === 1
                        ? 'bg-[#D99B26] text-[#242B35]'
                        : student.rank === 2
                        ? 'bg-[#C7D0E8] text-[#242B35]'
                        : student.rank === 3
                        ? 'bg-[#EED4A6] text-[#242B35]'
                        : 'bg-[#E6EEF5] text-[#5A6577]'
                    }`}
                  >
                    {student.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-sm sm:text-base text-[#242B35]">
                        {student.nama_siswa}
                      </span>
                      {isMe && (
                        <span className="shrink-0 rounded-full border border-[#242B35] bg-[#2B7A78] px-2 py-0.5 font-display text-[10px] font-extrabold text-white">
                          Kamu
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#5A6577]">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#3D8B68]" />
                        {student.jumlah_benar}/{student.total_soal} benar
                      </span>
                      {student.waktu_selesai_terakhir && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#8A99AD]" />
                          {formatShortTime(student.waktu_selesai_terakhir)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 rounded-lg border-2 border-[#242B35] bg-[#FFF8E7] px-3 py-1 font-display text-sm sm:text-base font-black text-[#242B35]">
                  {student.total_skor} <span className="text-xs font-bold text-[#D99B26]">pts</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
