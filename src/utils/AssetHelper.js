export class AssetHelper {
  static _loadSvgFrames(scene, keyPrefix, folder, count, width, height, v) {
    for (let i = 0; i < count; i++) {
      const idx = String(i).padStart(2, "0");
      scene.load.svg(`${keyPrefix}_${idx}`, `${folder}/frame_${idx}.svg${v}`, {
        width,
        height,
      });
    }
  }

  static preloadAll(scene) {
    const v = "?v=31";

    // Player SVG frames (80x80, 88 frames: 11 animations x 8 frames)
    AssetHelper._loadSvgFrames(scene, "player", "assets/sprites/player", 88, 80, 80, v);

    // Enemy SVG frames (80x80, 30 frames)
    AssetHelper._loadSvgFrames(scene, "coworker", "assets/sprites/inimigo_1_coworker", 30, 80, 80, v);
    AssetHelper._loadSvgFrames(scene, "supervisor", "assets/sprites/inimigo_2_supervisor", 30, 80, 80, v);
    AssetHelper._loadSvgFrames(scene, "hr_analyst", "assets/sprites/inimigo_3_hr_analyst", 30, 80, 80, v);
    AssetHelper._loadSvgFrames(scene, "npc_intern", "assets/sprites/npc_intern", 4, 80, 80, v);

    // Boss SVG frames (96x96, 30 frames)
    AssetHelper._loadSvgFrames(scene, "director", "assets/sprites/boss_1_director", 30, 96, 96, v);

    // Effects SVG frames (32x32, 4 frames)
    AssetHelper._loadSvgFrames(scene, "combat_fx", "assets/effects/combat_fx", 4, 32, 32, v);

    // Office objects & pickups
    scene.load.image("desk", "assets/objects/desk.png");
    scene.load.image("water_cooler", "assets/objects/water_cooler.png");
    scene.load.image("printer", "assets/objects/printer.png");
    scene.load.image("coffee", "assets/objects/coffee.png");
    scene.load.image("lunch_ticket", "assets/objects/lunch_ticket.png");
    scene.load.image("gold_badge", "assets/objects/gold_badge.png");

    // Backgrounds
    scene.load.image("bg_menu", "assets/setups/background_inicial.png");
    scene.load.image("bg_sector1", "assets/backgrounds/office_sector1.png");
    scene.load.image("bg_sector2", "assets/backgrounds/office_sector2.png");
    scene.load.image("bg_sector3", "assets/backgrounds/office_sector3.png");

    // Royalty-free rock soundtrack
    scene.load.audio("bgm_rock", "assets/audio/rock_theme.wav");
  }
}
