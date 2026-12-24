(function () {
  "use strict";

  const levels = window.G1694.LEVELS;
  const results = document.getElementById("results");
  const summary = document.getElementById("summary");
  const checks = [];

  function check(name, assertion) {
    checks.push({ name, assertion });
  }

  function isInsideLevel(level, tx, ty) {
    return Number.isInteger(tx) && Number.isInteger(ty) &&
      tx >= 0 && ty >= 0 && tx < level.widthTiles && ty < level.heightTiles;
  }

  check("There are five stages with consecutive IDs", function () {
    return levels.length === 5 && levels.every((level, index) => level.id === index + 1);
  });

  check("Every stage has positive integer dimensions", function () {
    return levels.every((level) =>
      Number.isInteger(level.widthTiles) && level.widthTiles > 0 &&
      Number.isInteger(level.heightTiles) && level.heightTiles > 0
    );
  });

  check("Platforms have positive dimensions and fit their maps", function () {
    return levels.every((level) => level.platforms.every((platform) =>
      Number.isInteger(platform.tx) && Number.isInteger(platform.ty) &&
      Number.isInteger(platform.w) && platform.w > 0 &&
      Number.isInteger(platform.h) && platform.h > 0 &&
      platform.tx >= 0 && platform.ty >= 0 &&
      platform.tx + platform.w <= level.widthTiles &&
      platform.ty + platform.h <= level.heightTiles
    ));
  });

  check("Collectibles and puzzle objects are inside their maps", function () {
    const positionLists = ["crystals", "hearts", "keys", "doors", "switches", "checkpoints", "tablets"];
    return levels.every((level) =>
      positionLists.every((key) =>
        Array.isArray(level[key]) && level[key].every((item) => isInsideLevel(level, item.tx, item.ty))
      ) &&
      level.spikes.every((item) =>
        isInsideLevel(level, item.tx, item.ty) &&
        Number.isInteger(item.count) && item.count > 0 &&
        item.tx + item.count <= level.widthTiles
      ) &&
      level.fallingPlatforms.every((item) =>
        isInsideLevel(level, item.tx, item.ty) &&
        Number.isInteger(item.count) && item.count > 0 &&
        item.tx + item.count <= level.widthTiles
      )
    );
  });

  check("Enemy patrol limits and moving-object paths stay in bounds", function () {
    return levels.every((level) =>
      level.enemies.every((enemy) =>
        isInsideLevel(level, enemy.tx, enemy.ty) &&
        Number.isFinite(enemy.minTx) && Number.isFinite(enemy.maxTx) &&
        enemy.minTx >= 0 && enemy.minTx <= enemy.tx &&
        enemy.maxTx >= enemy.tx && enemy.maxTx < level.widthTiles
      ) &&
      ["movingPlatforms", "orbs"].every((key) =>
        level[key].every((item) =>
          isInsideLevel(level, item.tx, item.ty) &&
          item.tx + Math.max(0, item.rangeTx || 0) < level.widthTiles &&
          item.ty + Math.min(0, item.rangeTy || 0) >= 0 &&
          item.ty + Math.max(0, item.rangeTy || 0) < level.heightTiles
        )
      )
    );
  });

  check("Door and rune requirements reference objects in the same stage", function () {
    return levels.every((level) => {
      const doorIds = new Set(level.doors.map((door) => door.id));
      const switchIds = new Set(level.switches.map((switchData) => switchData.id));
      return level.doors.every((door) =>
        door.requiresSwitches.every((switchId) => switchIds.has(switchId)) &&
        (!door.requiresKey || level.keys.length > 0)
      ) &&
      level.switches.every((switchData) =>
        doorIds.has(switchData.targetDoor) &&
        level.doors.find((door) => door.id === switchData.targetDoor)
          .requiresSwitches.includes(switchData.id)
      );
    });
  });

  check("Each stage has the correct completion target and crystal total", function () {
    return levels.every((level, index) =>
      level.crystals.length === [18, 22, 24, 26, 28][index] &&
      (level.id === 5
        ? !!level.pyrometer && !level.exit
        : !!level.exit && !level.pyrometer) &&
      isInsideLevel(level, (level.exit || level.pyrometer).tx, (level.exit || level.pyrometer).ty)
    );
  });

  let passedCount = 0;
  checks.forEach((test) => {
    const item = document.createElement("li");
    let passed = false;
    try {
      passed = test.assertion();
    } catch (error) {
      item.textContent = `FAIL: ${test.name} (${error.message})`;
    }
    if (passed) {
      passedCount++;
      item.textContent = `PASS: ${test.name}`;
    }
    if (!passed && !item.textContent) item.textContent = `FAIL: ${test.name}`;
    results.appendChild(item);
  });

  summary.textContent = `${passedCount} of ${checks.length} checks passed.`;
  summary.dataset.result = passedCount === checks.length ? "passed" : "failed";
})();
