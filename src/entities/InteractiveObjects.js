/**
 * InteractiveObjects - Helpers for moving platforms, falling bridges, crystals,
 * keys, switches, locked doors, checkpoints, lore tablets, and the Jade Pyrometer.
 */
window.G1694 = window.G1694 || {};

window.G1694.InteractiveObjects = {
  createMovingPlatform(scene, cfg) {
    const plat = scene.physics.add.image(cfg.x, cfg.y, "tile_moving");
    plat.setImmovable(true);
    plat.body.setAllowGravity(false);
    plat.setDepth(5);
    plat.startX = cfg.x;
    plat.startY = cfg.y;
    plat.rangeX = cfg.rangeX || 0;
    plat.rangeY = cfg.rangeY || 0;
    plat.speed = cfg.speed || 1.4;
    plat.phase = cfg.phase || 0;
    plat.prevX = cfg.x;
    plat.prevY = cfg.y;
    plat.deltaX = 0;
    plat.deltaY = 0;
    return plat;
  },

  updateMovingPlatform(plat, time) {
    plat.prevX = plat.x;
    plat.prevY = plat.y;
    const t = time * 0.001 * plat.speed + plat.phase;
    const wave = (Math.sin(t) + 1) * 0.5; // 0..1 smooth oscillation
    plat.x = plat.startX + plat.rangeX * wave;
    plat.y = plat.startY + plat.rangeY * wave;
    plat.body.updateFromGameObject();
    plat.deltaX = plat.x - plat.prevX;
    plat.deltaY = plat.y - plat.prevY;
  },

  createFallingPlatform(scene, x, y) {
    const plat = scene.physics.add.image(x, y, "tile_falling");
    plat.setImmovable(true);
    plat.body.setAllowGravity(false);
    plat.setDepth(5);
    plat.homeX = x;
    plat.homeY = y;
    plat.triggered = false;
    plat.fallen = false;
    return plat;
  },

  triggerFallingPlatform(scene, plat) {
    if (plat.triggered || plat.fallen) return;
    plat.triggered = true;

    // Subtle shake warning before dropping
    scene.tweens.add({
      targets: plat,
      x: plat.homeX + 2,
      duration: 60,
      yoyo: true,
      repeat: 7,
      onComplete: () => {
        if (!plat.active) return;
        plat.fallen = true;
        plat.body.setAllowGravity(true);
        plat.body.setImmovable(false);
        plat.body.setVelocityY(60);

        scene.time.delayedCall(2600, () => {
          if (!plat.active) return;
          plat.body.setAllowGravity(false);
          plat.body.setVelocity(0, 0);
          plat.body.setImmovable(true);
          plat.setPosition(plat.homeX, plat.homeY);
          plat.body.updateFromGameObject();
          plat.triggered = false;
          plat.fallen = false;
        });
      }
    });
  }
};
