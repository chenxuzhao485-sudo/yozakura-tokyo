import { parcels } from "../parcels.mjs";
// Building space uses u into the room, v along its frontage. No map edits.
const plans = {
  R001: ["home", 6.36, 1.64, 0.36],
  L003: ["study", 6.36, 1.8, 0.36],
  L001: ["ramen", 6.54, 2.26, 0.17],
  R002: ["bakery", 6.12, 2.11, 0.17],
  R009: ["books", 6.1, 1.92, 0.17],
  R027: ["flowers", 5.98, 1.88, 0.17],
  L028: ["soba", 6.54, 2.18, 0.17],
  R028: ["fruit", 6.18, 2.13, 0.17],
  R030: ["tavern", 6.62, 1.9, 0.17],
  L039: ["office", 5.95, 2.76, 0.16],
  L040: ["archive", 5.94, 2.23, 0.16],
  L044: ["factory", 5.97, 2.4, 0.16],
  L048: ["data", 5.97, 2.51, 0.16],
};
export const spaces = Object.fromEntries(
  Object.entries(plans).map(([id, [use, depth, opening, floor]]) => {
    const [metres, x, width] = parcels[id],
      side = Math.sign(x),
      front = Math.abs(x);
    const half = width / 2 - 0.07;
    return [
      id,
      Object.freeze({
        id,
        use,
        metres,
        x,
        side,
        front,
        half,
        depth,
        opening,
        floor,
      }),
    ];
  }),
);
// Six-metre cells keep checks for individual raindrops and petals local.
const rows = new Map();
for (const plan of Object.values(spaces)) {
  for (
    let i = Math.floor((plan.metres - plan.half) / 6);
    i <= Math.floor((plan.metres + plan.half) / 6);
    i++
  ) {
    if (!rows.has(i)) rows.set(i, []);
    rows.get(i).push(plan);
  }
}
const empty = [];
export function sheltered(x, d) {
  for (const plan of rows.get(Math.floor(d / 6)) ?? empty) {
    const u = plan.side * x - plan.front;
    if (u > 0 && u < plan.depth && Math.abs(d - plan.metres) < plan.half)
      return true;
  }
  return false;
}
export function interiorHeight(x, d) {
  for (const plan of rows.get(Math.floor(d / 6)) ?? empty) {
    const u = plan.side * x - plan.front,
      v = Math.abs(d - plan.metres);
    if (v > plan.half || u > plan.depth) continue;
    if (u >= -0.1) return plan.floor;
    if (v < plan.opening / 2 + 0.24) {
      const t = 1 + u / (plan.floor > 0.3 ? 0.98 : 0.42);
      if (t > 0) return 0.056 + (plan.floor - 0.056) * t;
    }
  }
  return 0.056;
}
