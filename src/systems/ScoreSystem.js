/**
 * ScoreSystem - Manages crystal pickup combos, multipliers, and stage time formatting.
 */
window.G1694 = window.G1694 || {};

window.G1694.ScoreSystem = (function () {
  function createRunState() {
    return {
      comboCount: 0,
      lastPickupTime: 0,
      elapsedMs: 0
    };
  }

  function registerCrystalPickup(runState, nowMs) {
    const cfg = window.G1694.CONFIG.COMBO || { WINDOW_MS: 2200, MAX_MULTIPLIER: 4 };
    if (runState.lastPickupTime > 0 && nowMs - runState.lastPickupTime <= cfg.WINDOW_MS) {
      runState.comboCount += 1;
    } else {
      runState.comboCount = 1;
    }
    runState.lastPickupTime = nowMs;
    const multiplier = Math.min(cfg.MAX_MULTIPLIER, 1 + Math.floor((runState.comboCount - 1) / 2));
    const points = window.G1694.CONFIG.SCORE.CRYSTAL * multiplier;
    return {
      points,
      comboCount: runState.comboCount,
      multiplier
    };
  }

  function getActiveCombo(runState, nowMs) {
    const cfg = window.G1694.CONFIG.COMBO || { WINDOW_MS: 2200, MAX_MULTIPLIER: 4 };
    if (runState.comboCount < 2 || runState.lastPickupTime === 0) return 0;
    if (nowMs - runState.lastPickupTime > cfg.WINDOW_MS) return 0;
    return Math.min(cfg.MAX_MULTIPLIER, 1 + Math.floor((runState.comboCount - 1) / 2));
  }

  function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return {
    createRunState,
    registerCrystalPickup,
    getActiveCombo,
    formatTime
  };
})();
