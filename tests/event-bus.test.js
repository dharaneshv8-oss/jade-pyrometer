(function () {
  "use strict";

  const EventBus = window.G1694.EventBus;
  const results = document.getElementById("results");
  const summary = document.getElementById("summary");
  const checks = [];

  function check(name, assertion) {
    checks.push({ name, assertion });
  }

  check("on and emit deliver payloads to subscribers", function () {
    EventBus.clear();
    let seen = null;
    EventBus.on("test:ping", (val) => { seen = val; });
    EventBus.emit("test:ping", 42);
    return seen === 42;
  });

  check("unsubscribe function removes listener", function () {
    EventBus.clear();
    let count = 0;
    const unsub = EventBus.on("test:unsub", () => { count++; });
    EventBus.emit("test:unsub");
    unsub();
    EventBus.emit("test:unsub");
    return count === 1;
  });

  check("once listener fires only a single time", function () {
    EventBus.clear();
    let count = 0;
    EventBus.once("test:once", () => { count++; });
    EventBus.emit("test:once");
    EventBus.emit("test:once");
    return count === 1;
  });

  check("throwing listener does not block subsequent listeners", function () {
    EventBus.clear();
    let secondRan = false;
    EventBus.on("test:err", () => { throw new Error("expected test error"); });
    EventBus.on("test:err", () => { secondRan = true; });
    EventBus.emit("test:err");
    return secondRan === true;
  });

  check("clear removes listeners for specific event", function () {
    EventBus.clear();
    let a = 0;
    let b = 0;
    EventBus.on("test:a", () => { a++; });
    EventBus.on("test:b", () => { b++; });
    EventBus.clear("test:a");
    EventBus.emit("test:a");
    EventBus.emit("test:b");
    return a === 0 && b === 1;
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
