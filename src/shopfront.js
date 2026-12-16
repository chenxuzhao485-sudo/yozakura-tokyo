import * as T from "three";
// width, sill, beam, divisions, eave depth. Vertical bays are laid out around
// the shop's doorway rather than stamped over the glazed ground floor.
const profiles = {
  ramen: [3, 0.91, 0x553529, 5, 1.26],
  soba: [2, 1.04, 0x583425, 7, 1.49],
  sento: [5, 1.23, 0x565a63, 2, 1.24],
  coffee: [2, 0.43, 0x392e29, 3, 1.12],
  tea: [3, 0.64, 0x6f4831, 8, 1.46],
  books: [4, 0.88, 0x5a3825, 2, 1.05],
  bakery: [3, 0.5, 0xb1936e, 3, 0.87],
  flowers: [2, 0.37, 0x4a6057, 4, 0.92],
  bento: [4, 0.93, 0x765441, 3, 1.04],
  senbei: [3, 0.71, 0x583829, 6, 1.28],
  fruit: [5, 1.06, 0x535047, 1, 0.79],
  tavern: [4, 0.58, 0x492a20, 4, 1.4],
};
const frosted = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.23,
  depthWrite: false,
});
const windowGlass = new T.PlaneGeometry();
export function shopfront(
  { box, part, solid, lit, polished, sign, lantern, cedar, lime },
  s,
  face,
  z,
  h,
  w,
  type,
  upper,
  variant,
) {
  const [bays, sill, wood, elements, reach] = profiles[type];
  const p = (u, y, v) => [s * (face - u), y, z + s * v];
  const B = (
    u,
    y,
    v,
    d,
    H,
    W,
    c,
    m = c === wood ? cedar : c === 0xd4c5ae ? lime : solid,
    r,
  ) => box(...p(u, y, v), d, H, W, c, m, r);
  const angle = (-s * Math.PI) / 2;
  const span = (w - 0.88) / bays,
    roof = 0x343343;
  if (upper) {
    B(
      0.063,
      4.26,
      0,
      0.14,
      2.53,
      w - 0.1,
      ["sento", "soba", "bakery"].includes(type) ? 0xd4c5ae : wood,
    );
    for (let j = 0; j < bays; j++) {
      const v = span * (j + 0.5 - bays / 2),
        bottom = 3 + sill,
        H = 5.23 - bottom;
      const W = span - 0.23,
        bright = (variant + j) % 3 !== 0;
      B(
        0.145,
        bottom + H / 2,
        v,
        0.028,
        H,
        W,
        bright ? 0x96714f : 0x303340,
        lit,
      );
      if (bright)
        for (let k = 0; k < 5; k++)
          B(
            0.18,
            bottom + H * 0.55,
            v + W * (k - 2) * 0.179,
            0.06,
            H * 0.9,
            W * 0.174,
            0xaa8159 + k * 0x060805,
            lit,
          );
      part(
        windowGlass,
        ...p(0.247, bottom + H / 2, v),
        W,
        H,
        1,
        0x778ea6,
        frosted,
        [0, angle, 0],
      );
      for (let a of [-1, 1]) {
        B(0.28, bottom + H / 2, v + (a * W) / 2, 0.21, H + 0.14, 0.085, wood);
        B(0.3, bottom + H * (0.5 + a * 0.5), v, 0.38, 0.091, W + 0.2, wood);
      }
      for (let k = 1; k < elements; k++)
        B(
          0.27,
          bottom + H / 2,
          v + W * (k / elements - 0.5),
          0.061,
          H,
          0.031,
          wood,
        );
      if (type !== "coffee")
        B(0.273, bottom + H * 0.7, v, 0.085, 0.042, W, wood);
      if (type === "books" || type === "tavern")
        for (let k = -3; k <= 3; k++)
          B(0.393, 3.45, v + k * 0.181, 0.072, 0.8, 0.129, wood);
    }
    if (["tea", "tavern", "coffee"].includes(type)) {
      B(0.5, 3.167, 0, 1.08, 0.162, w - 0.35, wood);
      B(0.954, 3.93, 0, 0.11, 0.096, w - 0.42, wood);
      for (let k = -18; k <= 18; k++)
        B(0.95, 3.55, (k * (w - 0.56)) / 36, 0.048, 0.77, 0.043, wood);
    }
  }
  if (type === "sento" || type === "soba" || type === "books") {
    const half = type === "sento" ? 2.58 : 1.93;
    for (let a of [-1, 1]) {
      B(
        0.32,
        h + 0.35,
        (a * half) / 2,
        2.98,
        0.185,
        half * 1.153,
        roof,
        solid,
        [s * a * 0.472, 0, 0],
      );
      B(
        1.79,
        h + 0.32,
        (a * half) / 2,
        0.153,
        0.183,
        half * 1.157,
        wood,
        solid,
        [s * a * 0.472, 0, 0],
      );
      B(0.67, h - 0.24, half * a, 0.177, 0.616, 0.16, wood);
    }
    for (let k = -11; k <= 11; k++) {
      let H = 0.93 * (1 - Math.abs(k) / 12);
      B(0.46, h - 0.19 + H / 2, (k * half) / 12, 0.15, H, half / 12, wood);
    }
  }
  for (let a of [-1, 1]) {
    B(reach * 0.47, 2.66, a * (w * 0.5 - 0.32), reach, 0.109, 0.157, wood);
    B(
      reach * 0.68,
      2.5,
      a * (w * 0.5 - 0.32),
      0.88,
      0.084,
      0.112,
      wood,
      solid,
      [0, 0, -s * 0.58],
    );
  }
  if (type === "tea" || type === "soba") {
    for (let j = 0; j < 13; j++)
      B(0.627, 1.46, j * 0.098 - w / 2 + 0.32, 0.079, 2.4, 0.043, wood);
  } else if (type === "tavern") {
    for (let j = -2; j <= 2; j++) lantern(...p(1.21, 2.16, j * 0.94));
  } else if (type === "books") {
    B(0.826, 2.265, 0, 0.184, 0.54, 2.08, wood);
    sign(
      ...p(0.926, 2.27, 0),
      "古 本",
      "#503327",
      "#ead4a5",
      1.97,
      0.459,
      angle,
    );
  } else if (type === "flowers" || type === "fruit") {
    for (let j = -3; j <= 3; j++)
      B(1.078, 2.59, j * 0.95, 1.58, 0.065, 0.072, wood, polished, [
        0,
        0,
        s * 0.25,
      ]);
  } else if (type === "coffee" || type === "bakery") {
    for (let a of [-1, 1])
      for (let j = 0; j < 3; j++)
        B(0.684, 0.45 + j * 0.607, a * 3.58, 0.21, 0.562, 0.248, wood);
  } else if (type === "ramen" || type === "bento" || type === "senbei") {
    for (let j = -3; j <= 3; j++) {
      B(
        0.79,
        2.474,
        j * 0.238,
        0.045,
        0.388,
        0.215,
        type === "ramen" ? 0x99382e : 0xc79965,
      );
      B(0.815, 2.48, j * 0.238, 0.015, 0.246, 0.023, 0xf6d593);
    }
  }
}
