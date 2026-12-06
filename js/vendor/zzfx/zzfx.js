/**
 * ZzFX - Zuper Zmall Zound Zynth - v1.4.0 (Vendored Micro Edition, lazy AudioContext wrapper)
 * MIT License - Copyright (c) 2019 Frank Force
 * Upstream: https://github.com/KilledByAPixel/ZzFX
 * Source file: ZzFXMicro.js (master commit ac5a4727a44e5506a12f7340087e0b889cfd69dc)
 * Source SHA-256: d06ce3af27882449069caa94f14eba556b785a1ff19f2b4573e875b3719bcf1c
 *
 * Local adaptations for zero-build ESM & headless Node safety:
 *  - Exported as ES module with zero top-level side effects.
 *  - Deferred AudioContext creation to lazy getAudioContext() / unlockAudioContext()
 *    (upstream instantiates `new AudioContext` eagerly at module scope).
 *  - Separated pure Float32Array sample synthesis (zzfxG) from Web Audio playback (zzfxP).
 *  - Guarded zero-volume delay & zero-length decay/release divisions against NaN/Infinity.
 *  - Lowered default master volume (zzfxV) from 0.3 to 0.25 for crisp, gentle UI feedback.
 */

export const ZZFX_SAMPLE_RATE = 44100;
export const ZZFX_DEFAULT_VOLUME = 0.25;

/** Live master volume scalar in [0, 1]. Update via setMasterVolume(). */
export let zzfxV = ZZFX_DEFAULT_VOLUME;

let cachedAudioContext = null;

/**
 * Return current master volume scalar in [0, 1].
 * @returns {number}
 */
export function getMasterVolume() {
  return zzfxV;
}

/**
 * Set master volume scalar, clamped to [0, 1]. Non-finite inputs are ignored.
 * @param {number} volume
 * @returns {number}
 */
export function setMasterVolume(volume) {
  const num = Number(volume);
  if (Number.isFinite(num)) {
    zzfxV = Math.max(0, Math.min(1, num));
  }
  return zzfxV;
}

/**
 * Lazily return the shared AudioContext, creating it only on first playback or unlock call.
 * Returns null cleanly in headless Node or when Web Audio is unavailable / blocked.
 * @returns {AudioContext | null}
 */
export function getAudioContext() {
  if (cachedAudioContext && cachedAudioContext.state !== 'closed') {
    return cachedAudioContext;
  }
  cachedAudioContext = null;

  const Ctor = globalThis?.AudioContext || globalThis?.webkitAudioContext;
  if (typeof Ctor !== 'function') {
    return null;
  }

  try {
    cachedAudioContext = new Ctor();
    return cachedAudioContext;
  } catch {
    cachedAudioContext = null;
    return null;
  }
}

/**
 * Lazily create AudioContext (if supported) and resume it when suspended.
 * Swallows synchronous errors and rejected resume() promises safely.
 * @returns {boolean} True when an AudioContext exists and is running or resuming.
 */
export function unlockAudioContext() {
  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
    try {
      const pending = ctx.resume();
      if (pending && typeof pending.catch === 'function') {
        pending.catch(() => {});
      }
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * Clear the cached AudioContext reference (intended for lifecycle cleanup and unit tests).
 */
export function resetAudioContext() {
  cachedAudioContext = null;
}

/**
 * Generate mono audio samples for a 21-parameter ZzFX v1.4.0 sound definition.
 * Pure math synthesis — never touches AudioContext and runs safely in headless Node.
 *
 * @param {number} [volume=1]
 * @param {number} [randomness=0.05]
 * @param {number} [frequency=220]
 * @param {number} [attack=0]
 * @param {number} [sustain=0]
 * @param {number} [release=0.1]
 * @param {number} [shape=0] 0=sin, 1=triangle, 2=saw, 3=tan, 4=noise, 5=square duty
 * @param {number} [shapeCurve=1]
 * @param {number} [slide=0]
 * @param {number} [deltaSlide=0]
 * @param {number} [pitchJump=0]
 * @param {number} [pitchJumpTime=0]
 * @param {number} [repeatTime=0]
 * @param {number} [noise=0]
 * @param {number} [modulation=0]
 * @param {number} [bitCrush=0]
 * @param {number} [delay=0]
 * @param {number} [sustainVolume=1]
 * @param {number} [decay=0]
 * @param {number} [tremolo=0]
 * @param {number} [filter=0] Negative = low-pass, positive = high-pass
 * @returns {Float32Array}
 */
export function zzfxG(
  volume = 1,
  randomness = 0.05,
  frequency = 220,
  attack = 0,
  sustain = 0,
  release = 0.1,
  shape = 0,
  shapeCurve = 1,
  slide = 0,
  deltaSlide = 0,
  pitchJump = 0,
  pitchJumpTime = 0,
  repeatTime = 0,
  noise = 0,
  modulation = 0,
  bitCrush = 0,
  delay = 0,
  sustainVolume = 1,
  decay = 0,
  tremolo = 0,
  filter = 0,
) {
  const sampleRate = ZZFX_SAMPLE_RATE;
  const PI2 = Math.PI * 2;
  const abs = Math.abs;
  const sign = (v) => (v < 0 ? -1 : 1);

  let startSlide = (slide *= (500 * PI2) / sampleRate / sampleRate);
  let startFrequency = (frequency *=
    ((1 + randomness * 2 * Math.random() - randomness) * PI2) / sampleRate);
  let modOffset = 0; // modulation offset
  let repeat = 0; // repeat offset
  let crush = 0; // bit crush offset
  let jump = 1; // pitch jump timer
  let t = 0; // sample time
  let i = 0; // sample index
  let s = 0; // sample value
  let f; // wave frequency

  // biquad LP/HP filter
  const quality = 2;
  const w = (PI2 * abs(filter) * 2) / sampleRate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / 2 / quality;
  const a0 = 1 + alpha;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  const b0 = (1 + sign(filter) * cos) / 2 / a0;
  const b1 = -(sign(filter) + cos) / a0;
  const b2 = b0;
  let x2 = 0;
  let x1 = 0;
  let y2 = 0;
  let y1 = 0;

  // scale by sample rate
  const minAttack = 9; // prevent pop if attack is 0
  attack = attack * sampleRate || minAttack;
  decay *= sampleRate;
  sustain *= sampleRate;
  release *= sampleRate;
  delay *= sampleRate;
  deltaSlide *= (500 * PI2) / sampleRate ** 3;
  modulation *= PI2 / sampleRate;
  pitchJump *= PI2 / sampleRate;
  pitchJumpTime *= sampleRate;
  repeatTime = (repeatTime * sampleRate) | 0;
  volume *= zzfxV;

  const rawLength = attack + decay + sustain + release + delay;
  const length = Number.isFinite(rawLength) && rawLength > 0 ? Math.floor(rawLength) : 0;
  const b = new Float32Array(length);

  if (length === 0 || !Number.isFinite(volume) || volume === 0) {
    return b;
  }

  // generate waveform
  for (; i < length; b[i++] = s * volume) {
    if (!(++crush % ((bitCrush * 100) | 0))) {
      s = shape
        ? shape > 1
          ? shape > 2
            ? shape > 3
              ? shape > 4
                ? ((t / PI2) % 1 < shapeCurve / 2 ? 1 : -1) // 5 square duty
                : Math.sin(t ** 3) // 4 noise
              : Math.max(Math.min(Math.tan(t), 1), -1) // 3 tan
            : 1 - ((((2 * t) / PI2) % 2) + 2) % 2 // 2 saw
          : 1 - 4 * abs(Math.round(t / PI2) - t / PI2) // 1 triangle
        : Math.sin(t); // 0 sin

      const env =
        i < attack
          ? i / attack
          : i < attack + decay
            ? (decay > 0 ? 1 - ((i - attack) / decay) * (1 - sustainVolume) : sustainVolume)
            : i < attack + decay + sustain
              ? sustainVolume
              : i < length - delay
                ? (release > 0 ? ((length - i - delay) / release) * sustainVolume : 0)
                : 0;

      s =
        (repeatTime ? 1 - tremolo + tremolo * Math.sin((PI2 * i) / repeatTime) : 1) *
        (shape > 4 ? s : sign(s) * abs(s) ** shapeCurve) *
        env;

      s = delay
        ? s / 2 +
          (delay > i
            ? 0
            : (i < length - delay ? 1 : (length - i) / delay) *
              (b[(i - delay) | 0] / 2 / volume))
        : s;

      if (filter) {
        s = y1 = b2 * x2 + b1 * (x2 = x1) + b0 * (x1 = s) - a2 * y2 - a1 * (y2 = y1);
      }
    }

    f = (frequency += slide += deltaSlide) * Math.cos(modulation * modOffset++);
    t += f + f * noise * (((i * i * PI2) % 2) - 1);

    if (jump && ++jump > pitchJumpTime) {
      frequency += pitchJump;
      startFrequency += pitchJump;
      jump = 0;
    }

    if (repeatTime && !(++repeat % repeatTime)) {
      frequency = startFrequency;
      slide = startSlide;
      jump ||= 1;
    }
  }

  return b;
}

/**
 * Play one or more generated sample channels through the lazy AudioContext.
 * Safely returns null when headless, unsupported, empty, or on Web Audio errors.
 *
 * @param {...(Float32Array | number[])} channels
 * @returns {AudioBufferSourceNode | null}
 */
export function zzfxP(...channels) {
  if (!channels.length || !channels[0]?.length) {
    return null;
  }

  const ctx = getAudioContext();
  if (!ctx) return null;

  try {
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      const pending = ctx.resume();
      if (pending && typeof pending.catch === 'function') {
        pending.catch(() => {});
      }
    }

    const channelCount = channels.length;
    const sampleLength = channels[0].length;
    const buffer = ctx.createBuffer(channelCount, sampleLength, ZZFX_SAMPLE_RATE);
    for (let c = 0; c < channelCount; c += 1) {
      const channelData = channels[c];
      if (!channelData?.length) continue;
      buffer.getChannelData(c).set(
        channelData.length > sampleLength ? channelData.slice(0, sampleLength) : channelData,
      );
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
    return source;
  } catch {
    return null;
  }
}

/**
 * Lazily generate and play a ZzFX v1.4.0 sound effect.
 * Returns null cleanly without synthesizing when Web Audio is unavailable.
 *
 * @param {...number} parameters
 * @returns {AudioBufferSourceNode | null}
 */
export function zzfx(...parameters) {
  if (!getAudioContext()) return null;
  return zzfxP(zzfxG(...parameters));
}
