/**
 * HUD - Manages the in-game overlay displaying health, lives, crystals,
 * keys, current level, progress bar, score, mute, and pause button.
 */
window.G1694 = window.G1694 || {};

window.G1694.HUD = (function () {
  const els = {};
  const lastState = {};
  let toastTimeout = null;

  function init() {
    els.root = document.getElementById("hud");
    els.hearts = document.getElementById("hud-hearts");
    els.lives = document.getElementById("hud-lives");
    els.crystals = document.getElementById("hud-crystals");
    els.keyPill = document.getElementById("hud-key-pill");
    els.keys = document.getElementById("hud-keys");
    els.comboPill = document.getElementById("hud-combo-pill");
    els.combo = document.getElementById("hud-combo");
    els.levelName = document.getElementById("hud-level-name");
    els.progressFill = document.getElementById("hud-progress-fill");
    els.timer = document.getElementById("hud-timer");
    els.score = document.getElementById("hud-score");
    els.btnSound = document.getElementById("btn-hud-sound");
    els.btnPause = document.getElementById("btn-hud-pause");
    els.toast = document.getElementById("toast-banner");
    els.toastTitle = document.getElementById("toast-title");
    els.toastBody = document.getElementById("toast-body");

    els.btnSound.addEventListener("click", () => {
      window.G1694.AudioSystem.unlock();
      const s = window.G1694.SaveManager.getSettings();
      window.G1694.SaveManager.updateSettings({ muted: !s.muted });
      window.G1694.AudioSystem.applyVolumes();
      window.G1694.MenuController.syncSoundUI();
      window.G1694.AudioSystem.playSFX("uiClick");
    });

    els.btnPause.addEventListener("click", () => {
      window.G1694.AudioSystem.unlock();
      window.G1694.AudioSystem.playSFX("uiClick");
      const gameScene = window.G1694.game && window.G1694.game.scene.getScene("GameScene");
      if (gameScene && gameScene.scene.isActive()) {
        gameScene.togglePause();
      }
    });

    if (window.G1694.EventBus) {
      window.G1694.EventBus.on("hud:update", (data) => update(data));
      window.G1694.EventBus.on("hud:toast", (payload) => {
        if (payload) showToast(payload.title, payload.body, payload.ms);
      });
      window.G1694.EventBus.on("sound:changed", (payload) => {
        if (payload) syncSoundIcon(!!payload.muted);
      });
    }
  }

  function show() {
    els.root.classList.remove("hidden");
  }

  function hide() {
    els.root.classList.add("hidden");
    hideToast();
  }

  function update(data) {
    if (!data || !els.root) return;

    // Hearts (dirty-checked to avoid per-frame innerHTML churn)
    const heartKey = `${data.hearts}/${data.maxHearts}`;
    if (lastState.heartKey !== heartKey && els.hearts) {
      lastState.heartKey = heartKey;
      let heartHtml = "";
      for (let i = 0; i < data.maxHearts; i++) {
        heartHtml += `<span class="heart ${i < data.hearts ? "full" : "empty"}">♥</span>`;
      }
      els.hearts.innerHTML = heartHtml;
    }

    const livesText = `x${data.lives}`;
    if (lastState.livesText !== livesText && els.lives) {
      lastState.livesText = livesText;
      els.lives.textContent = livesText;
    }

    // Crystals & Keys
    const crystalText = `${data.crystals} / ${data.totalCrystals}`;
    if (lastState.crystalText !== crystalText && els.crystals) {
      lastState.crystalText = crystalText;
      els.crystals.textContent = crystalText;
    }

    if (lastState.keys !== data.keys && els.keyPill && els.keys) {
      lastState.keys = data.keys;
      if (data.keys > 0) {
        els.keyPill.classList.remove("hidden");
        els.keys.textContent = String(data.keys);
      } else {
        els.keyPill.classList.add("hidden");
      }
    }

    // Combo multiplier
    const combo = Number(data.combo) || 0;
    if (lastState.combo !== combo && els.comboPill && els.combo) {
      lastState.combo = combo;
      if (combo > 1) {
        els.comboPill.classList.remove("hidden");
        els.combo.textContent = `x${combo}`;
      } else {
        els.comboPill.classList.add("hidden");
      }
    }

    // Level & Progress
    if (lastState.levelName !== data.levelName && els.levelName) {
      lastState.levelName = data.levelName;
      els.levelName.textContent = data.levelName;
    }
    const safeProgress = Number.isFinite(data.progress) ? data.progress : 0;
    const pct = Math.max(0, Math.min(100, Math.round(safeProgress * 100)));
    if (lastState.pct !== pct && els.progressFill) {
      lastState.pct = pct;
      els.progressFill.style.width = `${pct}%`;
    }

    // Stage Timer
    if (typeof data.timerText === "string" && lastState.timerText !== data.timerText && els.timer) {
      lastState.timerText = data.timerText;
      els.timer.textContent = data.timerText;
    }

    // Score
    const safeScore = Number.isFinite(data.score) ? Math.max(0, Math.floor(data.score)) : 0;
    const scoreText = String(safeScore).padStart(5, "0");
    if (lastState.scoreText !== scoreText && els.score) {
      lastState.scoreText = scoreText;
      els.score.textContent = scoreText;
    }
  }

  function syncSoundIcon(muted) {
    if (els.btnSound) {
      els.btnSound.textContent = muted ? "🔇" : "🔊";
      els.btnSound.setAttribute("aria-pressed", String(!!muted));
      els.btnSound.setAttribute("aria-label", muted ? "Unmute Sound" : "Mute Sound");
    }
  }

  function showToast(title, body, durationMs = 3200) {
    els.toastTitle.textContent = title;
    els.toastBody.textContent = body;
    els.toast.classList.remove("hidden");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      hideToast();
    }, durationMs);
  }

  function hideToast() {
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
    if (els.toast) els.toast.classList.add("hidden");
  }

  return {
    init,
    show,
    hide,
    update,
    syncSoundIcon,
    showToast,
    hideToast
  };
})();
