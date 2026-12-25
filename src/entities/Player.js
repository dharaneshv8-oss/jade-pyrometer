/**
 * Player - Adventurer entity with smooth movement, coyote time, jump buffering,
 * double jump, interaction prompt, health/lives, and particle effects.
 */
window.G1694 = window.G1694 || {};

window.G1694.Player = class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, maxHearts, lives) {
    super(scene, x, y, "player", 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const CFG = window.G1694.CONFIG.PLAYER;

    this.setDepth(10);
    this.setCollideWorldBounds(true);
    // Forgiving hitbox centered on sprite feet
    this.body.setSize(18, 28);
    this.body.setOffset(7, 4);

    this.maxHearts = maxHearts;
    this.hearts = maxHearts;
    this.lives = lives;

    this.jumpsUsed = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.invulnUntil = 0;
    this.isDead = false;
    this.spawnX = x;
    this.spawnY = y;

    // Input setup (Keyboard + Touch)
    this.keys = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      interact: Phaser.Input.Keyboard.KeyCodes.E
    });

    this.wasJumpDown = false;
    this.wasInteractDown = false;
    this.wasOnGround = false;
    this.nextDustAt = 0;

    // Floating [E] prompt above player when near interactive object
    this.promptText = scene.add
      .text(x, y - 28, "[E]", {
        fontFamily: "monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd166",
        backgroundColor: "#062118cc",
        padding: { x: 4, y: 2 }
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setVisible(false);

    this.play("player_idle");
    void CFG;
  }

  setCheckpoint(x, y) {
    this.spawnX = x;
    this.spawnY = y;
  }

  heal(amount = 1) {
    this.hearts = Math.min(this.maxHearts, this.hearts + amount);
  }

  isInvulnerable(time) {
    return time < this.invulnUntil;
  }

  takeDamage(time, knockDirX = 0) {
    if (this.isDead || this.isInvulnerable(time)) return false;

    const CFG = window.G1694.CONFIG.PLAYER;
    this.hearts -= 1;
    this.invulnUntil = time + CFG.INVULN_MS;
    window.G1694.AudioSystem.playSFX("hit");

    this.scene.cameras.main.shake(140, 0.008);
    this.setTint(0xff6b7b);
    this.scene.time.delayedCall(150, () => {
      if (this.active) this.clearTint();
    });

    if (knockDirX !== 0) {
      this.setVelocity(knockDirX * 180, -240);
    } else {
      this.setVelocityY(-220);
    }

    if (this.hearts <= 0) {
      this.handleLifeLost();
    }
    return true;
  }

  handleLifeLost() {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.lives = 0;
      this.isDead = true;
      this.setVelocity(0, -250);
      this.body.checkCollision.none = true;
      this.scene.onPlayerGameOver();
    } else {
      // Respawn at last checkpoint with full hearts
      this.hearts = this.maxHearts;
      this.invulnUntil = this.scene.time.now + 1500;
      this.setPosition(this.spawnX, this.spawnY - 8);
      this.setVelocity(0, 0);
      this.jumpsUsed = 0;
      this.scene.spawnBurst(this.spawnX, this.spawnY, "particle_jade", 14);
      this.scene.showToast("RESPAWNED", `Checkpoint restored! ${this.lives} ${this.lives === 1 ? "life" : "lives"} remaining.`, 2000);
    }
  }

  showPrompt(label) {
    if (!label) {
      this.promptText.setVisible(false);
      return;
    }
    this.promptText.setText(label);
    this.promptText.setPosition(this.x, this.y - 28);
    this.promptText.setVisible(true);
  }

  update(time, delta) {
    if (this.isDead) {
      this.promptText.setVisible(false);
      return { interactPressed: false };
    }

    const CFG = window.G1694.CONFIG.PLAYER;
    const touch = window.G1694.TouchControls.state;

    const moveLeft = this.keys.left.isDown || this.keys.a.isDown || touch.left;
    const moveRight = this.keys.right.isDown || this.keys.d.isDown || touch.right;
    const jumpDown = this.keys.space.isDown || this.keys.up.isDown || this.keys.w.isDown || touch.jump;
    const jumpJustPressed = jumpDown && !this.wasJumpDown;
    const jumpJustReleased = !jumpDown && this.wasJumpDown;
    this.wasJumpDown = jumpDown;

    const interactDown = this.keys.interact.isDown || touch.interact;
    const interactPressed = interactDown && !this.wasInteractDown;
    this.wasInteractDown = interactDown;

    // Horizontal movement
    if (moveLeft && !moveRight) {
      this.setVelocityX(-CFG.SPEED);
      this.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      this.setVelocityX(CFG.SPEED);
      this.setFlipX(false);
    } else {
      this.setVelocityX(0);
    }

    const onGround = this.body.blocked.down || this.body.touching.down;
    if (onGround) {
      this.coyoteTimer = CFG.COYOTE_TIME_MS;
      this.jumpsUsed = 0;
      if (!this.wasOnGround && this.body.velocity.y >= 0) {
        this.scene.spawnBurst(this.x, this.y + 14, "particle_dust", 4);
        window.G1694.AudioSystem.playSFX("land");
        this.scene.tweens.add({
          targets: this,
          scaleX: 1.18,
          scaleY: 0.84,
          duration: 85,
          yoyo: true,
          ease: "Sine.easeOut"
        });
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }
    this.wasOnGround = onGround;

    // Jump buffering
    if (jumpJustPressed) {
      this.jumpBufferTimer = CFG.JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - delta);
    }

    // Execute primary jump or double jump
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        this.setVelocityY(CFG.JUMP_VELOCITY);
        this.jumpsUsed = 1;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        window.G1694.AudioSystem.playSFX("jump");
        this.scene.spawnBurst(this.x, this.y + 12, "particle_dust", 6);
        this.scene.tweens.add({
          targets: this,
          scaleX: 0.86,
          scaleY: 1.16,
          duration: 95,
          yoyo: true,
          ease: "Sine.easeOut"
        });
      } else if (this.jumpsUsed < 2) {
        this.setVelocityY(CFG.DOUBLE_JUMP_VELOCITY);
        this.jumpsUsed = 2;
        this.jumpBufferTimer = 0;
        window.G1694.AudioSystem.playSFX("doubleJump");
        this.scene.spawnBurst(this.x, this.y + 12, "particle_jade", 10);
        this.scene.tweens.add({
          targets: this,
          scaleX: 0.84,
          scaleY: 1.18,
          duration: 100,
          yoyo: true,
          ease: "Sine.easeOut"
        });
      }
    }

    // Variable jump height for crisp platforming
    if (jumpJustReleased && this.body.velocity.y < -120) {
      this.setVelocityY(this.body.velocity.y * 0.55);
    }

    // Invulnerability blink
    if (this.isInvulnerable(time)) {
      this.setAlpha(Math.floor(time / 70) % 2 === 0 ? 0.45 : 1);
    } else {
      this.setAlpha(1);
    }

    // Animations
    if (!onGround) {
      this.anims.stop();
      this.setFrame(this.body.velocity.y < 0 ? 4 : 5);
    } else if (Math.abs(this.body.velocity.x) > 15) {
      this.play("player_walk", true);
      if (time >= this.nextDustAt) {
        this.nextDustAt = time + 220;
        this.scene.spawnBurst(this.x, this.y + 14, "particle_dust", 2);
      }
    } else {
      this.play("player_idle", true);
    }

    return { interactPressed };
  }

  destroy(fromScene) {
    if (this.promptText) this.promptText.destroy();
    super.destroy(fromScene);
  }
};
