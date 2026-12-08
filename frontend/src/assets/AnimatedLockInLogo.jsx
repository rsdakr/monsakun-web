import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import logoBaseUrl from './logo-base.png';
import logoShackleUrl from './logo-shackle.png';
import logoKeyMaskUrl from './logo-key-mask.png';

/**
 * Logo Hero Interaktif "LOCK IN!" (Khusus Landing Page)
 * - Layer 1 (belakang): Gagang gembok (`logo-shackle.png`) yang mengklik halus saat idle,
 *   sedikit terangkat saat tombol Start di-hover (`previewUnlock`), dan terbuka penuh
 *   (`unlocked`) saat tombol Start diklik!
 * - Layer 2 (tengah): Huruf `LOCK IN!` & badan gembok (`logo-base.png`).
 * - Layer 3 (atas): Kilau cahaya diagonal yang ter-masking presisi HANYA pada kunci emas (`I`)
 *   + bintang kilau kecil.
 */
export default function AnimatedLockInLogo({
  previewUnlock = false,
  unlocked = false,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();

  const shackleAnimate = prefersReducedMotion
    ? { y: 0, rotate: 0 }
    : unlocked
    ? {
        y: '-11%',
        rotate: -17,
        transition: { type: 'spring', stiffness: 380, damping: 16 },
      }
    : previewUnlock
    ? {
        y: '-4.5%',
        rotate: -5,
        transition: { type: 'spring', stiffness: 320, damping: 20 },
      }
    : {
        // Gerakan "klik mengunci" halus berkala saat idle
        y: ['0%', '-2.6%', '0.6%', '0%'],
        rotate: 0,
        transition: {
          y: {
            duration: 0.55,
            repeat: Infinity,
            repeatDelay: 4.2,
            ease: 'easeInOut',
          },
        },
      };

  return (
    <div
      className={`relative w-full max-w-[740px] select-none ${className}`}
      style={{ aspectRatio: '989 / 326' }}
      role="img"
      aria-label="Logo Lock In!"
    >
      {/* LAYER 1: Gagang Gembok (di belakang huruf O agar kaki gembok tetap rapi saat terbuka) */}
      <motion.img
        src={logoShackleUrl}
        alt=""
        draggable={false}
        animate={shackleAnimate}
        style={{ transformOrigin: '20.1% 35%' }}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain z-0"
      />

      {/* LAYER 2: Badan Logo LOCK IN! */}
      <motion.img
        src={logoBaseUrl}
        alt="Lock In!"
        draggable={false}
        animate={
          unlocked && !prefersReducedMotion
            ? { scale: [1, 1.025, 1], transition: { duration: 0.32 } }
            : { scale: 1 }
        }
        className="pointer-events-none relative z-10 h-full w-full object-contain drop-shadow-[2px_3px_0px_rgba(36,43,53,0.12)]"
      />

      {/* LAYER 3: Efek Kilau Mengkilap Khusus pada Kunci Emas (Masked 1:1 ke bentuk kunci) */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          style={{
            WebkitMaskImage: `url(${logoKeyMaskUrl})`,
            maskImage: `url(${logoKeyMaskUrl})`,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
          }}
        >
          <div
            className="animate-key-shimmer absolute inset-y-0 left-[62%] w-[18%]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,253,235,0.92) 50%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* Bintang Kilau Kecil Berkelip di Mahkota Kunci Emas */}
      {!prefersReducedMotion && (
        <>
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            animate={{
              scale: [0.4, 1.15, 0.4],
              opacity: [0, 1, 0],
              rotate: [0, 45, 90],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 2.3,
              delay: 2.3,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute top-[4%] left-[74.5%] z-30 h-5 w-5 sm:h-7 sm:w-7"
            fill="none"
          >
            <path
              d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z"
              fill="#FFFDF0"
              stroke="#D99B26"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </motion.svg>

          <motion.svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            animate={{
              scale: [0.3, 1, 0.3],
              opacity: [0, 0.95, 0],
            }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              repeatDelay: 2.5,
              delay: 2.75,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute bottom-[12%] left-[65.5%] z-30 h-4 w-4 sm:h-5 sm:w-5"
            fill="none"
          >
            <path
              d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
              fill="#FFF8E7"
              stroke="#D99B26"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </motion.svg>
        </>
      )}

      {/* Percikan Kilau Emas saat Gembok Terbuka (Tombol Start Ditekan!) */}
      <AnimatePresence>
        {unlocked && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[18%] left-[24%] z-30"
          >
            {[
              { x: -34, y: -32, s: 1 },
              { x: 16, y: -44, s: 1.15 },
              { x: 46, y: -22, s: 0.9 },
              { x: -42, y: 8, s: 0.85 },
            ].map((sp, idx) => (
              <motion.svg
                key={idx}
                viewBox="0 0 24 24"
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.3 }}
                animate={{ opacity: [1, 1, 0], x: sp.x, y: sp.y, scale: sp.s, rotate: 60 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="absolute h-6 w-6"
                fill="none"
              >
                <path
                  d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
                  fill="#D99B26"
                  stroke="#242B35"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </motion.svg>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
