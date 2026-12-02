/**
 * Real-time Web Audio sanctuary reverb & stereo earphone enhancer.
 *
 * Keeps the dry narration voice dead-center so mono phone speakers never suffer
 * comb-filtering, while wrapping subtle decorrelated Left/Right room warmth
 * around earphones. Because it runs live, toggling Echo or Stereo in Settings
 * takes effect immediately without extra audio files or playback interruption.
 */

type Matrix = {
  ctx: AudioContext
  dryGain: GainNode
  echoGain: GainNode
  airGain: GainNode
  ll: GainNode
  rr: GainNode
  lr: GainNode
  rl: GainNode
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildIrChannel(sr: number, duration: number, includeTail: boolean, taps: [number, number][], seed: number) {
  const n = Math.max(1, Math.floor(sr * duration))
  const ch = new Float32Array(n)
  const rng = mulberry32(seed)

  for (const [sec, amp] of taps) {
    const idx = Math.floor(sec * sr)
    if (idx < n) ch[idx] += amp
  }

  if (includeTail) {
    const start = Math.floor(0.034 * sr)
    const tau = 0.125 * sr
    for (let i = start; i < n; i++) {
      const env = Math.exp(-(i - start) / tau)
      if (rng() < 0.36) {
        // Approximate Gaussian velvet pulse via Irwin-Hall (sum of 3 uniforms)
        const g = (rng() + rng() + rng() - 1.5) * 0.45
        ch[i] += g * env
      }
    }
  }

  // Warm band-shaping: 2-pass low-pass (~2.35 kHz) + 1-pole high-pass (~190 Hz)
  const alphaLp = Math.exp((-2 * Math.PI * 2350) / sr)
  for (let pass = 0; pass < 2; pass++) {
    let prev = 0
    for (let i = 0; i < n; i++) {
      prev = (1 - alphaLp) * ch[i] + alphaLp * prev
      ch[i] = prev
    }
  }

  const alphaHp = Math.exp((-2 * Math.PI * 190) / sr)
  let prevIn = 0
  let prevOut = 0
  for (let i = 0; i < n; i++) {
    const out = alphaHp * (prevOut + ch[i] - prevIn)
    prevIn = ch[i]
    prevOut = out
    ch[i] = out
  }

  const fade = Math.max(1, Math.floor(n * 0.14))
  for (let k = 0; k < fade; k++) {
    ch[n - 1 - k] *= k / fade
  }

  let energy = 0
  for (let i = 0; i < n; i++) energy += ch[i] * ch[i]
  const scale = 1 / (Math.sqrt(energy) || 1)
  for (let i = 0; i < n; i++) ch[i] *= scale
  return ch
}

function createIrBuffer(ctx: AudioContext, duration: number, includeTail: boolean): AudioBuffer {
  const sr = ctx.sampleRate
  const n = Math.max(1, Math.floor(sr * duration))
  const buf = ctx.createBuffer(2, n, sr)
  const left = buildIrChannel(
    sr,
    duration,
    includeTail,
    [
      [0.021, 0.28],
      [0.037, -0.21],
      [0.053, 0.16],
      [0.068, -0.11],
    ],
    101,
  )
  const right = buildIrChannel(
    sr,
    duration,
    includeTail,
    [
      [0.026, 0.26],
      [0.042, -0.2],
      [0.059, 0.15],
      [0.074, -0.11],
    ],
    202,
  )
  buf.copyToChannel(left, 0)
  buf.copyToChannel(right, 1)
  return buf
}

class SanctuaryAudioGraph {
  private graph: Matrix | null = null
  private attached = new WeakSet<HTMLAudioElement>()
  private failed = false
  private echo = true
  private stereo = true
  private activePlayback = false

  /** Attach an <audio> element once inside a user-initiated playback path. */
  ensure(el: HTMLAudioElement) {
    if (this.failed || this.attached.has(el)) return
    const Ctor =
      typeof window !== 'undefined'
        ? (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
        : undefined
    if (!Ctor) return

    try {
      const ctx = new Ctor()
      const source = ctx.createMediaElementSource(el)

      const dryGain = ctx.createGain()
      dryGain.gain.value = 1

      const tailConvolver = ctx.createConvolver()
      tailConvolver.normalize = false
      tailConvolver.buffer = createIrBuffer(ctx, 0.85, true)

      const airConvolver = ctx.createConvolver()
      airConvolver.normalize = false
      airConvolver.buffer = createIrBuffer(ctx, 0.085, false)

      const echoGain = ctx.createGain()
      const airGain = ctx.createGain()

      const splitter = ctx.createChannelSplitter(2)
      const merger = ctx.createChannelMerger(2)
      const ll = ctx.createGain()
      const rr = ctx.createGain()
      const lr = ctx.createGain()
      const rl = ctx.createGain()

      source.connect(dryGain)
      dryGain.connect(ctx.destination)

      source.connect(tailConvolver)
      tailConvolver.connect(echoGain)
      echoGain.connect(splitter)

      source.connect(airConvolver)
      airConvolver.connect(airGain)
      airGain.connect(splitter)

      splitter.connect(ll, 0)
      splitter.connect(rl, 0)
      splitter.connect(lr, 1)
      splitter.connect(rr, 1)

      ll.connect(merger, 0, 0)
      lr.connect(merger, 0, 0)
      rr.connect(merger, 0, 1)
      rl.connect(merger, 0, 1)

      merger.connect(ctx.destination)

      ctx.addEventListener('statechange', () => {
        if (this.activePlayback && ctx.state === 'suspended') {
          void ctx.resume().catch(() => {})
        }
      })

      this.attached.add(el)
      this.graph = { ctx, dryGain, echoGain, airGain, ll, rr, lr, rl }
      this.syncGains(true)
    } catch {
      this.failed = true
    }
  }

  /** Resume the Web Audio context when playback begins or resumes. */
  async resume(playing: boolean) {
    this.activePlayback = playing
    if (!this.graph) return
    if (playing && this.graph.ctx.state === 'suspended') {
      try {
        await this.graph.ctx.resume()
      } catch {
        /* ignore */
      }
    }
  }

  /** Update echo & earphone stereo width smoothly without clicks. */
  apply(echo: boolean, stereo: boolean) {
    this.echo = echo
    this.stereo = stereo
    this.syncGains(false)
  }

  private syncGains(immediate: boolean) {
    if (!this.graph) return
    const { ctx, echoGain, airGain, ll, rr, lr, rl } = this.graph
    const now = ctx.currentTime
    const tau = 0.035

    // -19.2 dB wet relative to dry so sanctuary reverb stays warm & unnoticeable
    const targetEcho = this.echo ? 0.11 : 0
    // When echo is off but stereo is on, subtle 85ms early room air adds earphone depth
    const targetAir = !this.echo && this.stereo ? 0.055 : 0
    const direct = this.stereo ? 1.0 : 0.5
    const cross = this.stereo ? 0.0 : 0.5

    if (immediate) {
      echoGain.gain.value = targetEcho
      airGain.gain.value = targetAir
      ll.gain.value = direct
      rr.gain.value = direct
      lr.gain.value = cross
      rl.gain.value = cross
    } else {
      echoGain.gain.setTargetAtTime(targetEcho, now, tau)
      airGain.gain.setTargetAtTime(targetAir, now, tau)
      ll.gain.setTargetAtTime(direct, now, tau)
      rr.gain.setTargetAtTime(direct, now, tau)
      lr.gain.setTargetAtTime(cross, now, tau)
      rl.gain.setTargetAtTime(cross, now, tau)
    }
  }
}

export const sanctuary = new SanctuaryAudioGraph()
