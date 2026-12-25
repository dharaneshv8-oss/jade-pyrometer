(function () {
  "use strict";

  const ScoreSystem = window.G1694.ScoreSystem;
  const results = document.getElementById("results");
  const summary = document.getElementById("summary");
  const checks = [];

  function check(name, assertion) {
    checks.push({ name, assertion });
  }

  check("First crystal pickup gives base score and combo 1", function () {
    const state = ScoreSystem.createRunState();
    const res = ScoreSystem.registerCrystalPickup(state, 1000);
    return res.comboCount === 1 && res.multiplier === 1 && res.points === window.G1694.CONFIG.SCORE.CRYSTAL;
  });

  check("Rapid consecutive crystal pickups increase multiplier", function () {
    const state = ScoreSystem.createRunState();
    ScoreSystem.registerCrystalPickup(state, 1000);
    ScoreSystem.registerCrystalPickup(state, 1500);
    const third = ScoreSystem.registerCrystalPickup(state, 2000);
    return third.comboCount === 3 && third.multiplier === 2 && third.points === window.G1694.CONFIG.SCORE.CRYSTAL * 2;
  });

  check("Combo resets after window expires", function () {
    const state = ScoreSystem.createRunState();
    ScoreSystem.registerCrystalPickup(state, 1000);
    ScoreSystem.registerCrystalPickup(state, 1400);
    const late = ScoreSystem.registerCrystalPickup(state, 10000);
    return late.comboCount === 1 && late.multiplier === 1;
  });

  check("Combo multiplier is capped at configured maximum", function () {
    const state = ScoreSystem.createRunState();
    let res;
    for (let i = 0; i < 15; i++) {
      res = ScoreSystem.registerCrystalPickup(state, 1000 + i * 200);
    }
    return res.multiplier === window.G1694.CONFIG.COMBO.MAX_MULTIPLIER;
  });

  check("getActiveCombo returns 0 once window expires", function () {
    const state = ScoreSystem.createRunState();
    ScoreSystem.registerCrystalPickup(state, 1000);
    ScoreSystem.registerCrystalPickup(state, 1200);
    ScoreSystem.registerCrystalPickup(state, 1400);
    return ScoreSystem.getActiveCombo(state, 1600) >= 2 && ScoreSystem.getActiveCombo(state, 9999) === 0;
  });

  check("formatTime formats milliseconds as MM:SS", function () {
    return ScoreSystem.formatTime(0) === "00:00" &&
      ScoreSystem.formatTime(65000) === "01:05" &&
      ScoreSystem.formatTime(-5000) === "00:00";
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
