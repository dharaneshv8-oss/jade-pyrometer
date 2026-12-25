/**
 * G1694: Jade Pyrometer - Global Game Configuration & Constants
 */
window.G1694 = window.G1694 || {};

window.G1694.CONFIG = {
  GAME_WIDTH: 960,
  GAME_HEIGHT: 540,
  TILE_SIZE: 32,
  GRAVITY: 1100,

  PLAYER: {
    SPEED: 235,
    JUMP_VELOCITY: -445,
    DOUBLE_JUMP_VELOCITY: -405,
    COYOTE_TIME_MS: 115,
    JUMP_BUFFER_MS: 125,
    MAX_LIVES: 3,
    INVULN_MS: 1200,
    BOUNCE_VELOCITY: -330
  },

  SCORE: {
    CRYSTAL: 100,
    RELIC: 500,
    ENEMY: 150,
    CHECKPOINT: 100,
    SWITCH: 200,
    DOOR: 150,
    LEVEL_CLEAR: 500,
    LIFE_BONUS: 150
  },

  COMBO: {
    WINDOW_MS: 2200,
    MAX_MULTIPLIER: 4
  },

  AUDIO: {
    PAUSE_DUCK_FACTOR: 0.35
  },

  COLORS: {
    JADE_BRIGHT: 0x3ef7a6,
    JADE_MID: 0x16b877,
    JADE_DARK: 0x0a593c,
    GOLD: 0xffd166,
    CYAN: 0x56f0ff,
    DANGER: 0xff5c6c
  },

  STORAGE_KEY: "g1694_jade_pyrometer_save_v1"
};
