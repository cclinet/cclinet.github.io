// C-major pentatonic scale across two octaves (always harmonious)
export const PENTATONIC_FREQS = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
] as const;

type AudioSessionType = "auto" | "playback";

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: { type: string };
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export interface BabyAudioController {
  unlock: () => void;
  playNote: (freqIndex: number, isChord?: boolean) => void;
  setEnabled: (enabled: boolean) => void;
  isEnabled: () => boolean;
}

const setAudioSession = (type: AudioSessionType): void => {
  const nav = navigator as NavigatorWithAudioSession;
  if (!nav.audioSession) return;
  try {
    nav.audioSession.type = type;
  } catch {
    // Ignore if browser rejects assignment
  }
};

export const createBabyAudio = (): BabyAudioController => {
  let enabled = true;
  let activated = false;
  let audioCtx: AudioContext | null = null;
  let masterGain: GainNode | null = null;

  const teardown = (): void => {
    setAudioSession("auto");
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
      audioCtx = null;
      masterGain = null;
    }
  };

  const ensureContext = (): AudioContext | null => {
    if (!enabled) return null;
    setAudioSession("playback");

    if (audioCtx && audioCtx.state === "closed") {
      audioCtx = null;
      masterGain = null;
    }

    if (!audioCtx) {
      const AudioCtor =
        window.AudioContext ||
        (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.28;
      masterGain.connect(audioCtx.destination);
    }

    if (audioCtx.state !== "running") {
      void audioCtx.resume().catch(() => {});
    }

    return audioCtx;
  };

  const unlock = (): void => {
    activated = true;
    ensureContext();
  };

  const playNote = (freqIndex: number, isChord = false): void => {
    if (!enabled) return;
    activated = true;

    const ctx = ensureContext();
    const gain = masterGain;
    if (!ctx || !gain) return;

    const schedule = (): void => {
      const now = ctx.currentTime;
      const len = PENTATONIC_FREQS.length;
      const indices = isChord
        ? [freqIndex % len, (freqIndex + 2) % len, (freqIndex + 4) % len]
        : [freqIndex % len];

      indices.forEach((idx, i) => {
        const freq = PENTATONIC_FREQS[idx] ?? 523.25;
        const start = now + i * 0.04;

        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        const env = ctx.createGain();

        // Warm marimba-like timbre (fundamental sine + soft 2nd harmonic)
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);

        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, start);
        overtoneGain.gain.value = 0.14;

        const peak = isChord ? 0.35 : 0.65;
        env.gain.setValueAtTime(0.001, start);
        env.gain.linearRampToValueAtTime(peak, start + 0.015);
        env.gain.exponentialRampToValueAtTime(0.001, start + 0.62);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(gain);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + 0.65);
        overtone.stop(start + 0.65);
      });
    };

    if (ctx.state === "running") {
      schedule();
    } else {
      void ctx
        .resume()
        .then(() => {
          if (enabled && ctx.state === "running") {
            schedule();
          }
        })
        .catch(() => {});
    }
  };

  const setEnabled = (next: boolean): void => {
    enabled = next;
    if (enabled && activated) {
      ensureContext();
    } else if (!enabled) {
      teardown();
    }
  };

  // iOS PWA tears down audio hardware in the background and can leave an
  // existing AudioContext stuck in "interrupted" or silent "running".
  // Releasing it on hide lets the next user gesture create a fresh context.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) teardown();
  });
  window.addEventListener("pagehide", teardown);

  // On iOS WebKit, touchend is always a trusted gesture for unlocking audio
  // even when pointerdown is not.
  window.addEventListener(
    "touchend",
    () => {
      if (activated && enabled && (!audioCtx || audioCtx.state !== "running")) {
        ensureContext();
      }
    },
    { passive: true },
  );

  return {
    unlock,
    playNote,
    setEnabled,
    isEnabled: () => enabled,
  };
};
