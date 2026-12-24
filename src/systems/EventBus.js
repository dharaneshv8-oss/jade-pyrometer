/**
 * EventBus - Lightweight publish/subscribe bus decoupling Phaser scenes from DOM UI controllers.
 */
window.G1694 = window.G1694 || {};

window.G1694.EventBus = (function () {
  const listeners = new Map();

  function on(eventName, handler) {
    if (typeof handler !== "function") return () => {};
    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }
    listeners.get(eventName).add(handler);
    return () => off(eventName, handler);
  }

  function once(eventName, handler) {
    if (typeof handler !== "function") return () => {};
    const wrapper = (payload) => {
      off(eventName, wrapper);
      handler(payload);
    };
    return on(eventName, wrapper);
  }

  function off(eventName, handler) {
    const set = listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) listeners.delete(eventName);
  }

  function emit(eventName, payload) {
    const set = listeners.get(eventName);
    if (!set) return;
    Array.from(set).forEach((handler) => {
      try {
        handler(payload);
      } catch (err) {
        console.error(`EventBus listener error for "${eventName}":`, err);
      }
    });
  }

  function clear(eventName) {
    if (eventName) {
      listeners.delete(eventName);
    } else {
      listeners.clear();
    }
  }

  return { on, once, off, emit, clear };
})();
