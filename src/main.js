/**
 * main.js - Bootstrapper for G1694: Jade Pyrometer
 */
window.G1694 = window.G1694 || {};

window.addEventListener("DOMContentLoaded", () => {
  const CFG = window.G1694.CONFIG;

  const phaserConfig = {
    type: Phaser.AUTO,
    parent: "game-container",
    width: CFG.GAME_WIDTH,
    height: CFG.GAME_HEIGHT,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: "#04130e",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: CFG.GRAVITY },
        debug: false
      }
    },
    scene: [
      window.G1694.BootScene,
      window.G1694.MenuScene,
      window.G1694.GameScene
    ]
  };

  window.G1694.game = new Phaser.Game(phaserConfig);
});
