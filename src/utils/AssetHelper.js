export class AssetHelper {
  static preloadAll(scene) {
    const v = "?v=4";

    // Player spritesheet (80x80, 66 frames)
    scene.load.spritesheet(
      "player",
      `assets/sprites/player/estagiario.png${v}`,
      {
        frameWidth: 80,
        frameHeight: 80,
      },
    );

    // Enemy spritesheets (80x80, 30 frames)
    scene.load.spritesheet(
      "coworker",
      `assets/sprites/enemies/coworker.png${v}`,
      {
        frameWidth: 80,
        frameHeight: 80,
      },
    );
    scene.load.spritesheet(
      "supervisor",
      `assets/sprites/enemies/supervisor.png${v}`,
      {
        frameWidth: 80,
        frameHeight: 80,
      },
    );
    scene.load.spritesheet(
      "hr_analyst",
      `assets/sprites/enemies/hr_analyst.png${v}`,
      {
        frameWidth: 80,
        frameHeight: 80,
      },
    );
    scene.load.spritesheet(
      "npc_intern",
      `assets/sprites/enemies/npc_intern.png${v}`,
      {
        frameWidth: 80,
        frameHeight: 80,
      },
    );

    // Boss spritesheet (96x96, 30 frames)
    scene.load.spritesheet(
      "director",
      `assets/sprites/bosses/director.png${v}`,
      {
        frameWidth: 96,
        frameHeight: 96,
      },
    );

    // Effects (32x32, 4 frames)
    scene.load.spritesheet("combat_fx", "assets/effects/combat_fx.png", {
      frameWidth: 32,
      frameHeight: 32,
    });

    // Office objects & pickups
    scene.load.image("desk", "assets/objects/desk.png");
    scene.load.image("water_cooler", "assets/objects/water_cooler.png");
    scene.load.image("printer", "assets/objects/printer.png");
    scene.load.image("coffee", "assets/objects/coffee.png");
    scene.load.image("lunch_ticket", "assets/objects/lunch_ticket.png");
    scene.load.image("gold_badge", "assets/objects/gold_badge.png");

    // Backgrounds
    scene.load.image("bg_sector1", "assets/backgrounds/office_sector1.png");
    scene.load.image("bg_sector2", "assets/backgrounds/office_sector2.png");
    scene.load.image("bg_sector3", "assets/backgrounds/office_sector3.png");

    // Royalty-free rock soundtrack
    scene.load.audio("bgm_rock", "assets/audio/rock_theme.wav");
  }
}
