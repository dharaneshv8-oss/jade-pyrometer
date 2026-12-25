/**
 * Enemy - Fantasy enemies with patrol, hover, and guardian projectile behaviors.
 */
window.G1694 = window.G1694 || {};

window.G1694.Enemy = class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, config) {
    const tex = `enemy_${config.type}`;
    super(scene, config.x, config.y, tex, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.enemyType = config.type;
    this.minX = config.minX ?? config.x - 64;
    this.maxX = config.maxX ?? config.x + 64;
    this.baseY = config.y;
    this.speed = config.speed ?? this.getDefaultSpeed(config.type);
    this.dir = config.dir || 1;
    this.defeated = false;
    this.nextShotAt = scene.time.now + 1800 + Math.random() * 1000;

    this.setDepth(9);
    this.body.setCollideWorldBounds(true);

    if (this.enemyType === "bat") {
      this.body.setAllowGravity(false);
      this.body.setSize(22, 12);
      this.body.setOffset(3, 2);
    } else if (this.enemyType === "slime" || this.enemyType === "beetle") {
      this.body.setSize(22, 14);
      this.body.setOffset(3, 2);
    } else {
      this.body.setSize(22, 24);
      this.body.setOffset(5, 2);
    }

    this.play(`${this.enemyType}_move`);
  }

  getDefaultSpeed(type) {
    switch (type) {
      case "slime": return 55;
      case "beetle": return 85;
      case "bat": return 95;
      case "sentinel": return 70;
      case "guardian": return 92;
      default: return 65;
    }
  }

  defeat() {
    if (this.defeated) return;
    this.defeated = true;
    window.G1694.AudioSystem.playSFX("enemyDefeat");
    this.scene.spawnBurst(this.x, this.y, "particle_jade", 12);
    this.scene.addScore(window.G1694.CONFIG.SCORE.ENEMY);
    this.scene.showFloatingText(this.x, this.y - 16, `+${window.G1694.CONFIG.SCORE.ENEMY}`, "#3ef7a6");
    this.destroy();
  }

  update(time) {
    if (this.defeated || !this.active) return;

    const cam = this.scene.cameras && this.scene.cameras.main;
    if (cam && Math.abs(this.x - (cam.scrollX + cam.width * 0.5)) > cam.width * 0.95) {
      this.setVelocityX(0);
      return;
    }

    if (this.x <= this.minX) {
      this.dir = 1;
    } else if (this.x >= this.maxX) {
      this.dir = -1;
    } else if (this.body.blocked.left) {
      this.dir = 1;
    } else if (this.body.blocked.right) {
      this.dir = -1;
    }

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir < 0);

    if (this.enemyType === "bat") {
      this.y = this.baseY + Math.sin(time * 0.005 + this.minX) * 14;
      this.body.setVelocityY(0);
    }

    // Temple Guardians fire periodic slow energy bolts when player is near
    if (this.enemyType === "guardian" && time >= this.nextShotAt) {
      this.nextShotAt = time + 2600;
      const player = this.scene.player;
      if (player && !player.isDead && Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) < 340) {
        const shootDir = player.x < this.x ? -1 : 1;
        this.dir = shootDir;
        this.scene.spawnEnemyBolt(this.x + shootDir * 16, this.y - 2, shootDir * 175);
      }
    }
  }
};
