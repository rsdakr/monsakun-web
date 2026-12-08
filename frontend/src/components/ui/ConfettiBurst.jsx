import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const COLORS = ['#2B7A78', '#D99B26', '#4F5D8A', '#3D8B68', '#F56F5D', '#C7D0E8'];

/**
 * Percikan Konfeti Ringan (Palet Soft Sky & Lavender) saat jawaban benar / Level Complete.
 * Otomatis nonaktif jika prefers-reduced-motion aktif.
 */
export default function ConfettiBurst({ triggerKey = 0, count = 28 }) {
  const prefersReducedMotion = useReducedMotion();

  const pieces = useMemo(() => {
    if (!triggerKey) return [];
    return Array.from({ length: count }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const distance = 110 + Math.random() * 190;
      return {
        id: `${triggerKey}-${i}`,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 70,
        rotate: (Math.random() - 0.5) * 540,
        color: COLORS[i % COLORS.length],
        size: 7 + Math.random() * 6,
        isCircle: i % 3 === 0,
        delay: Math.random() * 0.12,
      };
    });
  }, [triggerKey, count]);

  if (!triggerKey || prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: p.x,
            y: [0, p.y, p.y + 180],
            scale: [0.4, 1.15, 0.85],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.15, delay: p.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.isCircle ? p.size : p.size * 1.45,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? '9999px' : '3px',
            border: '1.5px solid #242B35',
          }}
        />
      ))}
    </div>
  );
}
