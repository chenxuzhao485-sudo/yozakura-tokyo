// Targets are independent of both streaming state and the future story engine.
export function interactionIndex(rows) {
  const byId = new Map(),
    bySite = new Map();
  const empty = Object.freeze([]);
  for (const row of rows) {
    if (byId.has(row.id)) throw Error("Duplicate interaction " + row.id);
    const point = Object.freeze({
      ...row,
      position: Object.freeze({ ...row.position }),
      rotation: Object.freeze({ ...row.rotation }),
    });
    byId.set(point.id, point);
    if (!bySite.has(point.locationId)) bySite.set(point.locationId, []);
    bySite.get(point.locationId).push(point);
  }
  for (const list of bySite.values()) Object.freeze(list);
  return Object.freeze({
    get: (id) => byId.get(id),
    forLocation: (id) => bySite.get(id) ?? empty,
    within(
      { x, y, z },
      { includeDisabled = false, includeHidden = false } = {},
    ) {
      return [...byId.values()].filter(
        (p) =>
          (includeDisabled || p.enabled) &&
          (includeHidden || p.visibility) &&
          Math.hypot(p.position.x - x, p.position.y - y, p.position.z - z) <=
            p.interactionRadius,
      );
    },
  });
}
