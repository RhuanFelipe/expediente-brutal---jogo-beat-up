import { GAME_CONFIG } from '../config.js';

export class NPC extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, message = '“Força, estagiário! O café cura tudo!”') {
    super(scene, x, y, 'npc_intern_00');
    scene.add.existing(this);
    this.setScale(GAME_CONFIG.ENEMY_SCALE);
    this.setOrigin(0.5, 0.92);
    this.setDepth(y);
    this.message = message;
    this.hasSpoken = false;

    this.shadow = scene.add.ellipse(x, y + 3, 42, 12, 0x000000, 0.35).setDepth(y - 2);
    this.play('npc-idle');
  }

  checkProximity(player) {
    if (this.hasSpoken || !player) return;
    if (Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) < 120) {
      this.hasSpoken = true;
      const bubble = this.scene.add
        .text(this.x, this.y - 125, this.message, {
          fontFamily: 'monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ecfdf5',
          backgroundColor: '#064e3b',
          padding: { x: 8, y: 5 },
        })
        .setOrigin(0.5)
        .setDepth(1050);

      this.scene.tweens.add({
        targets: bubble,
        y: bubble.y - 18,
        alpha: 0,
        delay: 2600,
        duration: 800,
        onComplete: () => bubble.destroy(),
      });
    }
  }
}
