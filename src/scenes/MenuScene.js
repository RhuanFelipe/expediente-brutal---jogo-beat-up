import { GAME_CONFIG } from '../config.js';
import { Menus } from '../ui/Menus.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this._starting = false;
    this.cameras.main.fadeIn(500, 0, 0, 0);
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    AudioSystem.startBgm(this);

    // Background preview
    this.add.image(0, 0, 'bg_sector1').setOrigin(0).setTint(0x64748b);
    this.add.rectangle(W / 2, H / 2, W, H, 0x05070e, 0.78);

    // Title (Huntdown-inspired neon arcade)
    this.add.text(W / 2, 56, 'EXPEDIENTE BRUTAL', {
      fontFamily: 'monospace',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ff2a85',
      stroke: '#090b14',
      strokeThickness: 8,
    }).setOrigin(0.5);

    this.add.text(W / 2, 98, 'SUBA DE CARGO NA BASE DA PANCADA', {
      fontFamily: 'monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#22d3ee',
      stroke: '#090b14',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Animated protagonist showcase
    const hero = this.add.sprite(175, 290, 'player_00').setScale(2.2);
    hero.play('player-idle');

    // Controls card
    const cardX = 500;
    const cardY = 232;
    this.add.rectangle(cardX, cardY, 440, 165, 0x090b14, 0.92).setStrokeStyle(2, 0x22d3ee);
    this.add.text(cardX, cardY - 62, 'CONTROLES (PC & MOBILE)', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ff2a85',
    }).setOrigin(0.5);

    const lines = [
      'Mover: WASD / Setas (2x Esq/Dir = Correr)',
      'Soco / Combo 3x: J ou Z',
      'Chute Forte: K ou X',
      'Defender: L ou C   |   Pular: Espaço',
      'Mobile: Joystick + Botões na tela',
    ];
    this.add.text(cardX, cardY + 8, lines.join('\n'), {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#e2e8f0',
      lineSpacing: 7,
      align: 'center',
    }).setOrigin(0.5);

    // Play button
    Menus.createButton(
      this,
      W / 2,
      368,
      'INICIAR EXPEDIENTE',
      () => {
        if (this._starting) return;
        this._starting = true;
        AudioSystem.uiClick();
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene', { sectorIndex: 0 });
        });
      },
      260,
      50,
      0x16a34a
    );

    // Sound toggle
    const muteLabel = () => (AudioSystem.muted ? 'SOM: OFF' : 'SOM: ON');
    const muteBtn = Menus.createButton(
      this,
      W - 84,
      36,
      muteLabel(),
      () => {
        AudioSystem.toggleMute();
        muteBtn.list[1].setText(muteLabel());
      },
      128,
      34,
      0x334155
    );
  }
}
