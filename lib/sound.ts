/**
 * 零体积 Web Audio 合成音效：不请求任何音频文件。
 * 所有函数在浏览器端首次用户手势后才会真正创建 AudioContext。
 */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;

type AudioContextCtor = typeof AudioContext;

function getAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) {
      const ctor: AudioContextCtor | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
      if (!ctor) return null;
      audioCtx = new ctor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.9;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

/** 在用户手势回调中调用，提前解锁浏览器音频策略。 */
export function unlockAudio(): void {
  getAudio();
}

interface ToneOptions {
  type?: OscillatorType;
  freq: number;
  freqEnd?: number;
  start?: number;
  duration: number;
  gain: number;
  attack?: number;
}

function tone(ctx: AudioContext, options: ToneOptions): void {
  const { type = "sine", freq, freqEnd, start = 0, duration, gain, attack = 0.008 } = options;
  const out = masterGain ?? ctx.destination;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd && freqEnd !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
  }
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, duration * 0.4));
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(env);
  env.connect(out);
  osc.start(t0);
  osc.stop(t0 + duration + 0.03);
}

/** 太阳门铜钟：基频 + 非谐泛音 + 敲击瞬态，余韵约 2.2 秒。 */
export function playBell(strength = 1): void {
  const ctx = getAudio();
  if (!ctx) return;
  const v = Math.max(0.2, Math.min(1, strength));
  const partials: Array<[number, number, number]> = [
    [196, 0.34, 2.3],
    [392, 0.2, 1.8],
    [587.33, 0.12, 1.35],
    [823, 0.075, 0.95],
    [1174.66, 0.04, 0.65],
  ];
  for (const [freq, gain, duration] of partials) {
    tone(ctx, { type: "sine", freq, duration, gain: gain * v, attack: 0.006 });
  }
  tone(ctx, { type: "triangle", freq: 98, freqEnd: 82, duration: 0.32, gain: 0.22 * v, attack: 0.004 });
  tone(ctx, { type: "triangle", freq: 1318.5, duration: 0.18, gain: 0.045 * v, attack: 0.003 });
}

/** 降球预警倒数滴答声。 */
export function playTick(step = 0): void {
  const ctx = getAudio();
  if (!ctx) return;
  const base = 520 + Math.max(0, Math.min(3, step)) * 70;
  tone(ctx, { type: "triangle", freq: base, freqEnd: base * 1.12, duration: 0.14, gain: 0.16 });
  tone(ctx, { type: "sine", freq: base * 2, duration: 0.09, gain: 0.05 });
}

/** 吃葡萄：清脆的波普上滑音，随着颗数略微升高音高。 */
export function playEat(eatenCount = 1): void {
  const ctx = getAudio();
  if (!ctx) return;
  const lift = 1 + Math.min(12, Math.max(0, eatenCount - 1)) * 0.035;
  tone(ctx, { type: "sine", freq: 480 * lift, freqEnd: 980 * lift, duration: 0.13, gain: 0.24, attack: 0.005 });
  tone(ctx, { type: "triangle", freq: 1250 * lift, duration: 0.07, gain: 0.07, attack: 0.003 });
}

/** 吃满 12 颗的欢呼上行琶音。 */
export function playWin(): void {
  const ctx = getAudio();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((freq, index) => {
    tone(ctx, {
      type: index % 2 === 0 ? "triangle" : "sine",
      freq,
      start: index * 0.085,
      duration: 0.55 + index * 0.08,
      gain: 0.18,
      attack: 0.01,
    });
    tone(ctx, { type: "sine", freq: freq * 2, start: index * 0.085, duration: 0.25, gain: 0.045 });
  });
  tone(ctx, { type: "triangle", freq: 196, start: 0.36, duration: 0.9, gain: 0.12 });
}

/** 轻微提示音：尚未敲响 / 还差几颗。 */
export function playNudge(): void {
  const ctx = getAudio();
  if (!ctx) return;
  tone(ctx, { type: "triangle", freq: 294, freqEnd: 262, duration: 0.11, gain: 0.12 });
}
