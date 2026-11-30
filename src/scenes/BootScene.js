export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.scale.on('orientationchange', () => {
      this._checkOrientation();
    });
    this._checkOrientation();
    this.scene.start('PreloadScene');
  }

  _checkOrientation() {
    const hint = document.getElementById('rotate-hint');
    const dismiss = document.getElementById('dismiss-rotate');
    if (!hint) return;
    if (dismiss && !dismiss.dataset.bound) {
      dismiss.dataset.bound = '1';
      dismiss.addEventListener('click', () => {
        hint.classList.add('hidden');
        hint.dataset.dismissed = '1';
      });
    }
    const isMobile = window.innerWidth <= 850;
    const isPortrait = window.innerHeight > window.innerWidth;
    if (isMobile && isPortrait && !hint.dataset.dismissed) {
      hint.classList.remove('hidden');
    } else {
      hint.classList.add('hidden');
    }
  }
}
