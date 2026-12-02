export class AnimationHelper {
  static _frameKeys(prefix, start, end, maxFrame = end) {
    const clampedEnd = Math.min(end, maxFrame);
    const clampedStart = Math.min(start, clampedEnd);
    const frames = [];
    for (let i = clampedStart; i <= clampedEnd; i++) {
      frames.push({ key: `${prefix}_${String(i).padStart(2, '0')}` });
    }
    return frames;
  }

  static createAll(scene) {
    if (scene.anims.exists('player-idle')) return;

    // Player frame layout (88 frames total: 11 independent animations x 8 frames)
    // 00-07: Parado (Idle)        | 08-15: Correndo (Run)
    // 16-23: Socando (Punch)      | 24-31: Chute no chão (Ground Kick)
    // 32-39: Pulando (Jump)       | 40-47: Chute no ar (Air Kick)
    // 48-55: Defendendo (Block)   | 56-63: Andando para cima (Walk Up)
    // 64-71: Andando para baixo   | 72-79: Andando para direita (Walk Right)
    // 80-87: Andando para esquerda (Walk Left)
    const byList = (indices) =>
      indices.map((i) => ({ key: `player_${String(i).padStart(2, '0')}` }));

    const playerAnims = [
      { key: 'player-idle', start: 104, end: 115, frameRate: 11, repeat: -1 },
      { key: 'player-run', start: 8, end: 15, frameRate: 16, repeat: -1 },
      { key: 'player-punch', start: 16, end: 23, frameRate: 16, repeat: 0 },
      { key: 'player-kick', start: 24, end: 31, frameRate: 15, repeat: 0 },
      { key: 'player-jump', start: 32, end: 39, frameRate: 12, repeat: 0 },
      { key: 'player-jump-attack', start: 40, end: 47, frameRate: 15, repeat: 0 },
      { key: 'player-block', start: 116, end: 123, frameRate: 10, repeat: -1 },
      { key: 'player-walk-up', start: 56, end: 63, frameRate: 10, repeat: -1 },
      { key: 'player-walk-down', start: 64, end: 71, frameRate: 10, repeat: -1 },
      { key: 'player-walk-side', start: 72, end: 79, frameRate: 10, repeat: -1 },
      { key: 'player-walk-left', start: 80, end: 87, frameRate: 10, repeat: -1 },
      { key: 'player-run-up', start: 88, end: 95, frameRate: 16, repeat: -1 },
      { key: 'player-run-down', start: 96, end: 103, frameRate: 16, repeat: -1 },
      {
        key: 'player-punch-combo',
        frames: byList([16, 17, 18, 19, 20, 21, 22, 23, 26, 27, 28, 29]),
        frameRate: 16,
        repeat: 0,
      },
      { key: 'player-hurt', frames: byList([48, 49]), frameRate: 8, repeat: 0 },
      { key: 'player-knockback', frames: byList([35, 36, 37]), frameRate: 8, repeat: 0 },
      { key: 'player-victory', frames: byList([0, 1, 64, 65]), frameRate: 7, repeat: -1 },
      { key: 'player-defeat', frames: byList([37, 38, 39]), frameRate: 6, repeat: 0 },
    ];

    playerAnims.forEach((a) => {
      scene.anims.create({
        key: a.key,
        frames: a.frames || AnimationHelper._frameKeys('player', a.start, a.end, 123),
        frameRate: a.frameRate,
        repeat: a.repeat,
      });
    });

    // Enemies & Boss share the 30-frame layout (0..29)
    const enemyKeys = ['coworker', 'supervisor', 'hr_analyst', 'director'];
    const enemyLayout = [
      { suffix: 'idle', start: 0, end: 3, frameRate: 6, repeat: -1 },
      { suffix: 'walk-side', start: 4, end: 7, frameRate: 8, repeat: -1 },
      { suffix: 'punch', start: 8, end: 14, frameRate: 13, repeat: 0 },
      { suffix: 'kick', start: 15, end: 22, frameRate: 13, repeat: 0 },
      { suffix: 'hurt', start: 23, end: 24, frameRate: 9, repeat: 0 },
      { suffix: 'knockback', start: 25, end: 27, frameRate: 8, repeat: 0 },
      { suffix: 'block', start: 28, end: 29, frameRate: 6, repeat: -1 },
      { suffix: 'defeat', start: 25, end: 29, frameRate: 6, repeat: 0 },
    ];

    enemyKeys.forEach((key) => {
      enemyLayout.forEach((a) => {
        scene.anims.create({
          key: `${key}-${a.suffix}`,
          frames: AnimationHelper._frameKeys(key, a.start, a.end, 29),
          frameRate: a.frameRate,
          repeat: a.repeat,
        });
      });
    });

    // NPC wave animation
    scene.anims.create({
      key: 'npc-idle',
      frames: AnimationHelper._frameKeys('npc_intern', 0, 3, 3),
      frameRate: 5,
      repeat: -1,
    });
  }
}
