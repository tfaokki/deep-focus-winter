/**
 * Ambient & Notification Web Audio Engine
 *
 * All ambient soundscapes are synthesized locally in real time using the
 * Web Audio API (filtered noise generators, resonant filters, and slow LFOs)
 * so they play reliably offline with zero external audio dependencies.
 * The UI explicitly labels these as "Synthesized Ambience (Web Audio)".
 */

export const AMBIENT_SOUNDS = [
  {
    id: 'rain',
    label: 'Rain',
    subtitle: 'Steady rain on window glass',
    icon: 'CloudRain'
  },
  {
    id: 'fireplace',
    label: 'Fireplace',
    subtitle: 'Warm hearth & soft embers',
    icon: 'Flame'
  },
  {
    id: 'winter-wind',
    label: 'Winter Wind',
    subtitle: 'Quiet evening breeze outside',
    icon: 'Wind'
  },
  {
    id: 'coffee-shop',
    label: 'Coffee Shop',
    subtitle: 'Distant muted study room',
    icon: 'Coffee'
  },
  {
    id: 'forest',
    label: 'Forest',
    subtitle: 'Snow-laden evergreen canopy',
    icon: 'Trees'
  },
  {
    id: 'snowstorm',
    label: 'Snowstorm',
    subtitle: 'Deep midnight winter snowfall',
    icon: 'CloudSnow'
  }
];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeNodes = [];
    this.activeTimers = [];
    this.currentSoundId = null;
    this.isPlaying = false;
    this.volume = 0.45;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  createNoiseBuffer(ctx, type = 'pink', durationSec = 4) {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel += 1) {
      const output = buffer.getChannelData(channel);
      if (type === 'white') {
        for (let i = 0; i < length; i += 1) {
          output[i] = Math.random() * 2 - 1;
        }
      } else if (type === 'brown') {
        let lastOut = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.2;
        }
      } else {
        // Pink noise (Paul Kellet's refined filter)
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }
      }
    }

    return buffer;
  }

  trackNode(node) {
    this.activeNodes.push(node);
    return node;
  }

  trackTimer(id) {
    this.activeTimers.push(id);
    return id;
  }

  clearActiveSound() {
    this.activeTimers.forEach((id) => window.clearInterval(id));
    this.activeTimers = [];

    this.activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') {
          node.stop();
        }
      } catch {
        // Ignore already stopped sources
      }
      try {
        node.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    });
    this.activeNodes = [];
  }

  buildSoundGraph(ctx, soundId, destination) {
    const startNoiseLoop = (type, duration = 4) => {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, type, duration);
      source.loop = true;
      source.start();
      return this.trackNode(source);
    };

    if (soundId === 'rain') {
      const pink = startNoiseLoop('pink', 5);
      const lowpass = this.trackNode(ctx.createBiquadFilter());
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1850;
      lowpass.Q.value = 0.7;

      const highpass = this.trackNode(ctx.createBiquadFilter());
      highpass.type = 'highpass';
      highpass.frequency.value = 260;

      const rainGain = this.trackNode(ctx.createGain());
      rainGain.gain.value = 0.65;

      pink.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(rainGain);
      rainGain.connect(destination);

      // Gentle patter layer
      const white = startNoiseLoop('white', 3);
      const band = this.trackNode(ctx.createBiquadFilter());
      band.type = 'bandpass';
      band.frequency.value = 3200;
      band.Q.value = 1.2;

      const patterGain = this.trackNode(ctx.createGain());
      patterGain.gain.value = 0.06;

      white.connect(band);
      band.connect(patterGain);
      patterGain.connect(destination);
      return;
    }

    if (soundId === 'fireplace') {
      const brown = startNoiseLoop('brown', 5);
      const lowpass = this.trackNode(ctx.createBiquadFilter());
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 340;

      const hearthGain = this.trackNode(ctx.createGain());
      hearthGain.gain.value = 0.78;

      // Subtle flame flicker LFO
      const lfo = this.trackNode(ctx.createOscillator());
      lfo.type = 'sine';
      lfo.frequency.value = 0.45;
      const lfoGain = this.trackNode(ctx.createGain());
      lfoGain.gain.value = 65;
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);
      lfo.start();

      brown.connect(lowpass);
      lowpass.connect(hearthGain);
      hearthGain.connect(destination);

      // Warm ember crackles via short filtered impulses
      const crackleBus = this.trackNode(ctx.createGain());
      crackleBus.gain.value = 0.32;
      crackleBus.connect(destination);

      const timerId = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.currentSoundId !== 'fireplace') return;
        if (Math.random() > 0.58) return;

        const now = ctx.currentTime;
        const burstLen = Math.floor(ctx.sampleRate * (0.015 + Math.random() * 0.025));
        const burstBuf = ctx.createBuffer(1, burstLen, ctx.sampleRate);
        const data = burstBuf.getChannelData(0);
        for (let i = 0; i < burstLen; i += 1) {
          const env = Math.pow(1 - i / burstLen, 2.2);
          data[i] = (Math.random() * 2 - 1) * env;
        }

        const src = ctx.createBufferSource();
        src.buffer = burstBuf;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1400 + Math.random() * 2400;
        filter.Q.value = 2.4;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18 + Math.random() * 0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(crackleBus);
        src.start(now);
      }, 240);

      this.trackTimer(timerId);
      return;
    }

    if (soundId === 'winter-wind') {
      const pink = startNoiseLoop('pink', 6);
      const band = this.trackNode(ctx.createBiquadFilter());
      band.type = 'bandpass';
      band.frequency.value = 420;
      band.Q.value = 3.2;

      const lfo = this.trackNode(ctx.createOscillator());
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoDepth = this.trackNode(ctx.createGain());
      lfoDepth.gain.value = 185;
      lfo.connect(lfoDepth);
      lfoDepth.connect(band.frequency);
      lfo.start();

      const windGain = this.trackNode(ctx.createGain());
      windGain.gain.value = 0.72;

      pink.connect(band);
      band.connect(windGain);
      windGain.connect(destination);

      // Soft low undertone
      const brown = startNoiseLoop('brown', 5);
      const low = this.trackNode(ctx.createBiquadFilter());
      low.type = 'lowpass';
      low.frequency.value = 210;
      const lowGain = this.trackNode(ctx.createGain());
      lowGain.gain.value = 0.3;
      brown.connect(low);
      low.connect(lowGain);
      lowGain.connect(destination);
      return;
    }

    if (soundId === 'coffee-shop') {
      // Muffled warm room tone
      const brown = startNoiseLoop('brown', 6);
      const roomFilter = this.trackNode(ctx.createBiquadFilter());
      roomFilter.type = 'bandpass';
      roomFilter.frequency.value = 320;
      roomFilter.Q.value = 0.85;

      const roomGain = this.trackNode(ctx.createGain());
      roomGain.gain.value = 0.58;

      brown.connect(roomFilter);
      roomFilter.connect(roomGain);
      roomGain.connect(destination);

      // Soft distant murmur texture
      const pink = startNoiseLoop('pink', 5);
      const murmurFilter = this.trackNode(ctx.createBiquadFilter());
      murmurFilter.type = 'bandpass';
      murmurFilter.frequency.value = 780;
      murmurFilter.Q.value = 1.6;

      const lfo = this.trackNode(ctx.createOscillator());
      lfo.type = 'sine';
      lfo.frequency.value = 0.28;
      const lfoGain = this.trackNode(ctx.createGain());
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(murmurFilter.frequency);
      lfo.start();

      const murmurGain = this.trackNode(ctx.createGain());
      murmurGain.gain.value = 0.22;

      pink.connect(murmurFilter);
      murmurFilter.connect(murmurGain);
      murmurGain.connect(destination);

      // Very occasional soft ceramic cup chime
      const cupBus = this.trackNode(ctx.createGain());
      cupBus.gain.value = 0.06;
      cupBus.connect(destination);

      const timerId = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.currentSoundId !== 'coffee-shop') return;
        if (Math.random() > 0.22) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 1900 + Math.random() * 650;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.28, now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
        osc.connect(g);
        g.connect(cupBus);
        osc.start(now);
        osc.stop(now + 0.16);
      }, 1800);

      this.trackTimer(timerId);
      return;
    }

    if (soundId === 'forest') {
      const pink = startNoiseLoop('pink', 6);
      const canopy = this.trackNode(ctx.createBiquadFilter());
      canopy.type = 'bandpass';
      canopy.frequency.value = 680;
      canopy.Q.value = 1.1;

      const swell = this.trackNode(ctx.createOscillator());
      swell.type = 'sine';
      swell.frequency.value = 0.09;
      const swellDepth = this.trackNode(ctx.createGain());
      swellDepth.gain.value = 240;
      swell.connect(swellDepth);
      swellDepth.connect(canopy.frequency);
      swell.start();

      const canopyGain = this.trackNode(ctx.createGain());
      canopyGain.gain.value = 0.5;

      pink.connect(canopy);
      canopy.connect(canopyGain);
      canopyGain.connect(destination);

      const brown = startNoiseLoop('brown', 5);
      const earth = this.trackNode(ctx.createBiquadFilter());
      earth.type = 'lowpass';
      earth.frequency.value = 180;
      const earthGain = this.trackNode(ctx.createGain());
      earthGain.gain.value = 0.35;
      brown.connect(earth);
      earth.connect(earthGain);
      earthGain.connect(destination);
      return;
    }

    // snowstorm
    const brown = startNoiseLoop('brown', 6);
    const galeLow = this.trackNode(ctx.createBiquadFilter());
    galeLow.type = 'lowpass';
    galeLow.frequency.value = 390;

    const galeLfo = this.trackNode(ctx.createOscillator());
    galeLfo.type = 'sine';
    galeLfo.frequency.value = 0.11;
    const galeDepth = this.trackNode(ctx.createGain());
    galeDepth.gain.value = 140;
    galeLfo.connect(galeDepth);
    galeDepth.connect(galeLow.frequency);
    galeLfo.start();

    const galeGain = this.trackNode(ctx.createGain());
    galeGain.gain.value = 0.62;

    brown.connect(galeLow);
    galeLow.connect(galeGain);
    galeGain.connect(destination);

    const pink = startNoiseLoop('pink', 5);
    const drift = this.trackNode(ctx.createBiquadFilter());
    drift.type = 'bandpass';
    drift.frequency.value = 1150;
    drift.Q.value = 1.8;

    const driftGain = this.trackNode(ctx.createGain());
    driftGain.gain.value = 0.34;

    pink.connect(drift);
    drift.connect(driftGain);
    driftGain.connect(destination);
  }

  play(soundId, volume = this.volume) {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.volume = Math.min(1, Math.max(0, Number(volume) || 0));
    this.clearActiveSound();

    this.currentSoundId = soundId;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.buildSoundGraph(ctx, soundId, this.masterGain);
    this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.55, now + 0.45);
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (!this.ctx || !this.masterGain) {
      this.clearActiveSound();
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);

    const soundIdAtStop = this.currentSoundId;
    window.setTimeout(() => {
      if (!this.isPlaying && this.currentSoundId === soundIdAtStop) {
        this.clearActiveSound();
      }
    }, 280);
  }

  setVolume(volume) {
    this.volume = Math.min(1, Math.max(0, Number(volume) || 0));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.55, now, 0.06);
    }
  }

  playCompletionChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Warm, muted acoustic fifth chime (D4 -> A4 -> D5)
    const notes = [
      { freq: 293.66, start: 0, dur: 1.5, amp: 0.12 },
      { freq: 440.0, start: 0.22, dur: 1.7, amp: 0.11 },
      { freq: 587.33, start: 0.48, dur: 2.0, amp: 0.09 }
    ];

    notes.forEach(({ freq, start, dur, amp }) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now + start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.18;

      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.linearRampToValueAtTime(amp, now + start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

      osc.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      overtone.start(now + start);
      osc.stop(now + start + dur + 0.05);
      overtone.stop(now + start + dur + 0.05);
    });
  }
}

export const audioEngine = new AudioEngine();
