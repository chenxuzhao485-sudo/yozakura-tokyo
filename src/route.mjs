// Public metadata belongs to the street parcel, not the generated Three.js objects.
// Removing a streamed chunk also removes its sites from the query automatically.
export function site(index, side, kind, x, z, width) {
  return Object.freeze({
    id:
      (side === 0 ? "C" : side < 0 ? "L" : "R") +
      String(index).padStart(3, "0"),
    side: side === 0 ? "center" : side < 0 ? "left" : "right",
    kind,
    x,
    z,
    width,
    metres: Math.round(-z * 100) / 100,
  });
}

export function createRoute(length, blocks) {
  const changes = new EventTarget();
  let current;
  const api = Object.freeze({
    version: 1,
    getState: () => current,
    nearby(radius = 12) {
      if (!Number.isFinite(radius) || radius < 0 || radius > 60) {
        throw new RangeError("Expected a distance from 0 to 60 metres");
      }
      const found = [];
      const gap = (p) => Math.abs(current.metres - p.metres);
      for (const { userData } of blocks.values()) {
        for (const p of userData.sites) {
          if (gap(p) <= radius) found.push(p);
        }
      }
      return Object.freeze(found.sort((a, b) => gap(a) - gap(b)));
    },
    subscribe(listener) {
      if (typeof listener !== "function")
        throw new TypeError("Expected a listener");
      const receive = () => listener(current);
      changes.addEventListener("change", receive);
      return () => changes.removeEventListener("change", receive);
    },
  });
  function update(metres, district, yaw, pitch, x = 0) {
    if (
      current &&
      metres === current.metres &&
      district === current.district &&
      yaw === current.yaw &&
      x === current.x &&
      pitch === current.pitch
    )
      return;
    current = Object.freeze({
      metres,
      length,
      district,
      yaw,
      pitch,
      x,
      z: -metres,
    });
    changes.dispatchEvent(new Event("change"));
  }
  return { api, update };
}
