const path = require("node:path");
const { chromium } = require(
    require.resolve("playwright-core", {
      paths: [process.cwd(), path.resolve("work")],
    }),
  ),
  { pathToFileURL } = require("url"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const { spaces } = await import("../src/places/layout.mjs"),
    { stepWalk, canStand, walkHeight } = await import("../src/walk.mjs");
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({
        offline: true,
        viewport: { width: 650, height: 421 },
      }),
      errors = [];
    p.on("request", (r) => {
      if (/^https?:/i.test(r.url())) errors.push("External request");
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 240));
    });
    await p.goto(pathToFileURL(path.resolve("work/preview.html")).href);
    const seek = (d, x = 0, yaw = 0) =>
      p.evaluate(([d, x, yaw]) => window.seek(d, yaw, 0, 6, x), [d, x, yaw]);
    const data = [],
      fail = [],
      noAccess = [];
    const out = "outputs/V2.1";
    fs.mkdirSync(out, { recursive: true });
    const expected = JSON.parse(
      fs.readFileSync("tests/fixtures/v20-sites.json"),
    );
    const actual = new Map();
    for (const d of [
      0, 88, 177, 266, 355, 444, 533, 622, 648, 533, 355, 177, 0,
    ]) {
      const chunks = await seek(d);
      for (const chunk of chunks)
        for (const site of chunk.sites) {
          if (actual.has(site.id))
            assert.deepEqual(actual.get(site.id), site, site.id);
          actual.set(site.id, site);
        }
    }
    assert.equal(actual.size, 110);
    assert.equal(expected.length, 110);
    for (const site of expected) {
      const record = actual.get(site.id);
      assert.ok(record, site.id);
      for (const key of ["side", "kind", "id"])
        assert.equal(record[key], site[key], site.id);
      for (const key of ["metres", "x", "z", "width"])
        assert.ok(
          Math.abs(record[key] - site[key]) < 1e-10,
          site.id + " " + key,
        );
    }
    fs.writeFileSync(
      out + "/sites.json",
      JSON.stringify(expected.map((s) => actual.get(s.id))),
    );
    console.log("110 stable parcels, outbound and return");

    const rows = JSON.parse(fs.readFileSync("src/interaction_points.json"));
    for (const {
      id,
      side,
      front,
      metres,
      depth,
      half,
      opening,
    } of Object.values(spaces)) {
      let chunks = await seek(metres, 0, (-side * Math.PI) / 2);
      const blocks = new Map(chunks.map((q) => [q.centre, { userData: q }]));
      const can = (x, d) => canStand(x, d, 648, blocks);
      let x = 0,
        d = metres;
      const stride = (dir) =>
        ({ x, d } = stepWalk(
          x,
          d,
          (-side * Math.PI) / 2,
          dir,
          0,
          0.021,
          648,
          blocks,
          {},
          true,
        ));
      for (let i = 0; i < 86; i++) stride(1);
      const reached = side * x - front;
      if ((id === "L044" || id === "L048") && reached >= 3)
        fail.push(id + " bypasses glass");
      if (id === "L039" && reached >= 3) fail.push(id + " bypasses counter");
      if (
        reached < 1.64 ||
        reached > depth - 0.2 ||
        can(side * (front + depth), d) ||
        can(side * front, d + opening * 0.5 + 0.3)
      )
        fail.push(id + " depth " + reached);
      for (let i = 0; i < 72 && Math.abs(x) > 0.37; i++) stride(-1);
      if (Math.abs(x) > 0.37) fail.push(id + " return " + x);
      data.push([id, +reached.toFixed(2), +x.toFixed(2)]);
    }
    // Flood fill at standing eye height from the street, through rendered colliders.
    for (const id of new Set(rows.map((r) => r.locationId))) {
      const pts = rows.filter((r) => r.locationId === id);
      const site = JSON.parse(
        fs.readFileSync("tests/fixtures/v20-sites.json"),
      ).find((v) => v.id === id);
      const d = site.metres;
      const chunks = await seek(d),
        blocks = new Map(chunks.map((q) => [q.centre, { userData: q }]));
      const limit = id === "L005" ? 26 : id === "R021" ? 22 : 16,
        extent = id === "L036" ? 27 : d >= 639 ? 15 : 6;
      const done = new Set(),
        queue = [[0, 0]],
        best = pts.map(() => 999);
      for (let i = 0; i < queue.length; i++) {
        const [j, k] = queue[i],
          key = j * 1000 + k;
        if (
          done.has(key) ||
          Math.abs(j) > limit * 5 ||
          Math.abs(k) > extent * 5
        )
          continue;
        done.add(key);
        const x = j * 0.2,
          m = d + k * 0.2;
        if (
          !canStand(x, m, 648, blocks, {
            gate: { open: 1 },
            train: { pass: true },
            opening: 1,
          })
        )
          continue;
        const y = 1.63 + walkHeight(x, m);
        pts.forEach(
          ({ position: q }, b) =>
            (best[b] = Math.min(
              best[b],
              Math.hypot(q.x - x, q.y - y, q.z + m),
            )),
        );
        queue.push([j + 1, k], [j - 1, k], [j, k + 1], [j, k - 1]);
      }
      pts.forEach((pt, b) => {
        if (best[b] > pt.interactionRadius)
          noAccess.push([pt.id, +best[b].toFixed(2)]);
      });
    }
    console.log({
      entrances: data.length,
      points: rows.length,
      fail,
      noAccess,
      errors: errors.slice(0, 2),
    });
    fs.writeFileSync(
      "outputs/V2.1/walk.json",
      JSON.stringify(
        { data, fail, noAccess, errors, points: rows.length },
        null,
        2,
      ),
    );
    assert(!errors.length && !fail.length && !noAccess.length);
    await p.goto(pathToFileURL(path.resolve("index.html")).href);
    assert.equal(await p.evaluate(() => typeof window.seek), "undefined");
    assert.equal(
      await p.evaluate(
        () => !!document.querySelector("#world").getContext("webgl2"),
      ),
      true,
    );
    assert.equal(
      await p.evaluate(() => window.eternalBloom.getState().length),
      648,
    );
    assert.equal(
      await p.evaluate(
        (ids) =>
          ids.every(
            (id) => window.eternalBloom.interactions.get(id)?.enabled === false,
          ),
        rows.map((r) => r.id),
      ),
      true,
    );
    assert.deepEqual(errors, []);
    console.log("Offline production WebGL 2 and disabled points OK");
  } finally {
    await browser.close();
  }
})();
