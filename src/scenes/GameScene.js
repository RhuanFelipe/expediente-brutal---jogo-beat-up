import { GAME_CONFIG, SECTORS } from '../config.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { NPC } from '../entities/NPC.js';
import { InputSystem } from '../systems/InputSystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.sectorIndex = data?.sectorIndex || 0;
    this.carryState = data?.carryState || null;
  }

  create() {
    this.sector = SECTORS[this.sectorIndex];
    this.physics.world.setBounds(0, GAME_CONFIG.FLOOR_TOP - 20, GAME_CONFIG.WORLD_WIDTH, GAME_CONFIG.HEIGHT);
    if (this.sectorIndex === 0) {
      this.cameras.main.fadeIn(750, 0, 0, 0);
    } else {
      const ui = this.scene.get('UIScene');
      if (ui && ui.fadeIn) {
        ui.fadeIn(750);
      } else {
        this.cameras.main.fadeIn(750, 0, 0, 0);
      }
    }

    // Background
    this.add.image(0, 0, this.sector.bgKey).setOrigin(0).setDepth(0);

    // Systems
    AudioSystem.startBgm(this);
    this.inputSystem = new InputSystem(this);
    this.combat = new CombatSystem(this);
    this.progression = new ProgressionSystem(this);

    // Player
    this.player = new Player(this, 110, 325);
    if (this.carryState) {
      Object.assign(this.progression, this.carryState.progression);
      this.player.maxHp = this.carryState.maxHp;
      this.player.hp = Math.min(this.carryState.maxHp, this.carryState.hp + 25);
      this.player.bonusAtk = this.carryState.bonusAtk;
    }

    // Props, NPC, Enemies, Pickups
    this.propsGroup = this.physics.add.staticGroup();
    this.enemies = [];
    this.pickups = [];
    this.npcs = [];
    this._buildSectorProps();

    if (this.sectorIndex === 0) {
      this.npcs.push(
        new NPC(this, 240, 245, '“Cuidado! O Supervisor bloqueia e o café recupera HP!”')
      );
    }

    this.physics.add.collider(this.player, this.propsGroup);

    // Camera
    this.cameras.main.setBounds(0, 0, GAME_CONFIG.WORLD_WIDTH, GAME_CONFIG.HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // Wave state
    this.nextWaveIdx = 0;
    this.waveActive = false;
    this.waveCamX = 0;
    this.sectorCleared = false;
    this.transitioning = false;

    // Launch UIScene if not active
    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene');
    }

    this.time.delayedCall(60, () => {
      this.events.emit('sector-changed', this.sector.name);
      this._syncHud();
    });

    this.events.once('player-defeated', () => this._endGame(false));
    this.events.once('boss-defeated', () => {
      this.player.playVictory();
      this.time.delayedCall(1500, () => this._endGame(true));
    });
  }

  _buildSectorProps() {
    const layout = [
      { key: 'desk', x: 350, y: 240 },
      { key: 'water_cooler', x: 520, y: 228 },
      { key: 'printer', x: 830, y: 235 },
      { key: 'desk', x: 1120, y: 242 },
      { key: 'water_cooler', x: 1320, y: 228 },
    ];

    layout.forEach((item) => {
      const prop = this.propsGroup.create(item.x, item.y, item.key);
      prop.setScale(1.85).setOrigin(0.5, 0.85).setDepth(item.y);
      prop.refreshBody();
      // Shrink physics footprint to bottom edge for 2.5D walk-behind
      prop.body.setSize(prop.displayWidth * 0.8, 14);
      prop.body.setOffset(prop.displayWidth * 0.1, prop.displayHeight - 16);
    });
  }

  update(_time, delta) {
    if (this.transitioning) return;

    if (this.inputSystem.justPressedPause()) {
      const ui = this.scene.get('UIScene');
      if (ui) ui.togglePause();
      return;
    }

    this.progression.update(delta);
    this.player.update(delta, this.inputSystem, this.enemies);

    if (this.waveActive) {
      this.player.x = Phaser.Math.Clamp(
        this.player.x,
        this.waveCamX + 26,
        this.waveCamX + GAME_CONFIG.WIDTH - 26
      );
    }

    // Update NPCs
    this.npcs.forEach((npc) => npc.checkProximity(this.player));

    // Update Enemies
    this.enemies = this.enemies.filter((e) => e.active);
    this.enemies.forEach((e) => e.update(delta, this.player));

    // Check pickups
    this._updatePickups();

    // Check waves
    this._updateWaves();

    // Check sector exit at elevator
    if (this.sectorCleared && this.player.x >= GAME_CONFIG.WORLD_WIDTH - 135) {
      this._advanceSector();
    }

    this._syncHud();
  }

  _updateWaves() {
    if (this.waveActive) {
      const alive = this.enemies.some((e) => !e.isDead);
      if (!alive) {
        this.waveActive = false;
        this.cameras.main.setBounds(0, 0, GAME_CONFIG.WORLD_WIDTH, GAME_CONFIG.HEIGHT);
        this.physics.world.setBounds(
          0,
          GAME_CONFIG.FLOOR_TOP - 20,
          GAME_CONFIG.WORLD_WIDTH,
          GAME_CONFIG.HEIGHT
        );
        if (this.nextWaveIdx >= this.sector.waves.length) {
          this.sectorCleared = true;
          if (this.sectorIndex < SECTORS.length - 1) {
            this.events.emit('show-go-arrow', true);
          }
        } else {
          this.events.emit('show-go-arrow', true);
        }
      }
      return;
    }

    if (this.nextWaveIdx < this.sector.waves.length) {
      const wave = this.sector.waves[this.nextWaveIdx];
      if (this.player.x >= wave.triggerX) {
        this.events.emit('show-go-arrow', false);
        this._spawnWave(wave);
        this.nextWaveIdx += 1;
        this.waveActive = true;
      }
    }
  }

  _spawnWave(wave) {
    // Lock camera and physics bounds around arena until all enemies are defeated
    const camX = Phaser.Math.Clamp(
      this.player.x - 160,
      0,
      GAME_CONFIG.WORLD_WIDTH - GAME_CONFIG.WIDTH
    );
    this.waveCamX = camX;
    this.cameras.main.setBounds(camX, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
    this.physics.world.setBounds(
      camX,
      GAME_CONFIG.FLOOR_TOP - 20,
      GAME_CONFIG.WIDTH,
      GAME_CONFIG.HEIGHT
    );

    if (wave.enemies) {
      wave.enemies.forEach((cfg) => {
        const spawnX = Phaser.Math.Clamp(cfg.x, camX + 60, camX + GAME_CONFIG.WIDTH - 50);
        const enemy = new Enemy(this, spawnX, cfg.y, cfg.type);
        this.physics.add.collider(enemy, this.propsGroup);
        this.enemies.push(enemy);
      });
    }

    if (wave.boss) {
      const bossX = Phaser.Math.Clamp(wave.boss.x, camX + 120, camX + GAME_CONFIG.WIDTH - 60);
      const boss = new Boss(this, bossX, wave.boss.y);
      this.physics.add.collider(boss, this.propsGroup);
      this.enemies.push(boss);
    }
  }

  maybeDropPickup(x, y) {
    if (Math.random() > 0.45) return;
    const roll = Math.random();
    const type = roll < 0.45 ? 'coffee' : roll < 0.8 ? 'lunch_ticket' : 'gold_badge';
    const item = this.add.sprite(x, y - 10, type).setScale(1.7).setDepth(y);
    item.pickupType = type;

    this.tweens.add({
      targets: item,
      y: y - 18,
      yoyo: true,
      repeat: -1,
      duration: 500,
    });
    this.pickups.push(item);
  }

  _updatePickups() {
    this.pickups = this.pickups.filter((p) => {
      if (!p.active) return false;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, p.x, p.y);
      if (dist < 44) {
        AudioSystem.pickup();
        if (p.pickupType === 'coffee') {
          this.player.heal(30);
        } else if (p.pickupType === 'lunch_ticket') {
          this.player.heal(50);
          this.progression.score += 100;
        } else if (p.pickupType === 'gold_badge') {
          this.progression.addXp(55, this.player);
        }
        p.destroy();
        return false;
      }
      return true;
    });
  }

  _advanceSector() {
    if (this.sectorIndex >= SECTORS.length - 1) return;
    this.transitioning = true;
    this.player.setVelocity(0, 0);
    this.player.setFlipX(false);
    this.player.play('player-walk-side', true);
    this.tweens.add({
      targets: this.player,
      x: Math.min(GAME_CONFIG.WORLD_WIDTH - 65, this.player.x + 48),
      duration: 700,
      ease: 'Sine.easeOut',
    });
    this.events.emit('show-go-arrow', false);

    const doRestart = () => {
      this.scene.restart({
        sectorIndex: this.sectorIndex + 1,
        carryState: {
          hp: this.player.hp,
          maxHp: this.player.maxHp,
          bonusAtk: this.player.bonusAtk,
          progression: {
            xp: this.progression.xp,
            score: this.progression.score,
            level: this.progression.level,
            rankTitle: this.progression.rankTitle,
            kos: this.progression.kos,
          },
        },
      });
    };

    const ui = this.scene.get('UIScene');
    if (ui && ui.fadeOut) {
      ui.fadeOut(750, doRestart);
    } else {
      this.cameras.main.fadeOut(750, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', doRestart);
    }
  }

  _endGame(victory) {
    if (this.transitioning) return;
    this.transitioning = true;
    const goEnd = () => {
      this.scene.stop('UIScene');
      this.scene.start('GameOverScene', {
        victory,
        score: this.progression.score,
        rankTitle: this.progression.rankTitle,
        kos: this.progression.kos,
      });
    };
    const ui = this.scene.get('UIScene');
    if (ui && ui.fadeOut) {
      ui.fadeOut(650, goEnd);
    } else {
      this.cameras.main.fadeOut(650, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', goEnd);
    }
  }

  _syncHud() {
    const next = this.progression.getNextRank();
    this.events.emit('hud-sync', {
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      level: this.progression.level,
      rankTitle: this.progression.rankTitle,
      xp: this.progression.xp,
      nextXp: next ? next.xpRequired : null,
      score: this.progression.score,
      combo: this.progression.comboCount,
    });
  }
}
