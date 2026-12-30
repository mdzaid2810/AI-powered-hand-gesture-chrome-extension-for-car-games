
(() => {
  if (window.__gestureControllerInstalled) return;

  window.__gestureControllerInstalled = true;

  const heldKeys = new Set();

  const supportedKeys = {
    ArrowLeft: ["ArrowLeft", 37],
    ArrowRight: ["ArrowRight", 39],
    ArrowUp: ["ArrowUp", 38],
    ArrowDown: ["ArrowDown", 40],
    W: ["w", 87],
    A: ["a", 65],
    S: ["s", 83],
    D: ["d", 68],
    Space: [" ", 32],
    ShiftLeft: ["Shift", 16]
  };

  function dispatch(type, keyName) {
    const info = supportedKeys[keyName];

    if (!info) return;

    const event = new KeyboardEvent(type, {
      key: info[0],
      code: keyName,
      keyCode: info[1],
      which: info[1],
      bubbles: true,
      cancelable: true,
      composed: true
    });

    document.dispatchEvent(event);
  }

  function updateKeys(newKeys) {
    const next = new Set(
      newKeys.filter(key => supportedKeys[key])
    );

    for (const key of heldKeys) {
      if (!next.has(key)) {
        dispatch("keyup", key);
      }
    }

    for (const key of next) {
      if (!heldKeys.has(key)) {
        dispatch("keydown", key);
      }
    }

    heldKeys.clear();

    next.forEach(key => heldKeys.add(key));
  }

  chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

      if (message.type === "GESTURE_KEYS") {
        updateKeys(message.keys || []);
        sendResponse({ success: true });
      }

      if (message.type === "GESTURE_RELEASE") {
        updateKeys([]);
        sendResponse({ success: true });
      }

      return true;
    }
  );

  window.addEventListener("blur", () => updateKeys([]));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) updateKeys([]);
  });

})();
