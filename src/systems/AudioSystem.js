class AudioSystemImpl {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgm = null;
  }

  startBgm(scene) {
    if (!scene?.sound || !scene.cache.audio.exists('bgm_rock')) return;
    if (!this.bgm || this.bgm.manager !== scene.sound) {
      this.bgm = scene.sound.add('bgm_rock', { loop: true, volume: 0.28 });
    }
    this.bgm.setMute(this.muted);
    if (!this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'square', volume = 0.12, slideTo = null) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, volume = 0.25, filterFreq = 900, slideTo = 250) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    if (slideTo) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  punch() {
    this.playNoise(0.09, 0.3, 1200, 340);
    this.playTone(185, 0.09, 'triangle', 0.28, 60);
  }

  punchCombo() {
    this.playNoise(0.14, 0.36, 1500, 260);
    this.playTone(150, 0.14, 'sawtooth', 0.3, 48);
  }

  hit() {
    this.playNoise(0.11, 0.34, 650, 140);
    this.playTone(125, 0.12, 'sawtooth', 0.32, 42);
  }

  heavyHit() {
    this.playNoise(0.18, 0.42, 520, 95);
    this.playTone(105, 0.19, 'sawtooth', 0.38, 28);
  }

  kick() {
    this.playNoise(0.13, 0.34, 1400, 260);
    this.playTone(230, 0.13, 'sawtooth', 0.26, 52);
  }

  /**
   * Formant-synthesized arcade vocal shout ("IÁ!", "HÁ!", "TÁ!") for attacks.
   */
  voiceShout(variant = 'ia') {
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    const presets = {
      ha: { dur: 0.14, f0Start: 250, f0End: 175, f1Start: 760, f1End: 740, f2Start: 1280, f2End: 1220, breath: 0.03, vol: 0.32 },
      ia: { dur: 0.17, f0Start: 240, f0End: 165, f1Start: 320, f1End: 780, f2Start: 2250, f2End: 1260, breath: 0.015, vol: 0.34 },
      ta: { dur: 0.15, f0Start: 270, f0End: 170, f1Start: 680, f1End: 760, f2Start: 1550, f2End: 1240, breath: 0.025, vol: 0.34 },
      combo: { dur: 0.24, f0Start: 275, f0End: 145, f1Start: 300, f1End: 820, f2Start: 2300, f2End: 1200, breath: 0.02, vol: 0.4 },
    };
    const p = presets[variant] || presets.ia;

    // Glottal source (sawtooth)
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(p.f0Start * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(80, p.f0End * jitter), now + p.dur);

    // Formant 1 & Formant 2 parallel bandpass filters
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 5.5;
    f1.frequency.setValueAtTime(p.f1Start, now);
    f1.frequency.exponentialRampToValueAtTime(p.f1End, now + Math.min(p.dur, 0.09));

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 7.0;
    f2.frequency.setValueAtTime(p.f2Start, now);
    f2.frequency.exponentialRampToValueAtTime(p.f2End, now + Math.min(p.dur, 0.09));

    const g1 = ctx.createGain();
    g1.gain.value = 0.75;
    const g2 = ctx.createGain();
    g2.gain.value = 0.45;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(p.vol, now + 0.018);
    master.gain.exponentialRampToValueAtTime(0.001, now + p.dur);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(g1);
    f2.connect(g2);
    g1.connect(master);
    g2.connect(master);
    master.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + p.dur);

    // Short breathy aspiration at onset ("h" / "t")
    if (p.breath > 0) {
      this.playNoise(p.breath, p.vol * 0.55, 2200, 1200);
    }
  }

  block() {
    this.playTone(520, 0.09, 'square', 0.12, 320);
  }

  jump() {
    this.playTone(220, 0.14, 'sine', 0.12, 480);
  }

  pickup() {
    this.playTone(520, 0.08, 'sine', 0.14, 780);
    setTimeout(() => this.playTone(780, 0.12, 'sine', 0.14, 1040), 70);
  }

  levelUp() {
    [440, 554, 659, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.14, 'triangle', 0.16), i * 85);
    });
  }

  ko() {
    this.playTone(180, 0.35, 'sawtooth', 0.2, 40);
  }

  uiClick() {
    this.playTone(620, 0.06, 'triangle', 0.1, 740);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.bgm) {
      this.bgm.setMute(this.muted);
    }
    return this.muted;
  }
}

export const AudioSystem = new AudioSystemImpl();
