import logoLockInUrl from './logo-lock-in.png';
import puzzleBlueUrl from './mascots/puzzle-blue.png';
import puzzleGoldUrl from './mascots/puzzle-gold.png';
import puzzleCoralUrl from './mascots/puzzle-coral.png';
import puzzleTealUrl from './mascots/puzzle-teal.png';

/**
 * Aset Resmi Lock In! (Diproses dari Ekspor Canva Anda)
 * - `customLogoUrl`: Logo LOCK IN! transparan (checkerboard telah dibersihkan)
 * - `mascotBodies`: Badan puzzle transparan tanpa bola mata dengan titik koordinat
 *   `eyeAnchors` yang diukur presisi dari posisi mata asli aset Canva.
 */
export const ASSETS = {
  customLogoUrl: logoLockInUrl,

  mascotBodies: {
    indigo: {
      src: puzzleBlueUrl,
      label: 'Maskot Puzzle Biru',
      eyeAnchors: {
        left: { x: 60.65, y: 58.06, rx: 14.5, ry: 15.1, pupilR: 6.8 },
        right: { x: 93.23, y: 49.68, rx: 14.8, ry: 15.1, pupilR: 6.8 },
        mouth: { x: 81.5, y: 78.5, tilt: -14 },
        browTilt: -14,
      },
    },
    gold: {
      src: puzzleGoldUrl,
      label: 'Maskot Puzzle Emas',
      eyeAnchors: {
        left: { x: 56.98, y: 62.95, rx: 12.2, ry: 12.8, pupilR: 5.8 },
        right: { x: 85.19, y: 60.5, rx: 12.2, ry: 13.0, pupilR: 5.8 },
        mouth: { x: 71.5, y: 86.0, tilt: -5 },
        browTilt: -5,
      },
    },
    coral: {
      src: puzzleCoralUrl,
      label: 'Maskot Puzzle Coral',
      eyeAnchors: {
        left: { x: 59.05, y: 56.26, rx: 9.9, ry: 10.1, pupilR: 4.8 },
        right: { x: 81.38, y: 58.83, rx: 9.9, ry: 10.1, pupilR: 4.8 },
        mouth: { x: 68.8, y: 77.5, tilt: 6.5 },
        browTilt: 6.5,
      },
    },
    teal: {
      src: puzzleTealUrl,
      label: 'Maskot Puzzle Teal',
      eyeAnchors: {
        left: { x: 59.05, y: 56.26, rx: 9.9, ry: 10.1, pupilR: 4.8 },
        right: { x: 81.38, y: 58.83, rx: 9.9, ry: 10.1, pupilR: 4.8 },
        mouth: { x: 68.8, y: 77.5, tilt: 6.5 },
        browTilt: 6.5,
      },
    },
  },
};

export default ASSETS;
