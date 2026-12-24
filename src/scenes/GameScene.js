/**
 * GameScene - Core playable 2D adventure platformer engine for all 5 levels.
 */
window.G1694 = window.G1694 || {};

window.G1694.GameScene = class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
  }

  init(data) {
    this.levelId = (data && data.levelId) || 1;
    this.carryScore = (data && data.carryScore) || 0;
    this.levelData = window.G1694.LevelUtils.getLevelById(this.levelId);
    this.levelId = this.levelData.id;
  }

  create() {
    const T = window.G1694.CONFIG.TILE_SIZE;
    const worldW = this.levelData.widthTiles * T;
    const worldH = this.levelData.heightTiles * T;

    this.stageScore = 0;
    this.crystalsCollected = 0;
    this.totalCrystals = this.levelData.crystals.length;
    this.secretFound = false;
    this.keysHeld = 0;
    this.activatedSwitches = new Set();
    this.isPaused = false;
    this.isStageEnded = false;

    // Physics world bounds
    this.physics.world.setBounds(0, 0, worldW, worldH + 96);
    this.cameras.main.setBounds(0, 0, worldW, worldH);

    // Parallax backgrounds (fixed to camera, scrolled via tilePositionX)
    const biome = this.levelData.biome;
    const viewW = window.G1694.CONFIG.GAME_WIDTH;
    const viewH = window.G1694.CONFIG.GAME_HEIGHT;
    this.add.image(viewW / 2, viewH / 2, `bg_sky_${biome}`).setScrollFactor(0).setDepth(-10);
    this.bgFar = this.add.tileSprite(viewW / 2, viewH / 2, viewW, viewH, `bg_far_${biome}`).setScrollFactor(0).setDepth(-8);
    this.bgNear = this.add.tileSprite(viewW / 2, viewH / 2, viewW, viewH, `bg_near_${biome}`).setScrollFactor(0).setDepth(-6);

    // Atmospheric ambient particles
    this.add.particles(0, 0, "particle_jade", {
      x: { min: 0, max: worldW },
      y: { min: 40, max: worldH - 40 },
      lifespan: 4200,
      speedY: { min: -20, max: -6 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.45, end: 0 },
      frequency: 110,
      blendMode: "ADD"
    }).setDepth(2);

    // Build static ground & platforms
    this.solids = this.physics.add.staticGroup();
    this.buildPlatforms(T, biome);

    // Build moving & falling platforms
    this.movingPlatforms = [];
    this.movingGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.levelData.movingPlatforms.forEach((cfg) => {
      const mp = window.G1694.InteractiveObjects.createMovingPlatform(this, {
        x: cfg.tx * T + 48,
        y: cfg.ty * T + 10,
        rangeX: (cfg.rangeTx || 0) * T,
        rangeY: (cfg.rangeTy || 0) * T,
        speed: cfg.speed || 1.4,
        phase: cfg.phase || 0
      });
      this.movingGroup.add(mp);
      this.movingPlatforms.push(mp);
    });

    this.fallingGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.levelData.fallingPlatforms.forEach((cfg) => {
      for (let i = 0; i < cfg.count; i++) {
        const fp = window.G1694.InteractiveObjects.createFallingPlatform(
          this,
          (cfg.tx + i) * T + 16,
          cfg.ty * T + 10
        );
        this.fallingGroup.add(fp);
      }
    });

    // Hazards: Spikes & Energy Orbs
    this.hazards = this.physics.add.staticGroup();
    this.levelData.spikes.forEach((s) => {
      for (let i = 0; i < s.count; i++) {
        const sp = this.hazards.create((s.tx + i) * T + 16, s.ty * T - 8, "spikes");
        sp.setDepth(6);
        sp.body.setSize(28, 12);
        sp.body.setOffset(2, 4);
      }
    });

    this.orbs = [];
    this.orbGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.levelData.orbs.forEach((o) => {
      const orb = this.physics.add.image(o.tx * T + 16, o.ty * T + 16, "energy_orb").setDepth(7);
      orb.body.setAllowGravity(false);
      orb.body.setCircle(8, 4, 4);
      orb.startX = orb.x;
      orb.startY = orb.y;
      orb.rangeX = (o.rangeTx || 0) * T;
      orb.rangeY = (o.rangeTy || 0) * T;
      orb.speed = o.speed || 2.0;
      orb.phase = o.phase || 0;
      this.orbGroup.add(orb);
      this.orbs.push(orb);
    });

    // Collectibles
    this.crystals = this.physics.add.group({ allowGravity: false });
    this.levelData.crystals.forEach((c, idx) => {
      const cry = this.crystals.create(c.tx * T + 16, c.ty * T + 16, "crystal").setDepth(7);
      cry.play("crystal_spin");
      cry.baseY = cry.y;
      this.tweens.add({
        targets: cry,
        y: cry.baseY - 5,
        duration: 950 + (idx % 4) * 140,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    });

    this.relicGroup = this.physics.add.group({ allowGravity: false });
    if (this.levelData.relic) {
      const r = this.relicGroup.create(
        this.levelData.relic.tx * T + 16,
        this.levelData.relic.ty * T + 14,
        "relic"
      ).setDepth(7);
      this.tweens.add({
        targets: r,
        y: r.y - 6,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }

    this.heartPickups = this.physics.add.group({ allowGravity: false });
    this.levelData.hearts.forEach((h) => {
      const heart = this.heartPickups.create(h.tx * T + 16, h.ty * T + 16, "heart").setDepth(7);
      this.tweens.add({
        targets: heart,
        y: heart.y - 5,
        duration: 900,
        yoyo: true,
        repeat: -1
      });
    });

    this.keyPickups = this.physics.add.group({ allowGravity: false });
    this.levelData.keys.forEach((k) => {
      const keyObj = this.keyPickups.create(k.tx * T + 16, k.ty * T + 16, "key").setDepth(7);
      keyObj.keyId = k.id;
      this.tweens.add({
        targets: keyObj,
        y: keyObj.y - 5,
        duration: 1000,
        yoyo: true,
        repeat: -1
      });
    });

    // Doors & Switches
    this.doors = [];
    this.doorGroup = this.physics.add.staticGroup();
    this.levelData.doors.forEach((d) => {
      const door = this.doorGroup.create(d.tx * T + 16, d.ty * T - 32, "door_locked").setDepth(6);
      door.doorId = d.id;
      door.requiresKey = !!d.requiresKey;
      door.requiresSwitches = d.requiresSwitches || [];
      door.isOpen = false;
      this.doors.push(door);
    });

    this.switches = [];
    this.levelData.switches.forEach((sw) => {
      const sprite = this.add.image(sw.tx * T + 16, sw.ty * T - 16, "switch_off").setDepth(6);
      sprite.switchId = sw.id;
      sprite.targetDoor = sw.targetDoor;
      sprite.activated = false;
      this.switches.push(sprite);
    });

    // Checkpoints
    this.checkpoints = [];
    this.levelData.checkpoints.forEach((cp) => {
      const flag = this.add.image(cp.tx * T + 16, cp.ty * T - 24, "checkpoint_off").setDepth(5);
      flag.activated = false;
      this.checkpoints.push(flag);
    });

    // Lore Tablets
    this.tablets = [];
    this.levelData.tablets.forEach((tb) => {
      const tab = this.add.image(tb.tx * T + 16, tb.ty * T - 17, "tablet").setDepth(5);
      tab.loreTitle = tb.title;
      tab.loreText = tb.text;
      this.tablets.push(tab);
    });

    // Exit Portal or Final Jade Pyrometer
    this.exitPortal = null;
    this.pyrometer = null;
    if (this.levelData.exit) {
      const ex = this.levelData.exit;
      this.exitPortal = this.add.image(ex.tx * T + 16, ex.ty * T - 32, "exit_portal").setDepth(5);
      this.add.circle(this.exitPortal.x, this.exitPortal.y, 38, 0x3ef7a6, 0.14).setDepth(4);
    }
    if (this.levelData.pyrometer) {
      const py = this.levelData.pyrometer;
      this.pyrometer = this.add.image(py.tx * T + 16, py.ty * T - 40, "pyrometer").setDepth(6);
      this.pyroGlow = this.add.circle(this.pyrometer.x, this.pyrometer.y, 56, 0x3ef7a6, 0.2).setDepth(4);
      this.tweens.add({
        targets: this.pyroGlow,
        scale: 1.25,
        alpha: 0.36,
        duration: 1200,
        yoyo: true,
        repeat: -1
      });
    }

    // Player
    const maxHearts = window.G1694.SaveManager.getMaxHearts();
    const spawnX = this.levelData.spawn.tx * T + 16;
    const spawnY = this.levelData.spawn.ty * T + 16;
    this.player = new window.G1694.Player(this, spawnX, spawnY, maxHearts, window.G1694.CONFIG.PLAYER.MAX_LIVES);

    // Enemies & Bolts
    this.enemies = this.physics.add.group({ runChildUpdate: true });
    this.levelData.enemies.forEach((eCfg) => {
      const enemy = new window.G1694.Enemy(this, {
        type: eCfg.type,
        x: eCfg.tx * T + 16,
        y: eCfg.ty * T + 8,
        minX: eCfg.minTx * T + 16,
        maxX: eCfg.maxTx * T + 16,
        speed: eCfg.speed
      });
      this.enemies.add(enemy);
    });
    this.enemyBolts = this.physics.add.group({ allowGravity: false });

    // Colliders & Overlaps
    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.player, this.doorGroup);
    this.physics.add.collider(this.enemies, this.solids);
    this.physics.add.collider(this.enemies, this.doorGroup);

    this.physics.add.collider(this.player, this.movingGroup, (player, plat) => {
      if (player.body.blocked.down && plat.body.touching.up) {
        player.x += plat.deltaX;
        player.y += plat.deltaY;
      }
    });

    this.physics.add.collider(this.player, this.fallingGroup, (player, plat) => {
      if (player.body.blocked.down && plat.body.touching.up) {
        window.G1694.InteractiveObjects.triggerFallingPlatform(this, plat);
      }
    });

    this.physics.add.overlap(this.player, this.crystals, this.collectCrystal, null, this);
    this.physics.add.overlap(this.player, this.relicGroup, this.collectRelic, null, this);
    this.physics.add.overlap(this.player, this.heartPickups, this.collectHeart, null, this);
    this.physics.add.overlap(this.player, this.keyPickups, this.collectKey, null, this);
    this.physics.add.overlap(this.player, this.hazards, this.hitHazard, null, this);
    this.physics.add.overlap(this.player, this.orbGroup, this.hitHazard, null, this);
    this.physics.add.overlap(this.player, this.enemyBolts, this.hitBolt, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.handleEnemyTouch, null, this);

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Pause hotkey (ESC / P)
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

    // Audio & UI Activation
    window.G1694.AudioSystem.unlock();
    window.G1694.AudioSystem.startMusic(this.levelData.music);
    window.G1694.HUD.show();
    window.G1694.TouchControls.setGameplayActive(true);
    this.syncHUD();

    this.showToast(this.levelData.name, this.levelData.subtitle, 3200);
  }

  buildPlatforms(T, biome) {
    this.levelData.platforms.forEach((p) => {
      for (let row = 0; row < p.h; row++) {
        const key = row === 0 ? `tile_${biome}_top` : `tile_${biome}_body`;
        for (let col = 0; col < p.w; col++) {
          const tile = this.solids.create((p.tx + col) * T + 16, (p.ty + row) * T + 16, key);
          tile.setDepth(4);
        }
      }
    });
  }

  spawnBurst(x, y, texture, count = 10) {
    const emitter = this.add.particles(x, y, texture, {
      speed: { min: 40, max: 140 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 420,
      quantity: count,
      emitting: false
    }).setDepth(20);
    emitter.explode(count);
    this.time.delayedCall(500, () => emitter.destroy());
  }

  showFloatingText(x, y, msg, color = "#ffd166") {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: "monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#03150e",
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(25);
    this.tweens.add({
      targets: txt,
      y: y - 24,
      alpha: 0,
      duration: 750,
      onComplete: () => txt.destroy()
    });
  }

  showToast(title, body, ms = 3000) {
    if (window.G1694.EventBus) {
      window.G1694.EventBus.emit("hud:toast", { title, body, ms });
    } else {
      window.G1694.HUD.showToast(title, body, ms);
    }
  }

  addScore(points) {
    this.stageScore += points;
  }

  collectCrystal(player, crystal) {
    void player;
    const cx = crystal.x;
    const cy = crystal.y;
    crystal.destroy();
    this.crystalsCollected += 1;
    this.addScore(window.G1694.CONFIG.SCORE.CRYSTAL);
    window.G1694.AudioSystem.playSFX("crystal");
    this.spawnBurst(cx, cy, "particle_jade", 10);
    this.showFloatingText(cx, cy - 10, `+${window.G1694.CONFIG.SCORE.CRYSTAL}`, "#3ef7a6");
    this.syncHUD();
  }

  collectRelic(player, relic) {
    void player;
    const rx = relic.x;
    const ry = relic.y;
    relic.destroy();
    this.secretFound = true;
    this.addScore(window.G1694.CONFIG.SCORE.RELIC);
    window.G1694.AudioSystem.playSFX("relic");
    this.spawnBurst(rx, ry, "particle_gold", 18);
    this.showToast("SECRET RELIC FOUND!", "Discovered a hidden Golden Jade Relic (+500 pts)!", 3200);
    this.syncHUD();
  }

  collectHeart(player, heart) {
    if (player.hearts >= player.maxHearts) return;
    const hx = heart.x;
    const hy = heart.y;
    heart.destroy();
    player.heal(1);
    window.G1694.AudioSystem.playSFX("checkpoint");
    this.spawnBurst(hx, hy, "particle_gold", 10);
    this.showFloatingText(hx, hy - 10, "+1 HEART", "#ff6b8b");
    this.syncHUD();
  }

  collectKey(player, keyObj) {
    void player;
    const kx = keyObj.x;
    const ky = keyObj.y;
    keyObj.destroy();
    this.keysHeld += 1;
    window.G1694.AudioSystem.playSFX("key");
    this.spawnBurst(kx, ky, "particle_gold", 12);
    this.showToast("JADE KEY ACQUIRED", "Approach a locked Temple Gate and press [E] to unlock it!", 2800);
    this.syncHUD();
  }

  hitHazard(player, hazard) {
    const dir = player.x < hazard.x ? -1 : 1;
    player.takeDamage(this.time.now, dir);
    this.syncHUD();
  }

  hitBolt(player, bolt) {
    const dir = bolt.body.velocity.x >= 0 ? 1 : -1;
    bolt.destroy();
    player.takeDamage(this.time.now, dir);
    this.syncHUD();
  }

  spawnEnemyBolt(x, y, vx) {
    const bolt = this.enemyBolts.create(x, y, "enemy_bolt").setDepth(9);
    bolt.body.setAllowGravity(false);
    bolt.setVelocityX(vx);
    this.time.delayedCall(2600, () => {
      if (bolt.active) bolt.destroy();
    });
  }

  handleEnemyTouch(player, enemy) {
    if (enemy.defeated || player.isDead) return;
    const isStomp = player.body.velocity.y > 30 && player.body.bottom <= enemy.y + 10;
    if (isStomp) {
      enemy.defeat();
      player.setVelocityY(window.G1694.CONFIG.PLAYER.BOUNCE_VELOCITY);
      player.jumpsUsed = 1; // Allow double jump after stomp
    } else {
      const dir = player.x < enemy.x ? -1 : 1;
      player.takeDamage(this.time.now, dir);
    }
    this.syncHUD();
  }

  checkCheckpoints() {
    this.checkpoints.forEach((cp) => {
      if (!cp.activated && Phaser.Math.Distance.Between(this.player.x, this.player.y, cp.x, cp.y) < 36) {
        cp.activated = true;
        cp.setTexture("checkpoint_on");
        this.player.setCheckpoint(cp.x, cp.y);
        this.player.heal(1);
        this.addScore(window.G1694.CONFIG.SCORE.CHECKPOINT);
        window.G1694.AudioSystem.playSFX("checkpoint");
        this.spawnBurst(cp.x, cp.y - 10, "particle_jade", 14);
        this.showToast("CHECKPOINT REACHED", "Progress saved & +1 Heart restored!", 2200);
        this.syncHUD();
      }
    });
  }

  checkInteractions(interactPressed) {
    let prompt = null;

    // Lore Tablets
    for (const tab of this.tablets) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, tab.x, tab.y) < 42) {
        prompt = "[E] Read";
        if (interactPressed) {
          window.G1694.AudioSystem.playSFX("uiClick");
          this.showToast(tab.loreTitle, tab.loreText, 4500);
        }
      }
    }

    // Rune Switches
    for (const sw of this.switches) {
      if (!sw.activated && Phaser.Math.Distance.Between(this.player.x, this.player.y, sw.x, sw.y) < 44) {
        prompt = "[E] Activate Rune";
        if (interactPressed) {
          sw.activated = true;
          sw.setTexture("switch_on");
          this.activatedSwitches.add(sw.switchId);
          this.addScore(window.G1694.CONFIG.SCORE.SWITCH);
          window.G1694.AudioSystem.playSFX("switch");
          this.spawnBurst(sw.x, sw.y, "particle_jade", 14);
          this.tryOpenSwitchDoors();
          this.syncHUD();
        }
      }
    }

    // Locked Doors
    for (const door of this.doors) {
      if (!door.isOpen && Phaser.Math.Distance.Between(this.player.x, this.player.y, door.x, door.y) < 52) {
        if (door.requiresKey) {
          prompt = this.keysHeld > 0 ? "[E] Unlock Gate" : "Need Jade Key";
          if (interactPressed) {
            if (this.keysHeld > 0) {
              this.keysHeld -= 1;
              this.openDoor(door);
            } else {
              window.G1694.AudioSystem.playSFX("hit");
              this.showToast("LOCKED GATE", "Find the glowing Jade Key on the upper ledges first!", 2400);
            }
          }
        } else if (door.requiresSwitches.length > 0) {
          const remaining = door.requiresSwitches.filter((id) => !this.activatedSwitches.has(id)).length;
          prompt = remaining === 0 ? "Gate Unsealed!" : `${remaining} Rune(s) Left`;
        }
      }
    }

    // Exit Portal (Levels 1-4)
    if (this.exitPortal && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.exitPortal.x, this.exitPortal.y) < 42) {
      this.completeStage();
      return;
    }

    // Final Jade Pyrometer (Level 5)
    if (this.pyrometer && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.pyrometer.x, this.pyrometer.y) < 58) {
      prompt = "[E] Activate Pyrometer";
      if (interactPressed) {
        this.activateJadePyrometer();
        return;
      }
    }

    this.player.showPrompt(prompt);
  }

  tryOpenSwitchDoors() {
    let openedAny = false;
    this.doors.forEach((door) => {
      if (door.isOpen || door.requiresKey) return;
      const allMet = door.requiresSwitches.every((id) => this.activatedSwitches.has(id));
      if (allMet) {
        this.openDoor(door);
        openedAny = true;
      }
    });
    if (!openedAny) {
      this.showToast("RUNE ACTIVATED", "Ancient energy resonates... seek the remaining Rune Pillar!", 2500);
    }
  }

  openDoor(door) {
    door.isOpen = true;
    door.setTexture("door_open");
    door.body.enable = false;
    this.addScore(window.G1694.CONFIG.SCORE.DOOR);
    window.G1694.AudioSystem.playSFX("door");
    this.spawnBurst(door.x, door.y, "particle_jade", 16);
    this.showToast("GATE UNSEALED!", "The ancient jade seal opens before you.", 2300);
    this.syncHUD();
  }

  completeStage() {
    if (this.isStageEnded) return;
    this.isStageEnded = true;
    this.physics.pause();
    window.G1694.TouchControls.setGameplayActive(false);

    const CFG = window.G1694.CONFIG.SCORE;
    const lifeBonus = this.player.lives * CFG.LIFE_BONUS;
    this.stageScore += CFG.LEVEL_CLEAR + lifeBonus;
    const totalScore = this.carryScore + this.stageScore;

    window.G1694.AudioSystem.playSFX("levelComplete");
    window.G1694.SaveManager.recordLevelResult(this.levelId, {
      score: this.stageScore,
      crystals: this.crystalsCollected,
      totalCrystals: this.totalCrystals,
      secretFound: this.secretFound
    });

    window.G1694.MenuController.showLevelComplete(
      {
        levelName: this.levelData.name,
        crystals: this.crystalsCollected,
        totalCrystals: this.totalCrystals,
        secretFound: this.secretFound,
        stageScore: this.stageScore,
        totalScore
      },
      {
        onNextLevel: () => {
          const nextId = Math.min(5, this.levelId + 1);
          window.G1694.MenuController.startLevel(nextId, totalScore);
        },
        onRestartLevel: () => {
          window.G1694.MenuController.startLevel(this.levelId, this.carryScore);
        }
      }
    );
  }

  activateJadePyrometer() {
    if (this.isStageEnded) return;
    this.isStageEnded = true;
    this.player.setVelocity(0, 0);
    this.player.showPrompt(null);
    this.physics.pause();
    window.G1694.TouchControls.setGameplayActive(false);

    window.G1694.AudioSystem.playSFX("victory");
    this.cameras.main.flash(650, 62, 247, 166);
    this.spawnBurst(this.pyrometer.x, this.pyrometer.y - 20, "particle_jade", 36);
    this.spawnBurst(this.pyrometer.x, this.pyrometer.y - 20, "particle_gold", 24);

    // Light pillar beam shooting skyward from the Jade Pyrometer
    const beam = this.add.rectangle(this.pyrometer.x, this.pyrometer.y - 220, 22, 420, 0x3ef7a6, 0.75).setDepth(15);
    this.tweens.add({
      targets: beam,
      scaleX: 2.2,
      alpha: 0.95,
      duration: 900,
      yoyo: true,
      repeat: 1
    });

    const CFG = window.G1694.CONFIG.SCORE;
    this.stageScore += CFG.LEVEL_CLEAR * 2 + this.player.lives * CFG.LIFE_BONUS;
    const totalScore = this.carryScore + this.stageScore;

    window.G1694.SaveManager.recordLevelResult(this.levelId, {
      score: this.stageScore,
      crystals: this.crystalsCollected,
      totalCrystals: this.totalCrystals,
      secretFound: this.secretFound
    });

    this.time.delayedCall(1500, () => {
      window.G1694.HUD.hide();
      window.G1694.MenuController.showFinalVictory({ totalScore });
    });
  }

  onPlayerGameOver() {
    if (this.isStageEnded) return;
    this.isStageEnded = true;
    window.G1694.TouchControls.setGameplayActive(false);
    window.G1694.AudioSystem.playSFX("gameOver");

    this.time.delayedCall(750, () => {
      this.physics.pause();
      window.G1694.MenuController.showGameOver(
        {
          levelName: this.levelData.name,
          crystals: this.crystalsCollected,
          totalCrystals: this.totalCrystals,
          totalScore: this.carryScore + this.stageScore
        },
        {
          onRetryStage: () => {
            window.G1694.MenuController.startLevel(this.levelId, this.carryScore);
          }
        }
      );
    });
  }

  togglePause() {
    if (this.isStageEnded) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.physics.pause();
      window.G1694.TouchControls.setGameplayActive(false);
      window.G1694.MenuController.showPause({
        onResume: () => this.togglePause(),
        onRestartLevel: () => window.G1694.MenuController.startLevel(this.levelId, this.carryScore)
      });
    } else {
      this.physics.resume();
      window.G1694.TouchControls.setGameplayActive(true);
      window.G1694.MenuController.hidePause();
    }
  }

  syncHUD() {
    const goalX = this.exitPortal ? this.exitPortal.x : this.pyrometer ? this.pyrometer.x : this.levelData.widthTiles * 32;
    const startX = this.levelData.spawn.tx * 32;
    const progress = (this.player.x - startX) / Math.max(1, goalX - startX);

    const payload = {
      hearts: this.player.hearts,
      maxHearts: this.player.maxHearts,
      lives: this.player.lives,
      crystals: this.crystalsCollected,
      totalCrystals: this.totalCrystals,
      keys: this.keysHeld,
      levelName: this.levelData.name,
      progress,
      score: this.carryScore + this.stageScore
    };

    if (window.G1694.EventBus) {
      window.G1694.EventBus.emit("hud:update", payload);
    } else {
      window.G1694.HUD.update(payload);
    }
  }

  update(time, delta) {
    if (Phaser.Input.Keyboard.JustDown(this.escKey) || Phaser.Input.Keyboard.JustDown(this.pKey)) {
      this.togglePause();
    }

    if (this.isPaused || this.isStageEnded) return;

    // Update moving platforms & oscillating orbs
    this.movingPlatforms.forEach((mp) => window.G1694.InteractiveObjects.updateMovingPlatform(mp, time));
    this.orbs.forEach((orb) => {
      const t = time * 0.001 * orb.speed + orb.phase;
      const wave = (Math.sin(t) + 1) * 0.5;
      orb.x = orb.startX + orb.rangeX * wave;
      orb.y = orb.startY + orb.rangeY * wave;
      orb.rotation += 0.08;
    });

    // Update player
    const { interactPressed } = this.player.update(time, delta);

    // Pitfall check
    const pitY = this.levelData.heightTiles * window.G1694.CONFIG.TILE_SIZE + 36;
    if (this.player.y > pitY && !this.player.isDead) {
      window.G1694.AudioSystem.playSFX("hit");
      this.player.hearts = 0;
      this.player.handleLifeLost();
    }

    this.checkCheckpoints();
    this.checkInteractions(interactPressed);

    // Scroll parallax based on camera position
    this.bgFar.tilePositionX = this.cameras.main.scrollX * 0.18;
    this.bgNear.tilePositionX = this.cameras.main.scrollX * 0.42;

    this.syncHUD();
  }
};
