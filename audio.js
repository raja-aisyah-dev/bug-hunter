// audio.js
// Modul Web Audio API dengan unlock otomatis, pembersihan node, & status mute aman

let audioCtx = null;
let muted = false;
let lastAudioIssue = null;

function recordIssue(code, message) {
  lastAudioIssue = { code, message };
  if (typeof console !== "undefined" && typeof console.warn === "function") {
    console.warn(`[BugHunter Audio] ${code}: ${message}`);
  }
}

function getContext() {
  if (typeof window === "undefined") {
    recordIssue("NO_WINDOW", "Lingkungan browser tidak tersedia.");
    return null;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    recordIssue("NO_AUDIO_CONTEXT", "Browser tidak mendukung Web Audio API.");
    return null;
  }

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

async function ensureAudioReady() {
  const ctx = getContext();
  if (!ctx) return null;

  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      recordIssue("RESUME_FAILED", "AudioContext gagal di-resume oleh browser.");
      return null;
    }
  }

  if (ctx.state !== "running") {
    recordIssue("NOT_RUNNING", `Status AudioContext: ${ctx.state}`);
    return null;
  }

  lastAudioIssue = null;
  return ctx;
}

async function playTone({
  freq = 660,
  duration = 0.14,
  type = "sine",
  volume = 0.15,
  delay = 0
} = {}) {
  if (muted) return false;

  const ctx = await ensureAudioReady();
  if (!ctx) return false;

  const start = ctx.currentTime + delay;
  const stopAt = start + duration + 0.02;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  // Bersihkan node setelah selesai agar tidak menumpuk di memori
  osc.addEventListener(
    "ended",
    () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Abaikan jika sudah terputus
      }
    },
    { once: true }
  );

  osc.start(start);
  osc.stop(stopAt);
  return true;
}

export function isMuted() {
  return muted;
}

export function getAudioStatus() {
  return {
    muted,
    state: audioCtx ? audioCtx.state : "uninitialized",
    issue: lastAudioIssue
  };
}

export async function setMuted(value) {
  muted = Boolean(value);
  if (!muted) {
    await ensureAudioReady();
  }
  return muted;
}

export async function playBugSound() {
  const first = await playTone({
    freq: 220,
    duration: 0.14,
    type: "sawtooth",
    volume: 0.12,
    delay: 0
  });
  const second = await playTone({
    freq: 175,
    duration: 0.18,
    type: "sawtooth",
    volume: 0.11,
    delay: 0.12
  });
  return first || second;
}

export async function playSuccessSound() {
  const first = await playTone({
    freq: 523.25,
    duration: 0.1,
    type: "sine",
    volume: 0.14,
    delay: 0
  });
  const second = await playTone({
    freq: 783.99,
    duration: 0.16,
    type: "sine",
    volume: 0.15,
    delay: 0.09
  });
  return first || second;
}

export async function playLevelUpSound() {
  const n1 = await playTone({
    freq: 523.25,
    duration: 0.09,
    type: "triangle",
    volume: 0.13,
    delay: 0
  });
  const n2 = await playTone({
    freq: 659.25,
    duration: 0.09,
    type: "triangle",
    volume: 0.13,
    delay: 0.08
  });
  const n3 = await playTone({
    freq: 1046.5,
    duration: 0.2,
    type: "triangle",
    volume: 0.15,
    delay: 0.16
  });
  return n1 || n2 || n3;
}