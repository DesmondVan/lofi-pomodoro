import { ChimeSound } from "../types";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays one of three gentle, warm Lo-fi notification chimes synthesized via Web Audio API.
 */
export function playChime(type: ChimeSound): void {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    if (type === "wooden") {
      // Soft warm marimba / wooden bell two-note motif (D5 -> A5)
      const notes = [587.33, 880.0];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.22);

        gain.gain.setValueAtTime(0.001, now + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.22, now + i * 0.22 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.22 + 0.9);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.22);
        osc.stop(now + i * 0.22 + 0.95);
      });
    } else if (type === "bowl") {
      // Singing bowl with warm harmonic overtones
      const freqs = [392.0, 784.0, 1176.0];
      const amps = [0.18, 0.08, 0.03];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(amps[i], now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 2.4 - i * 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    } else {
      // Warm Lo-fi Rhodes Maj7 arpeggio (F4 - A4 - C5 - E5)
      const chord = [349.23, 440.0, 523.25, 659.25];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1400, now + i * 0.09);

        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 1.5);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 1.55);
      });
    }
  } catch {
    // Ignore audio errors if blocked
  }
}
