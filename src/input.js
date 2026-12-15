const mouseSensitivity = 0.00085;
const touchSensitivity = 0.003;

export function sprintHeld(keys) {
  return keys.has("ShiftLeft") || keys.has("ShiftRight") || keys.has("Sprint");
}

export function controls(canvas, turn) {
  const keys = new Set(),
    pad = [...document.querySelectorAll("kbd[data-key]")];
  const hint = document.querySelector("#look");
  let mode = "start",
    touch = null;
  const motion = ["KeyW", "KeyA", "KeyS", "KeyD"];
  function setMode(next) {
    mode = next;
    canvas.style.cursor = next === "soft" ? "none" : "default";
    hint.textContent =
      next === "start"
        ? "点击画面环顾 · Alt 鼠标"
        : next === "free"
          ? "鼠标已释放 · Alt 返回"
          : "鼠标环顾 · Alt 释放";
  }
  function release() {
    setMode("free");
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  }
  function fallback() {
    if (mode === "request") setMode("soft");
  }
  function capture() {
    if (mode === "locked" || mode === "request") return;
    setMode("request");
    if (!canvas.requestPointerLock) {
      fallback();
      return;
    }
    try {
      canvas.requestPointerLock()?.catch(fallback);
    } catch {
      fallback();
    }
  }
  document.addEventListener("pointerlockerror", fallback);
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === canvas) {
      if (mode === "free") document.exitPointerLock();
      else setMode("locked");
    } else if (mode === "locked") setMode("free");
  });
  document.addEventListener("mousemove", (e) => {
    if (mode === "locked" || mode === "soft")
      turn(-e.movementX * mouseSensitivity, -e.movementY * mouseSensitivity);
  });
  const refresh = () =>
    pad.forEach((k) => {
      const key = k.dataset.key;
      k.classList.toggle(
        "held",
        key === "Sprint" ? sprintHeld(keys) : keys.has(key),
      );
    });
  window.addEventListener("keydown", (e) => {
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (!e.repeat) {
        keys.add(e.code);
        refresh();
      }
      return;
    }
    if (e.code === "AltLeft" || e.code === "AltRight") {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (!e.repeat) {
        if (mode === "free") capture();
        else release();
      }
      return;
    }
    if (e.code === "Escape") {
      release();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || !motion.includes(e.code)) return;
    e.preventDefault();
    if (mode === "start") capture();
    keys.add(e.code);
    refresh();
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "Alt") e.preventDefault();
    keys.delete(e.code);
    refresh();
  });
  window.addEventListener("blur", () => {
    keys.clear();
    refresh();
    touch = null;
    if (mode !== "start") release();
  });
  for (const k of pad) {
    k.onpointerdown = (e) => {
      k.setPointerCapture(e.pointerId);
      keys.add(k.dataset.key);
      refresh();
    };
    k.onlostpointercapture = () => {
      keys.delete(k.dataset.key);
      refresh();
    };
  }
  canvas.onpointerdown = (e) => {
    if (e.pointerType === "mouse") {
      if (e.button === 0) capture();
    } else if (!touch) {
      touch = e;
      canvas.setPointerCapture(e.pointerId);
    }
  };
  canvas.onpointermove = (e) => {
    if (touch?.pointerId !== e.pointerId) return;
    turn(
      (e.clientX - touch.clientX) * touchSensitivity,
      (e.clientY - touch.clientY) * touchSensitivity,
    );
    touch = e;
  };
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === touch?.pointerId) touch = null;
  };
  return keys;
}
