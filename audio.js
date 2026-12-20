// audio.js
// Pengatur efek suara singkat (SFX) dan status mute untuk Bug Hunter: Detektif Kode

let audioContext = null;
let muted = false;

function getAudioContext() {
  if (muted) return null;
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
    }
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playTone(freq, duration, type = "sine", delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.12, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

export function playBugSound() {
  playTone(170, 0.14, "sawtooth", 0);
  playTone(120, 0.18, "sawtooth", 0.12);
}

export function playSuccessSound() {
  playTone(523.25, 0.12, "triangle", 0);
  playTone(659.25, 0.16, "triangle", 0.11);
}

export function playLevelUpSound() {
  playTone(523.25, 0.1, "sine", 0);
  playTone(659.25, 0.1, "sine", 0.1);
  playTone(783.99, 0.2, "sine", 0.2);
}

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}