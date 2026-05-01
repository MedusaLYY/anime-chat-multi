let audioContext = null

function ensureContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume()
  }
  return audioContext
}

export class AudioAnalyzer {
  constructor() {
    this.context = null
    this.analyser = null
    this.source = null
    this.animationId = null
    this.smoothedVolume = 0
  }

  connectAudioElement(audio) {
    this.disconnect()

    this.context = ensureContext()
    this.analyser = this.context.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.4

    this.source = this.context.createMediaElementSource(audio)
    this.source.connect(this.analyser)
    this.analyser.connect(this.context.destination)
  }

  getVolume() {
    if (!this.analyser) return 0

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount)
    this.analyser.getByteFrequencyData(dataArray)

    let sum = 0
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i]
    }
    const average = sum / dataArray.length / 255
    const amplified = Math.min(average * 2.5, 1)

    this.smoothedVolume = this.smoothedVolume * 0.6 + amplified * 0.4
    return this.smoothedVolume
  }

  disconnect() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }

    if (this.source) {
      try { this.source.disconnect() } catch {}
      this.source = null
    }

    if (this.analyser) {
      try { this.analyser.disconnect() } catch {}
      this.analyser = null
    }

    this.smoothedVolume = 0
  }
}

export function initAudioOnUserGesture() {
  const handler = () => {
    ensureContext()
    document.removeEventListener('click', handler)
    document.removeEventListener('keydown', handler)
  }
  document.addEventListener('click', handler, { once: true })
  document.addEventListener('keydown', handler, { once: true })
}
