import test from "node:test";
import assert from "node:assert/strict";
import {
  canStand,
  stepWalk,
  barrier,
  walkHeight,
  WALK_SPEED,
  SPRINT_SPEED,
} from "../src/walk.mjs";
import { site } from "../src/route.mjs";

const g = {
  userData: {
    centre: 30,
    barriers: [],
    sites: [
      site(2, -1, "park", -4.24, -19.6, 9.66),
      site(5, -1, "shrine", -5.75, -52, 30),
    ],
  },
};
barrier(g, -3.55, -11, 0.2, 0.24);
const blocks = new Map([[0, g]]);
test("camera-relative movement, normalized diagonals, route ends", () => {
  let pos = stepWalk(0, 3, Math.PI / 2, 1, 0, 0.1, 648, blocks);
  assert.ok(Math.abs(pos.x + 0.42) < 1e-6);
  assert.equal(pos.d, 3);
  assert.ok(
    Math.abs(stepWalk(0, 0, 0, 1, 1, 0.1, 648, blocks).travel - 0.42) < 1e-6,
  );
  assert.equal(stepWalk(0, 0, 0, -1, 0, 0.1, 648, blocks).d, 0);
  assert.equal(stepWalk(0, 648, 0, 1, 0, 0.1, 648, blocks).d, 648);
});
test("park gate is open but side rails, sidewalk objects and checkpoint columns block walking", () => {
  assert.ok(canStand(-4.24, 19.6, 648, blocks));
  assert.equal(canStand(-4.24, 18, 648, blocks), false);
  assert.ok(stepWalk(0, 19.6, 0, 0, -1, 2, 648, blocks).x < -6);
  assert.ok(stepWalk(0, 18, 0, 0, -1, 2, 648, blocks).x > -4);
  assert.ok(stepWalk(0, 11, 0, 0, -1, 2, 648, blocks).x > -3.3);
  assert.equal(canStand(3.1, 411.8, 648, blocks), false);
});

test("shrine has two flights of stairs and a continuous route back to the street", () => {
  const walk = (x, d, direction, dt) =>
    stepWalk(x, d, Math.PI / 2, direction, 0, dt, 648, blocks);
  const court = walk(0, 52, 1, 13.2 / WALK_SPEED);
  assert.ok(court.x < -13);
  assert.equal(walkHeight(court.x, court.d), 1.51);
  const hall = walk(court.x, court.d, 1, 9.9 / WALK_SPEED);
  assert.ok(hall.x < -22);
  assert.equal(walkHeight(hall.x, hall.d), 2.23);
  assert.ok(walk(hall.x, hall.d, 1, 2).x >= -23.96);
  assert.ok(Math.abs(walk(hall.x, hall.d, -1, 23.1 / WALK_SPEED).x) < 0.01);
  assert.ok(walk(0, 55, 1, 3).x > -4);
  assert.equal(canStand(-18.7, 54, 648, blocks), false);
  assert.equal(walkHeight(0, 52), 0);
});
test("sprint normalizes diagonals, respects barriers and stops on release", () => {
  const move = (f, r, run) =>
    stepWalk(0, 11, 0, f, r, 0.16, 648, blocks, undefined, run);
  assert.equal(move(0, 0, true).travel, 0);
  assert.ok(Math.abs(move(1, 1, true).travel - 0.16 * SPRINT_SPEED) < 1e-6);
  assert.ok(Math.abs(move(1, 0, false).travel - 0.16 * WALK_SPEED) < 1e-6);
  assert.ok(
    stepWalk(0, 11, 0, 0, -1, 1, 648, blocks, undefined, true).x > -3.3,
  );
});
test("bridge rails prevent walking into the canal", () => {
  assert.ok(canStand(-3, 384, 648, blocks));
  assert.ok(!canStand(3.2, 384, 648, blocks));
});
