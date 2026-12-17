'use client';

let audioCtx: AudioContext | null = null;
let lastPlayAt = 0;
const SOUND_PREF_KEY = 'cineverse_sound_enabled';

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(SOUND_PREF_KEY);
  return saved === null ? true : saved === 'true';
}

export function setSoundEnabled(enabled: boolean) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SOUND_PREF_KEY, String(enabled));
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !isSoundEnabled()) return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function triggerHaptic(pattern: number | number[] = 12) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}

export function playTone(
  freq: number,
  duration = 0.08,
  type: OscillatorType = 'sine',
  volume = 0.07,
  endFreq?: number,
  bypassCooldown = false
) {
  const now = performance.now();
  if (!bypassCooldown && now - lastPlayAt < 45) return; // prevent overlap
  lastPlayAt = now;

  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
  }

  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

// Unique button sounds
export function playHomeSound() {
  triggerHaptic(10);
  playTone(540, 0.06, 'sine', 0.06, 680);
}

export function playNavSound() {
  triggerHaptic(8);
  playTone(460, 0.045, 'triangle', 0.05, 520);
}

export function playLoginSound() {
  triggerHaptic([15, 25, 20]);
  playTone(587.33, 0.09, 'triangle', 0.08, undefined, true);
  setTimeout(() => playTone(880, 0.14, 'sine', 0.08, undefined, true), 75);
}

export function playSignupSound() {
  triggerHaptic([15, 20, 25]);
  playTone(440, 0.08, 'sine', 0.07, 660, true);
  setTimeout(() => playTone(660, 0.12, 'triangle', 0.08, 990, true), 70);
}

export function playSubmitSound() {
  triggerHaptic(18);
  playTone(523.25, 0.08, 'triangle', 0.08, 783.99);
}

export function playCancelSound() {
  triggerHaptic(10);
  playTone(320, 0.08, 'sine', 0.05, 210);
}

export function playMenuOpenSound() {
  triggerHaptic(10);
  playTone(300, 0.1, 'sine', 0.05, 580);
}

export function playMenuCloseSound() {
  triggerHaptic(8);
  playTone(520, 0.08, 'sine', 0.045, 280);
}

export function playToggleSound(isOn: boolean) {
  triggerHaptic(12);
  if (isOn) {
    playTone(420, 0.07, 'triangle', 0.07, 740);
  } else {
    playTone(540, 0.07, 'triangle', 0.06, 300);
  }
}

export function playDiagonalSlideSound() {
  triggerHaptic(12);
  playTone(360, 0.11, 'sine', 0.06, 720);
}

export function playClickFeedback() {
  triggerHaptic(10);
  playTone(520, 0.05, 'triangle', 0.06, 680);
}

export function playSeatSelectFeedback(selected: boolean) {
  triggerHaptic(selected ? [15, 25, 15] : 10);
  if (selected) {
    playTone(440, 0.09, 'sine', 0.08, 880);
  } else {
    playTone(420, 0.07, 'sine', 0.05, 260);
  }
}

export function playCameraWhooshFeedback() {
  triggerHaptic(16);
  playTone(180, 0.2, 'sine', 0.06, 420);
}

export function playSuccessFeedback() {
  triggerHaptic([20, 40, 30]);
  playTone(523.25, 0.11, 'triangle', 0.08, undefined, true);
  setTimeout(() => playTone(659.25, 0.11, 'triangle', 0.08, undefined, true), 85);
  setTimeout(() => playTone(783.99, 0.18, 'triangle', 0.09, undefined, true), 170);
}

export function playStopSound() {
  triggerHaptic([14, 18]);
  playTone(260, 0.1, 'square', 0.05, 140, true);
}

export function playRewindSound() {
  triggerHaptic(10);
  playTone(580, 0.08, 'sine', 0.06, 360, true);
}

export function playForwardSound() {
  triggerHaptic(10);
  playTone(360, 0.08, 'sine', 0.06, 580, true);
}

export function playPrevNextSound() {
  triggerHaptic(12);
  playTone(480, 0.07, 'triangle', 0.06, 640, true);
}
