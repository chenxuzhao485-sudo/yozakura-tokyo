import test from "node:test";
import assert from "node:assert/strict";
import {
  TRACK,
  ARM,
  GATE,
  STAIRS,
  nextTrain,
  railFrame,
  bridgeLock,
  CYCLE,
} from "../src/access.mjs";
import { stepWalk, walkHeight, canStand, SPRINT_SPEED } from "../src/walk.mjs";
import { site } from "../src/route.mjs";
import { doorPosition, aboard, CABIN, ENTRY } from "../src/boarding.mjs";

const map = new Map([
  [
    3,
    {
      userData: {
        centre: 224.8,
        barriers: [],
        sites: [site(21, 1, "station", 4.15, -STAIRS, 2.715)],
      },
    },
  ],
]);
const move = (x, d, forward, side, time, access) =>
  stepWalk(x, d, 0, forward, side, time, 648, map, access);
test("a continuous sprint stops for both controls and resumes without another key press", () => {
  const token = { owner: "brother", recordActive: true };
  for (const dt of [1 / 60, 0.16]) {
    for (const dir of [1, -1]) {
      const lock = bridgeLock();
      const end = dir === 1 ? 648 : 0;
      let opening = 0,
        d = 648 - end,
        t = null,
        railWait = 0,
        gateWait = 0;
      for (let elapsed = 0; elapsed < 90 && d !== end; elapsed += dt) {
        t = nextTrain(t, dt, 0, d, SPRINT_SPEED);
        opening = doorPosition(opening, dt, 0, d);
        const train = railFrame(t ?? -1),
          gate = lock(d, dt, token);
        const next = stepWalk(
          0,
          d,
          0,
          dir,
          0,
          dt,
          648,
          map,
          { train, gate, opening },
          true,
        );
        if (!next.travel && !train.pass && Math.abs(d - TRACK) < 4)
          railWait += dt;
        if (!next.travel && !gate.authorized && Math.abs(d - GATE) < 1)
          gateWait += dt;
        d = next.d;
      }
      assert.ok(railWait > 0 && gateWait > 0);
      assert.equal(d, end);
    }
  }
});
test("the lift has a real doorway, an enclosed cabin and an unobstructed return", () => {
  const closed = { opening: 0 },
    open = { opening: 1 };
  for (let x of [-1.25, 0, 1.25]) {
    assert.ok(move(x, ENTRY - 2, 1, 0, 2, closed).d < ENTRY);
    assert.ok(aboard(x, move(x, ENTRY - 2, 1, 0, 2, open).d));
    assert.ok(move(x, CABIN, -1, 0, 2, open).d < ENTRY - 1);
  }
  assert.ok(move(2, ENTRY - 2, 1, 0, 2, open).d < ENTRY);
  assert.ok(move(0, CABIN, 0, 1, 2, open).x < 4.4);
  assert.equal(doorPosition(1, 3, 4, CABIN), 1);
  assert.equal(doorPosition(1, 3, 0, ENTRY - 13), 0);
  assert.ok(walkHeight(0, CABIN) > 0);
  assert.equal(aboard(8, 648), false);
});
test("red precedes lowering, the entire train clears before green and lifting", () => {
  let old = railFrame(-1);
  for (let k = 0; k <= CYCLE * 100; k++) {
    const f = railFrame(k / 100);
    if (f.raised > old.raised) assert.ok(old.green && f.green);
    if (!old.green && f.green) assert.ok(f.trainX - 32.98 > 4);
    if (f.trainX + 6.65 >= -3.6 && f.trainX - 32.98 <= 3.6) {
      assert.equal(f.raised, 0);
      assert.equal(f.green, false);
    }
    if (f.pass) assert.ok(f.raised === 1 && f.green);
    old = f;
  }
  assert.equal(railFrame(14).trainX, railFrame(24).trainX);
  assert.ok(railFrame(28).trainX > railFrame(24).trainX);
});
test("return and outbound crossings block at both arms, even on a long frame", () => {
  for (let dir of [-1, 1])
    for (let x of [-2.94, 0, 2.94]) {
      const from = TRACK - dir * 7;
      for (let t of [0.1, 2, 6.5, 11.52, 12.9]) {
        const stop = move(x, from, dir, 0, 6, { train: railFrame(t) });
        assert.ok((TRACK - stop.d) * dir >= ARM + 0.32);
      }
      const open = move(x, from, dir, 0, 5, { train: railFrame(16) });
      assert.ok((open.d - TRACK) * dir > 6);
    }
});
test("waiting in the crossing delays the next train, waiting on the platform does not", () => {
  for (let t of [-0.01, CYCLE - 0.01]) {
    for (let i = 0; i < 60; i++) {
      t = nextTrain(t, 0.08, 0, TRACK);
      assert.ok(railFrame(t).pass);
    }
    assert.equal(railFrame(nextTrain(t, 0.11, 13, TRACK - 2.31)).green, false);
  }
});
test("steps stay open during a train pass, edge and rear stay closed", () => {
  const red = { train: railFrame(6) };
  const p = move(0, STAIRS, 0, 1, 5, red);
  assert.ok(p.x > 12);
  assert.ok(walkHeight(p.x, p.d) > 0.77);
  assert.ok(walkHeight(4.98, p.d) > 0.21);
  assert.ok(move(p.x, p.d, 1, 0, 5, red).d < TRACK - 2);
  assert.ok(!canStand(20, 228, 648, map, red));
  assert.ok(move(p.x, p.d, 0, -1, 5, red).x < 0.01);
});
test("only a valid inherited credential opens either face of the bridge lock", () => {
  const check = bridgeLock();
  for (const bad of [
    undefined,
    { owner: "brother", recordActive: false },
    { owner: "unknown", recordActive: true },
  ]) {
    let denied = check(GATE - 2, 3, bad);
    assert.equal(denied.open, 0);
    assert.ok(move(0, GATE - 2, 1, 0, 2, { gate: denied }).d < GATE);
  }
  const key = { owner: "brother", recordActive: true };
  for (let dir of [-1, 1]) {
    const from = GATE - dir * 3;
    assert.equal(check(from, 0.15, key).open, 0);
    let gate;
    for (let j = 0; j < 48; j++) gate = check(from, 0.08, key);
    assert.equal(gate.open, 1);
    assert.ok((move(0, from, dir, 0, 2, { gate }).d - GATE) * dir > 2);
    assert.equal(check(GATE + dir * 11, 3, key).open, 0);
  }
});
