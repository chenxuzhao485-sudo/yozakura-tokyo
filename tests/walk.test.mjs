import test from "node:test";
import assert from "node:assert/strict";
import { canStand, stepWalk, barrier } from "../src/walk.mjs";
import { site } from "../src/route.mjs";

const g = {
  userData: {
    centre: 30,
    barriers: [],
    sites: [site(2, -1, "park", -4.24, -19.6, 9.66)],
  },
};
barrier(g, -3.55, -11, 0.2, 0.24);
const blocks = new Map([[0, g]]);
test("camera-relative movement, normalized diagonals, route ends", () => {
  let pos = stepWalk(0, 3, Math.PI / 2, 1, 0, 0.1, 2400, blocks);
  assert.ok(Math.abs(pos.x + 0.33) < 1e-6);
  assert.equal(pos.d, 3);
  assert.ok(
    Math.abs(stepWalk(0, 0, 0, 1, 1, 0.1, 2400, blocks).travel - 0.33) < 1e-6,
  );
  assert.equal(stepWalk(0, 0, 0, -1, 0, 0.1, 2400, blocks).d, 0);
  assert.equal(stepWalk(0, 2400, 0, 1, 0, 0.1, 2400, blocks).d, 2400);
});
test("park gate is open but side rails, sidewalk objects and checkpoint columns block walking", () => {
  assert.ok(canStand(-4.24, 19.6, 2400, blocks));
  assert.equal(canStand(-4.24, 18, 2400, blocks), false);
  assert.ok(stepWalk(0, 19.6, 0, 0, -1, 2, 2400, blocks).x < -6);
  assert.ok(stepWalk(0, 18, 0, 0, -1, 2, 2400, blocks).x > -4);
  assert.ok(stepWalk(0, 11, 0, 0, -1, 2, 2400, blocks).x > -3.3);
  assert.equal(canStand(3.1, 2300, 2400, blocks), false);
});
