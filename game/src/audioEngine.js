export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientStarted = false;
    this.masterGain = null;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.28;
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.ambientStarted) {
      this.startHarborAmbience();
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.28, this.ctx.currentTime, 0.05);
    }
  }

  startHarborAmbience() {
    if (!this.ctx || !this.masterGain || this.ambientStarted) return;
    this.ambientStarted = true;
    try {
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 1.4;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.14;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start();
    } catch {
      // Safe fallback when audio hardware is absent
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.2, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playUiClick() {
    this.playTone(540, 0.07, 'triangle', 0.12);
  }

  playFootstep() {
    this.playTone(118 + Math.random() * 28, 0.06, 'triangle', 0.09);
  }

  playRoomStep() {
    this.playTone(196, 0.14, 'sine', 0.12, 0);
    this.playTone(247, 0.18, 'sine', 0.1, 0.08);
  }

  playLatchFail() {
    this.playTone(165, 0.12, 'sawtooth', 0.09, 0);
    this.playTone(142, 0.14, 'sawtooth', 0.08, 0.09);
  }

  playLatchUnlock() {
    this.playTone(392, 0.11, 'triangle', 0.16, 0);
    this.playTone(587.3, 0.22, 'triangle', 0.18, 0.09);
  }

  playBronzeHum() {
    this.playTone(196, 0.9, 'sine', 0.16, 0);
    this.playTone(294, 0.85, 'triangle', 0.09, 0.02);
  }

  playWrongChime(freq) {
    this.playTone(freq, 0.32, 'sawtooth', 0.11, 0);
    this.playTone(freq * 0.92, 0.34, 'triangle', 0.09, 0.06);
  }

  playFifthChord() {
    this.playTone(261.63, 1.15, 'sine', 0.2, 0);
    this.playTone(392.0, 1.2, 'sine', 0.18, 0.06);
    this.playTone(523.25, 0.9, 'triangle', 0.1, 0.12);
  }

  playPrismIgnite() {
    this.playTone(523.25, 0.45, 'sine', 0.14, 0);
    this.playTone(659.25, 0.55, 'sine', 0.14, 0.07);
    this.playTone(783.99, 0.8, 'triangle', 0.13, 0.14);
  }

  playGreatTideBell() {
    this.playTone(130.81, 2.4, 'sine', 0.3, 0);
    this.playTone(196.0, 2.2, 'sine', 0.24, 0.02);
    this.playTone(261.63, 1.9, 'triangle', 0.16, 0.04);
    this.playTone(392.0, 1.6, 'sine', 0.12, 0.07);
  }
}
