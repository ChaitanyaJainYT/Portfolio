import { loadFx } from "./fx";

/**
 * Tiny UI blips synthesized with WebAudio (plan §13: optional sound, default
 * OFF, never autoplay, no audio files to ship). The AudioContext is created
 * lazily on the first blip — i.e. only after the visitor enables sound —
 * and every blip is a no-op while the toggle is off.
 */

let ctx: AudioContext | null = null;

function tone(freq: number, ms: number, gain = 0.035, type: OscillatorType = "square"): void {
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = ctx.currentTime;
    const end = t0 + ms / 1000;
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(end + 0.02);
  } catch {
    /* audio unavailable — stay silent */
  }
}

export type Blip = "hover" | "click" | "open" | "cheat";

/** Play a blip iff the visitor turned sound on (fx.ts, default OFF). */
export function playBlip(kind: Blip): void {
  if (!loadFx().sound) return;
  switch (kind) {
    case "hover":
      tone(660, 55, 0.02, "square");
      break;
    case "click":
      tone(880, 80);
      break;
    case "open":
      tone(520, 70, 0.03, "triangle");
      break;
    case "cheat": {
      // Little ascending arpeggio for the Konami code
      tone(523, 90, 0.03, "square");
      window.setTimeout(() => tone(659, 90, 0.03, "square"), 90);
      window.setTimeout(() => tone(784, 140, 0.03, "square"), 180);
      break;
    }
  }
}
