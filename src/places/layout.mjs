import { parcels } from "../parcels.mjs";
// Building space uses u into the room, v along its frontage. No map edits.
const plans = {
  R001: ["home", 6.36, 1.64, 0.36],
  R009: ["books", 6.1, 1.92, 0.17],
  L039: ["office", 5.95, 2.76, 0.16],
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
