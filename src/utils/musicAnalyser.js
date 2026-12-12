/**
 * Web Audio API AnalyserNode bridge for the global HTML5 <audio> music element.
 *
 * Note: System-level ALSA CAVA cannot directly capture browser audio streams;
 * this module provides genuine real-time FFT frequency analysis from the live
 * browser audio playback via AnalyserNode so CAVA-style bars and waveform
 * amplitude react strictly to actual audio output.
 */

class MusicAnalyser {
  constructor() {
    this.ctx = null;
    this.analyser = null;
    this.source = null;
    this.connectedElement = null;
    this.freqData = null;
    this.timeData = null;
  }

  attach(audioElement) {
    if (!audioElement) return false;
    if (this.connectedElement === audioElement && this.analyser) {
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (!this.analyser) {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.78;
        this.analyser.minDecibels = -88;
        this.analyser.maxDecibels = -18;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
        this.timeData = new Uint8Array(this.analyser.fftSize);
      }

      this.source = this.ctx.createMediaElementSource(audioElement);
      this.source.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.connectedElement = audioElement;
      return true;
    } catch {
      return Boolean(this.analyser);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Samples real FFT bins mapped logarithmically (CAVA-style perceptual spread)
   * into `barCount` normalized values in [0, 1].
   */
  getFrequencyBars(barCount = 28) {
    const out = new Float32Array(barCount);
    if (!this.analyser || !this.freqData) return out;

    this.analyser.getByteFrequencyData(this.freqData);
    const binCount = this.freqData.length;
    // Focus across the active musical frequency range (~60Hz - 5.5kHz) with
    // smooth CAVA-style interpolation so mellow instrumentals animate the full bar width
    const minBin = 1;
    const maxBin = Math.min(binCount - 1, Math.max(24, Math.floor(binCount * 0.34)));

    for (let i = 0; i < barCount; i += 1) {
      const frac = i / Math.max(1, barCount - 1);
      // Mild perceptual curve so bass and upper harmonics distribute evenly
      const exactBin = minBin + Math.pow(frac, 1.18) * (maxBin - minBin);
      const lowIdx = Math.floor(exactBin);
      const highIdx = Math.min(binCount - 1, lowIdx + 1);
      const blend = exactBin - lowIdx;

      const val =
        (this.freqData[lowIdx] * (1 - blend) + this.freqData[highIdx] * blend) / 255;

      // Subtle treble tilt compensation for warm acoustic/piano recordings
      const tilt = 0.88 + frac * 0.62;
      out[i] = Math.min(1, Math.pow(val * tilt, 0.85));
    }

    return out;
  }

  /**
   * Computes live normalized spectral energy [0, 1] for waveform amplitude modulation.
   */
  getEnergy() {
    if (!this.analyser || !this.freqData || !this.timeData) return 0;

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getByteTimeDomainData(this.timeData);

    // Weighted low-mid spectral average
    let freqSum = 0;
    const limit = Math.min(48, this.freqData.length);
    for (let i = 1; i < limit; i += 1) {
      freqSum += this.freqData[i];
    }
    const freqEnergy = freqSum / ((limit - 1) * 255);

    // Real time-domain RMS
    let rmsSum = 0;
    for (let i = 0; i < this.timeData.length; i += 1) {
      const centered = (this.timeData[i] - 128) / 128;
      rmsSum += centered * centered;
    }
    const rms = Math.sqrt(rmsSum / this.timeData.length);

    return Math.min(1, freqEnergy * 0.72 + rms * 1.35);
  }
}

export const musicAnalyser = new MusicAnalyser();
