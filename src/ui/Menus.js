export class Menus {
  static createButton(scene, x, y, label, onClick, width = 220, height = 46, bgColor = 0x2563eb) {
    const container = scene.add.container(x, y);
    const bg = scene.add.rectangle(0, 0, width, height, bgColor, 1)
      .setStrokeStyle(2, 0x22d3ee)
      .setInteractive({ useHandCursor: true });

    const txt = scene.add.text(0, 0, label, {
      fontFamily: 'monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(Phaser.Display.Color.IntegerToColor(bgColor).brighten(20).color);
      container.setScale(1.04);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(bgColor);
      container.setScale(1);
    });

    bg.on('pointerdown', () => {
      container.setScale(0.97);
      onClick();
    });

    container.add([bg, txt]);
    return container;
  }
}
