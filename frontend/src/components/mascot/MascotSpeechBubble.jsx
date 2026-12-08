import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Balon Dialog Komik/Retro untuk Maskot Puzzle Lock In!
 * - Border 2px #242B35, hard-shadow, ekor mengarah ke maskot, font Inter
 * - Warna lembut mengikuti mood permainan
 */
export default function MascotSpeechBubble({
  message,
  mood = 'idle',
  tailPosition = 'left', // 'left' | 'right' | 'bottom'
  className = '',
}) {
  const moodBg = {
    happy: 'bg-[#E3F3EC]',
    celebrate: 'bg-[#E3F3EC]',
    thinking: 'bg-[#FBE9E9]',
    hint: 'bg-[#FFF8E7]',
    encouraging: 'bg-[#FFFFFF]',
    curious: 'bg-[#FFFFFF]',
    idle: 'bg-[#FFFFFF]',
  };

  const bgClass = moodBg[mood] || 'bg-[#FFFFFF]';

  const tailBgHex =
    mood === 'happy' || mood === 'celebrate'
      ? '#E3F3EC'
      : mood === 'thinking'
      ? '#FBE9E9'
      : mood === 'hint'
      ? '#FFF8E7'
      : '#FFFFFF';

  return (
    <AnimatePresence mode="wait">
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, scale: 0.92, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: -4 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className={`relative rounded-[14px] border-2 border-[#242B35] px-3.5 py-2.5 shadow-[3px_3px_0px_#242B35] ${bgClass} ${className}`}
        >
          {/* Ekor balon menunjuk ke kiri (maskot di sebelah kiri) */}
          {tailPosition === 'left' && (
            <span
              aria-hidden="true"
              className="absolute top-1/2 -left-[9px] h-4 w-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#242B35]"
              style={{ backgroundColor: tailBgHex }}
            />
          )}

          {/* Ekor balon menunjuk ke kanan */}
          {tailPosition === 'right' && (
            <span
              aria-hidden="true"
              className="absolute top-1/2 -right-[9px] h-4 w-4 -translate-y-1/2 rotate-45 border-t-2 border-r-2 border-[#242B35]"
              style={{ backgroundColor: tailBgHex }}
            />
          )}

          {/* Ekor balon menunjuk ke bawah */}
          {tailPosition === 'bottom' && (
            <span
              aria-hidden="true"
              className="absolute -bottom-[9px] left-7 h-4 w-4 rotate-45 border-r-2 border-b-2 border-[#242B35]"
              style={{ backgroundColor: tailBgHex }}
            />
          )}

          <p className="relative z-10 text-xs sm:text-sm font-medium leading-snug text-[#242B35]">
            {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
