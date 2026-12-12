/**
 * MenuScene - Renders the animated jade fantasy backdrop behind the Main Menu.
 */
window.G1694 = window.G1694 || {};

window.G1694.MenuScene = class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MenuScene" });
  }

  create() {
    const W = window.G1694.CONFIG.GAME_WIDTH;
    const H = window.G1694.CONFIG.GAME_HEIGHT;

    this.add.image(W / 2, H / 2, "bg_sky_forest");
    this.farBg = this.add.tileSprite(W / 2, H / 2, W, H, "bg_far_forest").setAlpha(0.85);
    this.nearBg = this.add.tileSprite(W / 2, H / 2, W, H, "bg_near_forest").setAlpha(0.95);

    // Floating Jade Pyrometer silhouette & glowing crystals on left/right
    const leftPyro = this.add.image(135, 345, "pyrometer").setScale(1.6).setAlpha(0.88);
    const rightPortal = this.add.image(825, 355, "exit_portal").setScale(1.5).setAlpha(0.85);

    this.tweens.add({
      targets: leftPyro,
      y: 332,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });

    this.tweens.add({
      targets: rightPortal,
      alpha: 0.65,
      duration: 1800,
      yoyo: true,
      repeat: -1
    });

    // Animated floating crystals across the background
    for (let i = 0; i < 6; i++) {
      const cx = 110 + i * 150;
      const cy = 120 + (i % 3) * 55;
      const crystal = this.add.sprite(cx, cy, "crystal").setScale(1.4).setAlpha(0.75);
      crystal.play("crystal_spin");
      this.tweens.add({
        targets: crystal,
        y: cy - 14,
        duration: 1600 + i * 240,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }

    // Ground ledge & idle adventurer preview
    for (let x = 0; x < W; x += 32) {
      this.add.image(x + 16, 444, "tile_forest_top");
      this.add.image(x + 16, 476, "tile_forest_body");
      this.add.image(x + 16, 508, "tile_forest_body");
      this.add.image(x + 16, 540, "tile_forest_body");
    }

    const hero = this.add.sprite(225, 412, "player", 0).setScale(1.4);
    hero.play("player_idle");

    // Ambient rising emerald fireflies
    this.add.particles(0, 0, "particle_jade", {
      x: { min: 0, max: W },
      y: { min: 380, max: H },
      lifespan: 3800,
      speedY: { min: -35, max: -15 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.7, end: 0 },
      frequency: 140,
      blendMode: "ADD"
    });

    // Start menu music once user interacts with page
    const unlockOnce = () => {
      window.G1694.AudioSystem.unlock();
      window.G1694.AudioSystem.startMusic("menu");
    };
    this.input.once("pointerdown", unlockOnce);
    this.input.keyboard.once("keydown", unlockOnce);
  }

  update() {
    if (this.farBg) this.farBg.tilePositionX += 0.18;
    if (this.nearBg) this.nearBg.tilePositionX += 0.42;
  }
};
