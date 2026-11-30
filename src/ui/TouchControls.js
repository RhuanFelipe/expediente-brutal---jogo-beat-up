import { GAME_CONFIG } from '../config.js';

export class TouchControls {
  constructor(scene, onGetInput) {
    this.scene = scene;
    this.onGetInput = onGetInput;
    this.visible = this._isTouchDevice();
    this.container = scene.add.container(0, 0);
    this._createJoystick();
    this._createActionButtons();
    this.container.setVisible(this.visible);
  }

  _isTouchDevice() {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth <= 920
    );
  }

  toggle(forceState = null) {
    this.visible = forceState !== null ? forceState : !this.visible;
    this.container.setVisible(this.visible);
    return this.visible;
  }

  _createJoystick() {
    const s = this.scene;
    const baseX = 96;
    const baseY = GAME_CONFIG.HEIGHT - 86;
    const radius = 52;

    const base = s.add.circle(baseX, baseY, radius, 0x0f172a, 0.45).setStrokeStyle(2, 0x60a5fa, 0.7);
    const knob = s.add.circle(baseX, baseY, 22, 0x3b82f6, 0.75).setStrokeStyle(2, 0xffffff, 0.8);

    const zone = s.add.circle(baseX, baseY, radius + 28, 0x000000, 0.001).setInteractive();
    let activePointerId = null;

    const updateStick = (pointer) => {
      const dx = pointer.x - baseX;
      const dy = pointer.y - baseY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, radius);
      const angle = Math.atan2(dy, dx);
      knob.setPosition(baseX + Math.cos(angle) * clamped, baseY + Math.sin(angle) * clamped);

      const input = this.onGetInput();
      if (input) {
        input.touch.moveX = dist > 10 ? (Math.cos(angle) * clamped) / radius : 0;
        input.touch.moveY = dist > 10 ? (Math.sin(angle) * clamped) / radius : 0;
        input.touch.run = clamped >= radius * 0.9;
      }
    };

    const resetStick = () => {
      activePointerId = null;
      knob.setPosition(baseX, baseY);
      const input = this.onGetInput();
      if (input) {
        input.touch.moveX = 0;
        input.touch.moveY = 0;
        input.touch.run = false;
      }
    };

    zone.on('pointerdown', (p) => {
      activePointerId = p.id;
      updateStick(p);
    });

    s.input.on('pointermove', (p) => {
      if (p.id === activePointerId && p.isDown) updateStick(p);
    });

    s.input.on('pointerup', (p) => {
      if (p.id === activePointerId) resetStick();
    });

    this.container.add([base, knob, zone]);
  }

  _createActionButtons() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    this._makeButton(W - 148, H - 64, 30, 'SOCO', 0xef4444, 'punch');
    this._makeButton(W - 72, H - 102, 30, 'CHUTE', 0xf59e0b, 'kick');
    this._makeButton(W - 72, H - 38, 24, 'PULO', 0x22c55e, 'jump');
    this._makeButton(W - 148, H - 128, 24, 'DEF', 0x3b82f6, 'block');
  }

  _makeButton(x, y, radius, label, color, key) {
    const s = this.scene;
    const bg = s.add.circle(x, y, radius, color, 0.55).setStrokeStyle(2, 0xffffff, 0.8).setInteractive();
    const txt = s.add.text(x, y, label, {
      fontFamily: 'monospace',
      fontSize: radius > 26 ? '11px' : '10px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    bg.on('pointerdown', () => {
      bg.setAlpha(0.95);
      const input = this.onGetInput();
      if (input) input.touch[key] = true;
    });

    const release = () => {
      bg.setAlpha(0.55);
      const input = this.onGetInput();
      if (input) input.touch[key] = false;
    };

    bg.on('pointerup', release);
    bg.on('pointerout', release);

    this.container.add([bg, txt]);
  }
}
