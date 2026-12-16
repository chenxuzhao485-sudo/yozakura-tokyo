import { TRACK, ARM, STAIRS, GATE } from "./access.mjs";
import { ENTRY, terminalFloor, aboard } from "./boarding.mjs";
// Coordinates here are lateral X and distance along the road (-world Z).
import { spaces, interiorHeight } from "./places/layout.mjs";
const radius = 0.24;
export const WALK_SPEED = 4.2,
  SPRINT_SPEED = 10.8;
export function barrier(group, x, z, width, depth) {
  group.userData.barriers.push({
    x,
    metres: -z,
    halfWidth: width * 0.5 + radius,
    halfDepth: depth * 0.5 + radius,
  });
}

export function canStand(x, d, length, blocks, access) {
  if (d < 0 || d > length) return false;
  const u = Math.abs(x);
  if (d >= ENTRY - 1.1) {
    if (!terminalFloor(x, d, access?.opening ?? 0)) return false;
    if (u <= 7.6) return true;
  }
  const gap = Math.abs(d - TRACK);
  if (gap < ARM + 0.32 && u < 4) {
    if (u > 3.03 || access?.train?.pass === false) return false;
  }
  if (Math.abs(d - GATE) < 1.81 && u > 2.72) return false;
  if (
    Math.abs(d - GATE) < 0.71 &&
    Math.max(1.14, u + 0.33) > 3.16 * (access?.gate?.open ?? 0)
  )
    return false;
  if (u <= 2.62) return true;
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
      const plan = spaces[site.id];
      if (plan) {
        const local = u - plan.front;
        if (
          offset < plan.half - radius - 0.12 &&
          local < plan.depth - radius - 0.13 &&
          (Math.abs(local) > 0.37 ||
            offset < plan.opening * 0.5 - radius - 0.04)
        )
          inside = true;
      } else if (site.kind === "station") {
        if (
          (x < 6.52 && Math.abs(d - STAIRS) < 1.105) ||
          (x >= 6.52 && x < 48.95 && d > 228.58 && d < 233.84)
        )
          inside = true;
      } else if (site.kind === "shrine") {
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

export function stepWalk(
  x,
  d,
  yaw,
  forward,
  right,
  dt,
  length,
  blocks,
  access,
  sprint = false,
) {
  const magnitude = Math.hypot(forward, right);
  if (!magnitude) return { x, d, travel: 0 };
  // Bound the step to stop even at narrow fences on slow frames.
  const travel = dt * (sprint ? SPRINT_SPEED : WALK_SPEED);
  const n = Math.max(1, Math.ceil(travel / 0.08)),
    pace = travel / (n * magnitude);
  const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) * pace;
  const dd = (forward * Math.cos(yaw) + right * Math.sin(yaw)) * pace;
  const start = x,
    old = d;
  for (let i = 0; i < n; i++) {
    if (canStand(x + dx, d, length, blocks, access)) x += dx;
    const next = Math.min(length, Math.max(0, d + dd));
    if (canStand(x, next, length, blocks, access)) d = next;
  }
  return { x, d, travel: Math.hypot(x - start, d - old) };
}

export function walkHeight(x, d) {
  if (aboard(x, d) || (d > ENTRY - 1.45 && Math.abs(x) < 1.78)) return 0.12;
  if (x > 3.6 && d >= 228 && d < 234.3)
    return 0.056 + 0.726 * Math.min(1, Math.max(0, (x - 4.15) / 2.08));
  if (Math.abs(d - TRACK) < 2.28 && Math.abs(x) < 3.25) return 0.102;
  const u = -x;
  if (u > 4 && Math.abs(d - 52) < 4.12) {
    const ramp = (start, run) => Math.min(1, Math.max(0, (u - start) / run));
    return 0.06 + 1.45 * ramp(7.32, 3.5) + 0.72 * ramp(17.91, 1.29);
  }
  return Math.abs(x) > 3.1 ? interiorHeight(x, d) : 0;
}
