/**
 * SaveManager - Handles persistent level unlocks, high scores, and user settings via localStorage.
 */
window.G1694 = window.G1694 || {};

window.G1694.SaveManager = (function () {
  const KEY = window.G1694.CONFIG.STORAGE_KEY;

  function getDefaultData() {
    return {
      unlockedLevel: 1,
      totalScore: 0,
      settings: {
        muted: false,
        musicVolume: 0.7,
        sfxVolume: 0.8,
        difficulty: "normal",
        touchControls: "auto"
      },
      levels: {
        1: { completed: false, bestScore: 0, bestCrystals: 0, totalCrystals: 18, secretFound: false },
        2: { completed: false, bestScore: 0, bestCrystals: 0, totalCrystals: 22, secretFound: false },
        3: { completed: false, bestScore: 0, bestCrystals: 0, totalCrystals: 24, secretFound: false },
        4: { completed: false, bestScore: 0, bestCrystals: 0, totalCrystals: 26, secretFound: false },
        5: { completed: false, bestScore: 0, bestCrystals: 0, totalCrystals: 28, secretFound: false }
      }
    };
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    const defaults = getDefaultData();
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) {
        cache = defaults;
        return cache;
      }
      const parsed = JSON.parse(raw);
      cache = {
        unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
        totalScore: Number(parsed.totalScore) || 0,
        settings: Object.assign({}, defaults.settings, parsed.settings || {}),
        levels: Object.assign({}, defaults.levels)
      };
      if (parsed.levels) {
        for (let i = 1; i <= 5; i++) {
          if (parsed.levels[i]) {
            cache.levels[i] = Object.assign({}, defaults.levels[i], parsed.levels[i]);
          }
        }
      }
    } catch (err) {
      cache = defaults;
    }
    return cache;
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(load()));
    } catch (err) {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function getSettings() {
    return load().settings;
  }

  function updateSettings(partial) {
    const data = load();
    Object.assign(data.settings, partial);
    save();
    return data.settings;
  }

  function getMaxHearts() {
    return getSettings().difficulty === "explorer" ? 5 : 3;
  }

  function recordLevelResult(levelId, result) {
    const data = load();
    const lvl = data.levels[levelId];
    if (lvl) {
      lvl.completed = true;
      lvl.bestScore = Math.max(lvl.bestScore, result.score || 0);
      lvl.bestCrystals = Math.max(lvl.bestCrystals, result.crystals || 0);
      if (result.totalCrystals) lvl.totalCrystals = result.totalCrystals;
      if (result.secretFound) lvl.secretFound = true;
    }
    if (levelId >= data.unlockedLevel && levelId < 5) {
      data.unlockedLevel = levelId + 1;
    }
    data.totalScore = Math.max(
      data.totalScore,
      Object.values(data.levels).reduce((sum, entry) => sum + (entry.bestScore || 0), 0)
    );
    save();
    return data;
  }

  function getSummaryStats() {
    const data = load();
    let bestCrystals = 0;
    let maxCrystals = 0;
    let relics = 0;
    let totalBestScore = 0;
    for (let i = 1; i <= 5; i++) {
      const l = data.levels[i];
      bestCrystals += l.bestCrystals || 0;
      maxCrystals += l.totalCrystals || 0;
      if (l.secretFound) relics += 1;
      totalBestScore += l.bestScore || 0;
    }
    return {
      unlockedLevel: data.unlockedLevel,
      bestCrystals,
      maxCrystals,
      relics,
      totalBestScore
    };
  }

  function resetProgress() {
    const currentSettings = Object.assign({}, getSettings());
    cache = getDefaultData();
    cache.settings = currentSettings;
    save();
    return cache;
  }

  return {
    load,
    save,
    getSettings,
    updateSettings,
    getMaxHearts,
    recordLevelResult,
    getSummaryStats,
    resetProgress
  };
})();
