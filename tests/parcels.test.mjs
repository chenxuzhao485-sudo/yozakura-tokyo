import test from "node:test";
import assert from "node:assert/strict";
import {
  parcels,
  parcelAt,
  boundaries,
  districtIndex,
} from "../src/parcels.mjs";

test("109 original parcels keep their side, use and measured dimensions", () => {
  const tally = {};
  for (const [id, lot] of Object.entries(parcels)) {
    const [z, x, w, type] = lot;
    const side = id[0] === "L" ? -1 : 1;
    assert.equal(Math.sign(x), side, id);
    assert.equal(parcelAt(Number(id.slice(1)), side), lot);
    assert.ok(Number.isFinite(z + x + w) && w > 0);
    if (z > 359) assert.ok(!["house", "shop"].includes(type));
    tally[type] = (tally[type] ?? 0) + 1;
  }
  assert.equal(Object.keys(parcels).length, 109);
  assert.deepEqual([tally.house, tally.shop, tally.plaza], [29, 28, 10]);
  assert.equal(parcels.L005[0], 52);
  assert.equal(parcels.R021[0], 230.2);
  assert.equal(parcels.L022[0], 236);
  assert.equal(parcels.R038[0], 411.8);
  assert.equal(parcels.L060[0], 646);
  assert.equal(parcels.R060[0], 646);
});
test("ten districts, inclusive start and separate final walk limit", () => {
  assert.deepEqual(
    boundaries,
    [43.8, 95.2, 214, 289.6, 354, 419.2, 465, 516.4, 602.8],
  );
  boundaries.forEach((d, i) => {
    assert.equal(districtIndex(d - 0.001), i);
    assert.equal(districtIndex(d), i + 1);
  });
  assert.equal(districtIndex(648), 9);
});
