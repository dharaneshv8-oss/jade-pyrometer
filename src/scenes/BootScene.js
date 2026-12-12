/**
 * BootScene - Initializes procedural pixel-art assets, animations, and UI modules.
 */
window.G1694 = window.G1694 || {};

window.G1694.BootScene = class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create() {
    window.G1694.TextureGenerator.generateAll(this);
    window.G1694.SaveManager.load();
    window.G1694.HUD.init();
    window.G1694.TouchControls.init();
    window.G1694.MenuController.init();
    window.G1694.MenuController.showMainMenu();
  }
};
