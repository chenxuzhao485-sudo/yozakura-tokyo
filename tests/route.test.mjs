import test from "node:test";
import assert from "node:assert/strict";
import { createRoute, site } from "../src/route.mjs";

const park = () => site(2, -1, "park", -4.24, -19.6, 9.66);
const cyclePort = site(3, 1, "cycle-port", 4.24, -33, 9.66);
const chunk = () => ({ userData: { sites: [cyclePort, park()] } });
test("site IDs and read-only snapshots survive street regeneration", () => {
  const loaded = new Map([[0, chunk()]]);
  const { api, update } = createRoute(2400, loaded);
  update(20, "萤川住宅街", 0, 0.11);
  const first = api.nearby();
  assert.deepEqual(
    first.map((p) => p.id),
    ["L002"],
  );
  assert.deepEqual(
    api.nearby(15).map((p) => p.id),
    ["L002", "R003"],
  );
  assert.ok(
    Object.isFrozen(first) &&
      Object.isFrozen(first[0]) &&
      Object.isFrozen(api.getState()),
  );
  assert.throws(() => api.nearby(61), RangeError);
  loaded.delete(0);
  assert.deepEqual(api.nearby(), []);
  loaded.set(0, chunk());
  assert.deepEqual(api.nearby(), first);
});
test("movement in both directions and turning the camera notify once per change", () => {
  const { api, update } = createRoute(2400, new Map());
  update(0, "A", 0, 0.11);
  const seen = [];
  const off = api.subscribe((s) => seen.push([s.metres, s.yaw]));
  update(0, "A", 0, 0.11);
  update(3, "A", 0, 0.11);
  update(3, "A", 1, 0.11);
  update(1, "A", 1, 0.11);
  off();
  update(0, "A", 0, 0.11);
  assert.deepEqual(seen, [
    [3, 0],
    [3, 1],
    [1, 1],
  ]);
  assert.equal(api.getState().metres, 0);
});
