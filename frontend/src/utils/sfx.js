/**
 * Web Audio SFX Ringan & Ramah Anak SD (Tanpa file MP3 eksternal, 100% offline)
 */
const MUTE_KEY = 'lockin_sfx_muted';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSfxMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function playTone(freq, duration = 0.12, type = 'sine', volume = 0.14, delay = 0) {
  if (isSfxMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  cardPick() {
    playTone(520, 0.08, 'triangle', 0.14, 0);
    playTone(680, 0.09, 'triangle', 0.11, 0.035);
  },
  cardRemove() {
    playTone(460, 0.08, 'triangle', 0.12, 0);
    playTone(340, 0.09, 'triangle', 0.1, 0.04);
  },
  correct() {
    playTone(523.25, 0.14, 'triangle', 0.16, 0); // C5
    playTone(659.25, 0.14, 'triangle', 0.16, 0.09); // E5
    playTone(783.99, 0.18, 'triangle', 0.18, 0.18); // G5
    playTone(1046.5, 0.28, 'sine', 0.18, 0.27); // C6
  },
  wrong() {
    playTone(310, 0.15, 'sine', 0.15, 0);
    playTone(255, 0.22, 'sine', 0.14, 0.11);
  },
  levelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.22, 'triangle', 0.16, idx * 0.085);
    });
  },
  click() {
    playTone(600, 0.05, 'sine', 0.08, 0);
  },
  unlock() {
    if (isSfxMuted()) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Helper: percikan noise logam terfilter (bunyi klik mekanik besi gembok)
    const playMetalClick = (delaySec, centerFreq, qVal, duration, vol) => {
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerFreq, now + delaySec);
      filter.Q.setValueAtTime(qVal, now + delaySec);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now + delaySec);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delaySec + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now + delaySec);
      noise.stop(now + delaySec + duration + 0.01);
    };

    // 1. Putaran anak kunci / pin tumbler ("krek" tipis)
    playMetalClick(0, 2900, 4.5, 0.04, 0.28);
    playTone(1380, 0.035, 'triangle', 0.1, 0);

    // 2. Pengait pegas gembok lepas ("KLAK!" tegas)
    playMetalClick(0.075, 1850, 3.2, 0.065, 0.42);
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(420, now + 0.075);
    snapOsc.frequency.exponentialRampToValueAtTime(1120, now + 0.12);
    snapGain.gain.setValueAtTime(0.001, now + 0.075);
    snapGain.gain.exponentialRampToValueAtTime(0.22, now + 0.082);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    snapOsc.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapOsc.start(now + 0.075);
    snapOsc.stop(now + 0.15);

    // 3. Denting besi gagang gembok terbuka ("ting!" pendek & jernih)
    playTone(1960, 0.11, 'sine', 0.14, 0.125);
    playTone(2940, 0.09, 'sine', 0.09, 0.13);
  },
};
