/** Prepare PCM for the shared media element without changing the offline MP3. */
export async function decodeOpening(url: string): Promise<Blob> {
  const bytes = await (await fetch(url)).arrayBuffer()
  const audio = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(bytes)
  const {length, sampleRate, numberOfChannels: count} = audio
  const channels = Array.from({length:count}, (_, i) => audio.getChannelData(i))
  const stride = 2 * count
  const size = length * stride
  const wav = new DataView(new ArrayBuffer(44 + size))
  const tag = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++) wav.setUint8(at+i, text.charCodeAt(i))
  }
  tag(0, 'RIFF')
  wav.setUint32(4, size + 36, true)
  tag(8, 'WAVEfmt ')
  wav.setUint32(16, 16, true)
  wav.setUint16(20, 1, true)
  wav.setUint16(22, count, true)
  wav.setUint32(24, sampleRate, true)
  wav.setUint32(28, sampleRate * stride, true)
  wav.setUint16(32, stride, true)
  wav.setUint16(34, 16, true)
  tag(36, 'data')
  wav.setUint32(40, size, true)
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < count; c++) {
      const value = Math.min(1, Math.max(-1, channels[c][i]))
      wav.setInt16(44 + i * stride + c*2, Math.round(value * 32767), true)
    }
  }
  return new Blob([wav.buffer], {type:'audio/wav'})
}
