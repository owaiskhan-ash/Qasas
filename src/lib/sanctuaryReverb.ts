/**
 * Real-time Web Audio sanctuary reverb & stereo earphone enhancer.
 *
 * Keeps the dry narration voice dead-center so mono phone speakers never suffer
 * comb-filtering, while wrapping subtle decorrelated Left/Right room warmth
 * around earphones. Because it runs live, toggling Echo or Stereo in Settings
 * takes effect immediately without extra audio files or playback interruption.
 */

type Matrix = {
  analyser: AnalyserNode
  body: BiquadFilterNode
  presence: BiquadFilterNode
  compressor: DynamicsCompressorNode
  ctx: AudioContext
  dryGain: GainNode
  /** Low shelf on the dry voice, lifted while a quoted line is spoken. */
  dryShelf: BiquadFilterNode
  echoGain: GainNode
  airGain: GainNode
  /** The hall send, opened only while a quoted line is spoken. */
  hallGain: GainNode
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

function buildIrChannel(
  sr: number,
  duration: number,
  includeTail: boolean,
  taps: [number, number][],
  seed: number,
  tauSeconds = 0.125,
) {
  const n = Math.max(1, Math.floor(sr * duration))
  const ch = new Float32Array(n)
  const rng = mulberry32(seed)

  for (const [sec, amp] of taps) {
    const idx = Math.floor(sec * sr)
    if (idx < n) ch[idx] += amp
  }

  if (includeTail) {
    const start = Math.floor(0.034 * sr)
    const tau = tauSeconds * sr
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

/**
 * The hall: a long, dark, diffuse tail that starts late and carries no early
 * taps, so the voice keeps its consonants while the words leave the room.
 * The tail is built from noise through a low-pass, because a long tail of
 * bright noise sounds like hiss, not like a hall.
 */
function createHallIrBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sr = ctx.sampleRate
  const n = Math.max(1, Math.floor(sr * duration))
  const buf = ctx.createBuffer(2, n, sr)
  const make = (seed: number) => {
    const ch = new Float32Array(n)
    const rng = mulberry32(seed)
    const pre = Math.floor(0.045 * sr)
    const tau = 0.62 * sr
    for (let i = pre; i < n; i++) {
      const t = i - pre
      const env = Math.exp(-t / tau) * (1 - Math.exp(-t / (0.05 * sr)))
      ch[i] = (rng() + rng() + rng() - 1.5) * 0.5 * env
    }
    const alpha = Math.exp((-2 * Math.PI * 1500) / sr)
    for (let pass = 0; pass < 2; pass++) {
      let prev = 0
      for (let i = 0; i < n; i++) {
        prev = (1 - alpha) * ch[i] + alpha * prev
        ch[i] = prev
      }
    }
    const fade = Math.max(1, Math.floor(n * 0.25))
    for (let k = 0; k < fade; k++) ch[n - 1 - k] *= k / fade
    let energy = 0
    for (let i = 0; i < n; i++) energy += ch[i] * ch[i]
    const scale = 1 / (Math.sqrt(energy) || 1)
    for (let i = 0; i < n; i++) ch[i] *= scale
    return ch
  }
  buf.copyToChannel(make(303), 0)
  buf.copyToChannel(make(404), 1)
  return buf
}

class SanctuaryAudioGraph {
  private graph: Matrix | null = null
  private attached = new WeakSet<HTMLAudioElement>()
  private failed = false
  private echo = true
  private stereo = true
  private reverence: 0 | 1 | 2 = 1
  private quoting = false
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
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      const body = ctx.createBiquadFilter()
      body.type = 'lowshelf'
      body.frequency.value = 220
      const presence = ctx.createBiquadFilter()
      presence.type = 'peaking'
      presence.frequency.value = 3150
      presence.Q.value = .85
      const compressor = ctx.createDynamicsCompressor()
      compressor.ratio.value = 1
      compressor.threshold.value = 0
      compressor.knee.value = 12
      const source = ctx.createMediaElementSource(el).connect(analyser).connect(body).connect(presence).connect(compressor)

      const dryGain = ctx.createGain()
      dryGain.gain.value = 1

      // Flat (0 dB) except while a quoted line is spoken; see syncQuote().
      const dryShelf = ctx.createBiquadFilter()
      dryShelf.type = 'lowshelf'
      dryShelf.frequency.value = 150
      dryShelf.gain.value = 0

      const hallConvolver = ctx.createConvolver()
      hallConvolver.normalize = false
      hallConvolver.buffer = createHallIrBuffer(ctx, 2.8)

      const hallGain = ctx.createGain()
      hallGain.gain.value = 0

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

      source.connect(dryShelf)
      dryShelf.connect(dryGain)
      dryGain.connect(ctx.destination)

      source.connect(tailConvolver)
      tailConvolver.connect(echoGain)
      echoGain.connect(splitter)

      // Wire hallGain as a pre-convolver send so only quoted words enter the
      // hall: narration before a quote never leaks in when the send opens, and
      // the quote's own tail rings out cleanly without washing over the next line.
      source.connect(hallGain)
      hallGain.connect(hallConvolver)
      hallConvolver.connect(splitter)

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
      this.graph = { analyser, body, presence, compressor, ctx, dryGain, dryShelf, echoGain, airGain, hallGain, ll, rr, lr, rl }
      this.syncGains(true)
      this.syncQuote(true)
    } catch {
      this.failed = true
    }
  }

  get analyser() { return this.graph?.analyser }

  voice(clarity: boolean, warmth: boolean, night: boolean) {
    if (!this.graph) return
    const { ctx, presence, body, compressor } = this.graph
    presence.gain.setTargetAtTime(clarity ? 3.5 : 0, ctx.currentTime, .04)
    body.gain.setTargetAtTime(warmth ? 3 : 0, ctx.currentTime, .04)
    compressor.threshold.setTargetAtTime(night ? -26 : 0, ctx.currentTime, .04)
    compressor.ratio.setTargetAtTime(night ? 3 : 1, ctx.currentTime, .04)
  }

  get context() { return this.graph?.ctx }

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

  /** Update echo, earphone stereo width & reverence level smoothly without clicks. */
  apply(echo: boolean, stereo: boolean, reverence: 0 | 1 | 2) {
    this.echo = echo
    this.stereo = stereo
    this.reverence = reverence
    this.syncGains(false)
    this.syncQuote(false)
  }

  /**
   * Open or close the hall for a quoted line. Call on every time update; it is
   * cheap and only touches the audio graph when the state actually changes.
   */
  setQuote(active: boolean) {
    if (active === this.quoting) return
    this.quoting = active
    this.syncQuote(false)
  }

  /**
   * Fade the dry voice out and back in over a few milliseconds, so a held
   * beat never ends on a click. The room keeps ringing through the silence.
   */
  hush(on: boolean) {
    if (!this.graph) return
    const { ctx, dryGain } = this.graph
    dryGain.gain.cancelScheduledValues(ctx.currentTime)
    dryGain.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, on ? 0.004 : 0.008)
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

  private syncQuote(immediate: boolean) {
    if (!this.graph) return
    const { ctx, hallGain, dryShelf } = this.graph
    const now = ctx.currentTime
    const open = this.quoting && this.reverence > 0
    // Off / Subtle / Full: hall send, then a little weight under the voice.
    // The hall's response is concentrated below 1.5 kHz, where the voice keeps
    // most of its energy, so it comes out louder than its send suggests.
    // Convolved against the first night's narration: 0.08 sits 14 dB under the
    // voice (the same depth as the sanctuary echo, but with a 2.8 s tail) and
    // 0.14 sits 9 dB under it.
    const send = this.reverence === 2 ? 0.14 : this.reverence === 1 ? 0.08 : 0
    const liftDb = this.reverence === 2 ? 3 : this.reverence === 1 ? 1.5 : 0
    const targetSend = open ? send : 0
    const targetLift = open ? liftDb : 0

    if (typeof hallGain.gain.cancelAndHoldAtTime === 'function') {
      hallGain.gain.cancelAndHoldAtTime(now)
      dryShelf.gain.cancelAndHoldAtTime(now)
    } else {
      hallGain.gain.cancelScheduledValues(now)
      dryShelf.gain.cancelScheduledValues(now)
    }
    if (immediate) {
      hallGain.gain.value = targetSend
      dryShelf.gain.value = targetLift
      return
    }
    // Because hallGain feeds the convolver input, open and close it briskly
    // inside the silence surrounding a quote (smooth enough to be click-free).
    // The 2.8 s convolver impulse itself carries the quote's natural tail.
    hallGain.gain.setTargetAtTime(targetSend, now, open ? 0.03 : 0.035)
    dryShelf.gain.setTargetAtTime(targetLift, now, open ? 0.07 : 0.12)
  }
}

export const sanctuary = new SanctuaryAudioGraph()
