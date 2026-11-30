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

    // Player frame layout (74 frames total)
    const playerAnims = [
      { key: 'player-idle', start: 0, end: 3, frameRate: 6, repeat: -1 },
      { key: 'player-walk-up', start: 4, end: 7, frameRate: 8, repeat: -1 },
      { key: 'player-walk-down', start: 8, end: 11, frameRate: 8, repeat: -1 },
      { key: 'player-walk-side', start: 12, end: 15, frameRate: 8, repeat: -1 },
      { key: 'player-run', start: 16, end: 23, frameRate: 18, repeat: -1 },
      { key: 'player-punch', start: 24, end: 30, frameRate: 15, repeat: 0 },
      { key: 'player-punch-combo', start: 31, end: 42, frameRate: 15, repeat: 0 },
      { key: 'player-kick', start: 43, end: 50, frameRate: 14, repeat: 0 },
      { key: 'player-jump', start: 51, end: 53, frameRate: 9, repeat: 0 },
      { key: 'player-jump-attack', start: 54, end: 58, frameRate: 13, repeat: 0 },
      { key: 'player-hurt', start: 59, end: 60, frameRate: 9, repeat: 0 },
      { key: 'player-knockback', start: 61, end: 63, frameRate: 8, repeat: 0 },
      { key: 'player-block', start: 64, end: 65, frameRate: 7, repeat: -1 },
      { key: 'player-victory', start: 66, end: 69, frameRate: 7, repeat: -1 },
      { key: 'player-defeat', start: 70, end: 73, frameRate: 6, repeat: 0 },
    ];

    playerAnims.forEach((a) => {
      scene.anims.create({
        key: a.key,
        frames: AnimationHelper._frameKeys('player', a.start, a.end, 73),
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
