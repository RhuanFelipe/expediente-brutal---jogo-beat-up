import { GAME_CONFIG } from '../config.js';
import { HUD } from '../ui/HUD.js';
import { TouchControls } from '../ui/TouchControls.js';
import { Menus } from '../ui/Menus.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    this.gameScene = this.scene.get('GameScene');
    this.hud = new HUD(this);
    this.touchControls = new TouchControls(this, () => this.gameScene?.inputSystem);

    // Go arrow indicator
    this.goArrow = this.add.text(GAME_CONFIG.WIDTH - 48, GAME_CONFIG.HEIGHT / 2, 'AVANCE ➡', {
      fontFamily: 'monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#fde047',
      backgroundColor: '#1e3a8a',
      padding: { x: 8, y: 6 },
    }).setOrigin(1, 0.5).setVisible(false);

    this.tweens.add({
      targets: this.goArrow,
      x: GAME_CONFIG.WIDTH - 34,
      yoyo: true,
      repeat: -1,
      duration: 450,
    });

    // Small utility buttons (Pause + Touch toggle)
    this._createUtilityButtons();
    this._createPauseOverlay();
    this.fadeOverlay = this.add
      .rectangle(
        GAME_CONFIG.WIDTH / 2,
        GAME_CONFIG.HEIGHT / 2,
        GAME_CONFIG.WIDTH,
        GAME_CONFIG.HEIGHT,
        0x000000,
        0
      )
      .setDepth(500);
    this._bindEvents();
  }

  fadeOut(duration = 750, onComplete = null) {
    this.tweens.killTweensOf(this.fadeOverlay);
    this.tweens.add({
      targets: this.fadeOverlay,
      alpha: 1,
      duration,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (onComplete) onComplete();
      },
    });
  }

  fadeIn(duration = 750) {
    this.tweens.killTweensOf(this.fadeOverlay);
    this.fadeOverlay.setAlpha(1);
    this.tweens.add({
      targets: this.fadeOverlay,
      alpha: 0,
      duration,
      ease: 'Sine.easeInOut',
    });
  }

  _createUtilityButtons() {
    const cx = GAME_CONFIG.WIDTH / 2;
    const pauseBtn = this.add.text(cx - 86, 12, '⏸ PAUSA', {
      fontFamily: 'monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#e2e8f0',
      backgroundColor: '#1e293b',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });

    pauseBtn.on('pointerdown', () => this.togglePause());

    const touchBtn = this.add.text(cx, 12, '🎮 TOUCH', {
      fontFamily: 'monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#e2e8f0',
      backgroundColor: '#1e293b',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });

    touchBtn.on('pointerdown', () => {
      AudioSystem.uiClick();
      this.touchControls.toggle();
    });

    const soundLabel = () => (AudioSystem.muted ? '🔇 MUDO' : '🔊 SOM');
    const soundBtn = this.add.text(cx + 82, 12, soundLabel(), {
      fontFamily: 'monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#e2e8f0',
      backgroundColor: '#1e293b',
      padding: { x: 6, y: 4 },
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });

    soundBtn.on('pointerdown', () => {
      AudioSystem.toggleMute();
      soundBtn.setText(soundLabel());
    });
  }

  _createPauseOverlay() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    this.pauseOverlay = this.add.container(0, 0).setVisible(false).setDepth(2000);
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.72).setInteractive();
    const title = this.add.text(W / 2, 130, 'PAUSA PARA O CAFÉ', {
      fontFamily: 'monospace',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#fde047',
    }).setOrigin(0.5);

    const resumeBtn = Menus.createButton(this, W / 2, 215, 'CONTINUAR', () => this.togglePause(), 220, 44, 0x16a34a);
    const menuBtn = Menus.createButton(this, W / 2, 275, 'SAIR PARA O MENU', () => {
      this.scene.stop('GameScene');
      this.scene.stop('UIScene');
      this.scene.start('MenuScene');
    }, 220, 44, 0xdc2626);

    this.pauseOverlay.add([dim, title, resumeBtn, menuBtn]);
  }

  togglePause() {
    AudioSystem.uiClick();
    const isPaused = this.scene.isPaused('GameScene');
    if (isPaused) {
      this.scene.resume('GameScene');
      this.pauseOverlay.setVisible(false);
    } else {
      this.scene.pause('GameScene');
      this.pauseOverlay.setVisible(true);
    }
  }

  _bindEvents() {
    const gs = this.gameScene;
    gs.events.on('hud-sync', (data) => {
      this.hud.updatePlayer(
        data.hp,
        data.maxHp,
        data.level,
        data.rankTitle,
        data.xp,
        data.nextXp,
        data.score,
        data.combo
      );
    });
    gs.events.on('sector-changed', (name) => {
      this.hud.setSector(name);
      this.hud.showBanner(name, '#1e3a8a');
    });
    gs.events.on('player-promoted', (info) => {
      this.hud.showBanner(`PROMOÇÃO! AGORA VOCÊ É: ${info.title.toUpperCase()}!`, '#15803d');
    });
    gs.events.on('boss-spawned', (info) => {
      this.hud.showBoss(info.name, info.hp, info.maxHp);
      this.hud.showBanner('CHEFE NA ÁREA: SR. ALÍPIO!', '#991b1b');
    });
    gs.events.on('boss-hp-changed', (hp, maxHp) => {
      this.hud.updateBossHp(hp, maxHp);
    });
    gs.events.on('show-go-arrow', (show) => {
      this.goArrow.setVisible(show);
    });
  }
}
