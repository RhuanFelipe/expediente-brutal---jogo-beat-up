import { GAME_CONFIG } from '../config.js';
import { Menus } from '../ui/Menus.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this._starting = false;
    this._modalOpen = false;
    this._selectedIndex = 0;

    this.cameras.main.fadeIn(500, 0, 0, 0);
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    AudioSystem.startBgm(this);

    // Background image scaled proportionally to cover the viewport
    const bg = this.add.image(W / 2, H / 2, 'bg_menu');
    const coverScale = Math.max(W / bg.width, H / bg.height);
    bg.setScale(coverScale);

    // Subtle dark backdrop behind the menu options so buttons pop on the floor
    const menuX = W / 2;
    const menuStartY = 276;
    const menuGap = 48;
    this.add
      .rectangle(menuX, menuStartY + menuGap, 196, 166, 0x05070e, 0.72)
      .setStrokeStyle(2, 0x22d3ee, 0.65);

    const items = [
      { label: 'INÍCIO', color: 0x16a34a, action: () => this._startGame() },
      { label: 'OPÇÕES', color: 0x1d4ed8, action: () => this._openOptions() },
      { label: 'QUIT', color: 0xb91c1c, action: () => this._quitGame() },
    ];

    this._menuButtons = items.map((item, idx) => {
      const btn = Menus.createButton(
        this,
        menuX,
        menuStartY + idx * menuGap,
        item.label,
        () => {
          if (this._modalOpen || this._starting) return;
          this._selectedIndex = idx;
          this._refreshSelection();
          item.action();
        },
        166,
        38,
        item.color
      );

      // Sync keyboard highlight with mouse hover
      btn.list[0].on('pointerover', () => {
        if (this._modalOpen) return;
        this._selectedIndex = idx;
        this._refreshSelection();
      });

      return btn;
    });

    this._selectionArrow = this.add
      .text(menuX - 102, menuStartY, '▶', {
        fontFamily: 'monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#090b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this._refreshSelection();
    this._bindKeyboard(items);
  }

  _refreshSelection() {
    this._menuButtons.forEach((btn, idx) => {
      const active = idx === this._selectedIndex;
      btn.list[0].setStrokeStyle(active ? 3 : 2, active ? 0xfde047 : 0x22d3ee);
      if (active) {
        this._selectionArrow.setY(btn.y);
      }
    });
  }

  _bindKeyboard(items) {
    this.input.keyboard.on('keydown-UP', () => this._moveSelection(-1));
    this.input.keyboard.on('keydown-W', () => this._moveSelection(-1));
    this.input.keyboard.on('keydown-DOWN', () => this._moveSelection(1));
    this.input.keyboard.on('keydown-S', () => this._moveSelection(1));

    const confirm = () => {
      if (this._modalOpen || this._starting) return;
      items[this._selectedIndex]?.action();
    };
    this.input.keyboard.on('keydown-ENTER', confirm);
    this.input.keyboard.on('keydown-SPACE', confirm);
    this.input.keyboard.on('keydown-ESC', () => {
      if (this._activeModal) {
        this._closeModal();
      }
    });
  }

  _moveSelection(delta) {
    if (this._modalOpen || this._starting) return;
    AudioSystem.uiClick();
    const total = this._menuButtons.length;
    this._selectedIndex = (this._selectedIndex + delta + total) % total;
    this._refreshSelection();
  }

  _startGame() {
    if (this._starting) return;
    this._starting = true;
    AudioSystem.uiClick();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene', { sectorIndex: 0 });
    });
  }

  _createModal(titleText, width = 460, height = 290) {
    this._closeModal();
    this._modalOpen = true;
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    const modal = this.add.container(0, 0).setDepth(20);
    const backdrop = this.add
      .rectangle(W / 2, H / 2, W, H, 0x05070e, 0.82)
      .setInteractive();

    const panel = this.add
      .rectangle(W / 2, H / 2, width, height, 0x090b14, 0.96)
      .setStrokeStyle(2, 0x22d3ee);

    const title = this.add
      .text(W / 2, H / 2 - height / 2 + 28, titleText, {
        fontFamily: 'monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ff2a85',
      })
      .setOrigin(0.5);

    modal.add([backdrop, panel, title]);
    this._activeModal = modal;
    return modal;
  }

  _closeModal() {
    if (!this._activeModal) return;
    this._activeModal.destroy(true);
    this._activeModal = null;
    this._modalOpen = false;
  }

  _openOptions() {
    AudioSystem.uiClick();
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    const modal = this._createModal('OPÇÕES & CONTROLES', 480, 310);

    const muteLabel = () => (AudioSystem.muted ? 'ÁUDIO: DESLIGADO' : 'ÁUDIO: LIGADO');
    const muteBtn = Menus.createButton(
      this,
      W / 2,
      H / 2 - 68,
      muteLabel(),
      () => {
        AudioSystem.toggleMute();
        AudioSystem.uiClick();
        muteBtn.list[1].setText(muteLabel());
      },
      240,
      40,
      0x334155
    );

    const controlsTitle = this.add
      .text(W / 2, H / 2 - 22, 'CONTROLES (PC & MOBILE)', {
        fontFamily: 'monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#22d3ee',
      })
      .setOrigin(0.5);

    const lines = [
      'Mover: WASD / Setas (2x Esq/Dir = Correr)',
      'Soco / Combo 3x: J ou Z',
      'Chute Forte: K ou X',
      'Defender: L ou C   |   Pular: Espaço',
      'Mobile: Joystick + Botões na tela',
    ];
    const controlsText = this.add
      .text(W / 2, H / 2 + 38, lines.join('\n'), {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#e2e8f0',
        lineSpacing: 6,
        align: 'center',
      })
      .setOrigin(0.5);

    const backBtn = Menus.createButton(
      this,
      W / 2,
      H / 2 + 116,
      'VOLTAR',
      () => {
        AudioSystem.uiClick();
        this._closeModal();
      },
      180,
      38,
      0x1d4ed8
    );

    modal.add([muteBtn, controlsTitle, controlsText, backBtn]);
  }

  _quitGame() {
    AudioSystem.uiClick();
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    const modal = this._createModal('ENCERRAR EXPEDIENTE?', 420, 210);

    const msg = this.add
      .text(W / 2, H / 2 - 14, 'Deseja mesmo bater o ponto e sair do jogo?', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#e2e8f0',
        align: 'center',
        wordWrap: { width: 360 },
      })
      .setOrigin(0.5);

    const confirmBtn = Menus.createButton(
      this,
      W / 2 - 96,
      H / 2 + 52,
      'SIM, SAIR',
      () => {
        AudioSystem.uiClick();
        if (typeof window !== 'undefined') {
          window.close();
        }
        this._showExitedScreen();
      },
      160,
      40,
      0xb91c1c
    );

    const cancelBtn = Menus.createButton(
      this,
      W / 2 + 96,
      H / 2 + 52,
      'CANCELAR',
      () => {
        AudioSystem.uiClick();
        this._closeModal();
      },
      160,
      40,
      0x334155
    );

    modal.add([msg, confirmBtn, cancelBtn]);
  }

  _showExitedScreen() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    const modal = this._createModal('EXPEDIENTE ENCERRADO', 420, 200);

    const msg = this.add
      .text(W / 2, H / 2 - 14, 'Ponto batido! Você já pode fechar esta aba.', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#e2e8f0',
        align: 'center',
        wordWrap: { width: 360 },
      })
      .setOrigin(0.5);

    const returnBtn = Menus.createButton(
      this,
      W / 2,
      H / 2 + 50,
      'VOLTAR AO MENU',
      () => {
        AudioSystem.uiClick();
        this._closeModal();
      },
      200,
      40,
      0x16a34a
    );

    modal.add([msg, returnBtn]);
  }
}
