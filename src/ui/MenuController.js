/**
 * MenuController - Manages Main Menu, Level Select, How to Play, Settings,
 * Pause, Level Complete, Game Over, and Final Victory screens.
 */
window.G1694 = window.G1694 || {};

window.G1694.MenuController = (function () {
  const SCREENS = [
    "screen-menu",
    "screen-levels",
    "screen-howto",
    "screen-settings",
    "screen-pause",
    "screen-level-complete",
    "screen-gameover",
    "screen-victory"
  ];

  let activeGameCallbacks = {};

  function hideAllScreens() {
    SCREENS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
  }

  function showScreen(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("hidden");
  }

  function hideScreen(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  }

  function clickSFX() {
    window.G1694.AudioSystem.unlock();
    window.G1694.AudioSystem.playSFX("uiClick");
  }

  function syncSoundUI() {
    const s = window.G1694.SaveManager.getSettings();
    const menuBtn = document.getElementById("btn-menu-sound");
    const settingMute = document.getElementById("setting-mute");
    if (menuBtn) menuBtn.textContent = s.muted ? "🔇 SOUND: OFF" : "🔊 SOUND: ON";
    if (settingMute) settingMute.textContent = s.muted ? "OFF" : "ON";
    window.G1694.HUD.syncSoundIcon(s.muted);
  }

  function syncSettingsInputs() {
    const s = window.G1694.SaveManager.getSettings();
    const musicSlider = document.getElementById("setting-music");
    const sfxSlider = document.getElementById("setting-sfx");
    const valMusic = document.getElementById("val-music");
    const valSfx = document.getElementById("val-sfx");
    const diff = document.getElementById("setting-difficulty");
    const touch = document.getElementById("setting-touch");

    musicSlider.value = Math.round(s.musicVolume * 100);
    sfxSlider.value = Math.round(s.sfxVolume * 100);
    valMusic.textContent = `${musicSlider.value}%`;
    valSfx.textContent = `${sfxSlider.value}%`;
    diff.value = s.difficulty;
    touch.value = s.touchControls;
    syncSoundUI();
  }

  function refreshMainMenu() {
    const stats = window.G1694.SaveManager.getSummaryStats();
    document.getElementById("menu-best-score").textContent = stats.totalBestScore;
    document.getElementById("menu-total-crystals").textContent = `${stats.bestCrystals} / ${stats.maxCrystals}`;

    const continueBtn = document.getElementById("btn-continue");
    if (stats.unlockedLevel > 1) {
      continueBtn.classList.remove("hidden");
      continueBtn.textContent = `⏩ CONTINUE (STAGE ${stats.unlockedLevel})`;
    } else {
      continueBtn.classList.add("hidden");
    }
    syncSoundUI();
  }

  function buildLevelGrid() {
    const grid = document.getElementById("level-grid");
    const saveData = window.G1694.SaveManager.load();
    const levels = window.G1694.LEVELS;
    grid.innerHTML = "";

    levels.forEach((lvl) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const stats = saveData.levels[lvl.id] || {};
      const card = document.createElement("div");
      card.className = `level-card ${unlocked ? "unlocked" : "locked"}`;

      card.innerHTML = `
        <div class="level-card-num">STAGE ${lvl.id} ${stats.completed ? "★ CLEARED" : ""}</div>
        <div class="level-card-title">${lvl.shortTitle}</div>
        <div class="level-card-desc">${lvl.subtitle}</div>
        <div class="level-card-meta">
          <span>◆ ${stats.bestCrystals || 0}/${lvl.crystals.length}</span>
          <span>${stats.secretFound ? "🏺 Relic" : "—"}</span>
        </div>
      `;

      const btn = document.createElement("button");
      btn.className = `jade-btn small ${unlocked ? "primary" : ""}`;
      btn.textContent = unlocked ? "PLAY STAGE" : "🔒 LOCKED";
      btn.disabled = !unlocked;
      if (unlocked) {
        btn.addEventListener("click", () => {
          clickSFX();
          startLevel(lvl.id, 0);
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function startLevel(levelId, carryScore = 0) {
    hideAllScreens();
    const game = window.G1694.game;
    if (!game) return;
    if (game.scene.isActive("MenuScene")) {
      game.scene.stop("MenuScene");
    }
    game.scene.start("GameScene", { levelId, carryScore });
  }

  function showMainMenu() {
    hideAllScreens();
    window.G1694.HUD.hide();
    window.G1694.TouchControls.setGameplayActive(false);

    const game = window.G1694.game;
    if (game) {
      if (game.scene.isActive("GameScene")) {
        game.scene.stop("GameScene");
      }
      if (!game.scene.isActive("MenuScene")) {
        game.scene.start("MenuScene");
      }
    }
    refreshMainMenu();
    showScreen("screen-menu");
  }

  function showPause(callbacks) {
    activeGameCallbacks = callbacks;
    showScreen("screen-pause");
  }

  function hidePause() {
    hideScreen("screen-pause");
  }

  function showLevelComplete(summary, callbacks) {
    activeGameCallbacks = callbacks;
    document.getElementById("lc-title").textContent = `${summary.levelName} Cleared!`;
    document.getElementById("lc-crystals").textContent = `${summary.crystals} / ${summary.totalCrystals}`;
    document.getElementById("lc-relic").textContent = summary.secretFound ? "🏺 Discovered (+500)" : "Not Found";
    document.getElementById("lc-score").textContent = summary.stageScore;
    document.getElementById("lc-total-score").textContent = summary.totalScore;
    showScreen("screen-level-complete");
  }

  function showGameOver(summary, callbacks) {
    activeGameCallbacks = callbacks;
    document.getElementById("go-level").textContent = summary.levelName;
    document.getElementById("go-crystals").textContent = `${summary.crystals} / ${summary.totalCrystals}`;
    document.getElementById("go-score").textContent = summary.totalScore;
    showScreen("screen-gameover");
  }

  function showFinalVictory(summary) {
    const stats = window.G1694.SaveManager.getSummaryStats();
    const totalStages = window.G1694.LevelUtils.getLevelCount();
    document.getElementById("vic-crystals").textContent = `${stats.bestCrystals} / ${stats.maxCrystals}`;
    document.getElementById("vic-relics").textContent = `${stats.relics} / ${totalStages}`;
    document.getElementById("vic-score").textContent = Math.max(summary.totalScore, stats.totalBestScore);
    showScreen("screen-victory");
  }

  function init() {
    // Main Menu buttons
    document.getElementById("btn-play").addEventListener("click", () => {
      clickSFX();
      startLevel(1, 0);
    });

    document.getElementById("btn-continue").addEventListener("click", () => {
      clickSFX();
      const stats = window.G1694.SaveManager.getSummaryStats();
      startLevel(stats.unlockedLevel, 0);
    });

    document.getElementById("btn-levels").addEventListener("click", () => {
      clickSFX();
      buildLevelGrid();
      showScreen("screen-levels");
    });

    document.getElementById("btn-howto").addEventListener("click", () => {
      clickSFX();
      showScreen("screen-howto");
    });

    document.getElementById("btn-menu-sound").addEventListener("click", () => {
      window.G1694.AudioSystem.unlock();
      const s = window.G1694.SaveManager.getSettings();
      window.G1694.SaveManager.updateSettings({ muted: !s.muted });
      window.G1694.AudioSystem.applyVolumes();
      syncSoundUI();
      window.G1694.AudioSystem.playSFX("uiClick");
    });

    document.getElementById("btn-settings").addEventListener("click", () => {
      clickSFX();
      syncSettingsInputs();
      showScreen("screen-settings");
    });

    // Modal Close buttons
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        clickSFX();
        const target = btn.getAttribute("data-close");
        hideScreen(target);
      });
    });

    // Settings controls
    document.getElementById("setting-mute").addEventListener("click", () => {
      window.G1694.AudioSystem.unlock();
      const s = window.G1694.SaveManager.getSettings();
      window.G1694.SaveManager.updateSettings({ muted: !s.muted });
      window.G1694.AudioSystem.applyVolumes();
      syncSoundUI();
      window.G1694.AudioSystem.playSFX("uiClick");
    });

    document.getElementById("setting-music").addEventListener("input", (e) => {
      const vol = Number(e.target.value) / 100;
      document.getElementById("val-music").textContent = `${e.target.value}%`;
      window.G1694.SaveManager.updateSettings({ musicVolume: vol });
      window.G1694.AudioSystem.applyVolumes();
    });

    document.getElementById("setting-sfx").addEventListener("input", (e) => {
      const vol = Number(e.target.value) / 100;
      document.getElementById("val-sfx").textContent = `${e.target.value}%`;
      window.G1694.SaveManager.updateSettings({ sfxVolume: vol });
      window.G1694.AudioSystem.applyVolumes();
    });

    document.getElementById("setting-difficulty").addEventListener("change", (e) => {
      clickSFX();
      window.G1694.SaveManager.updateSettings({ difficulty: e.target.value });
    });

    document.getElementById("setting-touch").addEventListener("change", (e) => {
      clickSFX();
      window.G1694.SaveManager.updateSettings({ touchControls: e.target.value });
      window.G1694.TouchControls.refreshVisibility();
    });

    document.getElementById("btn-reset-save").addEventListener("click", () => {
      clickSFX();
      window.G1694.SaveManager.resetProgress();
      refreshMainMenu();
      buildLevelGrid();
      const btn = document.getElementById("btn-reset-save");
      btn.textContent = "CLEARED!";
      setTimeout(() => {
        btn.textContent = "RESET PROGRESS";
      }, 1400);
    });

    // Pause buttons
    document.getElementById("btn-resume").addEventListener("click", () => {
      clickSFX();
      if (activeGameCallbacks.onResume) activeGameCallbacks.onResume();
    });

    document.getElementById("btn-pause-restart").addEventListener("click", () => {
      clickSFX();
      hideAllScreens();
      if (activeGameCallbacks.onRestartLevel) activeGameCallbacks.onRestartLevel();
    });

    document.getElementById("btn-pause-settings").addEventListener("click", () => {
      clickSFX();
      syncSettingsInputs();
      showScreen("screen-settings");
    });

    document.getElementById("btn-pause-menu").addEventListener("click", () => {
      clickSFX();
      showMainMenu();
    });

    // Level Complete buttons
    document.getElementById("btn-lc-next").addEventListener("click", () => {
      clickSFX();
      hideAllScreens();
      if (activeGameCallbacks.onNextLevel) activeGameCallbacks.onNextLevel();
    });

    document.getElementById("btn-lc-restart").addEventListener("click", () => {
      clickSFX();
      hideAllScreens();
      if (activeGameCallbacks.onRestartLevel) activeGameCallbacks.onRestartLevel();
    });

    document.getElementById("btn-lc-menu").addEventListener("click", () => {
      clickSFX();
      showMainMenu();
    });

    // Game Over buttons
    document.getElementById("btn-go-continue").addEventListener("click", () => {
      clickSFX();
      hideAllScreens();
      if (activeGameCallbacks.onRetryStage) activeGameCallbacks.onRetryStage();
    });

    document.getElementById("btn-go-restart").addEventListener("click", () => {
      clickSFX();
      startLevel(1, 0);
    });

    document.getElementById("btn-go-menu").addEventListener("click", () => {
      clickSFX();
      showMainMenu();
    });

    // Final Victory buttons
    document.getElementById("btn-vic-playagain").addEventListener("click", () => {
      clickSFX();
      startLevel(1, 0);
    });

    document.getElementById("btn-vic-levels").addEventListener("click", () => {
      clickSFX();
      showMainMenu();
      buildLevelGrid();
      showScreen("screen-levels");
    });

    document.getElementById("btn-vic-menu").addEventListener("click", () => {
      clickSFX();
      showMainMenu();
    });

    // Close top-most secondary modal on Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const modalIds = ["screen-settings", "screen-howto", "screen-levels"];
      for (const id of modalIds) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains("hidden")) {
          e.stopPropagation();
          clickSFX();
          hideScreen(id);
          return;
        }
      }
    });

    syncSettingsInputs();
  }

  return {
    init,
    showMainMenu,
    showPause,
    hidePause,
    showLevelComplete,
    showGameOver,
    showFinalVictory,
    syncSoundUI,
    startLevel
  };
})();
