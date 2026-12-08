import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  KeyRound,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import GuruLayout from '../../components/guru/GuruLayout';
import RetroCard from '../../components/ui/RetroCard';
import RetroButton from '../../components/ui/RetroButton';
import Modal, { ConfirmModal } from '../../components/ui/Modal';
import MonsakunBoard from '../../components/game/MonsakunBoard';
import { useToast } from '../../components/ui/Toast';
import {
  createSoal,
  deleteSoal,
  getSoalBySesiAdmin,
  updateSoal,
} from '../../services/api';
import { sfx } from '../../utils/sfx';

const ALL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function createDefaultForm(level = 1) {
  return {
    id_soal: null,
    level,
    soal: '',
    opsi: [
      { label: 'A', opsi: '' },
      { label: 'B', opsi: '' },
      { label: 'C', opsi: '' },
      { label: 'D', opsi: '' },
    ],
    kunci: [['A', 'B', 'C']],
  };
}

export default function GuruSoalPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [sesi, setSesi] = useState(null);
  const [soalList, setSoalList] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 1 | 2 | 3

  // Modal Tambah/Edit Soal
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(() => createDefaultForm(1));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Modal Hapus Soal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Modal Preview sebagai Siswa
  const [previewSoal, setPreviewSoal] = useState(null);
  const [previewFeedback, setPreviewFeedback] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getSoalBySesiAdmin(id);
      setSesi(res.sesi);
      setSoalList(res.soalList);
    } catch (err) {
      showToast(err.message || 'Gagal memuat bank soal.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const countsByLevel = useMemo(
    () => ({
      all: soalList.length,
      1: soalList.filter((s) => s.level === 1).length,
      2: soalList.filter((s) => s.level === 2).length,
      3: soalList.filter((s) => s.level === 3).length,
    }),
    [soalList]
  );

  const filteredSoal = useMemo(() => {
    const withIndex = soalList.map((s, idx) => ({ ...s, displayIndex: idx + 1 }));
    if (activeFilter === 'all') return withIndex;
    return withIndex.filter((s) => s.level === activeFilter);
  }, [soalList, activeFilter]);

  const openCreateModal = () => {
    sfx.click();
    const defaultLevel = activeFilter === 'all' ? 1 : activeFilter;
    setForm(createDefaultForm(defaultLevel));
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (soal) => {
    sfx.click();
    setForm({
      id_soal: soal.id_soal,
      level: soal.level,
      soal: soal.soal,
      opsi: soal.opsi.map((o, idx) => ({ label: ALL_LABELS[idx], opsi: o.opsi })),
      kunci: soal.kunci.map((k) => k.jawaban.split('').slice(0, 3)),
    });
    setFormError('');
    setEditorOpen(true);
  };

  const handleOpsiChange = (idx, text) => {
    setForm((prev) => ({
      ...prev,
      opsi: prev.opsi.map((item, i) => (i === idx ? { ...item, opsi: text } : item)),
    }));
  };

  const handleAddOpsi = () => {
    if (form.opsi.length >= 10) return;
    sfx.click();
    const nextLabel = ALL_LABELS[form.opsi.length];
    setForm((prev) => ({
      ...prev,
      opsi: [...prev.opsi, { label: nextLabel, opsi: '' }],
    }));
  };

  const handleRemoveOpsi = (idx) => {
    if (form.opsi.length <= 3) return;
    sfx.cardRemove();
    setForm((prev) => {
      const remaining = prev.opsi
        .filter((_, i) => i !== idx)
        .map((item, newIdx) => ({ label: ALL_LABELS[newIdx], opsi: item.opsi }));
      const validSet = new Set(remaining.map((r) => r.label));
      const sanitizedKeys = prev.kunci.map((triple) =>
        triple.map((ch, sIdx) => (validSet.has(ch) ? ch : remaining[sIdx]?.label || 'A'))
      );
      return { ...prev, opsi: remaining, kunci: sanitizedKeys };
    });
  };

  const handleKeySlotChange = (keyIdx, slotIdx, value) => {
    setForm((prev) => ({
      ...prev,
      kunci: prev.kunci.map((triple, i) => {
        if (i !== keyIdx) return triple;
        const copy = [...triple];
        copy[slotIdx] = value;
        return copy;
      }),
    }));
  };

  const handleAddKunci = () => {
    sfx.click();
    const fallback = [
      form.opsi[0]?.label || 'A',
      form.opsi[1]?.label || 'B',
      form.opsi[2]?.label || 'C',
    ];
    setForm((prev) => ({
      ...prev,
      kunci: [...prev.kunci, fallback],
    }));
  };

  const handleRemoveKunci = (keyIdx) => {
    if (form.kunci.length <= 1) return;
    sfx.cardRemove();
    setForm((prev) => ({
      ...prev,
      kunci: prev.kunci.filter((_, i) => i !== keyIdx),
    }));
  };

  const handleSaveSoal = async (e) => {
    e.preventDefault();
    setFormError('');

    for (let i = 0; i < form.kunci.length; i++) {
      const triple = form.kunci[i];
      if (new Set(triple).size !== 3) {
        setFormError(
          `Alternatif Kunci #${i + 1} (${triple.join('')}) tidak valid: 3 huruf kartu tidak boleh sama!`
        );
        return;
      }
    }

    const payload = {
      level: Number(form.level),
      soal: form.soal,
      opsi: form.opsi,
      kunci: form.kunci.map((triple) => triple.join('')),
    };

    setSaving(true);
    try {
      if (form.id_soal) {
        await updateSoal(form.id_soal, payload);
        showToast('Soal berhasil diperbarui!', 'success');
      } else {
        await createSoal(id, payload);
        showToast('Soal baru berhasil ditambahkan!', 'success');
      }
      sfx.correct();
      setEditorOpen(false);
      loadData();
    } catch (err) {
      sfx.wrong();
      setFormError(err.message || 'Gagal menyimpan soal.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSoal(deleteTarget.id_soal);
      sfx.cardRemove();
      showToast('Soal berhasil dihapus.', 'info');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus soal.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handlePreviewCheckAnswer = (answerCode) => {
    if (!previewSoal) return;
    const validCodes = previewSoal.kunci.map((k) => k.jawaban.toUpperCase());
    const isCorrect = validCodes.includes(answerCode.toUpperCase());
    if (isCorrect) {
      sfx.correct();
      setPreviewFeedback({
        type: 'correct',
        message: `Kunci "${answerCode}" VALID! Cocok dengan daftar kunci: ${validCodes.join(', ')}.`,
        nonce: Date.now(),
      });
    } else {
      sfx.wrong();
      setPreviewFeedback({
        type: 'wrong',
        message: `Susunan "${answerCode}" belum cocok. (Kunci terdaftar: ${validCodes.join(', ')})`,
        nonce: Date.now(),
      });
    }
  };

  return (
    <GuruLayout
      pageTitle={sesi ? `Bank Soal • ${sesi.kode_kelas}` : 'Bank Soal'}
      pageSubtitle={sesi ? sesi.judul_sesi : ''}
      actions={
        <>
          <Link
            to="/guru/dashboard"
            className="retro-btn inline-flex items-center gap-2 bg-white px-3.5 py-2 text-sm font-extrabold text-[#242B35]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Daftar Sesi</span>
          </Link>
          <RetroButton variant="teacher" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            <span>Tambah Soal</span>
          </RetroButton>
        </>
      }
    >
      {/* Tab Filter Semua / Level 1, 2, 3 */}
      <div className="flex flex-wrap items-center gap-2.5">
        {[
          { key: 'all', label: 'Semua Soal' },
          { key: 1, label: 'Level 1' },
          { key: 2, label: 'Level 2' },
          { key: 3, label: 'Level 3' },
        ].map((tab) => {
          const count = countsByLevel[tab.key] || 0;
          const isActive = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                sfx.click();
                setActiveFilter(tab.key);
              }}
              className={`retro-btn inline-flex items-center gap-2.5 px-4 py-2.5 text-sm font-extrabold ${
                isActive
                  ? 'bg-[#4F5D8A] text-white'
                  : 'bg-white text-[#242B35] hover:bg-[#F3F7FB]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full border border-[#242B35] bg-[#FFF8E7] px-2 py-0.5 text-[11px] font-black text-[#242B35]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Daftar Soal */}
      {loading ? (
        <RetroCard className="p-10 text-center text-sm text-[#5A6577]">
          Memuat bank soal sesi...
        </RetroCard>
      ) : filteredSoal.length === 0 ? (
        <RetroCard className="p-10 text-center space-y-3">
          <BookOpenCheck className="mx-auto h-10 w-10 text-[#8A99AD]" />
          <h2 className="font-display text-xl font-black text-[#242B35]">
            {activeFilter === 'all'
              ? 'Sesi Ini Belum Memiliki Soal'
              : `Belum Ada Soal Level ${activeFilter}`}
          </h2>
          <p className="text-sm text-[#5A6577] max-w-md mx-auto">
            Tambahkan soal cerita Monsakun beserta 3–10 kartu kalimat (A–J) dan alternatif kunci jawabannya. Satu sesi dapat menampung jumlah soal berapapun.
          </p>
          <RetroButton variant="teacher" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            <span>Buat Soal Baru</span>
          </RetroButton>
        </RetroCard>
      ) : (
        <div className="space-y-3.5">
          {filteredSoal.map((soal) => (
            <RetroCard key={soal.id_soal} className="p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#DCE4F2] font-display text-lg font-black text-[#4F5D8A] shadow-[2px_2px_0px_#242B35]">
                    #{soal.displayIndex}
                  </span>

                  <div className="min-w-0 flex-1 space-y-2">
                    <p className="text-base sm:text-lg font-bold text-[#242B35] leading-snug">
                      {soal.soal}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                      <span className="rounded-lg border border-[#242B35] bg-[#4F5D8A] px-2.5 py-0.5 font-display font-bold text-white">
                        Level {soal.level}
                      </span>

                      <span className="rounded-lg border border-[#242B35] bg-[#E6EEF5] px-2.5 py-0.5 font-bold text-[#242B35]">
                        {soal.opsi.length} Kartu
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <KeyRound className="h-4 w-4 text-[#D99B26]" />
                        {soal.kunci.map((k) => (
                          <span
                            key={k.id_kunci}
                            className="rounded-md border border-[#242B35] bg-[#E3F3EC] px-2.5 py-0.5 font-display text-xs sm:text-sm font-black tracking-wider text-[#3D8B68]"
                          >
                            {k.jawaban}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <RetroButton
                    variant="student"
                    size="xs"
                    onClick={() => {
                      sfx.click();
                      setPreviewFeedback(null);
                      setPreviewSoal(soal);
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview sebagai Siswa</span>
                  </RetroButton>

                  <RetroButton
                    variant="white"
                    size="xs"
                    onClick={() => openEditModal(soal)}
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#4F5D8A]" />
                    <span>Edit</span>
                  </RetroButton>

                  <RetroButton
                    variant="white"
                    size="xs"
                    onClick={() => setDeleteTarget(soal)}
                    className="text-[#C95353] hover:bg-[#FBE9E9]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </RetroButton>
                </div>
              </div>
            </RetroCard>
          ))}
        </div>
      )}

      {/* MODAL: Form Tambah & Edit Soal (Tanpa Nomor Urut) */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={form.id_soal ? 'Edit Soal' : 'Tambah Soal Baru'}
        maxWidth="max-w-3xl"
        headerAccent="bg-[#DCE4F2]"
      >
        <form onSubmit={handleSaveSoal} className="space-y-5">
          {formError && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-[#C95353] bg-[#FBE9E9] p-3 text-sm font-semibold text-[#242B35]">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C95353]" />
              <span>{formError}</span>
            </div>
          )}

          {/* Tingkat Kesulitan / Level Soal (Melekat Statis ke Soal) */}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#242B35]">
              Tingkat Kesulitan Soal (Level)
            </label>
            <select
              value={form.level}
              onChange={(e) => setForm((p) => ({ ...p, level: Number(e.target.value) }))}
              className="w-full rounded-xl border-2 border-[#242B35] bg-white px-3.5 py-2.5 text-sm font-bold shadow-[2px_2px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
            >
              <option value={1}>Level 1 (Dasar)</option>
              <option value={2}>Level 2 (Menengah)</option>
              <option value={3}>Level 3 (Tantangan)</option>
            </select>
          </div>

          {/* Teks Instruksi Soal */}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-[#242B35]">
              Instruksi Soal
            </label>
            <textarea
              required
              rows={2}
              value={form.soal}
              onChange={(e) => setForm((p) => ({ ...p, soal: e.target.value }))}
              placeholder="Contoh: Susunlah cerita matematika yang sesuai dengan ekspresi: 4 × 5 = 20"
              className="w-full rounded-xl border-2 border-[#242B35] bg-white px-3.5 py-2.5 text-sm font-medium shadow-[2px_2px_0px_#242B35] outline-none focus:border-[#4F5D8A]"
            />
          </div>

          {/* Dynamic Field Opsi (T_Opsi A–J, maks 10) */}
          <div className="space-y-2.5 rounded-2xl border-2 border-[#242B35] bg-[#F5F8FC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-black text-[#242B35]">
                Kartu Kalimat ({form.opsi.length}/10)
              </h4>
              <RetroButton
                variant="white"
                size="xs"
                onClick={handleAddOpsi}
                disabled={form.opsi.length >= 10}
              >
                <Plus className="h-3.5 w-3.5 text-[#2B7A78]" />
                <span>Tambah Kartu ({ALL_LABELS[form.opsi.length] || 'Maks'})</span>
              </RetroButton>
            </div>

            <div className="space-y-2">
              {form.opsi.map((opt, idx) => (
                <div key={opt.label} className="flex items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#FFF8E7] font-display text-sm font-black text-[#242B35]">
                    {opt.label}
                  </span>
                  <input
                    type="text"
                    required
                    value={opt.opsi}
                    onChange={(e) => handleOpsiChange(idx, e.target.value)}
                    placeholder={`Tulis kalimat untuk kartu ${opt.label}...`}
                    className="flex-1 rounded-xl border-2 border-[#242B35] bg-white px-3 py-2 text-sm font-medium outline-none focus:border-[#4F5D8A]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveOpsi(idx)}
                    disabled={form.opsi.length <= 3}
                    title="Hapus kartu opsi"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#FBE9E9] text-[#C95353] hover:bg-[#C95353] hover:text-white disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Field Multi-Kunci (T_Kunci) */}
          <div className="space-y-2.5 rounded-2xl border-2 border-[#242B35] bg-[#E3F3EC]/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-black text-[#242B35]">
                Kunci Jawaban (3 Kartu Unik)
              </h4>
              <RetroButton variant="success" size="xs" onClick={handleAddKunci}>
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Alternatif Kunci</span>
              </RetroButton>
            </div>

            <div className="space-y-2">
              {form.kunci.map((triple, keyIdx) => {
                const hasDup = new Set(triple).size !== 3;
                return (
                  <div
                    key={keyIdx}
                    className={`flex flex-wrap items-center gap-2 rounded-xl border-2 p-2.5 ${
                      hasDup
                        ? 'border-[#C95353] bg-[#FBE9E9]'
                        : 'border-[#242B35] bg-white'
                    }`}
                  >
                    <span className="font-display text-xs font-black text-[#5A6577] min-w-[64px]">
                      Kunci #{keyIdx + 1}
                    </span>

                    {[0, 1, 2].map((slotIdx) => (
                      <div key={slotIdx} className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#5A6577]">
                          Slot {slotIdx + 1}:
                        </span>
                        <select
                          value={triple[slotIdx]}
                          onChange={(e) =>
                            handleKeySlotChange(keyIdx, slotIdx, e.target.value)
                          }
                          className="rounded-lg border-2 border-[#242B35] bg-[#FFF8E7] px-2.5 py-1 font-display text-sm font-black text-[#242B35]"
                        >
                          {form.opsi.map((opt) => (
                            <option key={opt.label} value={opt.label}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}

                    <span className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#242B35] bg-[#E6EEF5] px-2 py-0.5 font-display text-xs font-black text-[#242B35]">
                      {triple.join('')}
                    </span>

                    {hasDup && (
                      <span className="text-xs font-bold text-[#C95353]">
                        (Huruf duplikat!)
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveKunci(keyIdx)}
                      disabled={form.kunci.length <= 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#FBE9E9] text-[#C95353] hover:bg-[#C95353] hover:text-white disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <RetroButton variant="white" size="sm" onClick={() => setEditorOpen(false)}>
              Batal
            </RetroButton>
            <RetroButton type="submit" variant="teacher" size="sm" loading={saving}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{form.id_soal ? 'Simpan Perubahan' : 'Simpan Soal'}</span>
            </RetroButton>
          </div>
        </form>
      </Modal>

      {/* MODAL: Preview sebagai Siswa */}
      <Modal
        open={Boolean(previewSoal)}
        onClose={() => setPreviewSoal(null)}
        title="Preview Papan Pengerjaan Siswa"
        subtitle={
          previewSoal
            ? `Uji coba drag-and-drop & multi-kunci (${previewSoal.kunci
                .map((k) => k.jawaban)
                .join(', ')}) sebelum sesi dibuka`
            : ''
        }
        maxWidth="max-w-5xl"
        headerAccent="bg-[#E3F3EC]"
      >
        {previewSoal && (
          <MonsakunBoard
            soal={previewSoal}
            questionNumber={previewSoal.displayIndex}
            isPreview
            onSubmitAnswer={handlePreviewCheckAnswer}
            externalFeedback={previewFeedback}
          />
        )}
      </Modal>

      {/* MODAL: Konfirmasi Hapus Soal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Hapus Soal Ini?"
        message={
          deleteTarget
            ? `Soal #${deleteTarget.displayIndex} (Level ${deleteTarget.level}) beserta seluruh kartu opsi dan kunci jawabannya akan dihapus permanen.`
            : ''
        }
        confirmLabel="Ya, Hapus Soal"
        cancelLabel="Batal"
        variant="danger"
      />
    </GuruLayout>
  );
}
