// Coordinates here are lateral X and distance along the road (-world Z).
const radius = 0.24;
export function barrier(group, x, z, width, depth) {
  group.userData.barriers.push({
    x,
    metres: -z,
    halfWidth: width * 0.5 + radius,
    halfDepth: depth * 0.5 + radius,
  });
}

export function canStand(x, d, length, blocks) {
  if (d < 0 || d > length) return false;
  const u = Math.abs(x);
  if (u <= 2.62) return true;
  if (Math.abs(d - 565) < 1.91 && u > 2.67) return false;
  if (d >= 359.55 && d <= 414.05 && u > 3.06) return false;
  let inside = u < 3.87;
  for (const { userData } of blocks.values()) {
    if (Math.abs(userData.centre - d) > 45) continue;
    for (const b of userData.barriers) {
      if (
        Math.abs(x - b.x) < b.halfWidth &&
        Math.abs(d - b.metres) < b.halfDepth
      )
        return false;
    }
    if (inside) continue;
    for (const site of userData.sites) {
      if (site.x * x <= 0) continue;
      const offset = Math.abs(d - site.metres);
      if (site.kind === "shrine") {
        // The steps, gravel court, veranda opening and inner hall form a continuous path.
        if (
          (u <= 11.3 && offset < (u < 7.1 ? 1.75 : 1.87)) ||
          (u > 11.3 && u <= 17.85 && offset < 3.9) ||
          (u > 17.85 && u <= 20.39 && offset < 1.42) ||
          (u > 20.39 && u <= 23.96 && offset < 3.95)
        )
          inside = true;
      } else if (site.kind === "park" || site.kind === "cycle-port") {
        // Railings have a central gate. A player already inside may walk behind them.
        if (u < 14.08 && offset < 4.39 && (u > 4.58 || offset < 1.02))
          inside = true;
      } else if (
        site.kind === "plaza" &&
        d >= 597.5 &&
        u < 9.34 + (d - 602.8) * 0.0574
      )
        inside = true;
    }
  }
  return inside;
}

export function stepWalk(x, d, yaw, forward, right, dt, length, blocks) {
  const magnitude = Math.hypot(forward, right);
  if (!magnitude) return { x, d, travel: 0 };
  // Bound the step to stop even at narrow fences on slow frames.
  const n = Math.max(1, Math.ceil((dt * 3.3) / 0.08)),
    pace = (dt * 3.3) / (n * magnitude);
  const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) * pace;
  const dd = (forward * Math.cos(yaw) + right * Math.sin(yaw)) * pace;
  const start = x,
    old = d;
  for (let i = 0; i < n; i++) {
    if (canStand(x + dx, d, length, blocks)) x += dx;
    const next = Math.min(length, Math.max(0, d + dd));
    if (canStand(x, next, length, blocks)) d = next;
  }
  return { x, d, travel: Math.hypot(x - start, d - old) };
}

export function walkHeight(x, d) {
  const u = -x;
  if (u > 4 && Math.abs(d - 52) < 4.12) {
    const ramp = (start, run) => Math.min(1, Math.max(0, (u - start) / run));
    return 0.06 + 1.45 * ramp(7.32, 3.5) + 0.72 * ramp(17.91, 1.29);
  }
  return Math.abs(x) > 3.1 ? 0.056 : 0;
}
