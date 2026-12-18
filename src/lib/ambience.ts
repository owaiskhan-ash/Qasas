import type { Sound, Environment } from './prefs'

type Layer = { gain: GainNode; worker?: Worker; source?: AudioBufferSourceNode }
const active = new Map<Sound, Layer>()
let bus: GainNode | undefined
let cleanup: ReturnType<typeof setTimeout> | undefined
let meter: ReturnType<typeof setInterval> | undefined

export function sceneSound(text: string): Sound {
  if (/storm|thunder|lightning|flood/i.test(text)) return 'thunder'
  if (/rain|shower/i.test(text)) return 'rain'
  if (/river|shore|ocean|sea\b|waves|ship|boat/i.test(text)) return 'waves'
  if (/flame|fire|burning/i.test(text)) return 'fire'
  if (/tree|forest|garden|bird|orchard/i.test(text)) return 'forest'
  if (/sand|desert|caravan|wind|dune/i.test(text)) return 'desert'
  return 'night'
}

function retire(kind: Sound, layer: Layer, time: number) {
  active.delete(kind)
  layer.worker?.terminate()
  const src = layer.source
  if (!src) return
  layer.gain.gain.setTargetAtTime(0, time, .08)
  src.stop(time + .5)
  src.onended = () => { src.disconnect(); layer.gain.disconnect() }
}

// Build long loops off the UI thread. A slow or unavailable worker should
// never delay the voice, and a deselected sound must never start later.
function prepare(ctx: AudioContext, kind: Sound, output: GainNode) {
  const layer: Layer = { gain: ctx.createGain() }
  active.set(kind, layer)
  layer.gain.gain.value = 0
  try {
    const worker = new Worker(new URL('./landscape.worker.ts', import.meta.url), {type:'module'})
    layer.worker = worker
    worker.onerror = () => { if (active.get(kind) === layer) retire(kind, layer, ctx.currentTime) }
    worker.onmessage = ({data: {channels, rate}}) => {
      worker.terminate()
      layer.worker = undefined
      if (active.get(kind) !== layer) return
      const buffer = ctx.createBuffer(2, channels[0].length, rate)
      buffer.copyToChannel(channels[0], 0)
      buffer.copyToChannel(channels[1], 1)
      const source = ctx.createBufferSource()
      layer.source = source
      source.buffer = buffer
      source.loop = true
      source.connect(layer.gain).connect(output)
      source.start()
    }
    worker.postMessage(kind)
  } catch { active.delete(kind) }
  return layer
}

function duck(ctx: AudioContext, output: GainNode, voice?: AnalyserNode) {
  if (!voice) {
    if (meter) clearInterval(meter)
    meter = undefined
    output.gain.setTargetAtTime(1,ctx.currentTime,.3)
    return
  }
  if (meter) return
  const samples = new Float32Array(voice.fftSize)
  let lastVoice = -1
  meter = setInterval(() => {
    voice.getFloatTimeDomainData(samples)
    let sum = 0
    for (const v of samples) sum += v*v
    if (sum / samples.length > .00024) lastVoice = ctx.currentTime
    const speaking = ctx.currentTime - lastVoice < .32
    output.gain.setTargetAtTime(speaking ? .42 : 1,ctx.currentTime,speaking ? .045 : .45)
  }, 80)
}

export function mixEnvironment(ctx: AudioContext | undefined, layers: [Environment, number][],
  playing: boolean, voice?: AnalyserNode) {
  if (!ctx) return
  if (cleanup) clearTimeout(cleanup)
  const desired = new Map(layers)
  for (const [kind,layer] of active) {
    if (!desired.has(kind)) retire(kind,layer,ctx.currentTime)
  }
  for (const [kind,volume] of desired) {
    if (kind === 'off') continue
    if (!bus) {
      bus = ctx.createGain()
      bus.connect(ctx.destination)
    }
    const layer = active.get(kind) ?? (playing ? prepare(ctx,kind,bus) : undefined)
    layer?.gain.gain.setTargetAtTime(playing ? volume * .32 : 0,ctx.currentTime,playing ? .16 : .065)
  }
  if (bus) duck(ctx,bus,playing && active.size ? voice : undefined)
  if (!playing && active.size) cleanup = setTimeout(() => {
    for (const [kind,layer] of active) retire(kind,layer,ctx.currentTime)
  }, 1500)
}
