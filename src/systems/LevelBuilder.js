/**
 * LevelBuilder - Constructs static terrain, moving/falling platforms, hazards,
 * collectibles, puzzle props, and goal portals for a GameScene stage.
 */
window.G1694 = window.G1694 || {};

window.G1694.LevelBuilder = (function () {
  function buildPlatforms(scene, levelData, T, biome) {
    const solids = scene.physics.add.staticGroup();
    levelData.platforms.forEach((p) => {
      for (let row = 0; row < p.h; row++) {
        const key = row === 0 ? `tile_${biome}_top` : `tile_${biome}_body`;
        for (let col = 0; col < p.w; col++) {
          const tile = solids.create((p.tx + col) * T + 16, (p.ty + row) * T + 16, key);
          tile.setDepth(4);
        }
      }
    });
    return solids;
  }

  function buildMovingPlatforms(scene, levelData, T) {
    const movingPlatforms = [];
    const movingGroup = scene.physics.add.group({ allowGravity: false, immovable: true });
    levelData.movingPlatforms.forEach((cfg) => {
      const mp = window.G1694.InteractiveObjects.createMovingPlatform(scene, {
        x: cfg.tx * T + 48,
        y: cfg.ty * T + 10,
        rangeX: (cfg.rangeTx || 0) * T,
        rangeY: (cfg.rangeTy || 0) * T,
        speed: cfg.speed || 1.4,
        phase: cfg.phase || 0
      });
      movingGroup.add(mp);
      movingPlatforms.push(mp);
    });
    return { movingPlatforms, movingGroup };
  }

  function buildFallingPlatforms(scene, levelData, T) {
    const fallingGroup = scene.physics.add.group({ allowGravity: false, immovable: true });
    levelData.fallingPlatforms.forEach((cfg) => {
      for (let i = 0; i < cfg.count; i++) {
        const fp = window.G1694.InteractiveObjects.createFallingPlatform(
          scene,
          (cfg.tx + i) * T + 16,
          cfg.ty * T + 10
        );
        fallingGroup.add(fp);
      }
    });
    return fallingGroup;
  }

  function buildHazards(scene, levelData, T) {
    const hazards = scene.physics.add.staticGroup();
    levelData.spikes.forEach((s) => {
      for (let i = 0; i < s.count; i++) {
        const sp = hazards.create((s.tx + i) * T + 16, s.ty * T - 8, "spikes");
        sp.setDepth(6);
        sp.body.setSize(28, 12);
        sp.body.setOffset(2, 4);
      }
    });

    const orbs = [];
    const orbGroup = scene.physics.add.group({ allowGravity: false, immovable: true });
    levelData.orbs.forEach((o) => {
      const orb = scene.physics.add.image(o.tx * T + 16, o.ty * T + 16, "energy_orb").setDepth(7);
      orb.body.setAllowGravity(false);
      orb.body.setCircle(8, 4, 4);
      orb.startX = orb.x;
      orb.startY = orb.y;
      orb.rangeX = (o.rangeTx || 0) * T;
      orb.rangeY = (o.rangeTy || 0) * T;
      orb.speed = o.speed || 2.0;
      orb.phase = o.phase || 0;
      orbGroup.add(orb);
      orbs.push(orb);
    });

    return { hazards, orbs, orbGroup };
  }

  function buildCollectibles(scene, levelData, T) {
    const crystals = scene.physics.add.group({ allowGravity: false });
    levelData.crystals.forEach((c, idx) => {
      const cry = crystals.create(c.tx * T + 16, c.ty * T + 16, "crystal").setDepth(7);
      cry.play("crystal_spin");
      cry.baseY = cry.y;
      scene.tweens.add({
        targets: cry,
        y: cry.baseY - 5,
        duration: 950 + (idx % 4) * 140,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    });

    const relicGroup = scene.physics.add.group({ allowGravity: false });
    if (levelData.relic) {
      const r = relicGroup.create(
        levelData.relic.tx * T + 16,
        levelData.relic.ty * T + 14,
        "relic"
      ).setDepth(7);
      scene.tweens.add({
        targets: r,
        y: r.y - 6,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }

    const heartPickups = scene.physics.add.group({ allowGravity: false });
    levelData.hearts.forEach((h) => {
      const heart = heartPickups.create(h.tx * T + 16, h.ty * T + 16, "heart").setDepth(7);
      scene.tweens.add({
        targets: heart,
        y: heart.y - 5,
        duration: 900,
        yoyo: true,
        repeat: -1
      });
    });

    const keyPickups = scene.physics.add.group({ allowGravity: false });
    levelData.keys.forEach((k) => {
      const keyObj = keyPickups.create(k.tx * T + 16, k.ty * T + 16, "key").setDepth(7);
      keyObj.keyId = k.id;
      scene.tweens.add({
        targets: keyObj,
        y: keyObj.y - 5,
        duration: 1000,
        yoyo: true,
        repeat: -1
      });
    });

    return { crystals, relicGroup, heartPickups, keyPickups };
  }

  function buildInteractiveProps(scene, levelData, T) {
    const doors = [];
    const doorGroup = scene.physics.add.staticGroup();
    levelData.doors.forEach((d) => {
      const door = doorGroup.create(d.tx * T + 16, d.ty * T - 32, "door_locked").setDepth(6);
      door.doorId = d.id;
      door.requiresKey = !!d.requiresKey;
      door.requiresSwitches = d.requiresSwitches || [];
      door.isOpen = false;
      doors.push(door);
    });

    const switches = [];
    levelData.switches.forEach((sw) => {
      const sprite = scene.add.image(sw.tx * T + 16, sw.ty * T - 16, "switch_off").setDepth(6);
      sprite.switchId = sw.id;
      sprite.targetDoor = sw.targetDoor;
      sprite.activated = false;
      switches.push(sprite);
    });

    const checkpoints = [];
    levelData.checkpoints.forEach((cp) => {
      const flag = scene.add.image(cp.tx * T + 16, cp.ty * T - 24, "checkpoint_off").setDepth(5);
      flag.activated = false;
      checkpoints.push(flag);
    });

    const tablets = [];
    levelData.tablets.forEach((tb) => {
      const tab = scene.add.image(tb.tx * T + 16, tb.ty * T - 17, "tablet").setDepth(5);
      tab.loreTitle = tb.title;
      tab.loreText = tb.text;
      tablets.push(tab);
    });

    let exitPortal = null;
    let pyrometer = null;
    let pyroGlow = null;
    if (levelData.exit) {
      const ex = levelData.exit;
      exitPortal = scene.add.image(ex.tx * T + 16, ex.ty * T - 32, "exit_portal").setDepth(5);
      const portalGlow = scene.add.circle(exitPortal.x, exitPortal.y, 38, 0x3ef7a6, 0.14).setDepth(4);
      scene.tweens.add({
        targets: exitPortal,
        y: exitPortal.y - 4,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      scene.tweens.add({
        targets: portalGlow,
        scale: 1.18,
        alpha: 0.28,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
    if (levelData.pyrometer) {
      const py = levelData.pyrometer;
      pyrometer = scene.add.image(py.tx * T + 16, py.ty * T - 40, "pyrometer").setDepth(6);
      pyroGlow = scene.add.circle(pyrometer.x, pyrometer.y, 56, 0x3ef7a6, 0.2).setDepth(4);
      scene.tweens.add({
        targets: pyroGlow,
        scale: 1.25,
        alpha: 0.36,
        duration: 1200,
        yoyo: true,
        repeat: -1
      });
    }

    return { doors, doorGroup, switches, checkpoints, tablets, exitPortal, pyrometer, pyroGlow };
  }

  function buildStage(scene, levelData) {
    const T = window.G1694.CONFIG.TILE_SIZE;
    const biome = levelData.biome;

    const solids = buildPlatforms(scene, levelData, T, biome);
    const { movingPlatforms, movingGroup } = buildMovingPlatforms(scene, levelData, T);
    const fallingGroup = buildFallingPlatforms(scene, levelData, T);
    const { hazards, orbs, orbGroup } = buildHazards(scene, levelData, T);
    const { crystals, relicGroup, heartPickups, keyPickups } = buildCollectibles(scene, levelData, T);
    const props = buildInteractiveProps(scene, levelData, T);

    return Object.assign(
      {
        solids,
        movingPlatforms,
        movingGroup,
        fallingGroup,
        hazards,
        orbs,
        orbGroup,
        crystals,
        relicGroup,
        heartPickups,
        keyPickups
      },
      props
    );
  }

  return { buildStage };
})();
