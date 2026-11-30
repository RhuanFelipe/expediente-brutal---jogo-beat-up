import { Enemy } from './Enemy.js';
import { AudioSystem } from '../systems/AudioSystem.js';

const BOSS_QUOTES = [
  '“Aqui somos uma família!”',
  '“Hora extra é investimento!”',
  '“Cade a minha planilha?!”',
  '“Vou cortar seu vale-transporte!”',
];

export class Boss extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'director');
    this.isBoss = true;
    this.hpBarBg.setVisible(false);
    this.hpBarFill.setVisible(false);
    this.phase2 = false;
    this.quoteTimer = 3200;

    scene.events.emit('boss-spawned', {
      name: this.displayName,
      hp: this.hp,
      maxHp: this.maxHp,
    });
  }

  update(delta, player) {
    super.update(delta, player);
    if (this.isDead || !this.active) return;

    this.quoteTimer -= delta;
    if (this.quoteTimer <= 0) {
      this.quoteTimer = 4200;
      this._sayQuote();
    }

    if (!this.phase2 && this.hp <= this.maxHp * 0.5) {
      this.phase2 = true;
      this.moveSpeed = 165;
      this.profile.cooldown = 680;
      this.setTint(0xffd6d6);
      this._sayQuote('“CHEGA! VOU TE DEMITIR!”');
      AudioSystem.heavyHit();
    }
  }

  takeDamage(amount, knockbackX = 0, isHeavy = false, blocked = false) {
    super.takeDamage(amount, knockbackX * 0.5, isHeavy, blocked);
    this.scene.events.emit('boss-hp-changed', this.hp, this.maxHp);
  }

  die() {
    this.scene.events.emit('boss-hp-changed', 0, this.maxHp);
    super.die();
    this.scene.time.delayedCall(1200, () => {
      this.scene.events.emit('boss-defeated');
    });
  }

  _sayQuote(customText = null) {
    const text = customText || Phaser.Utils.Array.GetRandom(BOSS_QUOTES);
    const bubble = this.scene.add
      .text(this.x, this.y - 165, text, {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#1e1b4b',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(1050);

    this.scene.tweens.add({
      targets: bubble,
      y: bubble.y - 24,
      alpha: 0,
      duration: 2100,
      onComplete: () => bubble.destroy(),
    });
  }
}
