import { GAME_CONFIG } from '../config.js';
import { AssetHelper } from '../utils/AssetHelper.js';
import { AnimationHelper } from '../utils/AnimationHelper.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    const cx = GAME_CONFIG.WIDTH / 2;
    const cy = GAME_CONFIG.HEIGHT / 2;

    this.add.text(cx, cy - 40, 'EXPEDIENTE BRUTAL', {
      fontFamily: 'monospace',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#fde047',
    }).setOrigin(0.5);

    const status = this.add.text(cx, cy + 32, 'Preparando crachá e café...', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#93c5fd',
    }).setOrigin(0.5);

    this.add.rectangle(cx, cy, 324, 20, 0x1e293b).setStrokeStyle(2, 0x3b82f6);
    const bar = this.add.rectangle(cx - 160, cy, 0, 14, 0x22c55e).setOrigin(0, 0.5);

    this.load.on('progress', (val) => {
      bar.width = 320 * val;
      status.setText(`Carregando ativos corporativos... ${Math.round(val * 100)}%`);
    });

    AssetHelper.preloadAll(this);
  }

  create() {
    AnimationHelper.createAll(this);
    const isSpritesRoute =
      window.location.pathname.toLowerCase().includes('/sprites') ||
      window.location.hash.toLowerCase().includes('sprites');
    this.scene.start(isSpritesRoute ? 'SpriteViewerScene' : 'MenuScene');
  }
}
