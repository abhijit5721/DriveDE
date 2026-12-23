/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { ClipSpec } from '../data/spotScenes/types';

// Optional sound of the spot animations, generated with the Web Audio API: the indicator relay and a quiet engine hum. No files.

type Indicators = ClipSpec['cars'][number]['indicators'];

/** Lamp changes per second, the same as in all three views: on for 0.4 s, off for 0.4 s of clip time. */
const BLINK_RATE = 2.5;

/** Whether our own indicator lamp is lit at clip time t. */
export function lampAt(indicators: Indicators, t: number): boolean {
  return Math.floor(t * BLINK_RATE) % 2 === 0 && !!indicators?.some((i) => t >= i.from && t < i.to);
}

/** Moments in (from, to] at which the lamp changes: on = tick, off = tock. */
export function tickTimes(indicators: Indicators, from: number, to: number): { t: number; on: boolean }[] {
  if (!indicators?.length || to <= from) return [];
  const at = indicators.flatMap((i) => [i.from, i.to]);
  for (let k = Math.max(0, Math.ceil(from * BLINK_RATE)); k / BLINK_RATE <= to; k++) at.push(k / BLINK_RATE);
  const out: { t: number; on: boolean }[] = [];
  for (const t of at.sort((a, b) => a - b)) {
    if (t <= from || t > to || (out.length && t - out[out.length - 1].t < 1e-4)) continue;
    const on = lampAt(indicators, t + 1e-6);
    if (on !== lampAt(indicators, t - 1e-6)) out.push({ t, on });
  }
  return out;
}

// The rev logic of the cockpit's tachometer (revsAt in components/maneuvers/spotCockpit.ts). Copied, because importing it would pull
// three.js out of its lazy chunk; spotSound.test.ts checks that both agree.
const REVS_PER_KMH = [130, 75, 52, 40, 32];
const SHIFT_AT = [18, 35, 52, 72];
export function engineRevs(kmh: number): number {
  let ratio = REVS_PER_KMH[0];
  for (let i = 0; i < SHIFT_AT.length; i++) {
    const u = Math.min(1, Math.max(0, (kmh - SHIFT_AT[i] + 1.5) / 3));
    ratio += (REVS_PER_KMH[i + 1] - REVS_PER_KMH[i]) * u * u * (3 - 2 * u);
  }
  return Math.max(850, kmh * ratio);
}

/** Engine sound for a speed in m/s: firing frequency of a four cylinder engine, loudness and filter cutoff. */
export function engineTone(speed: number): { freq: number; level: number; cutoff: number } {
  const kmh = Math.max(0, speed * 3.6);
  const load = Math.min(1, kmh / 60);
  return { freq: engineRevs(kmh) / 30, level: 0.08 + 0.02 * load, cutoff: 420 + 80 * load };
}

export interface SpotSoundGraph {
  /** Sets the engine to a speed in m/s, gliding from the current sound. */
  engine: (speed: number, when: number) => void;
  /** Fades the engine out. */
  quiet: (when: number) => void;
  /** One relay click: `on` = lamp lights up. */
  tick: (on: boolean, when: number) => void;
  /** Fades out, stops and disconnects everything, then calls `done`. */
  stop: (when: number, done?: () => void) => void;
}

/** The whole sound graph. Takes any context, so it can also be rendered offline. */
export function buildSpotSoundGraph(ctx: BaseAudioContext): SpotSoundGraph {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -18;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  const master = ctx.createGain();
  master.gain.value = 0.6;
  limiter.connect(master);
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  filter.connect(engineGain);
  engineGain.connect(limiter);

  // phones cannot play the firing frequency itself (28 to 100 Hz): its 2nd and 6th multiple carry the hum.
  // Both must stay whole multiples at every speed: a fixed lower limit for the upper one made them clash at walking pace
  const idle = engineTone(0);
  filter.frequency.value = idle.cutoff;
  const voices = ([['sawtooth', 2, 0.55], ['triangle', 6, 0.4]] as const).map(([type, multiple, mix]) => {
    const pitch = (firing: number) => firing * multiple;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = pitch(idle.freq);
    gain.gain.value = mix;
    osc.connect(gain);
    gain.connect(filter);
    osc.start();
    return { osc, gain, pitch };
  });

  return {
    engine: (speed, when) => {
      const tone = engineTone(speed);
      for (const v of voices) v.osc.frequency.setTargetAtTime(v.pitch(tone.freq), when, 0.08);
      filter.frequency.setTargetAtTime(tone.cutoff, when, 0.1);
      engineGain.gain.setTargetAtTime(tone.level, when, 0.08);
    },
    quiet: (when) => engineGain.gain.setTargetAtTime(0, when, 0.025),
    tick: (on, when) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = on ? 1700 : 1200;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(on ? 0.22 : 0.16, when + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.035);
      osc.connect(gain);
      gain.connect(limiter);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(when);
      osc.stop(when + 0.04);
    },
    stop: (when, done) => {
      master.gain.setTargetAtTime(0, when, 0.02);
      voices[0].osc.onended = () => {
        for (const v of voices) { v.osc.disconnect(); v.gain.disconnect(); }
        filter.disconnect(); engineGain.disconnect(); limiter.disconnect(); master.disconnect();
        done?.();
      };
      for (const v of voices) v.osc.stop(when + 0.12);
    },
  };
}

type AudioContextClass = typeof AudioContext;

function audioContextClass(): AudioContextClass | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextClass }).webkitAudioContext;
}

export const spotSoundSupported = (): boolean => !!audioContextClass();

export interface SpotSound {
  /** Call for every playback step: clip time, own speed in m/s and own indicator windows. */
  play: (t: number, speed: number, indicators: Indicators) => void;
  silence: () => void;
  /** Call inside a tap: browsers may have suspended the context meanwhile. */
  resume: () => void;
  close: () => void;
}

/** Call only inside a tap (autoplay rules, iOS Safari). Null if the browser cannot play it. */
export function createSpotSound(): SpotSound | null {
  const Ctor = audioContextClass();
  if (!Ctor) return null;
  let ctx: AudioContext;
  let graph: SpotSoundGraph;
  try {
    ctx = new Ctor();
    graph = buildSpotSoundGraph(ctx);
  } catch {
    return null;
  }
  const resume = () => { if (ctx.state !== 'running') void ctx.resume()?.catch(() => {}); };
  const shut = () => { if (ctx.state !== 'closed') void ctx.close()?.catch(() => {}); };
  resume();

  let lastT: number | null = null;
  let lastEngine = -Infinity;
  return {
    play: (t, speed, indicators) => {
      const now = ctx.currentTime;
      // after a start or a jump back, a change exactly at t still counts
      if (lastT === null || t < lastT) lastT = t - 1e-3;
      const edge = tickTimes(indicators, lastT, t).pop();
      lastT = t;
      if (edge) graph.tick(edge.on, now);
      if (now - lastEngine >= 0.06) { // about 15 updates per second are plenty
        lastEngine = now;
        graph.engine(speed, now);
      }
    },
    silence: () => {
      if (lastT === null) return;
      lastT = null;
      lastEngine = -Infinity;
      graph.quiet(ctx.currentTime);
    },
    resume,
    close: () => {
      // a suspended context never reaches the stop time, so close it at once
      const running = ctx.state === 'running';
      graph.stop(ctx.currentTime, shut);
      if (!running) shut();
    },
  };
}
