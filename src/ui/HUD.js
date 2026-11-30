import { GAME_CONFIG } from '../config.js';

export class HUD {
  constructor(scene) {
    this.scene = scene;
    this._createPlayerPanel();
    this._createBossPanel();
    this._createTopRightPanel();
    this._createBanner();
  }

  _createPlayerPanel() {
    const s = this.scene;
    // Huntdown dark steel + neon cyan border
    s.add.rectangle(14, 12, 256, 68, 0x090b14, 0.92).setOrigin(0).setStrokeStyle(2, 0x22d3ee);
    s.add.rectangle(16, 14, 252, 64, 0x111526, 0.55).setOrigin(0);

    // Portrait frame with magenta accent
    s.add.rectangle(22, 20, 48, 50, 0x070912).setOrigin(0).setStrokeStyle(2, 0xff2a85);
    this.portrait = s.add.sprite(46, 51, 'player_00').setScale(0.72);

    this.rankText = s.add.text(78, 18, 'NV.1 ESTAGIÁRIO', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#22d3ee',
      stroke: '#000000',
      strokeThickness: 2,
    });

    // Chunky HP bar
    s.add.rectangle(78, 37, 178, 16, 0x070912).setOrigin(0).setStrokeStyle(1, 0x475569);
    this.hpFill = s.add.rectangle(80, 39, 174, 12, 0x22c55e).setOrigin(0);
    // Arcade segment dividers
    for (let sx = 98; sx < 252; sx += 18) {
      s.add.rectangle(sx, 39, 2, 12, 0x090b14, 0.65).setOrigin(0);
    }
    this.hpText = s.add.text(167, 45, '100/100', {
      fontFamily: 'monospace',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5);

    // XP Bar
    s.add.rectangle(78, 58, 178, 7, 0x070912).setOrigin(0).setStrokeStyle(1, 0x334155);
    this.xpFill = s.add.rectangle(79, 59, 0, 5, 0xfacc15).setOrigin(0);
  }

  _createBossPanel() {
    const s = this.scene;
    const cx = GAME_CONFIG.WIDTH / 2;
    this.bossContainer = s.add.container(cx, 38).setVisible(false);
    const bg = s.add.rectangle(0, 0, 336, 44, 0x090b14, 0.94).setStrokeStyle(2, 0xff2a85);
    this.bossName = s.add.text(0, -11, 'ALVO: SR. ALÍPIO', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ff2a85',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5);
    const barBg = s.add.rectangle(0, 8, 304, 12, 0x070912).setStrokeStyle(1, 0x475569);
    this.bossHpFill = s.add.rectangle(-150, 8, 300, 10, 0xf59e0b).setOrigin(0, 0.5);
    this.bossContainer.add([bg, this.bossName, barBg, this.bossHpFill]);
  }

  _createTopRightPanel() {
    const s = this.scene;
    const rx = GAME_CONFIG.WIDTH - 14;
    this.scoreText = s.add.text(rx, 14, 'SCORE: 0', {
      fontFamily: 'monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#facc15',
      stroke: '#090b14',
      strokeThickness: 4,
    }).setOrigin(1, 0);

    this.sectorText = s.add.text(rx, 35, 'SETOR 1', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#22d3ee',
      stroke: '#090b14',
      strokeThickness: 3,
    }).setOrigin(1, 0);

    this.comboText = s.add.text(rx, 56, '', {
      fontFamily: 'monospace',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ff2a85',
      stroke: '#090b14',
      strokeThickness: 4,
    }).setOrigin(1, 0);
  }

  _createBanner() {
    const s = this.scene;
    this.banner = s.add.text(GAME_CONFIG.WIDTH / 2, 124, '', {
      fontFamily: 'monospace',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffffff',
      backgroundColor: '#090b14',
      padding: { x: 18, y: 9 },
      stroke: '#ff2a85',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0);
  }

  updatePlayer(hp, maxHp, level, rankTitle, xp, nextXp, score, combo) {
    const ratio = Phaser.Math.Clamp(hp / maxHp, 0, 1);
    this.hpFill.width = 174 * ratio;
    this.hpFill.fillColor = ratio > 0.5 ? 0x22d3ee : ratio > 0.25 ? 0xf59e0b : 0xff2a85;
    this.hpText.setText(`${hp}/${maxHp}`);
    this.rankText.setText(`NV.${level} ${rankTitle.toUpperCase()}`);

    const xpRatio = nextXp ? Phaser.Math.Clamp(xp / nextXp, 0, 1) : 1;
    this.xpFill.width = 176 * xpRatio;

    this.scoreText.setText(`SCORE: ${score}`);
    this.comboText.setText(combo >= 2 ? `${combo}x BRUTAL!` : '');
  }

  setSector(name) {
    this.sectorText.setText(name);
  }

  showBoss(name, hp, maxHp) {
    this.bossContainer.setVisible(true);
    this.bossName.setText(`ALVO: ${name.toUpperCase()}`);
    this.updateBossHp(hp, maxHp);
  }

  updateBossHp(hp, maxHp) {
    const ratio = Phaser.Math.Clamp(hp / maxHp, 0, 1);
    this.bossHpFill.width = 300 * ratio;
    if (hp <= 0) {
      this.scene.time.delayedCall(900, () => {
        if (this.bossContainer) this.bossContainer.setVisible(false);
      });
    }
  }

  showBanner(text, color = '#090b14') {
    this.banner.setText(text);
    this.banner.setBackgroundColor(color);
    this.banner.setAlpha(1);
    this.scene.tweens.killTweensOf(this.banner);
    this.scene.tweens.add({
      targets: this.banner,
      alpha: 0,
      delay: 2000,
      duration: 600,
    });
  }
}
