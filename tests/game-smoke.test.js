(function () {
  "use strict";

  const frame = document.getElementById("game-under-test");
  const results = document.getElementById("results");
  const summary = document.getElementById("summary");
  let passedCount = 0;
  let checkCount = 0;

  function check(name, passed, detail) {
    checkCount++;
    if (passed) passedCount++;

    const item = document.createElement("li");
    item.textContent = `${passed ? "PASS" : "FAIL"}: ${name}`;
    if (detail) item.textContent += ` (${detail})`;
    results.appendChild(item);
  }

  function waitFor(assertion, timeoutMs) {
    const deadline = Date.now() + timeoutMs;

    return new Promise((resolve, reject) => {
      function poll() {
        try {
          const value = assertion();
          if (value) {
            resolve(value);
            return;
          }
        } catch (error) {
          if (Date.now() >= deadline) {
            reject(error);
            return;
          }
        }

        if (Date.now() >= deadline) {
          reject(new Error("Timed out waiting for the game."));
          return;
        }
        window.setTimeout(poll, 50);
      }

      poll();
    });
  }

  async function run() {
    let storageKey;
    let savedProgress;

    try {
      await waitFor(() => {
        const game = frame.contentWindow.G1694 && frame.contentWindow.G1694.game;
        return game && game.scene.isActive("MenuScene") ? game : null;
      }, 10000);
      check("The game boots to the main menu", true);

      const game = frame.contentWindow.G1694.game;
      const gameApi = frame.contentWindow.G1694;
      storageKey = gameApi.CONFIG.STORAGE_KEY;
      savedProgress = frame.contentWindow.localStorage.getItem(storageKey);
      for (let levelId = 1; levelId <= gameApi.LEVELS.length; levelId++) {
        gameApi.MenuController.startLevel(levelId);
        const scene = await waitFor(() => {
          const activeScene = game.scene.getScene("GameScene");
          return activeScene.scene.isActive() && activeScene.levelId === levelId && activeScene.player
            ? activeScene
            : null;
        }, 5000);
        const level = gameApi.LEVELS[levelId - 1];
        const hasCorrectGoal = levelId === gameApi.LEVELS.length
          ? !!scene.pyrometer && !scene.exitPortal
          : !!scene.exitPortal && !scene.pyrometer;
        const valid = scene.crystals.countActive() === level.crystals.length &&
          scene.enemies.countActive() === level.enemies.length &&
          hasCorrectGoal;
        check(
          `Stage ${levelId} initializes its collectibles, enemies, and goal`,
          valid,
          `crystals ${scene.crystals.countActive()}/${level.crystals.length}, enemies ${scene.enemies.countActive()}/${level.enemies.length}`
        );
      }

      const finalScene = game.scene.getScene("GameScene");
      frame.contentDocument.getElementById("btn-hud-pause").click();
      check("Pause stops gameplay and opens the pause screen",
        finalScene.isPaused && finalScene.physics.world.isPaused &&
        !frame.contentDocument.getElementById("screen-pause").classList.contains("hidden"));

      frame.contentDocument.getElementById("btn-resume").click();
      check("Resume restarts gameplay and closes the pause screen",
        !finalScene.isPaused && !finalScene.physics.world.isPaused &&
        frame.contentDocument.getElementById("screen-pause").classList.contains("hidden"));

      finalScene.player.lives = 1;
      finalScene.player.hearts = 1;
      finalScene.player.takeDamage(finalScene.time.now);
      await waitFor(() =>
        !frame.contentDocument.getElementById("screen-gameover").classList.contains("hidden"), 2000);
      check("Losing the final life opens the game-over screen", true);

      frame.contentDocument.getElementById("btn-go-continue").click();
      const retriedScene = await waitFor(() => {
        const activeScene = game.scene.getScene("GameScene");
        return activeScene.scene.isActive() && activeScene.levelId === gameApi.LEVELS.length &&
          activeScene.player && !activeScene.isStageEnded
          ? activeScene
          : null;
      }, 5000);
      check("Retry restarts the current stage", !!retriedScene);

      retriedScene.activateJadePyrometer();
      await waitFor(() =>
        !frame.contentDocument.getElementById("screen-victory").classList.contains("hidden"), 2500);
      check("Activating the final goal opens the victory screen", true);
    } catch (error) {
      check("The gameplay smoke test completes without runtime errors", false, error.message);
    } finally {
      if (storageKey) {
        if (savedProgress === null) {
          frame.contentWindow.localStorage.removeItem(storageKey);
        } else if (savedProgress !== undefined) {
          frame.contentWindow.localStorage.setItem(storageKey, savedProgress);
        }
      }
    }

    summary.textContent = `${passedCount} of ${checkCount} checks passed.`;
    summary.dataset.result = passedCount === checkCount ? "passed" : "failed";
  }

  run();
})();
