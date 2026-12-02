export class InputSystem {
  constructor(scene) {
    this.scene = scene;
    const kb = scene.input.keyboard;

    this.keys = kb.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
      arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      punch: Phaser.Input.Keyboard.KeyCodes.J,
      punchAlt: Phaser.Input.Keyboard.KeyCodes.Z,
      kick: Phaser.Input.Keyboard.KeyCodes.K,
      kickAlt: Phaser.Input.Keyboard.KeyCodes.X,
      block: Phaser.Input.Keyboard.KeyCodes.L,
      blockAlt: Phaser.Input.Keyboard.KeyCodes.C,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      run: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      pause: Phaser.Input.Keyboard.KeyCodes.P,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
    });

    // Virtual touch state updated by TouchControls
    this.touch = {
      moveX: 0,
      moveY: 0,
      punch: false,
      kick: false,
      jump: false,
      block: false,
      run: false,
    };

    this._prevTouch = { punch: false, kick: false, jump: false };

    // Double-tap any direction (left/right/up/down) for run
    this._lastDirTap = { dir: '', time: 0 };
    this._doubleTapRunning = false;
  }

  getMoveVector() {
    let x = this.touch.moveX;
    let y = this.touch.moveY;

    if (this.keys.left.isDown || this.keys.arrowLeft.isDown) x -= 1;
    if (this.keys.right.isDown || this.keys.arrowRight.isDown) x += 1;
    if (this.keys.up.isDown || this.keys.arrowUp.isDown) y -= 1;
    if (this.keys.down.isDown || this.keys.arrowDown.isDown) y += 1;

    x = Phaser.Math.Clamp(x, -1, 1);
    y = Phaser.Math.Clamp(y, -1, 1);

    const vec = new Phaser.Math.Vector2(x, y);
    if (vec.length() > 1) vec.normalize();

    // Detect double-tap run in any direction (horizontal or vertical)
    if (
      Phaser.Input.Keyboard.JustDown(this.keys.left) ||
      Phaser.Input.Keyboard.JustDown(this.keys.arrowLeft)
    ) {
      this._registerTap('left');
    } else if (
      Phaser.Input.Keyboard.JustDown(this.keys.right) ||
      Phaser.Input.Keyboard.JustDown(this.keys.arrowRight)
    ) {
      this._registerTap('right');
    } else if (
      Phaser.Input.Keyboard.JustDown(this.keys.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.arrowUp)
    ) {
      this._registerTap('up');
    } else if (
      Phaser.Input.Keyboard.JustDown(this.keys.down) ||
      Phaser.Input.Keyboard.JustDown(this.keys.arrowDown)
    ) {
      this._registerTap('down');
    }

    if (Math.abs(x) < 0.2 && Math.abs(y) < 0.2) {
      this._doubleTapRunning = false;
    }

    return vec;
  }

  _registerTap(dir) {
    const now = this.scene.time.now;
    if (this._lastDirTap.dir === dir && now - this._lastDirTap.time < 260) {
      this._doubleTapRunning = true;
    }
    this._lastDirTap = { dir, time: now };
  }

  isRunning() {
    return (
      this.keys.run.isDown ||
      this.touch.run ||
      this._doubleTapRunning
    );
  }

  isBlocking() {
    return this.keys.block.isDown || this.keys.blockAlt.isDown || this.touch.block;
  }

  justPressedPunch() {
    const kb =
      Phaser.Input.Keyboard.JustDown(this.keys.punch) ||
      Phaser.Input.Keyboard.JustDown(this.keys.punchAlt);
    const t = this.touch.punch && !this._prevTouch.punch;
    this._prevTouch.punch = this.touch.punch;
    return kb || t;
  }

  justPressedKick() {
    const kb =
      Phaser.Input.Keyboard.JustDown(this.keys.kick) ||
      Phaser.Input.Keyboard.JustDown(this.keys.kickAlt);
    const t = this.touch.kick && !this._prevTouch.kick;
    this._prevTouch.kick = this.touch.kick;
    return kb || t;
  }

  justPressedJump() {
    const kb = Phaser.Input.Keyboard.JustDown(this.keys.jump);
    const t = this.touch.jump && !this._prevTouch.jump;
    this._prevTouch.jump = this.touch.jump;
    return kb || t;
  }

  justPressedPause() {
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.pause) ||
      Phaser.Input.Keyboard.JustDown(this.keys.esc)
    );
  }
}
