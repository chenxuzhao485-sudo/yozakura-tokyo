// Metres along the main street. Shared by the station mesh and swept movement.
export const CABIN = 644.8,
  ENTRY = CABIN - 5,
  HALF_DOOR = 1.78;
export const aboard = (x, d) =>
  d > ENTRY + 0.37 && Math.hypot(x, d - CABIN) < 4.8;
export function doorPosition(last, dt, x, d) {
  // Stay open for the whole visit, including a turn back toward the street.
  const near = d >= ENTRY - 11 && Math.abs(x) < 6.9;
  return Math.min(1, Math.max(0, last + (near ? dt : -dt) / 0.88));
}
export function terminalFloor(x, d, opening) {
  const u = Math.abs(x);
  if (d < ENTRY - 1.1) return true;
  if (u > 7.6) return true; // viewing terraces outside the shell
  if (d <= ENTRY + 1.03)
    return (
      u < HALF_DOOR - 0.29 &&
      (d < ENTRY - 0.36 || u + 0.27 < HALF_DOOR * opening)
    );
  return Math.hypot(u, d - CABIN) < 4.36;
}
