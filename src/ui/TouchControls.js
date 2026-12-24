/**
 * TouchControls - On-screen mobile controls with multi-touch pointer support.
 */
window.G1694 = window.G1694 || {};

window.G1694.TouchControls = (function () {
  const state = {
    left: false,
    right: false,
    jump: false,
    interact: false
  };
  const activePointers = {
    left: new Set(),
    right: new Set(),
    jump: new Set(),
    interact: new Set()
  };

  let container = null;
  let inGameplay = false;

  function isTouchDevice() {
    return (
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches
    );
  }

  function bindButton(el, key) {
    const activate = (e) => {
      e.preventDefault();
      if (activePointers[key].has(e.pointerId)) return;
      window.G1694.AudioSystem.unlock();
      activePointers[key].add(e.pointerId);
      el.setPointerCapture(e.pointerId);
      state[key] = activePointers[key].size > 0;
      el.classList.toggle("active", state[key]);
    };
    const deactivate = (e) => {
      e.preventDefault();
      activePointers[key].delete(e.pointerId);
      state[key] = activePointers[key].size > 0;
      el.classList.toggle("active", state[key]);
    };

    el.addEventListener("pointerdown", activate);
    el.addEventListener("pointerup", deactivate);
    el.addEventListener("pointercancel", deactivate);
    el.addEventListener("lostpointercapture", deactivate);
  }

  function init() {
    container = document.getElementById("touch-controls");
    bindButton(document.getElementById("touch-left"), "left");
    bindButton(document.getElementById("touch-right"), "right");
    bindButton(document.getElementById("touch-jump"), "jump");
    bindButton(document.getElementById("touch-interact"), "interact");
  }

  function setGameplayActive(active) {
    inGameplay = active;
    if (!active) {
      Object.keys(state).forEach((key) => {
        state[key] = false;
        activePointers[key].clear();
      });
    }
    refreshVisibility();
  }

  function refreshVisibility() {
    if (!container) return;
    if (!inGameplay) {
      container.classList.add("hidden");
      return;
    }
    const mode = window.G1694.SaveManager.getSettings().touchControls;
    const shouldShow = mode === "on" || (mode === "auto" && isTouchDevice());
    container.classList.toggle("hidden", !shouldShow);
  }

  return {
    state,
    init,
    setGameplayActive,
    refreshVisibility
  };
})();
