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

  punch() {
    this.playTone(190, 0.08, 'triangle', 0.16, 70);
  }

  hit() {
    this.playTone(130, 0.11, 'sawtooth', 0.18, 45);
  }

  heavyHit() {
    this.playTone(110, 0.18, 'sawtooth', 0.22, 32);
  }

  kick() {
    this.playTone(240, 0.12, 'square', 0.14, 65);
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
