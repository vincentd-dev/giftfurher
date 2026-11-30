class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freq, duration = 0.09, type = "sine", gainVal = 0.08, delay = 0) {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playHover() {
    this.tone(620, 0.04, "sine", 0.03);
  }

  playSelect() {
    this.tone(520, 0.07, "triangle", 0.08);
    this.tone(780, 0.09, "sine", 0.07, 0.045);
  }

  playNotify() {
    this.tone(660, 0.11, "sine", 0.09);
    this.tone(880, 0.14, "sine", 0.09, 0.09);
    this.tone(1100, 0.18, "triangle", 0.08, 0.18);
  }

  playUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, 0.16, "triangle", 0.09, idx * 0.07);
    });
  }

  playWhoosh() {
    this.tone(240, 0.22, "sawtooth", 0.05);
    this.tone(480, 0.18, "sine", 0.05, 0.06);
  }
}

export const sound = new SoundEngine();