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

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function boundedInteger(value, fallback, max = Number.MAX_SAFE_INTEGER) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.floor(Math.max(0, Math.min(max, number)));
  }

  function normalizeSettings(settings, defaults) {
    return {
      muted: typeof settings.muted === "boolean" ? settings.muted : defaults.muted,
      musicVolume: normalizeVolume(settings.musicVolume, defaults.musicVolume),
      sfxVolume: normalizeVolume(settings.sfxVolume, defaults.sfxVolume),
      difficulty: settings.difficulty === "explorer" || settings.difficulty === "normal"
        ? settings.difficulty
        : defaults.difficulty,
      touchControls: ["auto", "on", "off"].includes(settings.touchControls)
        ? settings.touchControls
        : defaults.touchControls
    };
  }

  function normalizeVolume(value, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(0, Math.min(1, number));
  }

  function normalizeLevel(level, defaults) {
    const source = isRecord(level) ? level : {};
    const totalCrystals = boundedInteger(source.totalCrystals, defaults.totalCrystals);
    return {
      completed: typeof source.completed === "boolean" ? source.completed : defaults.completed,
      bestScore: boundedInteger(source.bestScore, defaults.bestScore),
      bestCrystals: boundedInteger(source.bestCrystals, defaults.bestCrystals, totalCrystals),
      totalCrystals,
      secretFound: typeof source.secretFound === "boolean" ? source.secretFound : defaults.secretFound
    };
  }

  function load() {
    if (cache) return cache;
    const defaults = getDefaultData();
    let raw;
    try {
      raw = window.localStorage.getItem(KEY);
    } catch (err) {
      console.warn("Unable to read saved game progress; using defaults.", err);
      cache = defaults;
      return cache;
    }

    if (!raw) {
      cache = defaults;
      return cache;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.warn("Saved game progress is invalid; using defaults.", err);
      cache = defaults;
      return cache;
    }

    if (!isRecord(parsed)) {
      console.warn("Saved game progress has an invalid format; using defaults.");
      cache = defaults;
      return cache;
    }

    const sourceSettings = isRecord(parsed.settings) ? parsed.settings : {};
    const sourceLevels = isRecord(parsed.levels) ? parsed.levels : {};
    const levels = {};
    for (let i = 1; i <= 5; i++) {
      levels[i] = normalizeLevel(sourceLevels[i], defaults.levels[i]);
    }

    cache = {
      unlockedLevel: Math.max(1, Math.min(5, boundedInteger(parsed.unlockedLevel, 1))),
      totalScore: boundedInteger(parsed.totalScore, 0),
      settings: normalizeSettings(sourceSettings, defaults.settings),
      levels
    };
    return cache;
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(load()));
    } catch (err) {
      console.warn("Unable to save game progress; changes will not persist.", err);
    }
  }

  function getSettings() {
    return load().settings;
  }

  function updateSettings(partial) {
    const data = load();
    Object.assign(data.settings, normalizeSettings(Object.assign({}, data.settings, partial), data.settings));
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
