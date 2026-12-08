import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  KeyRound,
  LockOpen,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import NotebookContainer from '../ui/NotebookContainer';
import RetroButton from '../ui/RetroButton';
import InteractivePuzzleMascot from '../mascot/InteractivePuzzleMascot';
import MascotSpeechBubble from '../mascot/MascotSpeechBubble';
import { pickRandomDialogue } from '../mascot/mascotDialogues';
import { sfx } from '../../utils/sfx';

const SLOT_TITLES = ['Slot 1 • Awal', 'Slot 2 • Kejadian', 'Slot 3 • Hasil / Tanya'];

function parseMissionText(rawText = '') {
  const idx = rawText.lastIndexOf(':');
  if (idx !== -1 && idx < rawText.length - 2) {
    const prefix = rawText.slice(0, idx).trim();
    const expr = rawText.slice(idx + 1).trim();
    if (expr.length <= 28) {
      return { prefix, expr };
    }
  }
  return { prefix: rawText, expr: null };
}

function DraggableOptionCard({ option, placedSlotIndex, onSelect }) {
  const isPlaced = placedSlotIndex !== -1;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `option-${option.label}`,
    data: { label: option.label },
    disabled: isPlaced,
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isPlaced ? listeners : {})}
      {...(!isPlaced ? attributes : {})}
      onClick={() => {
        if (!isPlaced) onSelect(option.label);
      }}
      role="button"
      tabIndex={isPlaced ? -1 : 0}
      onKeyDown={(e) => {
        if (!isPlaced && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(option.label);
        }
      }}
      aria-disabled={isPlaced}
      className={`group relative flex items-center gap-3.5 rounded-[16px] p-3.5 sm:p-4 text-left transition select-none touch-none ${
        isPlaced
          ? 'border-2 border-dashed border-[#8A99AD] bg-[#DCE5EE]/70 opacity-60 cursor-default'
          : isDragging
          ? 'opacity-30 border-2 border-[#242B35] bg-white'
          : 'retro-card cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:bg-[#FAFDFE] hover:border-[#2B7A78]'
      }`}
    >
      <span
        className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] font-display text-lg sm:text-xl font-black transition ${
          isPlaced
            ? 'bg-[#8A99AD] text-white'
            : 'bg-[#FFF8E7] text-[#242B35] group-hover:bg-[#2B7A78] group-hover:text-white'
        }`}
      >
        {option.label}
      </span>

      <p className="min-w-0 flex-1 text-sm sm:text-[15.5px] font-semibold leading-snug text-[#242B35]">
        {option.opsi}
      </p>

      {isPlaced ? (
        <span className="shrink-0 rounded-full border-2 border-[#242B35] bg-[#2B7A78] px-2.5 py-0.5 font-display text-xs font-extrabold text-white">
          Slot {placedSlotIndex + 1}
        </span>
      ) : (
        <GripVertical className="h-5 w-5 shrink-0 text-[#8A99AD] opacity-50 group-hover:text-[#2B7A78] group-hover:opacity-100" />
      )}
    </div>
  );
}

/**
 * Slot Jawaban yang mendukung:
 * - Drop kartu dari Bank Kartu
 * - Drag-and-Swap langsung antar Slot (Slot 1 ↔ Slot 2 ↔ Slot 3)
 * - Tombol geser atas/bawah & hapus cepat
 */
function DroppableAnswerSlot({ index, option, onMoveUp, onMoveDown, onRemove }) {
  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `slot-${index}`,
    data: { slotIndex: index },
  });

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `placed-slot-${index}`,
    data: { fromSlot: index, label: option?.label },
    disabled: !option,
  });

  const dragStyle = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div
      ref={setDropRef}
      className={`min-h-[78px] sm:min-h-[84px] flex items-center rounded-[15px] transition-all ${
        option
          ? isOver
            ? 'border-2 border-[#D99B26] bg-[#FFF8E7] px-3.5 py-3 ring-2 ring-[#D99B26]/50'
            : 'border-2 border-[#242B35] bg-white px-3.5 py-3 shadow-[3px_3px_0px_#141C24]'
          : isOver
          ? 'border-2 border-dashed border-[#D99B26] bg-[#455B73] px-4 py-3.5 ring-2 ring-[#D99B26]/40'
          : 'border-2 border-dashed border-[#8A99AD] bg-[#36485C] px-4 py-3.5'
      } ${isDragging ? 'opacity-35' : ''}`}
    >
      {option ? (
        <div
          ref={setDragRef}
          style={dragStyle}
          className="flex w-full items-center gap-3"
        >
          {/* Pegangan seret antar slot */}
          <div
            {...listeners}
            {...attributes}
            title="Seret untuk tukar posisi slot"
            className="flex items-center gap-2 cursor-grab active:cursor-grabbing touch-none flex-1 min-w-0"
          >
            <GripVertical className="h-4 w-4 shrink-0 text-[#8A99AD]" />
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#2B7A78] font-display text-lg font-black text-white">
              {option.label}
            </span>
            <p className="flex-1 text-sm sm:text-[15px] font-semibold leading-snug text-[#242B35]">
              {option.opsi}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onMoveUp(index)}
              disabled={index === 0}
              title="Geser ke atas"
              aria-label="Geser kartu ke atas"
              className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#E6EEF5] text-[#242B35] hover:bg-[#DCE5EE] disabled:opacity-30"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onMoveDown(index)}
              disabled={index === 2}
              title="Geser ke bawah"
              aria-label="Geser kartu ke bawah"
              className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#E6EEF5] text-[#242B35] hover:bg-[#DCE5EE] disabled:opacity-30"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onRemove(index)}
              title="Hapus dari slot"
              aria-label="Hapus kartu dari slot"
              className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#242B35] bg-[#FBE9E9] text-[#C95353] hover:bg-[#C95353] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex w-full items-center gap-3 text-[#DCE5EE]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-[#8A99AD] bg-[#2B3A4A] font-display text-sm font-black text-[#D99B26]">
            {index + 1}
          </span>
          <span className="font-display text-sm sm:text-base font-bold text-[#DCE5EE]/90">
            {isOver ? 'Lepaskan kartu di sini!' : SLOT_TITLES[index]}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Komponen Papan Permainan Monsakun
 * - Mendukung Drag-and-Drop dari Bank, Drag-and-Swap antar Slot (1↔2↔3), Klik-pilih, & Keyboard Shortcut (A–J, Backspace, Enter)
 * - Getaran halus (gentle shake) saat jawaban salah tanpa membocorkan kartu mana yang benar/salah
 */
export default function MonsakunBoard({
  soal,
  questionNumber,
  isSolved = false,
  checking = false,
  onSubmitAnswer,
  externalFeedback = null,
  isPreview = false,
  keyboardEnabled = true,
}) {
  const [slots, setSlots] = useState([null, null, null]);
  const [activeDragLabel, setActiveDragLabel] = useState(null);

  const [mascotMood, setMascotMood] = useState('curious');
  const [mascotMessage, setMascotMessage] = useState(() =>
    pickRandomDialogue('openQuestion')
  );
  const [mascotGlance, setMascotGlance] = useState(null);
  const [wrongBanner, setWrongBanner] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  const idleTimerRef = useRef(null);
  const glanceTimerRef = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } })
  );

  const optionMap = useMemo(() => {
    const map = {};
    (soal?.opsi || []).forEach((opt) => {
      map[opt.label] = opt;
    });
    return map;
  }, [soal]);

  const { prefix: missionPrefix, expr: missionExpr } = useMemo(
    () => parseMissionText(soal?.soal || ''),
    [soal?.soal]
  );

  const resetIdleTimer = () => {
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMascotMood('hint');
      setMascotMessage((prev) => pickRandomDialogue('idleHint', prev));
    }, 20000);
  };

  useEffect(() => {
    setSlots([null, null, null]);
    setWrongBanner(false);
    setMascotMood('curious');
    setMascotMessage(pickRandomDialogue('openQuestion'));
    setMascotGlance(null);
    resetIdleTimer();

    return () => {
      clearTimeout(idleTimerRef.current);
      clearTimeout(glanceTimerRef.current);
    };
  }, [soal?.id_soal]);

  useEffect(() => {
    if (!externalFeedback) return;
    clearTimeout(idleTimerRef.current);

    if (externalFeedback.type === 'correct') {
      setWrongBanner(false);
      setMascotMood('happy');
      setMascotMessage(externalFeedback.message || pickRandomDialogue('correct'));
    } else if (externalFeedback.type === 'wrong') {
      const msg =
        externalFeedback.message || pickRandomDialogue('wrong', mascotMessage);
      setMascotMood('thinking');
      setMascotMessage(msg);
      setWrongBanner(true);
      setShakeCount((c) => c + 1);
      resetIdleTimer();
    }
  }, [externalFeedback?.nonce]);

  const triggerBoardGlance = () => {
    setMascotGlance({ x: -3.2, y: 2.2 });
    clearTimeout(glanceTimerRef.current);
    glanceTimerRef.current = setTimeout(() => {
      setMascotGlance(null);
    }, 1100);
  };

  const reactToSlotCount = (nextSlots) => {
    const filledCount = nextSlots.filter(Boolean).length;
    setWrongBanner(false);
    resetIdleTimer();

    if (filledCount === 0) {
      setMascotMood('curious');
      setMascotMessage((prev) => pickRandomDialogue('openQuestion', prev));
    } else if (filledCount === 1) {
      setMascotMood('encouraging');
      setMascotMessage((prev) => pickRandomDialogue('slot1', prev));
      triggerBoardGlance();
    } else if (filledCount === 2) {
      setMascotMood('encouraging');
      setMascotMessage((prev) => pickRandomDialogue('slot2', prev));
      triggerBoardGlance();
    } else if (filledCount === 3) {
      setMascotMood('encouraging');
      setMascotMessage((prev) => pickRandomDialogue('slot3Ready', prev));
      triggerBoardGlance();
    }
  };

  const handleSelectOption = (label) => {
    if (slots.includes(label)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    sfx.cardPick();
    const next = [...slots];
    next[emptyIdx] = label;
    setSlots(next);
    reactToSlotCount(next);
  };

  const handlePlaceIntoSlot = (label, targetIndex) => {
    if (slots.includes(label)) return;
    sfx.cardPick();
    const next = [...slots];
    if (next[targetIndex] === null) {
      next[targetIndex] = label;
    } else {
      const fallbackIdx = next.findIndex((s) => s === null);
      if (fallbackIdx !== -1) {
        next[fallbackIdx] = next[targetIndex];
        next[targetIndex] = label;
      } else {
        next[targetIndex] = label;
      }
    }
    setSlots(next);
    reactToSlotCount(next);
  };

  const handleSwapSlots = (fromIdx, toIdx) => {
    if (fromIdx === toIdx) return;
    sfx.click();
    const next = [...slots];
    const temp = next[toIdx];
    next[toIdx] = next[fromIdx];
    next[fromIdx] = temp;
    setSlots(next);
    setWrongBanner(false);
    resetIdleTimer();
  };

  const handleRemoveSlot = (index) => {
    if (!slots[index]) return;
    sfx.cardRemove();
    const next = [...slots];
    next[index] = null;
    setSlots(next);
    reactToSlotCount(next);
  };

  const handleMoveSlot = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target > 2) return;
    handleSwapSlots(index, target);
  };

  const handleReset = () => {
    sfx.cardRemove();
    const next = [null, null, null];
    setSlots(next);
    reactToSlotCount(next);
  };

  const handleDragStart = (event) => {
    const label = event.active?.data?.current?.label;
    if (label) setActiveDragLabel(label);
  };

  const handleDragEnd = (event) => {
    const data = event.active?.data?.current;
    const overSlotIdx = event.over?.data?.current?.slotIndex;
    setActiveDragLabel(null);

    if (!data || typeof overSlotIdx !== 'number') return;

    if (typeof data.fromSlot === 'number') {
      // Drag-and-Swap langsung antar Slot 1, 2, 3!
      handleSwapSlots(data.fromSlot, overSlotIdx);
    } else if (data.label) {
      handlePlaceIntoSlot(data.label, overSlotIdx);
    }
  };

  const isComplete = slots.every(Boolean);
  const codeString = slots.map((s) => s || '_').join(' - ');
  const answerCode = slots.join('');
  const activeDragOption = activeDragLabel ? optionMap[activeDragLabel] : null;

  // Shortcut Keyboard Cepat (A–J pilih kartu, Backspace hapus terakhir, Enter cek jawaban)
  useEffect(() => {
    if (!keyboardEnabled || !soal) return undefined;

    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toUpperCase();
      if (/^[A-J]$/.test(key) && optionMap[key]) {
        e.preventDefault();
        handleSelectOption(key);
      } else if (e.key === 'Backspace') {
        // Lepas kartu terakhir yang terisi (dari slot 3 ke 1)
        const lastFilled = [2, 1, 0].find((idx) => slots[idx] !== null);
        if (lastFilled !== undefined) {
          e.preventDefault();
          handleRemoveSlot(lastFilled);
        }
      } else if (e.key === 'Enter' && isComplete && !checking && onSubmitAnswer) {
        e.preventDefault();
        onSubmitAnswer(answerCode);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardEnabled, soal, optionMap, slots, isComplete, checking, answerCode, onSubmitAnswer]);

  if (!soal) return null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-5">
        {/* BARIS ATAS: Kotak Misi Besar & Sorotan Ekspresi + Maskot Pendamping Besar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7">
            <NotebookContainer
              compact
              showHoles
              holeCount={3}
              tapes="none"
              innerClassName="px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-center min-h-[120px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-display text-xs sm:text-sm font-black uppercase tracking-wider text-[#4F5D8A]">
                  Misi Soal #{questionNumber ?? 1} • Level {soal.level}
                  {isPreview ? ' • Preview Guru' : ''}
                </span>

                {isSolved && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#3D8B68] bg-[#E3F3EC] px-3 py-0.5 text-xs font-bold text-[#3D8B68]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Terbuka
                  </span>
                )}
              </div>

              {missionExpr ? (
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <p className="text-base sm:text-lg font-bold text-[#242B35] leading-snug">
                    {missionPrefix}
                  </p>
                  <span className="inline-flex items-center rounded-xl border-[2.5px] border-[#242B35] bg-[#FFF8E7] px-4 py-1.5 font-display text-2xl sm:text-3xl font-black tracking-wide text-[#242B35] shadow-[3px_3px_0px_#242B35]">
                    {missionExpr}
                  </span>
                </div>
              ) : (
                <p className="text-lg sm:text-xl font-bold leading-snug text-[#242B35]">
                  {soal.soal}
                </p>
              )}
            </NotebookContainer>
          </div>

          <div className="lg:col-span-5 flex items-center gap-4 rounded-[18px] border-2 border-[#242B35] bg-[#DCE4F2]/90 px-4 py-3 sm:px-5 shadow-[4px_4px_0px_#242B35]">
            <InteractivePuzzleMascot
              variant={soal.level === 1 ? 'teal' : soal.level === 2 ? 'gold' : 'indigo'}
              size={92}
              mood={mascotMood}
              glanceOffset={mascotGlance}
              rotation={0}
              className="sm:!h-[114px] sm:!w-[114px]"
              ariaLabel="Pendamping Puzzle Lock In"
            />
            <div className="flex-1 min-w-0">
              <MascotSpeechBubble
                message={mascotMessage}
                mood={mascotMood}
                tailPosition="left"
                className="px-4 py-3 [&_p]:text-sm sm:[&_p]:text-[15px] [&_p]:font-semibold"
              />
            </div>
          </div>
        </div>

        {/* BARIS UTAMA: 2 KOLOM LEGA & PENUH */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* KOLOM KIRI (5/12): Papan Susun 3 Kartu dengan Gentle Shake saat salah */}
          <motion.section
            key={`board-${shakeCount}`}
            animate={shakeCount > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.36, ease: 'easeInOut' }}
            className="lg:col-span-5 flex flex-col rounded-[20px] border-[2.5px] border-[#242B35] bg-[#2B3A4A] p-5 sm:p-6 shadow-[5px_5px_0px_#242B35] text-white"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {isComplete ? (
                  <LockOpen className="h-5 w-5 text-[#D99B26] animate-pulse" />
                ) : (
                  <KeyRound className="h-5 w-5 text-[#D99B26]" />
                )}
                <h2 className="font-display text-lg sm:text-xl font-black tracking-wide text-white">
                  Papan Susun
                </h2>
              </div>
              <span className="rounded-xl border-2 border-[#8A99AD]/60 bg-[#36485C] px-3 py-1 font-display text-sm font-black text-[#D99B26] tracking-widest">
                [ {codeString} ]
              </span>
            </div>

            {/* 3 Slot Susun (Drag-and-Swap langsung antar slot!) */}
            <div className="space-y-3">
              {[0, 1, 2].map((idx) => (
                <DroppableAnswerSlot
                  key={idx}
                  index={idx}
                  option={slots[idx] ? optionMap[slots[idx]] : null}
                  onMoveUp={(i) => handleMoveSlot(i, -1)}
                  onMoveDown={(i) => handleMoveSlot(i, 1)}
                  onRemove={handleRemoveSlot}
                />
              ))}
            </div>

            {/* Pratinjau Cerita */}
            <div className="mt-4 flex-1 rounded-xl border border-[#8A99AD]/45 bg-[#222F3D] p-3.5">
              {slots.some(Boolean) ? (
                <p className="text-sm leading-relaxed text-[#E6EEF5]">
                  {slots
                    .map((lbl) => (lbl && optionMap[lbl] ? optionMap[lbl].opsi : '___'))
                    .join(' ')}
                </p>
              ) : (
                <p className="text-sm text-[#8A99AD]">
                  Rangkaian ceritamu akan tampil di sini.
                </p>
              )}
            </div>

            {wrongBanner && (
              <div className="mt-3 rounded-xl border-2 border-[#C95353] bg-[#FBE9E9] px-3.5 py-2.5 text-sm font-bold text-[#242B35]">
                Belum pas — baca lagi ceritanya lalu coba susun ulang ya!
              </div>
            )}

            <div className="mt-4 flex items-center gap-3">
              <RetroButton
                variant="white"
                size="md"
                onClick={handleReset}
                disabled={!slots.some(Boolean) || checking}
                className="shrink-0 py-3"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </RetroButton>

              <RetroButton
                variant="student"
                size="lg"
                loading={checking}
                disabled={!isComplete || checking}
                onClick={() => onSubmitAnswer && onSubmitAnswer(answerCode)}
                className="flex-1 py-3 text-lg"
              >
                <Sparkles className="h-5 w-5" />
                <span>Cek Jawaban</span>
              </RetroButton>
            </div>
          </motion.section>

          {/* KOLOM KANAN (7/12): Bank Kartu Kalimat A–J */}
          <section className="lg:col-span-7 flex flex-col rounded-[20px] border-[2.5px] border-[#242B35] bg-white/90 p-5 sm:p-6 shadow-[5px_5px_0px_#242B35]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-black text-[#242B35]">
                Pilih 3 Kartu Cerita
              </h2>
              <span className="rounded-lg border-2 border-[#242B35] bg-[#E6EEF5] px-2.5 py-0.5 font-display text-xs font-extrabold text-[#4F5D8A]">
                {soal.opsi?.length || 0} Kartu
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
              {(soal.opsi || []).map((opt) => (
                <DraggableOptionCard
                  key={opt.label}
                  option={opt}
                  placedSlotIndex={slots.indexOf(opt.label)}
                  onSelect={handleSelectOption}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      <DragOverlay>
        {activeDragOption ? (
          <div className="retro-card flex items-center gap-3 bg-[#FFF8E7] p-4 shadow-[5px_5px_0px_#242B35] max-w-sm rotate-1">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#242B35] bg-[#2B7A78] font-display text-lg font-black text-white">
              {activeDragOption.label}
            </span>
            <p className="text-sm sm:text-base font-semibold leading-snug text-[#242B35]">
              {activeDragOption.opsi}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
