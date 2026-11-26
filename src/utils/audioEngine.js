// =============================================================================
// LIGHTER DAYS 2.0 — WEB AUDIO ENGINE (Tactile Page Rustle & Gentle Pause Audio)
// Strictly user-initiated; never plays sound unexpectedly; cleans up cleanly.
// =============================================================================

class JournalAudioEngine {
  constructor() {
    this.ctx = null;
    this.ambientNodes = null;
    this.ambientGain = null;
    this.ambientVolume = 0.35;
    this.isMuted = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Subtle physical paper leaf turn sound synthesized via filtered pink/white noise
  playPageTurn() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const duration = 0.17;
      const sampleRate = ctx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < frameCount; i += 1) {
        const t = i / frameCount;
        // Soft asymmetric envelope mimicking paper sliding & settling
        const envelope = Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.35 * t);
        data[i] = (Math.random() * 2 - 1) * envelope * 0.22;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1450, ctx.currentTime);
      bandpass.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + duration);
      bandpass.Q.value = 0.9;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      noise.stop(ctx.currentTime + duration);
    } catch (_err) {
      // Ignore Web Audio errors on restricted devices
    }
  }

  // Soft harmonic cue for breathing phase transitions (optional, gentle)
  playBreathCue(frequency = 396) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      const effectiveVol = Math.max(0.01, this.ambientVolume * 0.12);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(effectiveVol, ctx.currentTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.15);
    } catch (_err) {
      // Ignore audio errors
    }
  }

  startAmbient(volume = 0.35) {
    this.ambientVolume = Math.max(0, Math.min(1, Number(volume) || 0.35));
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (this.ambientNodes) {
      this.setAmbientVolume(this.ambientVolume);
      return true;
    }

    try {
      const masterGain = ctx.createGain();
      const target = this.isMuted ? 0.0001 : Math.max(0.001, this.ambientVolume * 0.14);
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.2);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(420, ctx.currentTime);

      // Warm open fifth acoustic pad (C3 + G3 + E4 very soft)
      const freqs = [130.81, 196.0, 329.63];
      const oscillators = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 2 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 2 ? 0.18 : 0.42, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(lowpass);
        osc.start();
        return osc;
      });

      // Subtle warm room air noise
      const airLen = ctx.sampleRate * 2;
      const airBuf = ctx.createBuffer(1, airLen, ctx.sampleRate);
      const airData = airBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < airLen; i += 1) {
        const white = Math.random() * 2 - 1;
        airData[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = airData[i];
      }
      const airSource = ctx.createBufferSource();
      airSource.buffer = airBuf;
      airSource.loop = true;
      const airGain = ctx.createGain();
      airGain.gain.setValueAtTime(0.18, ctx.currentTime);
      airSource.connect(airGain);
      airGain.connect(lowpass);
      airSource.start();

      lowpass.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ambientGain = masterGain;
      this.ambientNodes = { oscillators, airSource, lowpass, masterGain };
      return true;
    } catch (_err) {
      return false;
    }
  }

  setAmbientVolume(volume) {
    this.ambientVolume = Math.max(0, Math.min(1, Number(volume) || 0));
    if (this.ambientGain && this.ctx) {
      const target = this.isMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.14);
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    }
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (this.ambientGain && this.ctx) {
      const target = this.isMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.14);
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
  }

  stopAmbient() {
    if (!this.ambientNodes) return;
    const { oscillators, airSource, masterGain } = this.ambientNodes;
    try {
      if (this.ctx && masterGain) {
        masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      }
      setTimeout(() => {
        oscillators.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch (_e) {}
        });
        try {
          airSource.stop();
          airSource.disconnect();
        } catch (_e) {}
      }, 220);
    } catch (_err) {}
    this.ambientNodes = null;
    this.ambientGain = null;
  }

  dispose() {
    this.stopAmbient();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (_e) {}
      this.ctx = null;
    }
  }
}

export const audioEngine = new JournalAudioEngine();
