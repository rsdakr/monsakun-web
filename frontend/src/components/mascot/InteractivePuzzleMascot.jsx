import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ASSETS } from '../../assets';

/**
 * Maskot Kepingan Puzzle Interaktif Lock In!
 * - Menggunakan badan kepingan puzzle transparan hasil ekspor Canva (tanpa bola mata)
 * - Mata & alis kartun dirender dinamis persis di posisi asli aset Canva dengan:
 *   1. Pelacakan kursor (desktop) & sentuhan jari (mobile) menggunakan Math.atan2 + clamp sclera
 *   2. Lerp smoothing halus via requestAnimationFrame (luwes, tidak kaku/loncat)
 *   3. Otomatis rileks ke tengah saat kursor keluar atau tidak ada sentuhan selama 3.8 detik
 *   4. Kedipan mata acak alami (3–6 detik, durasi ~155ms, sesekali double-blink)
 *   5. Ekspresi & gerakan reaktif sesuai mood permainan (idle, curious, encouraging, happy, thinking, hint, celebrate)
 *   6. Hormati prefers-reduced-motion
 */
export default function InteractivePuzzleMascot({
  variant = 'teal',
  size = 128,
  mood = 'idle',
  trackPointer = true,
  glanceOffset = null,
  rotation = 0,
  floatDelay = 0,
  showMouth = false,
  className = '',
  ariaLabel,
}) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const leftHighlightRef = useRef(null);
  const rightHighlightRef = useRef(null);

  const [isBlinking, setIsBlinking] = useState(false);

  const bodyConfig = ASSETS.mascotBodies[variant] || ASSETS.mascotBodies.teal;
  const { left: leftAnchor, right: rightAnchor, mouth: mouthAnchor } = bodyConfig.eyeAnchors;

  const leftRx = leftAnchor.rx ?? 11.2;
  const leftRy = leftAnchor.ry ?? 12.2;
  const rightRx = rightAnchor.rx ?? 11.2;
  const rightRy = rightAnchor.ry ?? 12.2;
  const leftPupilR = leftAnchor.pupilR ?? 5.4;
  const rightPupilR = rightAnchor.pupilR ?? 5.4;

  // Batas gerak pupil dinamis agar tidak pernah keluar dari putih mata (sclera)
  const maxOffsetLeftX = Math.max(2.2, leftRx - leftPupilR - 2.2);
  const maxOffsetLeftY = Math.max(2.2, leftRy - leftPupilR - 2.2);
  const maxOffsetRightX = Math.max(2.2, rightRx - rightPupilR - 2.2);
  const maxOffsetRightY = Math.max(2.2, rightRy - rightPupilR - 2.2);

  // Refs untuk loop lerp rAF (60fps tanpa memicu React re-render)
  const pointerRef = useRef({ active: false, x: 0, y: 0, lastMove: 0 });
  const currentLeftRef = useRef({ x: 0, y: 0 });
  const currentRightRef = useRef({ x: 0, y: 0 });
  const glanceRef = useRef(glanceOffset);

  useEffect(() => {
    glanceRef.current = glanceOffset;
  }, [glanceOffset]);

  // 1. Natural Random Blinking (3 - 6 detik + 22% peluang double-blink)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let timerId;
    let blinkEndId;
    let doubleStartId;
    let doubleEndId;
    let cancelled = false;

    const scheduleBlink = () => {
      const waitMs = 2800 + Math.random() * 3400;
      timerId = setTimeout(() => {
        if (cancelled) return;
        setIsBlinking(true);
        const blinkDuration = 140 + Math.random() * 40;

        blinkEndId = setTimeout(() => {
          if (cancelled) return;
          setIsBlinking(false);

          if (Math.random() < 0.22) {
            doubleStartId = setTimeout(() => {
              if (cancelled) return;
              setIsBlinking(true);
              doubleEndId = setTimeout(() => {
                if (cancelled) return;
                setIsBlinking(false);
                scheduleBlink();
              }, 135);
            }, 145);
          } else {
            scheduleBlink();
          }
        }, blinkDuration);
      }, waitMs);
    };

    scheduleBlink();

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      clearTimeout(blinkEndId);
      clearTimeout(doubleStartId);
      clearTimeout(doubleEndId);
    };
  }, [prefersReducedMotion]);

  // 2. Smooth Pointer & Touch Eye-Tracking via requestAnimationFrame + Lerp
  useEffect(() => {
    if (!trackPointer || prefersReducedMotion) {
      if (leftPupilRef.current) leftPupilRef.current.setAttribute('transform', 'translate(0 0)');
      if (rightPupilRef.current) rightPupilRef.current.setAttribute('transform', 'translate(0 0)');
      return undefined;
    }

    const handlePointerMove = (e) => {
      pointerRef.current = {
        active: true,
        x: e.clientX,
        y: e.clientY,
        lastMove: performance.now(),
      };
    };

    const handleTouch = (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      pointerRef.current = {
        active: true,
        x: touch.clientX,
        y: touch.clientY,
        lastMove: performance.now(),
      };
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouch, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('blur', handleLeave);

    let rafId;
    const LERP = 0.14;
    const IDLE_RELAX_MS = 3800;

    const computeTargetForEye = (anchor, rect, px, py, maxX, maxY) => {
      const eyeScreenX = rect.left + (anchor.x / 140) * rect.width;
      const eyeScreenY = rect.top + (anchor.y / 140) * rect.height;
      const dx = px - eyeScreenX;
      const dy = py - eyeScreenY;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return { x: 0, y: 0 };

      const angle = Math.atan2(dy, dx);
      const strength = Math.min(1, dist / 150);
      return {
        x: Math.cos(angle) * maxX * strength,
        y: Math.sin(angle) * maxY * strength,
      };
    };

    const tick = (now) => {
      const el = containerRef.current;
      if (el) {
        let targetLeft = { x: 0, y: 0 };
        let targetRight = { x: 0, y: 0 };

        if (glanceRef.current) {
          targetLeft = {
            x: Math.max(-maxOffsetLeftX, Math.min(maxOffsetLeftX, glanceRef.current.x)),
            y: Math.max(-maxOffsetLeftY, Math.min(maxOffsetLeftY, glanceRef.current.y)),
          };
          targetRight = {
            x: Math.max(-maxOffsetRightX, Math.min(maxOffsetRightX, glanceRef.current.x)),
            y: Math.max(-maxOffsetRightY, Math.min(maxOffsetRightY, glanceRef.current.y)),
          };
        } else if (
          pointerRef.current.active &&
          now - pointerRef.current.lastMove < IDLE_RELAX_MS
        ) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            targetLeft = computeTargetForEye(
              leftAnchor,
              rect,
              pointerRef.current.x,
              pointerRef.current.y,
              maxOffsetLeftX,
              maxOffsetLeftY
            );
            targetRight = computeTargetForEye(
              rightAnchor,
              rect,
              pointerRef.current.x,
              pointerRef.current.y,
              maxOffsetRightX,
              maxOffsetRightY
            );
          }
        }

        currentLeftRef.current.x += (targetLeft.x - currentLeftRef.current.x) * LERP;
        currentLeftRef.current.y += (targetLeft.y - currentLeftRef.current.y) * LERP;
        currentRightRef.current.x += (targetRight.x - currentRightRef.current.x) * LERP;
        currentRightRef.current.y += (targetRight.y - currentRightRef.current.y) * LERP;

        const lx = currentLeftRef.current.x.toFixed(2);
        const ly = currentLeftRef.current.y.toFixed(2);
        const rx = currentRightRef.current.x.toFixed(2);
        const ry = currentRightRef.current.y.toFixed(2);

        if (leftPupilRef.current) {
          leftPupilRef.current.setAttribute('transform', `translate(${lx} ${ly})`);
        }
        if (rightPupilRef.current) {
          rightPupilRef.current.setAttribute('transform', `translate(${rx} ${ry})`);
        }
        if (leftHighlightRef.current) {
          leftHighlightRef.current.setAttribute(
            'transform',
            `translate(${(currentLeftRef.current.x * 0.88).toFixed(2)} ${(
              currentLeftRef.current.y * 0.88
            ).toFixed(2)})`
          );
        }
        if (rightHighlightRef.current) {
          rightHighlightRef.current.setAttribute(
            'transform',
            `translate(${(currentRightRef.current.x * 0.88).toFixed(2)} ${(
              currentRightRef.current.y * 0.88
            ).toFixed(2)})`
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('touchmove', handleTouch);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
    };
  }, [
    trackPointer,
    prefersReducedMotion,
    leftAnchor,
    rightAnchor,
    maxOffsetLeftX,
    maxOffsetLeftY,
    maxOffsetRightX,
    maxOffsetRightY,
  ]);

  // 3. Animasi gerak tubuh sesuai mood
  const getBodyAnimation = () => {
    if (prefersReducedMotion) return { rotate: rotation };

    switch (mood) {
      case 'happy':
        return {
          y: [0, -10, 0, -5, 0],
          rotate: [rotation, rotation - 4, rotation + 4, rotation],
          transition: { duration: 0.75, ease: 'easeInOut' },
        };
      case 'celebrate':
        return {
          y: [0, -12, 0, -9, 0],
          rotate: [rotation, rotation - 6, rotation + 6, rotation - 3, rotation],
          scale: [1, 1.06, 1, 1.05, 1],
          transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' },
        };
      case 'thinking':
        return {
          x: [0, -4, 4, -2, 0],
          rotate: [rotation, rotation - 4, rotation + 3, rotation],
          transition: { duration: 0.55, ease: 'easeInOut' },
        };
      case 'encouraging':
        return {
          y: [0, -5, 0],
          scale: [1, 1.03, 1],
          rotate: rotation,
          transition: { duration: 0.45, ease: 'easeOut' },
        };
      case 'hint':
        return {
          y: [0, -5, 0],
          rotate: [rotation, rotation + 3, rotation - 2, rotation],
          transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        };
      default:
        return {
          y: [0, -5, 0],
          rotate: rotation,
          transition: {
            y: {
              duration: 3.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: floatDelay,
            },
          },
        };
    }
  };

  const isHappyCrescent = mood === 'celebrate';
  const showSparkles = mood === 'happy' || mood === 'celebrate';
  const showHintBulb = mood === 'hint';
  const shouldRenderMouth = showMouth || ['happy', 'celebrate', 'thinking', 'hint'].includes(mood);

  const renderEyebrows = () => {
    // Alis ekspresif yang mengikuti gaya asli aset Canva (dua lengkungan tipis di atas bola mata)
    const leftLift = mood === 'hint' ? -2.5 : mood === 'happy' ? -1.5 : 0;
    const rightLift = mood === 'thinking' ? -2.5 : mood === 'hint' ? -3.5 : mood === 'happy' ? -1.5 : 0;

    return (
      <>
        <path
          d={`M ${leftAnchor.x - leftRx * 0.65} ${leftAnchor.y - leftRy - 3.5 + leftLift} Q ${leftAnchor.x - leftRx * 0.1} ${leftAnchor.y - leftRy - 7.5 + leftLift} ${leftAnchor.x + leftRx * 0.45} ${leftAnchor.y - leftRy - 5.2 + leftLift}`}
          stroke="#242B35"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${rightAnchor.x - rightRx * 0.45} ${rightAnchor.y - rightRy - 5.2 + rightLift} Q ${rightAnchor.x + rightRx * 0.15} ${rightAnchor.y - rightRy - 7.5 + rightLift} ${rightAnchor.x + rightRx * 0.65} ${rightAnchor.y - rightRy - 3.5 + rightLift}`}
          stroke="#242B35"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );
  };

  const renderMouth = () => {
    if (!shouldRenderMouth || !mouthAnchor) return null;
    const mx = mouthAnchor.x;
    const my = mouthAnchor.y;
    const tilt = mouthAnchor.tilt || 0;

    return (
      <g transform={`rotate(${tilt} ${mx} ${my})`}>
        {mood === 'happy' || mood === 'celebrate' ? (
          <path
            d={`M ${mx - 8} ${my - 2} Q ${mx} ${my + 9} ${mx + 8} ${my - 2} Z`}
            fill="#242B35"
            stroke="#242B35"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : mood === 'thinking' ? (
          <path
            d={`M ${mx - 6.5} ${my + 1} Q ${mx - 2} ${my - 2.5} ${mx + 2} ${my + 1} T ${mx + 7} ${my}`}
            fill="none"
            stroke="#242B35"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : mood === 'hint' ? (
          <ellipse cx={mx} cy={my + 1} rx="4" ry="4.5" fill="#242B35" />
        ) : (
          <path
            d={`M ${mx - 6.5} ${my - 1} Q ${mx} ${my + 5.5} ${mx + 6.5} ${my - 1}`}
            fill="none"
            stroke="#242B35"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}
      </g>
    );
  };

  return (
    <motion.div
      ref={containerRef}
      animate={getBodyAnimation()}
      style={{ width: size, height: size }}
      className={`relative inline-block select-none shrink-0 ${className}`}
      role="img"
      aria-label={ariaLabel || bodyConfig.label}
    >
      {/* Layer 1: Badan Puzzle Transparan Hasil Ekspor Canva (Tanpa Bola Mata) */}
      <img
        src={bodyConfig.src}
        alt=""
        draggable={false}
        className="pointer-events-none h-full w-full object-contain drop-shadow-[2px_3px_0px_rgba(36,43,53,0.22)]"
      />

      {/* Layer 2: Mata Interaktif, Alis, Mulut & Efek Ekspresi */}
      <svg
        viewBox="0 0 140 140"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        fill="none"
      >
        {/* Efek kilau bintang saat senang/selebrasi */}
        {showSparkles && (
          <g>
            <path
              d="M16 20 L19 13 L22 20 L29 23 L22 26 L19 33 L16 26 L9 23 Z"
              fill="#D99B26"
              stroke="#242B35"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M118 16 L120.5 10 L123 16 L129 18.5 L123 21 L120.5 27 L118 21 L112 18.5 Z"
              fill="#FFFFFF"
              stroke="#242B35"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Efek ide/hint saat siswa idle */}
        {showHintBulb && (
          <g transform="translate(106, 6)">
            <circle cx="14" cy="14" r="11" fill="#FFF8E7" stroke="#242B35" strokeWidth="2.5" />
            <path
              d="M14 8 V15 M14 19.5 V20"
              stroke="#D99B26"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Alis gaya Canva */}
        {renderEyebrows()}

        {/* SEPASANG MATA */}
        {isHappyCrescent ? (
          <>
            <g>
              <ellipse
                cx={leftAnchor.x}
                cy={leftAnchor.y}
                rx={leftRx}
                ry={leftRy}
                fill="#FFFFFF"
                stroke="#242B35"
                strokeWidth="3"
              />
              <path
                d={`M ${leftAnchor.x - leftRx * 0.5} ${leftAnchor.y + 2} Q ${leftAnchor.x} ${leftAnchor.y - leftRy * 0.6} ${leftAnchor.x + leftRx * 0.5} ${leftAnchor.y + 2}`}
                stroke="#242B35"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
            <g>
              <ellipse
                cx={rightAnchor.x}
                cy={rightAnchor.y}
                rx={rightRx}
                ry={rightRy}
                fill="#FFFFFF"
                stroke="#242B35"
                strokeWidth="3"
              />
              <path
                d={`M ${rightAnchor.x - rightRx * 0.5} ${rightAnchor.y + 2} Q ${rightAnchor.x} ${rightAnchor.y - rightRy * 0.6} ${rightAnchor.x + rightRx * 0.5} ${rightAnchor.y + 2}`}
                stroke="#242B35"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </>
        ) : (
          <>
            {/* Mata Kiri */}
            <g
              style={{
                transformOrigin: `${leftAnchor.x}px ${leftAnchor.y}px`,
                transform: isBlinking ? 'scaleY(0.1)' : 'scaleY(1)',
                transition: 'transform 75ms ease-in-out',
              }}
            >
              <ellipse
                cx={leftAnchor.x}
                cy={leftAnchor.y}
                rx={leftRx}
                ry={leftRy}
                fill="#FFFFFF"
                stroke="#242B35"
                strokeWidth="3"
              />
              <g ref={leftPupilRef}>
                <circle cx={leftAnchor.x} cy={leftAnchor.y} r={leftPupilR} fill="#242B35" />
              </g>
              <g ref={leftHighlightRef}>
                <circle
                  cx={leftAnchor.x - leftPupilR * 0.32}
                  cy={leftAnchor.y - leftPupilR * 0.38}
                  r={Math.max(1.6, leftPupilR * 0.34)}
                  fill="#FFFFFF"
                />
                {mood === 'happy' && (
                  <circle
                    cx={leftAnchor.x + leftPupilR * 0.38}
                    cy={leftAnchor.y + leftPupilR * 0.34}
                    r="1.1"
                    fill="#FFFFFF"
                  />
                )}
              </g>
            </g>

            {/* Mata Kanan */}
            <g
              style={{
                transformOrigin: `${rightAnchor.x}px ${rightAnchor.y}px`,
                transform: isBlinking ? 'scaleY(0.1)' : 'scaleY(1)',
                transition: 'transform 75ms ease-in-out',
              }}
            >
              <ellipse
                cx={rightAnchor.x}
                cy={rightAnchor.y}
                rx={rightRx}
                ry={rightRy}
                fill="#FFFFFF"
                stroke="#242B35"
                strokeWidth="3"
              />
              <g ref={rightPupilRef}>
                <circle cx={rightAnchor.x} cy={rightAnchor.y} r={rightPupilR} fill="#242B35" />
              </g>
              <g ref={rightHighlightRef}>
                <circle
                  cx={rightAnchor.x - rightPupilR * 0.32}
                  cy={rightAnchor.y - rightPupilR * 0.38}
                  r={Math.max(1.6, rightPupilR * 0.34)}
                  fill="#FFFFFF"
                />
                {mood === 'happy' && (
                  <circle
                    cx={rightAnchor.x + rightPupilR * 0.38}
                    cy={rightAnchor.y + rightPupilR * 0.34}
                    r="1.1"
                    fill="#FFFFFF"
                  />
                )}
              </g>
            </g>
          </>
        )}

        {/* Mulut ekspresif (muncul saat bereaksi di permainan atau saat showMouth=true) */}
        {renderMouth()}
      </svg>
    </motion.div>
  );
}
