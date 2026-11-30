import { CAREER_RANKS } from '../config.js';
import { AudioSystem } from './AudioSystem.js';

export class ProgressionSystem {
  constructor(scene) {
    this.scene = scene;
    this.reset();
  }

  reset() {
    this.xp = 0;
    this.score = 0;
    this.level = 1;
    this.rankTitle = CAREER_RANKS[0].title;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.kos = 0;
  }

  getCurrentRank() {
    return CAREER_RANKS[this.level - 1] || CAREER_RANKS[0];
  }

  getNextRank() {
    return CAREER_RANKS[this.level] || null;
  }

  registerHit(points = 25) {
    this.comboCount += 1;
    this.comboTimer = 2200;
    this.score += points * Math.min(5, 1 + Math.floor(this.comboCount / 3));
  }

  addXp(amount, player) {
    this.xp += amount;
    this.score += amount * 2;
    this.kos += 1;

    let promoted = false;
    while (this.level < CAREER_RANKS.length) {
      const next = CAREER_RANKS[this.level];
      if (this.xp >= next.xpRequired) {
        this.level += 1;
        this.rankTitle = next.title;
        promoted = true;
      } else {
        break;
      }
    }

    if (promoted && player) {
      const rank = this.getCurrentRank();
      player.maxHp = 100 + rank.maxHpBonus;
      player.hp = Math.min(player.maxHp, player.hp + 35);
      player.bonusAtk = rank.atkBonus;
      AudioSystem.levelUp();
      this.scene.events.emit('player-promoted', {
        level: this.level,
        title: this.rankTitle,
      });
    }
  }

  update(delta) {
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }
  }
}
