// audio.js — one job: every sound in the game, synthesised with WebAudio.
// No audio files exist: clicks, pickups, pours, the crank, the storm and the
// win arpeggio are all oscillators and filtered noise buffers made in code.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.stormNodes = null;
  }

  // Must be called from a user gesture at least once; afterwards it is safe
  // to call from anywhere (screenshots run without a gesture and stay silent).
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, dur, type, vol, when = 0) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, filterFreq, vol, when = 0) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // Looping storm rumble, started once play begins and stopped on win.
  startStorm() {
    if (!this.ctx || this.stormNodes) return;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
    this.stormNodes = { src, gain };
  }

  stopStorm() {
    if (!this.stormNodes) return;
    try { this.stormNodes.src.stop(); } catch { /* already stopped */ }
    this.stormNodes = null;
  }

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'click': this.tone(660, 0.07, 'sine', 0.15); break;
      case 'talk': this.tone(440, 0.09, 'triangle', 0.12); this.tone(554, 0.09, 'triangle', 0.1, 0.08); break;
      case 'pickup':
        this.tone(523, 0.12, 'sine', 0.18);
        this.tone(659, 0.12, 'sine', 0.18, 0.09);
        this.tone(784, 0.18, 'sine', 0.18, 0.18);
        break;
      case 'pour': this.noise(0.5, 900, 0.12); break;
      case 'page': this.noise(0.15, 2400, 0.1); break;
      case 'locked': this.tone(180, 0.12, 'square', 0.1); this.tone(150, 0.15, 'square', 0.1, 0.1); break;
      case 'unlock': this.tone(880, 0.08, 'square', 0.12); this.tone(1174, 0.16, 'square', 0.12, 0.08); break;
      case 'clank': this.tone(220, 0.2, 'square', 0.14); this.noise(0.12, 1200, 0.1); break;
      case 'ignite': this.noise(0.35, 3200, 0.16); this.tone(1046, 0.3, 'sine', 0.14, 0.1); break;
      case 'radio': this.noise(0.4, 1800, 0.06); this.tone(980, 0.1, 'sine', 0.07, 0.05); break;
      case 'steps': this.noise(0.09, 500, 0.14); this.noise(0.09, 500, 0.14, 0.22); break;
      case 'storm': this.noise(0.8, 400, 0.16); break;
      case 'gull': this.tone(1200, 0.12, 'sine', 0.08); this.tone(900, 0.14, 'sine', 0.08, 0.12); break;
      case 'win':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.16, i * 0.12));
        this.stopStorm();
        break;
      default: this.tone(660, 0.07, 'sine', 0.12); break;
    }
  }
}
