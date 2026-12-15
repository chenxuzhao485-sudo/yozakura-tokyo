// Shared dimensions for the meshes, the signal controller and player movement.
export const TRACK = 236,
  ARM = 3.57,
  STAIRS = 230.2,
  GATE = 411.8;
export const CYCLE = 39;
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (v) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};

// Nose car centre, along world X. Cruise, brake to a stop on the platform,
// dwell, then accelerate out of sight behind the eastern portal.
export function railFrame(seconds) {
  const t = seconds,
    braking = 13 - t,
    accelerating = t - 25;
  const travel = (v) =>
    v <= 0 ? 0 : v < 8.5 ? 0.825 * v * v : 14.025 * (v - 4.25);
  const trainX = 41.35 - travel(braking) + travel(accelerating);
  const green = t < 0 || t >= 11.38;
  const raised =
    t < 0
      ? 1
      : t < 11.38
        ? 1 - ease((t - 1.1) / 2.07)
        : ease((t - 11.63) / 1.72);
  return { seconds: t, trainX, green, raised, pass: green && raised === 1 };
}

export function nextTrain(t, dt, x, d, speed = 0) {
  const gap = Math.abs(d - TRACK);
  if (gap > 88) return null;
  // Give a runner time to see the warning and the arms descend.
  if (t === null) return gap < Math.max(23.5, speed * 5.5) ? -1 : null;
  const next = t + dt;
  // Never start a new warning while somebody is crossing. The raised platform
  // is separate from the road and remains accessible throughout the cycle.
  if ((t < 0 && next >= 0) || next >= CYCLE) {
    if (Math.abs(x) < 4 && gap < ARM + 0.38) return t < 0 ? -0.01 : CYCLE;
  }
  return next >= CYCLE ? next - CYCLE : next;
}

export function bridgeLock() {
  let read = 0,
    lift = 0,
    authorized = false,
    reading;
  return (d, dt, token) => {
    if (reading !== token) {
      read = 0;
      reading = token;
    }
    const near = Math.abs(GATE - d) < 5.3;
    const active = Math.abs(GATE - d) < 8.6;
    if (!active) {
      read = 0;
      authorized = false;
    }
    if (near && !authorized) {
      read = Math.min(1, read + dt / 0.94);
      if (read === 1 && token?.owner === "brother" && token.recordActive)
        authorized = true;
    } else if (!authorized) read = 0;
    lift = clamp(lift + ((authorized ? 1 : -1) * dt) / 2.12);
    const open = ease(lift);
    const message = !near
      ? ""
      : authorized
        ? "密钥有效　·　欢迎回来"
        : read < 1
          ? "正在读取令牌中的密钥…"
          : "未识别到有效密钥";
    return { authorized, read, open, message };
  };
}
