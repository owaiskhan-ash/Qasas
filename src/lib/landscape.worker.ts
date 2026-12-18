import type { Sound } from './prefs'

// Generate one continuous stereo bed locally. Overlap the end with the
// preroll so the final sample leads into the first, even for filtered noise.
const rate = 16000
const seconds = 90
const overlap = rate
const frames = rate * seconds

function landscape(kind: Sound) {
  const buffer = [new Float32Array(frames), new Float32Array(frames)]
  const rain = kind === 'rain'
  const envelope = new Float32Array((seconds + 1) * 100 + 1)
  for (let i = 0; i < envelope.length; i++) {
    const t = i / 100
    const swell = Math.sin(.74*t + .55*Math.sin(.58*t)) + .34*Math.sin(1.52*t)
    if (kind === 'thunder') {
      const t0 = (t + 4) % 17.7
      envelope[i] = Math.min(1, t0 * 3) * Math.exp(-t0 * .48) * (1 + .18 * Math.sin(12*t))
    } else if (kind === 'desert' || kind === 'forest') {
      envelope[i] = .62 + .22*Math.sin(.4*t) + .12*Math.cos(1.53*t)
    } else envelope[i] = rain ? .65 + .09*Math.sin(.54*t) : .55 + .32*swell
  }
  for (let side = 0; side < 2; side++) {
    const data = buffer[side]
    let bass = 0, soft = 0, rumble = 0
    let crackle = 0, wind = 0, previous = 0
    for (let i = 0; i < frames + overlap; i++) {
      const white = Math.random()*2 - 1
      bass += .063*(white - bass)
      soft += .46*(white - soft)
      rumble += .016*(bass - rumble)
      const j = Math.floor(i/160)
      const level = envelope[j] + (envelope[j+1]-envelope[j])*(i/160-j)
      let sample = 0
      switch (kind) {
        case 'rain': sample = (.55*soft + .72*bass)*level; break
        case 'waves': sample = (1.65*(bass-rumble) + .44*soft*level)*level; break
        case 'desert': {
          // A slowly moving resonant band over low wind.
          const next = (1.973 - .025*level)*wind - .991*previous + .003*white
          previous = wind
          wind = next
          sample = level*(1.8*rumble + .45*bass + wind)
          break
        }
        case 'fire':
          crackle = white > .999 ? .24 + Math.random()*.58 : crackle*.987
          sample = 1.5*rumble + .28*bass + crackle*(white - bass)
          break
        case 'forest': sample = level*(.34*soft + .5*bass); break
        case 'thunder': sample = .09*soft + rumble*(.55 + 4.6*level) + bass*level*.45; break
        case 'night': sample = .14*soft + .55*rumble; break
      }
      if (i < overlap) data[frames-overlap+i] = sample * (i/overlap)
      else if (i < frames) data[i-overlap] = sample
      else data[i-overlap] += sample * (1-(i-frames)/overlap)
    }
    if (kind === 'forest' || kind === 'night') {
      const bird = kind === 'forest'
      const length = bird ? 3800 : 960
      for (let start = rate; start < frames - rate; start += Math.floor(rate*(1+Math.random()*4))) {
        const tone = bird ? .48 + Math.random()*.45 : 1.45 + Math.random()*.12
        for (let n = 0; n < (bird ? 2 : 5); n++) {
          const offset = start + Math.floor(n*length*1.35)
          for (let j = 0; j < length; j++) {
            const phase = j*tone + (bird ? .000052*j*j + 8*Math.sin(j/360) : 0)
            data[offset+j] += (bird ? .049 : .021)*Math.sin(phase)*Math.sin(Math.PI*j/length)**2
          }
        }
      }
    }
    if (rain) {
      // Scattered close drops over the distant shower.
      for (let i = 0; i < seconds*46; i++) {
        const start = Math.floor(Math.random()*(frames-640))
        const tone = .24 + Math.random()*.95
        const amplitude = Math.random()**3 * .32
        for (let j=0; j<640; j++) {
          data[start+j] += amplitude * Math.sin(j*tone + .00017*j*j) * Math.exp(-j/85) * Math.min(1,j/12)
        }
      }
    }
  }
  return buffer
}


self.onmessage = ({data}: MessageEvent<Sound>) => {
  const channels = landscape(data)
  self.postMessage({channels, rate}, {transfer: channels.map(c => c.buffer)})
}
