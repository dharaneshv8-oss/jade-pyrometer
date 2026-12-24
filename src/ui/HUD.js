/**
 * HUD - Manages the in-game overlay displaying health, lives, crystals,
 * keys, current level, progress bar, score, mute, and pause button.
 */
window.G1694 = window.G1694 || {};

window.G1694.HUD = (function () {
  const els = {};
  let toastTimeout = null;

  function init() {
    els.root = document.getElementById("hud");
    els.hearts = document.getElementById("hud-hearts");
    els.lives = document.getElementById("hud-lives");
    els.crystals = document.getElementById("hud-crystals");
    els.keyPill = document.getElementById("hud-key-pill");
    els.keys = document.getElementById("hud-keys");
    els.levelName = document.getElementById("hud-level-name");
    els.progressFill = document.getElementById("hud-progress-fill");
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
    // Hearts
    let heartHtml = "";
    for (let i = 0; i < data.maxHearts; i++) {
      heartHtml += `<span class="heart ${i < data.hearts ? "full" : "empty"}">♥</span>`;
    }
    els.hearts.innerHTML = heartHtml;
    els.lives.textContent = `x${data.lives}`;

    // Crystals & Keys
    els.crystals.textContent = `${data.crystals} / ${data.totalCrystals}`;
    if (data.keys > 0) {
      els.keyPill.classList.remove("hidden");
      els.keys.textContent = String(data.keys);
    } else {
      els.keyPill.classList.add("hidden");
    }

    // Level & Progress
    els.levelName.textContent = data.levelName;
    const pct = Math.max(0, Math.min(100, Math.round((data.progress || 0) * 100)));
    els.progressFill.style.width = `${pct}%`;

    // Score
    els.score.textContent = String(data.score).padStart(5, "0");
  }

  function syncSoundIcon(muted) {
    if (els.btnSound) {
      els.btnSound.textContent = muted ? "🔇" : "🔊";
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
