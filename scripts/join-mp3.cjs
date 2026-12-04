const fs = require('fs')
const path = require('path')
const BR_V1_L3 = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]
const BR_V2_L3 = [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]
const SR_V1 = [44100,48000,32000]
const SR_V2 = [22050,24000,16000]
function frameLength(b, i) {
  if (b[i] !== 0xff || (b[i+1] & 0xe0) !== 0xe0) return 0
  const version = (b[i+1] >> 3) & 3
  const layer = (b[i+1] >> 1) & 3
  const brIndex = (b[i+2] >> 4) & 0xf
  const srIndex = (b[i+2] >> 2) & 3
  const padding = (b[i+2] >> 1) & 1
  if (version === 1 || layer !== 1 || brIndex === 0 || brIndex === 15 || srIndex === 3) return 0
  const v1 = version === 3
  const bitrate = (v1 ? BR_V1_L3 : BR_V2_L3)[brIndex] * 1000
  const sampleRate = (v1 ? SR_V1 : SR_V2)[srIndex]
  if (!bitrate || !sampleRate) return 0
  return Math.floor((v1 ? 144 : 72) * bitrate / sampleRate) + padding
}
function audioPayload(file) {
  const b = fs.readFileSync(file)
  let start = 0
  if (b.toString('latin1', 0, 3) === 'ID3') {
    const size = ((b[6] & 0x7f) << 21) | ((b[7] & 0x7f) << 14) | ((b[8] & 0x7f) << 7) | (b[9] & 0x7f)
    start = 10 + size + ((b[5] & 0x10) ? 10 : 0)
  }
  let end = b.length
  if (b.toString('latin1', end - 3, end) === 'TAG') end -= 128
  // Each generated clip starts with an Info/Xing header frame that describes
  // only that clip. Keeping those headers makes players stop after the first
  // clip, so remove one header frame before joining the audio frames.
  const first = frameLength(b, start)
  const head = b.toString('latin1', start, start + Math.min(first, 48))
  if (first > 0 && (head.includes('Info') || head.includes('Xing'))) start += first
  return b.subarray(start, end)
}
const [out, ...inputs] = process.argv.slice(2)
if (!out || inputs.length === 0) throw new Error('usage: node scripts/join-mp3.cjs out.mp3 in1.mp3 ...')
const parts = inputs.map(audioPayload)
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, Buffer.concat(parts))
console.log(`joined ${inputs.length} clips -> ${out} (${fs.statSync(out).size} bytes)`)
