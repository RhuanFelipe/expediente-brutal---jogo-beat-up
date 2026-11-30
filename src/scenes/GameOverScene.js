import { GAME_CONFIG } from '../config.js';
import { Menus } from '../ui/Menus.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.victory = Boolean(data?.victory);
    this.score = data?.score || 0;
    this.rankTitle = data?.rankTitle || 'Estagiário';
    this.kos = data?.kos || 0;
  }

  create() {
    this._transitioning = false;
    this.cameras.main.fadeIn(500, 0, 0, 0);
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    this.add.rectangle(W / 2, H / 2, W, H, this.victory ? 0x052e16 : 0x2a0a0a);

    this.add.text(
      W / 2,
      82,
      this.victory ? 'EXPEDIENTE CONCLUÍDO!' : 'DEMITIDO POR JUSTA CAUSA',
      {
        fontFamily: 'monospace',
        fontSize: '32px',
        fontStyle: 'bold',
        color: this.victory ? '#4ade80' : '#f87171',
        stroke: '#000000',
        strokeThickness: 6,
      }
    ).setOrigin(0.5);

    this.add.text(
      W / 2,
      128,
      this.victory
        ? 'Você derrotou o Sr. Alípio e assumiu o controle da empresa!'
        : 'O RH venceu desta vez... mas amanhã tem mais expediente!',
      {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      }
    ).setOrigin(0.5);

    const hero = this.add.sprite(W / 2, 222, 'player_00').setScale(1.75);
    hero.play(this.victory ? 'player-victory' : 'player-defeat');

    this.add.text(
      W / 2,
      296,
      `Cargo Alcançado: ${this.rankTitle}   |   Inimigos Derrotados: ${this.kos}   |   Score: ${this.score}`,
      {
        fontFamily: 'monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fde047',
      }
    ).setOrigin(0.5);

    Menus.createButton(
      this,
      W / 2 - 125,
      368,
      'JOGAR NOVAMENTE',
      () => {
        if (this._transitioning) return;
        this._transitioning = true;
        AudioSystem.uiClick();
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene', { sectorIndex: 0 });
        });
      },
      210,
      46,
      0x16a34a
    );

    Menus.createButton(
      this,
      W / 2 + 125,
      368,
      'MENU PRINCIPAL',
      () => {
        if (this._transitioning) return;
        this._transitioning = true;
        AudioSystem.uiClick();
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('MenuScene');
        });
      },
      210,
      46,
      0x334155
    );
  }
}
