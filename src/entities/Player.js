import { GAME_CONFIG } from '../config.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player_00');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.isPlayer = true;
    this.setScale(GAME_CONFIG.PLAYER_SCALE);
    this.setOrigin(0.5, 0.96);

    // Foot collider for 2.5D floor movement & prop collisions (80x80 frame)
    this.body.setSize(28, 12);
    this.body.setOffset(26, 64);
    this.body.setCollideWorldBounds(true);

    // Ground shadow
    this.shadow = scene.add.ellipse(x, y + 2, 46, 14, 0x000000, 0.42);
    this.shadow.setDepth(1);

    // Stats
    this.maxHp = 100;
    this.hp = 100;
    this.bonusAtk = 0;
    this.walkSpeed = 145;
    this.runSpeed = 350;

    // 2.5D Jump height (z >= 0)
    this.z = 0;
    this.vz = 0;
    this.isGrounded = true;

    // Combat state
    this.state = 'idle'; // idle, move, attack, hurt, knockback, block, victory, defeat
    this.isAttacking = false;
    this.isBlocking = false;
    this.isDead = false;
    this.invulnerable = false;

    // Combo system
    this.comboStep = 0;
    this.comboWindowTimer = 0;
    this.attackLockTimer = 0;
    this.hurtTimer = 0;

    this.play('player-idle');
  }

  update(delta, input, enemies) {
    if (this.isDead || this.state === 'victory') {
      this.setVelocity(0, 0);
      this._syncVisuals();
      return;
    }

    const dt = delta / 1000;

    // Update jump physics (Z axis)
    if (!this.isGrounded) {
      this.z += this.vz * dt;
      this.vz -= GAME_CONFIG.GRAVITY_Z * dt;
      if (this.z <= 0) {
        this.z = 0;
        this.vz = 0;
        this.isGrounded = true;
        if (this.state === 'attack') {
          this.isAttacking = false;
          this.state = 'idle';
        }
        this._spawnDust();
      }
    }

    // Timers
    if (this.comboWindowTimer > 0) {
      this.comboWindowTimer -= delta;
      if (this.comboWindowTimer <= 0) this.comboStep = 0;
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.state = 'idle';
        this.setVelocity(0, 0);
      } else {
        this._clampFloor();
        this._syncVisuals();
        return;
      }
    }

    if (this.attackLockTimer > 0) {
      this.attackLockTimer -= delta;
      if (this.attackLockTimer <= 0) {
        this.isAttacking = false;
        this.state = 'idle';
      }
    }

    // Block
    if (this.isGrounded && !this.isAttacking && input.isBlocking()) {
      this.isBlocking = true;
      this.state = 'block';
      this.setVelocity(0, 0);
      this._playSafe('player-block');
      this._syncVisuals();
      return;
    } else {
      this.isBlocking = false;
    }

    // Jump
    if (this.isGrounded && !this.isAttacking && input.justPressedJump()) {
      this.isGrounded = false;
      this.vz = 510;
      AudioSystem.jump();
      this._playSafe('player-jump');
    }

    // Attacks
    if (!this.isAttacking) {
      if (!this.isGrounded && (input.justPressedPunch() || input.justPressedKick())) {
        this._performJumpAttack(enemies);
      } else if (this.isGrounded && input.justPressedPunch()) {
        this._performPunch(enemies);
      } else if (this.isGrounded && input.justPressedKick()) {
        this._performKick(enemies);
      }
    }

    // Movement
    const move = input.getMoveVector();
    if (this.isAttacking && this.isGrounded) {
      // Slight forward step during grounded attacks, no free steering
      this.setVelocity(this.body.velocity.x * 0.85, 0);
    } else {
      const speed = input.isRunning() && move.length() > 0.1 ? this.runSpeed : this.walkSpeed;
      this.setVelocity(move.x * speed, move.y * (speed * 0.78));

      if (move.x !== 0) {
        this.flipX = move.x < 0;
      }

      if (!this.isAttacking) {
        if (!this.isGrounded) {
          // Drive jump frame directly from vertical velocity so hair ALWAYS animates
          const jumpAnim = this.anims.get('player-jump');
          if (jumpAnim && jumpAnim.frames.length >= 3) {
            const last = jumpAnim.frames.length - 1;
            const mid = Math.floor(last / 2);
            const fIdx = this.vz > 140 ? 1 : this.vz > -140 ? mid : Math.max(0, last - 1);
            this.anims.stop();
            this.setFrame(jumpAnim.frames[fIdx].frame.name);
          }
        } else if (move.length() > 0.1) {
          const isVertical = Math.abs(move.y) > Math.abs(move.x) * 1.25;
          if (speed === this.runSpeed) {
            if (isVertical) {
              this._playSafe(move.y < 0 ? 'player-run-up' : 'player-run-down');
            } else {
              this._playSafe('player-run');
            }
          } else if (isVertical) {
            this._playSafe(move.y < 0 ? 'player-walk-up' : 'player-walk-down');
          } else {
            this._playSafe('player-walk-side');
          }
        } else {
          this._playSafe('player-idle');
        }
      }
    }

    this._clampFloor();
    this._syncVisuals();
  }

  _performPunch(enemies) {
    this.isAttacking = true;
    this.state = 'attack';
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboWindowTimer = 580;

    const isFinisher = this.comboStep === 3;
    this.attackLockTimer = isFinisher ? 440 : 290;

    if (isFinisher) {
      this.play('player-punch-combo', true);
      AudioSystem.punchCombo();
      AudioSystem.voiceShout('combo');
    } else {
      this.play('player-punch', true);
      AudioSystem.punch();
      AudioSystem.voiceShout(this.comboStep === 1 ? 'ha' : 'ia');
    }

    const dir = this.flipX ? -1 : 1;
    this.setVelocityX(dir * (isFinisher ? 110 : 55));

    this.scene.time.delayedCall(isFinisher ? 120 : 75, () => {
      if (this.isDead || this.state === 'hurt') return;
      this.scene.combat.resolveAttack(this, enemies, {
        reach: isFinisher ? 82 : 68,
        damage: (isFinisher ? 22 : 12) + this.bonusAtk,
        knockbackX: isFinisher ? 260 : 120,
        isHeavy: isFinisher,
      });
    });
  }

  _performKick(enemies) {
    this.isAttacking = true;
    this.state = 'attack';
    this.comboStep = 0;
    this.attackLockTimer = 420;
    this.play('player-kick', true);
    AudioSystem.kick();
    AudioSystem.voiceShout('ta');

    const dir = this.flipX ? -1 : 1;
    this.setVelocityX(dir * 85);

    this.scene.time.delayedCall(110, () => {
      if (this.isDead || this.state === 'hurt') return;
      this.scene.combat.resolveAttack(this, enemies, {
        reach: 86,
        damage: 19 + this.bonusAtk,
        knockbackX: 250,
        isHeavy: true,
      });
    });
  }

  _performJumpAttack(enemies) {
    this.isAttacking = true;
    this.state = 'attack';
    this.attackLockTimer = 360;
    this.play('player-jump-attack', true);
    AudioSystem.kick();
    AudioSystem.voiceShout('ia');

    this.scene.time.delayedCall(80, () => {
      if (this.isDead) return;
      this.scene.combat.resolveAttack(this, enemies, {
        reach: 84,
        damage: 20 + this.bonusAtk,
        knockbackX: 240,
        isHeavy: true,
      });
    });
  }

  takeDamage(amount, knockbackX = 0, isHeavy = false, blocked = false) {
    if (this.isDead || this.invulnerable) return;

    this.hp = Math.max(0, this.hp - amount);
    this.scene.events.emit('player-hp-changed', this.hp, this.maxHp);

    if (this.hp <= 0) {
      this.die();
      return;
    }

    if (blocked) {
      this.setVelocity(knockbackX, 0);
      this.setTint(0x38bdf8);
      this.scene.time.delayedCall(120, () => {
        if (this.active) this.clearTint();
      });
      const txt = this.scene.add
        .text(this.x, this.y - 78, 'DEFENDEU!', {
          fontFamily: 'monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#38bdf8',
          stroke: '#0f172a',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(this.y + 30);
      this.scene.tweens.add({
        targets: txt,
        y: txt.y - 22,
        alpha: 0,
        duration: 420,
        onComplete: () => txt.destroy(),
      });
      return;
    }

    this.isAttacking = false;
    this.comboStep = 0;
    this.state = isHeavy ? 'knockback' : 'hurt';
    this.hurtTimer = isHeavy ? 460 : 240;
    this.setVelocity(knockbackX, 0);
    this.play(isHeavy ? 'player-knockback' : 'player-hurt', true);

    this.invulnerable = true;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.45,
      yoyo: true,
      repeat: 5,
      duration: 75,
      onComplete: () => {
        if (this.active) this.alpha = 1;
        this.invulnerable = false;
      },
    });
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.scene.events.emit('player-hp-changed', this.hp, this.maxHp);
  }

  playVictory() {
    this.state = 'victory';
    this.setVelocity(0, 0);
    this.play('player-victory', true);
  }

  die() {
    this.isDead = true;
    this.state = 'defeat';
    this.setVelocity(0, 0);
    this.play('player-defeat', true);
    AudioSystem.ko();
    this.scene.time.delayedCall(1200, () => {
      this.scene.events.emit('player-defeated');
    });
  }

  _spawnDust() {
    const fx = this.scene.add.sprite(this.x, this.y, 'combat_fx_02');
    fx.setScale(1.6).setDepth(this.y - 1);
    this.scene.tweens.add({
      targets: fx,
      alpha: 0,
      scale: 2.2,
      duration: 240,
      onComplete: () => fx.destroy(),
    });
  }

  _clampFloor() {
    this.y = Phaser.Math.Clamp(this.y, GAME_CONFIG.FLOOR_TOP, GAME_CONFIG.FLOOR_BOTTOM);
  }

  _syncVisuals() {
    // Visual jump offset without moving physics Y
    this.setOrigin(0.5, 0.96 + (this.z / (80 * GAME_CONFIG.PLAYER_SCALE)));
    this.setDepth(this.y);
    this.shadow.setPosition(this.x, this.y + 3);
    const sScale = Math.max(0.55, 1 - this.z / 220);
    this.shadow.setScale(sScale);
    this.shadow.setDepth(this.y - 2);
  }

  _playSafe(key) {
    if (this.anims.currentAnim?.key !== key) {
      this.play(key, true);
    }
  }
}
