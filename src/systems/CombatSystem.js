import { GAME_CONFIG } from '../config.js';
import { AudioSystem } from './AudioSystem.js';

export class CombatSystem {
  constructor(scene) {
    this.scene = scene;
  }

  /**
   * Resolves a melee attack from attacker against a list of potential targets.
   * Uses classic Beat 'em Up X-reach + Y-lane tolerance + Z-air check.
   */
  resolveAttack(attacker, targets, config) {
    const {
      reach = 68,
      damage = 12,
      knockbackX = 180,
      isHeavy = false,
      laneTolerance = GAME_CONFIG.LANE_TOLERANCE,
    } = config;

    const dir = attacker.flipX ? -1 : 1;
    const hitCenterX = attacker.x + dir * (reach * 0.6);
    const halfReach = reach * 0.65;
    let landed = false;

    for (const target of targets) {
      if (!target || !target.active || target.isDead || target.invulnerable) continue;

      const dx = Math.abs(target.x - hitCenterX);
      const dy = Math.abs(target.y - attacker.y);
      const dz = Math.abs((target.z || 0) - (attacker.z || 0));

      if (dx <= halfReach && dy <= laneTolerance && dz <= 48) {
        landed = true;
        const blocked = target.isBlocking && target.flipX !== attacker.flipX;
        const finalDmg = blocked ? Math.max(1, Math.round(damage * 0.25)) : damage;

        target.takeDamage(finalDmg, dir * (blocked ? knockbackX * 0.35 : knockbackX), isHeavy, blocked);

        this.spawnHitEffect(
          (attacker.x + target.x) / 2,
          target.y - 52 - (target.z || 0),
          blocked ? 1 : 0,
          finalDmg,
          blocked
        );

        if (attacker.isPlayer) {
          this.scene.progression.registerHit(isHeavy ? 40 : 20);
        }

        if (blocked) {
          AudioSystem.block();
        } else if (isHeavy) {
          AudioSystem.heavyHit();
          this.scene.cameras.main.shake(125, 0.01);
          this._triggerHitStop(38);
        } else {
          AudioSystem.hit();
          this.scene.cameras.main.shake(70, 0.0045);
        }
      }
    }

    return landed;
  }

  _triggerHitStop(ms = 38) {
    if (!this.scene.physics.world) return;
    this.scene.physics.world.timeScale = 4;
    this.scene.time.delayedCall(ms, () => {
      if (this.scene?.physics?.world) {
        this.scene.physics.world.timeScale = 1;
      }
    });
  }

  spawnHitEffect(x, y, frame = 0, damage = 0, blocked = false) {
    const fx = this.scene.add.sprite(x, y, `combat_fx_${String(frame).padStart(2, '0')}`);
    fx.setScale(1.8);
    fx.setDepth(1000);
    this.scene.tweens.add({
      targets: fx,
      scale: 2.6,
      alpha: 0,
      duration: 220,
      onComplete: () => fx.destroy(),
    });

    if (damage > 0) {
      const txt = this.scene.add
        .text(x, y - 16, blocked ? `BLOQ -${damage}` : `-${damage}`, {
          fontFamily: 'monospace',
          fontSize: blocked ? '13px' : '16px',
          fontStyle: 'bold',
          color: blocked ? '#7dd3fc' : '#fde047',
          stroke: '#000000',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(1001);

      this.scene.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy(),
      });
    }
  }
}
