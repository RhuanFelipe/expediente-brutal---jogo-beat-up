export class EnemyAI {
  constructor(enemy, scene) {
    this.enemy = enemy;
    this.scene = scene;
    this.decisionTimer = 0;
    this.flankSign = Math.random() < 0.5 ? -1 : 1;
    this.laneOffset = Phaser.Math.Between(-18, 18);
  }

  update(delta, player) {
    const e = this.enemy;
    if (!e.active || e.isDead || !player || player.isDead) {
      e.setVelocity(0, 0);
      return;
    }

    // Wait out hurt/knockback/attack locks
    if (e.state === 'hurt' || e.state === 'knockback' || e.state === 'attack') {
      return;
    }

    this.decisionTimer -= delta;
    const dx = player.x - e.x;
    const dy = player.y + this.laneOffset - e.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(player.y - e.y);

    e.flipX = dx < 0;

    // Supervisor & Boss can occasionally block when player is swinging nearby
    if (
      (e.enemyType === 'supervisor' || e.enemyType === 'director') &&
      player.isAttacking &&
      absDx < 85 &&
      absDy < 36 &&
      this.decisionTimer <= 0
    ) {
      if (Math.random() < 0.35) {
        e.startBlock(550);
        this.decisionTimer = 700;
        return;
      }
    }

    if (e.isBlocking) return;

    // Attack range check
    const attackRangeX = e.attackRange || 62;
    if (absDx <= attackRangeX && absDy <= 26) {
      e.setVelocity(0, 0);
      if (e.attackCooldown <= 0) {
        const useHeavy = e.enemyType === 'director' && Math.random() < 0.45;
        e.performAttack(useHeavy);
      } else {
        e.playAnim('idle');
      }
      return;
    }

    // Move toward flanking slot beside player
    const targetX = player.x + this.flankSign * (attackRangeX - 10);
    const moveDx = targetX - e.x;
    const moveDy = player.y + this.laneOffset - e.y;

    const vx = Math.abs(moveDx) > 8 ? Math.sign(moveDx) * e.moveSpeed : 0;
    const vy = Math.abs(moveDy) > 6 ? Math.sign(moveDy) * (e.moveSpeed * 0.72) : 0;

    e.setVelocity(vx, vy);
    if (vx !== 0 || vy !== 0) {
      e.playAnim('walk-side');
    } else {
      e.playAnim('idle');
    }
  }
}
