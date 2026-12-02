import { GAME_CONFIG } from '../config.js';

const CHARACTERS = [
  {
    id: 'player',
    label: 'Jogador Principal',
    defaultTexture: 'player_104',
    scale: 2.2,
    anims: [
      { key: 'player-idle', label: 'Parado (Idle)' },
      { key: 'player-walk-side', label: 'Andar Direita' },
      { key: 'player-walk-left', label: 'Andar Esquerda' },
      { key: 'player-walk-up', label: 'Andar Cima' },
      { key: 'player-walk-down', label: 'Andar Baixo' },
      { key: 'player-run', label: 'Correr' },
      { key: 'player-run-up', label: 'Correr Cima' },
      { key: 'player-run-down', label: 'Correr Baixo' },
      { key: 'player-jump', label: 'Pular' },
      { key: 'player-punch', label: 'Soco' },
      { key: 'player-punch-combo', label: 'Combo' },
      { key: 'player-kick', label: 'Chute' },
      { key: 'player-jump-attack', label: 'Chute no Ar' },
      { key: 'player-block', label: 'Defender' },
      { key: 'player-hurt', label: 'Dano' },
      { key: 'player-knockback', label: 'Knockback' },
      { key: 'player-victory', label: 'Vitória' },
      { key: 'player-defeat', label: 'Derrota' },
    ],
  },
  {
    id: 'npc_intern',
    label: 'NPC (Estagiário)',
    defaultTexture: 'npc_intern_00',
    scale: 2.4,
    anims: [{ key: 'npc-idle', label: 'Parado / Acenando' }],
  },
  {
    id: 'coworker',
    label: 'Colega de Trabalho',
    defaultTexture: 'coworker_00',
    scale: 2.3,
    anims: [
      { key: 'coworker-idle', label: 'Parado' },
      { key: 'coworker-walk-side', label: 'Andar' },
      { key: 'coworker-punch', label: 'Soco' },
      { key: 'coworker-kick', label: 'Chute' },
      { key: 'coworker-block', label: 'Defender' },
      { key: 'coworker-hurt', label: 'Dano' },
      { key: 'coworker-knockback', label: 'Knockback' },
      { key: 'coworker-defeat', label: 'Derrota' },
    ],
  },
  {
    id: 'supervisor',
    label: 'Supervisor',
    defaultTexture: 'supervisor_00',
    scale: 2.3,
    anims: [
      { key: 'supervisor-idle', label: 'Parado' },
      { key: 'supervisor-walk-side', label: 'Andar' },
      { key: 'supervisor-punch', label: 'Soco' },
      { key: 'supervisor-kick', label: 'Chute' },
      { key: 'supervisor-block', label: 'Defender' },
      { key: 'supervisor-hurt', label: 'Dano' },
      { key: 'supervisor-knockback', label: 'Knockback' },
      { key: 'supervisor-defeat', label: 'Derrota' },
    ],
  },
  {
    id: 'hr_analyst',
    label: 'Analista de RH',
    defaultTexture: 'hr_analyst_00',
    scale: 2.3,
    anims: [
      { key: 'hr_analyst-idle', label: 'Parado' },
      { key: 'hr_analyst-walk-side', label: 'Andar' },
      { key: 'hr_analyst-punch', label: 'Soco' },
      { key: 'hr_analyst-kick', label: 'Chute' },
      { key: 'hr_analyst-block', label: 'Defender' },
      { key: 'hr_analyst-hurt', label: 'Dano' },
      { key: 'hr_analyst-knockback', label: 'Knockback' },
      { key: 'hr_analyst-defeat', label: 'Derrota' },
    ],
  },
  {
    id: 'director',
    label: 'Chefe (Sr. Alípio)',
    defaultTexture: 'director_00',
    scale: 2.0,
    anims: [
      { key: 'director-idle', label: 'Parado' },
      { key: 'director-walk-side', label: 'Andar' },
      { key: 'director-punch', label: 'Soco' },
      { key: 'director-kick', label: 'Chute' },
      { key: 'director-block', label: 'Defender' },
      { key: 'director-hurt', label: 'Dano' },
      { key: 'director-knockback', label: 'Knockback' },
      { key: 'director-defeat', label: 'Derrota' },
    ],
  },
];

export class SpriteViewerScene extends Phaser.Scene {
  constructor() {
    super('SpriteViewerScene');
  }

  create() {
    this.cameras.main.fadeIn(300, 0, 0, 0);

    this.selectedCharIdx = 0;
    this.selectedAnimIdx = 0;
    this.zoomFactor = 1;
    this.isFlipped = false;
    this.isPaused = false;

    this._drawTutorialStage();
    this._createHeader();

    this.charButtons = [];
    this.animButtons = [];

    // Preview sprite in the center stage
    this.stageX = 365;
    this.stageY = 335;
    this.shadow = this.add.ellipse(this.stageX, this.stageY + 4, 110, 22, 0x1e293b, 0.25);
    this.preview = this.add.sprite(this.stageX, this.stageY, 'player_104').setOrigin(0.5, 0.96);

    // Frame & animation info text
    this.infoText = this.add
      .text(this.stageX, 68, '', {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0f172a',
        backgroundColor: '#fef08a',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    this.frameText = this.add
      .text(this.stageX, 392, '', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#e2e8f0',
        backgroundColor: '#1e293b',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    this._createCharacterList();
    this._createStageControls();
    this._selectCharacter(0);
  }

  _drawTutorialStage() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    // Tutorial-style soft backdrop
    this.add.rectangle(W / 2, H / 2, W, H, 0x0f172a);

    // Center training arena panel
    const arenaX = 365;
    const arenaY = 232;
    const arenaW = 340;
    const arenaH = 310;
    this.add.rectangle(arenaX, arenaY, arenaW, arenaH, 0xbae6fd).setStrokeStyle(3, 0x38bdf8);

    // Floor area
    this.add.rectangle(arenaX, 342, arenaW - 6, 90, 0xfef3c7);

    // Subtle grid lines for alignment inspection
    const g = this.add.graphics();
    g.lineStyle(1, 0x64748b, 0.22);
    for (let x = arenaX - arenaW / 2 + 20; x < arenaX + arenaW / 2; x += 20) {
      g.lineBetween(x, arenaY - arenaH / 2 + 4, x, arenaY + arenaH / 2 - 4);
    }
    for (let y = arenaY - arenaH / 2 + 20; y < arenaY + arenaH / 2; y += 20) {
      g.lineBetween(arenaX - arenaW / 2 + 4, y, arenaX + arenaW / 2 - 4, y);
    }
    // Ground baseline
    g.lineStyle(2, 0xf43f5e, 0.55);
    g.lineBetween(arenaX - arenaW / 2 + 12, 335, arenaX + arenaW / 2 - 12, 335);
  }

  _createHeader() {
    this.add.rectangle(GAME_CONFIG.WIDTH / 2, 22, GAME_CONFIG.WIDTH, 44, 0x1e293b);
    this.add
      .text(16, 22, 'MODO TUTORIAL — VISUALIZADOR DE SPRITES', {
        fontFamily: 'monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fde047',
      })
      .setOrigin(0, 0.5);

    const backBtn = this.add
      .text(GAME_CONFIG.WIDTH - 14, 22, '← MENU PRINCIPAL', {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#dc2626',
        padding: { x: 8, y: 5 },
      })
      .setOrigin(1, 0.5)
      .setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', () => {
      if (window.location.pathname.includes('/sprites')) {
        window.history.replaceState({}, '', '/');
      }
      this.scene.start('MenuScene');
    });
  }

  _createCharacterList() {
    this.add.text(16, 56, 'PERSONAGENS', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#93c5fd',
    });

    CHARACTERS.forEach((ch, idx) => {
      const btn = this.add
        .text(16, 80 + idx * 36, ch.label, {
          fontFamily: 'monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#e2e8f0',
          backgroundColor: '#1e293b',
          padding: { x: 10, y: 7 },
          fixedWidth: 164,
        })
        .setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => this._selectCharacter(idx));
      this.charButtons.push(btn);
    });
  }

  _createStageControls() {
    const controls = [
      { label: '🔍 -', x: 220, fn: () => this._changeZoom(-0.25) },
      { label: '🔍 +', x: 280, fn: () => this._changeZoom(0.25) },
      { label: '⇄ VIRAR', x: 355, fn: () => this._toggleFlip() },
      { label: '⏯ PAUSA', x: 438, fn: () => this._togglePause() },
      { label: '⏭ +1 FRAME', x: 525, fn: () => this._stepFrame() },
    ];

    controls.forEach((c) => {
      const btn = this.add
        .text(c.x, 424, c.label, {
          fontFamily: 'monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#f8fafc',
          backgroundColor: '#334155',
          padding: { x: 7, y: 5 },
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      btn.on('pointerdown', c.fn);
    });
  }

  _selectCharacter(idx) {
    this.selectedCharIdx = idx;
    this.selectedAnimIdx = 0;
    this.isPaused = false;

    this.charButtons.forEach((b, i) => {
      b.setBackgroundColor(i === idx ? '#2563eb' : '#1e293b');
      b.setColor(i === idx ? '#ffffff' : '#cbd5e1');
    });

    const ch = CHARACTERS[idx];
    this.preview.setScale(ch.scale * this.zoomFactor);
    this._rebuildAnimButtons(ch);
    this._playAnim(0);
  }

  _rebuildAnimButtons(ch) {
    this.animButtons.forEach((b) => b.destroy());
    this.animButtons = [];

    if (!this.animHeader) {
      this.animHeader = this.add.text(552, 56, 'MOVIMENTOS', {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#93c5fd',
      });
    }

    // Two-column layout when many animations (e.g. Player has 18)
    const twoCols = ch.anims.length > 9;
    ch.anims.forEach((anim, i) => {
      const col = twoCols ? Math.floor(i / 9) : 0;
      const row = twoCols ? i % 9 : i;
      const bx = 552 + col * 118;
      const by = 80 + row * 34;

      const btn = this.add
        .text(bx, by, anim.label, {
          fontFamily: 'monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#e2e8f0',
          backgroundColor: '#1e293b',
          padding: { x: 6, y: 6 },
          fixedWidth: twoCols ? 112 : 228,
        })
        .setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => this._playAnim(i));
      this.animButtons.push(btn);
    });
  }

  _playAnim(idx) {
    const ch = CHARACTERS[this.selectedCharIdx];
    this.selectedAnimIdx = idx;
    this.isPaused = false;

    this.animButtons.forEach((b, i) => {
      b.setBackgroundColor(i === idx ? '#16a34a' : '#1e293b');
      b.setColor(i === idx ? '#ffffff' : '#cbd5e1');
    });

    const animCfg = ch.anims[idx];
    this.infoText.setText(`${ch.label} — ${animCfg.label} (${animCfg.key})`);
    this.preview.anims.resume();
    this.preview.play(animCfg.key, true);

    // Loop one-shot combat animations in the viewer so the user can inspect them continuously
    const animObj = this.anims.get(animCfg.key);
    if (animObj && animObj.repeat === 0) {
      this.preview.off('animationcomplete');
      this.preview.on('animationcomplete', () => {
        if (!this.isPaused && this.selectedAnimIdx === idx) {
          this.time.delayedCall(350, () => {
            if (!this.isPaused && this.selectedAnimIdx === idx && this.preview.active) {
              this.preview.play(animCfg.key, true);
            }
          });
        }
      });
    } else {
      this.preview.off('animationcomplete');
    }
  }

  _changeZoom(delta) {
    this.zoomFactor = Phaser.Math.Clamp(this.zoomFactor + delta, 0.5, 2.0);
    const ch = CHARACTERS[this.selectedCharIdx];
    this.preview.setScale(ch.scale * this.zoomFactor);
    this.shadow.setScale(this.zoomFactor);
  }

  _toggleFlip() {
    this.isFlipped = !this.isFlipped;
    this.preview.setFlipX(this.isFlipped);
  }

  _togglePause() {
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.preview.anims.pause();
    } else {
      this.preview.anims.resume();
    }
  }

  _stepFrame() {
    this.isPaused = true;
    this.preview.anims.pause();
    const anim = this.preview.anims.currentAnim;
    if (!anim || !anim.frames.length) return;
    const curIdx = this.preview.anims.currentFrame
      ? this.preview.anims.currentFrame.index - 1
      : 0;
    const nextIdx = (curIdx + 1) % anim.frames.length;
    this.preview.setFrame(anim.frames[nextIdx].frame.name);
  }

  update() {
    if (!this.preview || !this.preview.anims) return;
    const frameKey = this.preview.frame ? this.preview.frame.name : '';
    const anim = this.preview.anims.currentAnim;
    const total = anim ? anim.frames.length : 1;
    const cur = this.preview.anims.currentFrame ? this.preview.anims.currentFrame.index : 1;
    const stateLabel = this.isPaused ? 'PAUSADO' : 'REPRODUZINDO';
    this.frameText.setText(`Frame: ${frameKey} (${cur}/${total}) | ${stateLabel}`);
  }
}
