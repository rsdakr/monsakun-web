import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  BarChart3,
  BookOpenCheck,
  Check,
  Copy,
  CopyPlus,
  KeyRound,
  Plus,
  Presentation,
  Radio,
  Shuffle,
  Trash2,
  Users,
} from 'lucide-react';
import GuruLayout from '../../components/guru/GuruLayout';
import NotebookContainer from '../../components/ui/NotebookContainer';
import RetroCard from '../../components/ui/RetroCard';
import RetroButton from '../../components/ui/RetroButton';
import Modal, { ConfirmModal } from '../../components/ui/Modal';
import InteractivePuzzleMascot from '../../components/mascot/InteractivePuzzleMascot';
import { useToast } from '../../components/ui/Toast';
import {
  createSesi,
  deleteSesi,
  duplicateSesi,
  generateUniqueClassCode,
  getGuruDashboardData,
  getGuruSession,
  updateSesi,
} from '../../services/api';
import { sfx } from '../../utils/sfx';

export default function GuruDashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const guru = getGuruSession();

  const [loading, setLoading] = useState(true);
  const [kelasList, setKelasList] = useState([]);
  const [stats, setStats] = useState({
    total_kelas: 0,
    sesi_aktif: 0,
    total_siswa: 0,
    total_soal: 0,
  });

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newJudul, setNewJudul] = useState('');
  const [newKode, setNewKode] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const [projectorClass, setProjectorClass] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const fetchData = async (silent = false) => {
    if (!guru) return;
    if (!silent) setLoading(true);
    try {
      const res = await getGuruDashboardData();
      setKelasList(res.kelasList);
      setStats(res.stats);
    } catch (err) {
      if (!silent) showToast(err.message || 'Gagal memuat daftar sesi.', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
  }, [guru?.id_guru]);

  // Sinkronisasi berkala setiap 12 detik dari PostgreSQL
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchData(true);
      }
    }, 12000);
    return () => clearInterval(timer);
  }, [guru?.id_guru]);

  const openCreateModal = () => {
    sfx.click();
    setNewJudul('');
    setNewKode(generateUniqueClassCode());
    setShowCreateModal(true);
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const created = await createSesi({
        judul_sesi: newJudul,
        kode_kelas: newKode,
        is_active: true,
      });
      sfx.correct();
      showToast(
        `Sesi "${created.judul_sesi}" (${created.kode_kelas}) berhasil dibuat!`,
        'success'
      );
      setShowCreateModal(false);
      fetchData();
    } catch (err) {
      showToast(err.message || 'Gagal membuat sesi.', 'error');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleActive = async (sesi) => {
    try {
      const updated = await updateSesi(sesi.id_sesi, {
        is_active: !sesi.is_active,
      });
      sfx.click();
      setKelasList((prev) =>
        prev.map((item) =>
          item.id_sesi === sesi.id_sesi ? { ...item, is_active: updated.is_active } : item
        )
      );
      setStats((prev) => ({
        ...prev,
        sesi_aktif: prev.sesi_aktif + (updated.is_active ? 1 : -1),
      }));
      showToast(
        updated.is_active
          ? `Sesi ${sesi.kode_kelas} dibuka untuk siswa.`
          : `Sesi ${sesi.kode_kelas} ditutup sementara.`,
        'info'
      );
    } catch (err) {
      showToast(err.message || 'Gagal mengubah status sesi.', 'error');
    }
  };

  const handleCopyCode = async (sesi) => {
    try {
      await navigator.clipboard.writeText(sesi.kode_kelas);
      setCopiedId(sesi.id_sesi);
      sfx.click();
      showToast(`Kode kelas "${sesi.kode_kelas}" berhasil disalin!`, 'success');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      showToast(`Kode kelas: ${sesi.kode_kelas}`, 'info');
    }
  };

  const handleDuplicate = async (sesi) => {
    try {
      const cloned = await duplicateSesi(sesi.id_sesi);
      sfx.correct();
      showToast(
        `Sesi disalin ke "${cloned.kode_kelas}" beserta seluruh soalnya!`,
        'success'
      );
      fetchData();
    } catch (err) {
      showToast(err.message || 'Gagal menduplikasi sesi.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await deleteSesi(deleteTarget.id_sesi);
      sfx.cardRemove();
      showToast(`Sesi "${deleteTarget.judul_sesi}" berhasil dihapus.`, 'info');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus sesi.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  const joinUrlForProjector = projectorClass
    ? `${window.location.origin}/auth?tab=siswa&kode=${projectorClass.kode_kelas}`
    : '';

  const firstName = guru?.nama_guru?.split(' ').slice(0, 2).join(' ') || 'Guru';

  return (
    <GuruLayout>
      {/* HEADER BUKU AGENDA GURU */}
      <NotebookContainer
        showHoles
        holeCount={5}
        tapes="top-corners"
        showPaperclip
        compact
        innerClassName="px-5 py-5 sm:px-7 sm:py-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="hidden sm:block shrink-0">
              <InteractivePuzzleMascot
                variant="gold"
                size={104}
                mood="encouraging"
                ariaLabel="Maskot Emas Meja Guru"
              />
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-2xl sm:text-4xl font-black text-[#242B35] leading-tight">
                Halo, {firstName}!
              </h1>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#DCE4F2] px-3 py-1 text-sm font-bold text-[#242B35]">
                  <span className="font-display text-base font-black text-[#4F5D8A]">
                    {stats.total_kelas}
                  </span>
                  <span>Sesi</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#E3F3EC] px-3 py-1 text-sm font-bold text-[#242B35]">
                  <Radio className="h-4 w-4 text-[#3D8B68]" />
                  <span className="font-display text-base font-black text-[#3D8B68]">
                    {stats.sesi_aktif}
                  </span>
                  <span>Aktif</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-[#FFF8E7] px-3 py-1 text-sm font-bold text-[#242B35]">
                  <Users className="h-4 w-4 text-[#D99B26]" />
                  <span className="font-display text-base font-black text-[#242B35]">
                    {stats.total_siswa}
                  </span>
                  <span>Siswa</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#242B35] bg-white px-3 py-1 text-sm font-bold text-[#242B35]">
                  <BookOpenCheck className="h-4 w-4 text-[#2B7A78]" />
                  <span className="font-display text-base font-black text-[#2B7A78]">
                    {stats.total_soal}
                  </span>
                  <span>Soal</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <RetroButton variant="teacher" size="lg" onClick={openCreateModal}>
              <Plus className="h-5 w-5" />
              <span>Buat Sesi Baru</span>
            </RetroButton>
          </div>
        </div>
      </NotebookContainer>

      {/* Daftar Sesi */}
      {loading ? (
        <RetroCard className="p-10 text-center text-sm font-medium text-[#5A6577]">
          Memuat daftar sesi...
        </RetroCard>
      ) : kelasList.length === 0 ? (
        <RetroCard className="p-10 text-center space-y-3">
          <div className="mx-auto w-fit">
            <InteractivePuzzleMascot variant="teal" size={96} mood="curious" />
          </div>
          <h3 className="font-display text-xl font-black text-[#242B35]">
            Belum Ada Sesi
          </h3>
          <p className="text-sm text-[#5A6577] max-w-md mx-auto">
            Buat sesi pertama Anda untuk mendapatkan kode gembok unik dan menyusun soal cerita Monsakun.
          </p>
          <RetroButton variant="teacher" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            <span>Buat Sesi Pertama</span>
          </RetroButton>
        </RetroCard>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {kelasList.map((sesi) => (
            <div key={sesi.id_sesi} className="relative pt-3">
              {/* Tab Folder */}
              <div
                className={`inline-flex items-center gap-2 rounded-t-xl border-2 border-b-0 border-[#242B35] px-3.5 py-1 font-display text-xs font-extrabold ${
                  sesi.is_active
                    ? 'bg-[#2B7A78] text-white'
                    : 'bg-[#DCE5EE] text-[#5A6577]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    sesi.is_active ? 'bg-[#FFF8E7]' : 'bg-[#8A99AD]'
                  }`}
                />
                <span>{sesi.is_active ? 'Sesi Aktif' : 'Sesi Ditutup'}</span>
              </div>

              {/* Badan Map Sesi */}
              <article className="relative rounded-b-[16px] rounded-tr-[16px] border-2 border-[#242B35] bg-white shadow-[5px_5px_0px_#242B35] overflow-hidden">
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-black text-[#242B35] leading-snug">
                        {sesi.judul_sesi}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#5A6577]">
                        <Users className="h-4 w-4 text-[#D99B26]" />
                        <span>{sesi.jumlah_siswa} siswa</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={sesi.is_active}
                      onClick={() => handleToggleActive(sesi)}
                      title={sesi.is_active ? 'Klik untuk menutup sesi' : 'Klik untuk membuka sesi'}
                      className="shrink-0 flex items-center gap-2 rounded-xl border-2 border-[#242B35] bg-[#F7FAFD] px-2.5 py-1.5 text-xs font-bold text-[#242B35] hover:bg-[#E6EEF5]"
                    >
                      <span
                        className={`relative inline-flex h-5 w-9 items-center rounded-full border-2 border-[#242B35] transition ${
                          sesi.is_active ? 'bg-[#3D8B68]' : 'bg-[#DCE5EE]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 rounded-full bg-white border border-[#242B35] transition-transform ${
                            sesi.is_active ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span className="hidden sm:inline">
                        {sesi.is_active ? 'Buka' : 'Tutup'}
                      </span>
                    </button>
                  </div>

                  {/* Tiket Kode Gembok + Proyektor QR */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#242B35] bg-[#FFF8E7] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#D99B26] text-[#242B35] shadow-[2px_2px_0px_#242B35]">
                        <KeyRound className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5A6577]">
                          Kode Gembok Sesi
                        </span>
                        <span className="font-display text-2xl font-black tracking-[0.2em] text-[#242B35]">
                          {sesi.kode_kelas}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(sesi)}
                        className="retro-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-extrabold text-[#242B35]"
                      >
                        {copiedId === sesi.id_sesi ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#3D8B68]" />
                            <span>Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setProjectorClass(sesi);
                        }}
                        className="retro-btn inline-flex items-center gap-1.5 bg-[#D99B26] px-3 py-1.5 text-xs font-extrabold text-[#242B35]"
                      >
                        <Presentation className="h-3.5 w-3.5" />
                        <span>QR Proyektor</span>
                      </button>
                    </div>
                  </div>

                  {/* Ringkasan Jumlah Soal per Tingkat Kesulitan (Fleksibel tanpa batas 10) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#5A6577]">
                      <span>Sebaran Bank Soal</span>
                      <span className="font-display text-[#4F5D8A]">
                        {sesi.jumlah_soal} Total Soal
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((lvl) => {
                        const cnt = sesi.level_counts[lvl] || 0;
                        return (
                          <div
                            key={lvl}
                            className={`flex items-center justify-between rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold ${
                              cnt > 0
                                ? 'border-[#3D8B68] bg-[#E3F3EC]/70 text-[#242B35]'
                                : 'border-[#DCE5EE] bg-[#F7FAFD] text-[#5A6577]'
                            }`}
                          >
                            <span>Level {lvl}</span>
                            <span className="font-display font-black text-[#242B35]">
                              {cnt} soal
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer Aksi */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[#242B35] bg-[#F5F8FC] px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <RetroButton
                      variant="teacher"
                      size="sm"
                      onClick={() => navigate(`/guru/sesi/${sesi.id_sesi}/soal`)}
                    >
                      <BookOpenCheck className="h-4 w-4" />
                      <span>Kelola Soal</span>
                    </RetroButton>

                    <RetroButton
                      variant="student"
                      size="sm"
                      onClick={() => navigate(`/guru/sesi/${sesi.id_sesi}/monitor`)}
                    >
                      <BarChart3 className="h-4 w-4" />
                      <span>Monitor &amp; Ranking</span>
                    </RetroButton>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(sesi)}
                      title="Duplikat sesi beserta seluruh soalnya"
                      aria-label={`Duplikat sesi ${sesi.kode_kelas}`}
                      className="retro-btn inline-flex h-9 items-center gap-1.5 bg-white px-2.5 text-xs font-extrabold text-[#4F5D8A]"
                    >
                      <CopyPlus className="h-4 w-4" />
                      <span className="hidden sm:inline">Duplikat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(sesi)}
                      title="Hapus sesi"
                      aria-label={`Hapus sesi ${sesi.kode_kelas}`}
                      className="retro-btn inline-flex h-9 w-9 items-center justify-center bg-white text-[#C95353] hover:bg-[#FBE9E9]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: Buat Sesi Baru */}
      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Buat Sesi Baru"
        subtitle="Siapkan kode gembok unik untuk dibagikan kepada siswa di kelas."
        headerAccent="bg-[#DCE4F2]"
      >
        <form onSubmit={handleCreateClass} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#242B35]">
              Judul Sesi
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={newJudul}
              onChange={(e) => setNewJudul(e.target.value)}
              placeholder="Contoh: Latihan Cerita Perkalian Kelas 5A"
              className="w-full rounded-xl border-2 border-[#242B35] bg-white px-3.5 py-2.5 text-sm font-medium shadow-[2px_2px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#242B35]">
              Kode Kelas (Maks. 10 Karakter, Unik)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={10}
                value={newKode}
                onChange={(e) =>
                  setNewKode(
                    e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)
                  )
                }
                placeholder="LK5A01"
                className="flex-1 rounded-xl border-2 border-[#242B35] bg-[#FFF8E7] px-4 py-2.5 font-display text-xl font-black tracking-[0.2em] uppercase shadow-[2px_2px_0px_#242B35] outline-none focus:border-[#D99B26]"
              />
              <RetroButton
                variant="white"
                size="sm"
                onClick={() => {
                  sfx.click();
                  setNewKode(generateUniqueClassCode());
                }}
                title="Auto-generate kode unik"
              >
                <Shuffle className="h-4 w-4 text-[#4F5D8A]" />
                <span>Acak</span>
              </RetroButton>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <RetroButton variant="white" size="sm" onClick={() => setShowCreateModal(false)}>
              Batal
            </RetroButton>
            <RetroButton type="submit" variant="teacher" size="sm" loading={createLoading}>
              <Plus className="h-4 w-4" />
              <span>Simpan Sesi</span>
            </RetroButton>
          </div>
        </form>
      </Modal>

      {/* MODAL: Proyektor & QR Code */}
      <Modal
        open={Boolean(projectorClass)}
        onClose={() => setProjectorClass(null)}
        title="Mode Proyektor Sesi"
        subtitle={projectorClass?.judul_sesi}
        maxWidth="max-w-2xl"
        headerAccent="bg-[#FFF8E7]"
      >
        {projectorClass && (
          <div className="flex flex-col items-center text-center space-y-5 py-2">
            <p className="text-sm sm:text-base font-medium text-[#5A6577]">
              Minta siswa memindai QR Code atau membuka halaman <strong>Lock In!</strong> lalu
              memasukkan kode berikut:
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full">
              <div className="rounded-2xl border-[3px] border-[#242B35] bg-white p-4 shadow-[5px_5px_0px_#242B35]">
                <QRCodeSVG
                  value={joinUrlForProjector}
                  size={190}
                  bgColor="#FFFFFF"
                  fgColor="#242B35"
                  level="M"
                />
              </div>

              <div className="flex flex-col items-center sm:items-start space-y-3">
                <span className="rounded-full border-2 border-[#242B35] bg-[#E3F3EC] px-3 py-1 font-display text-xs font-extrabold text-[#3D8B68]">
                  Kode Gembok Sesi
                </span>
                <div className="rounded-2xl border-[3px] border-[#242B35] bg-[#FFF8E7] px-6 py-4 shadow-[5px_5px_0px_#242B35]">
                  <span className="font-display text-4xl sm:text-5xl font-black tracking-[0.22em] text-[#242B35]">
                    {projectorClass.kode_kelas}
                  </span>
                </div>
                <p className="text-xs text-[#5A6577] break-all max-w-xs">
                  {joinUrlForProjector}
                </p>
                <RetroButton
                  variant="student"
                  size="sm"
                  onClick={() => handleCopyCode(projectorClass)}
                >
                  <Copy className="h-4 w-4" />
                  <span>Salin Kode Sesi</span>
                </RetroButton>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL: Konfirmasi Hapus Sesi */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Hapus Sesi?"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus sesi "${deleteTarget.judul_sesi}" (${deleteTarget.kode_kelas})? Seluruh bank soal dan riwayat progres siswa di sesi ini juga akan terhapus.`
            : ''
        }
        confirmLabel="Ya, Hapus Sesi"
        cancelLabel="Batal"
        variant="danger"
      />
    </GuruLayout>
  );
}
