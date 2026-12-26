const STORAGE_KEY = 'cebu_plumbing_admin_notif_prefs_v1';

const DEFAULT_PREFS = {
  soundEnabled: true,
  vibrationEnabled: true,
  repeatCount: 1, // 1 = play once, 2 = repeat once (never endless)
};

let audioCtx = null;
let activeTimers = [];
let activeOscillators = [];
let isPlayingState = false;
const listeners = new Set();

function notifyPlayingChange(playing) {
  isPlayingState = playing;
  listeners.forEach((fn) => {
    try {
      fn(playing);
    } catch {
      // ignore
    }
  });
}

export function subscribeSoundState(fn) {
  listeners.add(fn);
  fn(isPlayingState);
  return () => listeners.delete(fn);
}

export function getNotificationPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveNotificationPrefs(next) {
  const merged = { ...getNotificationPrefs(), ...next };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage errors
  }
  return merged;
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

/**
 * Must be called from a user gesture (button click) to unlock audio playback
 * in mobile and desktop browsers.
 */
export async function unlockNotificationAudio() {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx.state === 'running';
  } catch {
    return false;
  }
}

export function isAudioUnlocked() {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

export function stopNotificationSound() {
  activeTimers.forEach((t) => clearTimeout(t));
  activeTimers = [];
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // already stopped
    }
  });
  activeOscillators = [];
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(0);
    } catch {
      // ignore
    }
  }
  notifyPlayingChange(false);
}

function schedulePattern(ctx, type, startOffsetSec) {
  // Distinct, loud, professional chimes:
  // - inquiry: 3-note ascending alert (A5 -> C#6 -> E6)
  // - review: 2-note warm bell (G5 -> B5)
  const notes =
    type === 'review'
      ? [
          { freq: 784, dur: 0.22, gap: 0.06 },
          { freq: 988, dur: 0.35, gap: 0.08 },
        ]
      : [
          { freq: 880, dur: 0.18, gap: 0.05 },
          { freq: 1108.73, dur: 0.18, gap: 0.05 },
          { freq: 1318.51, dur: 0.36, gap: 0.08 },
        ];

  let cursor = ctx.currentTime + startOffsetSec;
  notes.forEach(({ freq, dur, gap }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === 'review' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, cursor);

    gain.gain.setValueAtTime(0.001, cursor);
    gain.gain.exponentialRampToValueAtTime(0.45, cursor + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, cursor + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(cursor);
    osc.stop(cursor + dur + 0.02);
    activeOscillators.push(osc);
    cursor += dur + gap;
  });

  return cursor - ctx.currentTime;
}

/**
 * Plays a noticeable alert sound (once or twice based on saved preference).
 * Respects browser autoplay policies and never loops endlessly.
 */
export async function playNotificationSound(type = 'inquiry', options = {}) {
  const prefs = getNotificationPrefs();
  if (!options.force && !prefs.soundEnabled) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state !== 'running') {
      return false;
    }

    stopNotificationSound();
    notifyPlayingChange(true);

    const repeats = options.force ? 1 : Math.min(2, Math.max(1, Number(prefs.repeatCount) || 1));
    let totalDurationSec = 0;

    for (let i = 0; i < repeats; i += 1) {
      totalDurationSec = schedulePattern(ctx, type, i * 1.15);
    }

    const doneTimer = setTimeout(() => {
      activeOscillators = [];
      notifyPlayingChange(false);
    }, Math.ceil((totalDurationSec + 0.15) * 1000));
    activeTimers.push(doneTimer);

    return true;
  } catch {
    notifyPlayingChange(false);
    return false;
  }
}

/**
 * Best-effort vibration on supported Android browsers.
 * Returns true if invoked, false if unsupported (e.g., iOS Safari/Chrome or desktop).
 */
export function triggerNotificationVibration(options = {}) {
  const prefs = getNotificationPrefs();
  if (!options.force && !prefs.vibrationEnabled) return false;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    return Boolean(navigator.vibrate([300, 150, 300, 150, 500]));
  } catch {
    return false;
  }
}

/**
 * Honest feature detection for Android, iPhone/iPad, Installed PWA, and Desktop.
 */
export function detectDeviceCapabilities() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      environmentLabel: 'Unknown',
      isIOS: false,
      isAndroid: false,
      isStandalonePWA: false,
      supportsNotificationApi: false,
      supportsServiceWorker: false,
      supportsPushManager: false,
      supportsVibration: false,
      permission: 'unsupported',
      canUseWebPushNow: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isStandalonePWA =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true;

  const supportsNotificationApi = 'Notification' in window;
  const supportsServiceWorker = 'serviceWorker' in navigator;
  const supportsPushManager = 'PushManager' in window;
  // iOS does not support navigator.vibrate even if a browser polyfills it
  const supportsVibration = !isIOS && typeof navigator.vibrate === 'function';

  let environmentLabel = 'Desktop Browser';
  if (isStandalonePWA && isIOS) {
    environmentLabel = 'iPhone / iPad Installed PWA';
  } else if (isStandalonePWA && isAndroid) {
    environmentLabel = 'Android Installed PWA';
  } else if (isStandalonePWA) {
    environmentLabel = 'Installed PWA';
  } else if (isIOS) {
    environmentLabel = 'iPhone / iPad Browser (Install to Home Screen for Push)';
  } else if (isAndroid) {
    environmentLabel = 'Android Chrome / Mobile Browser';
  }

  const permission = supportsNotificationApi ? Notification.permission : 'unsupported';
  const canUseWebPushNow =
    supportsNotificationApi &&
    supportsServiceWorker &&
    supportsPushManager &&
    (!isIOS || isStandalonePWA);

  return {
    environmentLabel,
    isIOS,
    isAndroid,
    isStandalonePWA,
    supportsNotificationApi,
    supportsServiceWorker,
    supportsPushManager,
    supportsVibration,
    permission,
    canUseWebPushNow,
  };
}
