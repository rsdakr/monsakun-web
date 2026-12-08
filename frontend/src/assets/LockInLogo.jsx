import React from 'react';
import { ASSETS } from './index';

/**
 * Logo "LOCK IN!" menggunakan aset Canva resmi transparan (`src/assets/logo-lock-in.png`).
 * Mendukung mode hero (Landing Page) dan mode `compact` (Top Bar permainan & portal guru).
 */
export default function LockInLogo({ compact = false, className = '' }) {
  if (ASSETS.customLogoUrl) {
    return (
      <img
        src={ASSETS.customLogoUrl}
        alt="Lock In!"
        draggable={false}
        className={`select-none object-contain ${
          compact
            ? 'h-8 sm:h-9 w-auto drop-shadow-[1px_1px_0px_rgba(36,43,53,0.18)]'
            : 'w-full max-w-[530px] h-auto drop-shadow-[2px_3px_0px_rgba(36,43,53,0.12)]'
        } ${className}`}
      />
    );
  }

  return (
    <span className={`font-display text-2xl font-black text-[#242B35] ${className}`}>
      LOCK <span className="text-[#D99B26]">IN!</span>
    </span>
  );
}
