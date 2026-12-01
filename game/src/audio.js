// Synthesized sound with WebAudio only: no files, no network.
// Short blips for gathering, eating, building and hits, plus a soft
// wind-and-birds loop by day that drops to a low drone at night.

export class SoundBank {
  constructor() { this.ctx = null; this.master = null; this.ambientTimer = 0; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  gather() { this.tone(320, 0.09, 'triangle', 0.4, 210); }
  eat() { this.tone(520, 0.12, 'sine', 0.4, 700); }
  build() { this.tone(180, 0.14, 'square', 0.25, 120); setTimeout(() => this.tone(240, 0.12, 'square', 0.22, 150), 70); }
  swing() { this.tone(700, 0.08, 'sawtooth', 0.12, 180); }
  hit() { this.tone(140, 0.16, 'sawtooth', 0.35, 70); }
  denied() { this.tone(160, 0.12, 'square', 0.2); }
  dawn() { this.tone(440, 0.3, 'sine', 0.3, 660); }
  update(dt, night) {
    if (!this.ctx) return;
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0) {
      this.ambientTimer = night ? 3.5 : 2.2;
      if (night) this.tone(82, 1.6, 'sine', 0.12, 76);
      else this.tone(880 + Math.random() * 320, 0.18, 'sine', 0.06, 990);
    }
  }
}
