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
      window.G1694.AudioSystem.unlock();
      state[key] = true;
      el.classList.add("active");
    };
    const deactivate = (e) => {
      e.preventDefault();
      state[key] = false;
      el.classList.remove("active");
    };

    el.addEventListener("pointerdown", activate);
    el.addEventListener("pointerup", deactivate);
    el.addEventListener("pointercancel", deactivate);
    el.addEventListener("pointerleave", deactivate);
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
      state.left = false;
      state.right = false;
      state.jump = false;
      state.interact = false;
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
