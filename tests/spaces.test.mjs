import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parcels } from "../src/parcels.mjs";
import { spaces, sheltered } from "../src/places/layout.mjs";
import { interactionIndex } from "../src/interactions.mjs";
import { canStand, stepWalk, walkHeight } from "../src/walk.mjs";
const points = JSON.parse(
  fs.readFileSync(new URL("../src/interaction_points.json", import.meta.url)),
);
test("world anchors are unique, non-scripted and local to a real parcel", () => {
  const index = interactionIndex(points);
  assert.throws(() => interactionIndex([points[0], points[0]]), /Duplicate/);
  for (const p of points) {
    const site = parcels[p.locationId];
    assert.ok(site || p.locationId === "C061");
    assert.ok(
      [
        "read",
        "interact",
        "inspect",
        "dialogue",
        "trigger",
        "terminal",
        "collect",
      ].includes(p.type),
    );
    assert.ok(
      p.id.startsWith(p.locationId + "-") &&
        p.description &&
        typeof p.visibility === "boolean",
    );
    for (let a of ["x", "y", "z"])
      assert.ok([p.position[a], p.rotation[a]].every(Number.isFinite));
    assert.ok(p.interactionRadius > 0 && p.interactionRadius < 5);
    assert.equal(p.storyFlag, null);
    assert.equal(p.enabled, false);
    assert.equal(index.within(p.position).length, 0);
    const item = index.get(p.id);
    assert.ok(index.forLocation(p.locationId).includes(item));
    assert.ok(
      index
        .within(p.position, { includeDisabled: true, includeHidden: true })
        .includes(item),
    );
    assert.ok(Object.isFrozen(item.position));
  }
});
test("opening, side walls, floor height and shelter use the same plan", () => {
  for (const plan of Object.values(spaces)) {
    const { metres: d, side, front, half, depth, opening, floor, x, id } = plan;
    const blocks = [
      { userData: { centre: d, barriers: [], sites: [{ id, x, metres: d }] } },
    ];
    const stands = (u, v) => canStand(x + side * u, d + v, 648, blocks);
    assert.ok(
      stands(0, 0) &&
        !stands(0, opening * 0.5) &&
        !stands(1, half) &&
        !stands(depth, 0),
      id,
    );
    assert.ok(sheltered(x + side, d) && !sheltered(0, d));
    assert.equal(walkHeight(x + side, d), floor);
    const end = stepWalk(
      0,
      d,
      (-side * Math.PI) / 2,
      1,
      0,
      2,
      648,
      blocks,
      {},
      true,
    );
    assert.ok(
      Math.abs(end.x) > front + 1 && Math.abs(end.x) < front + depth,
      id,
    );
  }
});
