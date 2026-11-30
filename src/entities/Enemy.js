import { GAME_CONFIG } from '../config.js';
import { EnemyAI } from '../systems/EnemyAI.js';
import { AudioSystem } from '../systems/AudioSystem.js';

const ENEMY_PROFILES = {
  coworker: {
    name: 'Colega Folgado',
    maxHp: 55,
    speed: 115,
    damage: 8,
    xp: 45,
    reach: 62,
    cooldown: 1100,
    scale: GAME_CONFIG.ENEMY_SCALE,
  },
  supervisor: {
    name: 'Supervisor Tóxico',
    maxHp: 85,
    speed: 135,
    damage: 12,
    xp: 75,
    reach: 68,
    cooldown: 950,
    scale: GAME_CONFIG.ENEMY_SCALE,
  },
  hr_analyst: {
    name: 'Analista de RH',
    maxHp: 75,
    speed: 145,
    damage: 11,
    xp: 80,
    reach: 74,
    cooldown: 900,
    scale: GAME_CONFIG.ENEMY_SCALE,
  },
  director: {
    name: 'Sr. Alípio (Diretor)',
    maxHp: 260,
    speed: 130,
    damage: 18,
    xp: 250,
    reach: 84,
    cooldown: 900,
    scale: GAME_CONFIG.BOSS_SCALE,
  },
};

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type = 'coworker') {
    super(scene, x, y, `${type}_00`);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.enemyType = type;
    this.profile = ENEMY_PROFILES[type] || ENEMY_PROFILES.coworker;
    this.displayName = this.profile.name;

    this.setScale(this.profile.scale);
    this.setOrigin(0.5, 0.92);

    const fw = type === 'director' ? 96 : 80;
    this.body.setSize(28, 12);
    this.body.setOffset((fw - 28) / 2, fw - 16);
    this.body.setCollideWorldBounds(true);

    this.shadow = scene.add.ellipse(x, y + 2, type === 'director' ? 62 : 44, 14, 0x000000, 0.4);
    this.shadow.setDepth(1);

    // Overhead mini HP bar (hidden for boss who has HUD bar)
    this.hpBarBg = scene.add.rectangle(x, y - 120, 44, 5, 0x111827, 0.85).setDepth(900);
    this.hpBarFill = scene.add.rectangle(x, y - 120, 42, 3, 0xef4444, 1).setDepth(901);

    this.maxHp = this.profile.maxHp;
    this.hp = this.maxHp;
    this.moveSpeed = this.profile.speed;
    this.attackRange = this.profile.reach;
    this.attackCooldown = 400;

    this.state = 'idle';
    this.isDead = false;
    this.isBlocking = false;
    this.invulnerable = false;
    this.hurtTimer = 0;

    this.ai = new EnemyAI(this, scene);
    this.play(`${this.enemyType}-idle`);
  }

  update(delta, player) {
    if (!this.active || this.isDead) return;

    if (this.attackCooldown > 0) this.attackCooldown -= delta;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.state = 'idle';
        this.setVelocity(0, 0);
      }
      this._syncVisuals();
      return;
    }

    if (this.state !== 'attack') {
      this.ai.update(delta, player);
    }

    this.y = Phaser.Math.Clamp(this.y, GAME_CONFIG.FLOOR_TOP, GAME_CONFIG.FLOOR_BOTTOM);
    this._syncVisuals();
  }

  performAttack(useHeavy = false) {
    this.state = 'attack';
    this.setVelocity(0, 0);
    this.attackCooldown = this.profile.cooldown;

    const anim = useHeavy ? `${this.enemyType}-kick` : `${this.enemyType}-punch`;
    this.play(anim, true);

    this.scene.time.delayedCall(200, () => {
      if (!this.active || this.isDead || this.state === 'hurt' || this.state === 'knockback') return;
      this.scene.combat.resolveAttack(this, [this.scene.player], {
        reach: this.attackRange,
        damage: useHeavy ? Math.round(this.profile.damage * 1.35) : this.profile.damage,
        knockbackX: useHeavy ? 210 : 120,
        isHeavy: useHeavy,
      });
    });

    this.scene.time.delayedCall(420, () => {
      if (this.active && !this.isDead && this.state === 'attack') {
        this.state = 'idle';
      }
    });
  }

  startBlock(duration = 500) {
    this.isBlocking = true;
    this.setVelocity(0, 0);
    this.playAnim('block');
    this.scene.time.delayedCall(duration, () => {
      if (this.active && !this.isDead) {
        this.isBlocking = false;
      }
    });
  }

  takeDamage(amount, knockbackX = 0, isHeavy = false, blocked = false) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this._updateHpBar();

    if (this.hp <= 0) {
      this.die();
      return;
    }

    if (blocked) {
      this.setVelocity(knockbackX, 0);
      return;
    }

    this.isBlocking = false;
    this.state = isHeavy ? 'knockback' : 'hurt';
    this.hurtTimer = isHeavy ? 480 : 250;
    this.setVelocity(knockbackX, 0);
    this.play(isHeavy ? `${this.enemyType}-knockback` : `${this.enemyType}-hurt`, true);

    this.setTint(0xff9999);
    this.scene.time.delayedCall(90, () => {
      if (this.active) this.clearTint();
    });
  }

  die() {
    this.isDead = true;
    this.state = 'defeat';
    this.setVelocity(0, 0);
    this.body.enable = false;
    this.hpBarBg.setVisible(false);
    this.hpBarFill.setVisible(false);
    this.play(`${this.enemyType}-defeat`, true);
    AudioSystem.ko();

    this.scene.progression.addXp(this.profile.xp, this.scene.player);
    this.scene.maybeDropPickup(this.x, this.y);

    this.scene.time.delayedCall(750, () => {
      if (!this.active) return;
      this.scene.tweens.add({
        targets: [this, this.shadow],
        alpha: 0,
        duration: 300,
        onComplete: () => {
          this.shadow.destroy();
          this.hpBarBg.destroy();
          this.hpBarFill.destroy();
          this.destroy();
        },
      });
    });
  }

  playAnim(suffix) {
    const key = `${this.enemyType}-${suffix}`;
    if (this.anims.currentAnim?.key !== key) {
      this.play(key, true);
    }
  }

  _updateHpBar() {
    const ratio = Phaser.Math.Clamp(this.hp / this.maxHp, 0, 1);
    this.hpBarFill.width = 42 * ratio;
  }

  _syncVisuals() {
    this.setDepth(this.y);
    this.shadow.setPosition(this.x, this.y + 3);
    this.shadow.setDepth(this.y - 2);
    const barY = this.y - (this.enemyType === 'director' ? 148 : 114);
    this.hpBarBg.setPosition(this.x, barY);
    this.hpBarFill.setPosition(this.x - (42 - this.hpBarFill.width) / 2, barY);
  }
}
