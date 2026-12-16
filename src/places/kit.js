import * as T from "three";
const pane = new T.PlaneGeometry(),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 16);
const paper = new T.MeshLambertMaterial({ emissive: 0x351c10 });
export const timber = 0x79452d,
  ink = 0x312731,
  gilt = 0xba8953,
  milk = 0xf1dcb3,
  amber = 0xffd699;
export const sides = [-1, 1];

export function kit(api, root, plan) {
  const {
    part,
    box,
    beam,
    solid,
    lit,
    cedar,
    lime,
    polished,
    glass,
    lamp,
    shade,
    barrier,
    sign,
    ball,
  } = api;
  const {
    x,
    side: s,
    metres: m,
    floor: f,
    depth: D,
    opening: w,
    half: h,
    use,
  } = plan;
  const p = (u, y, v) => [x + s * u, f + y, -m + s * v];
  const B = (u, y, v, d, H, l, color, mat = solid, r) =>
    box(...p(u, y, v), d, H, l, color, mat, r);
  const C = (u, y, v, d, H, color, mat = polished) =>
    part(cylinder, ...p(u, y, v), d, H, d, color, mat);
  const line = (a, b, d, c, mat = cedar) => beam(p(...a), p(...b), d, c, mat);
  const light = (u, y, v, power = 7, col = 0xffb673) =>
    lamp(...p(u, y, v), col, 1.43, power);
  const label = (
    u,
    y,
    v,
    text,
    width,
    height,
    bg = "#342122",
    color = "#ffdc99",
  ) => sign(...p(u, y, v), text, bg, color, width, height, (-s * Math.PI) / 2);
  const block = (u, v, d, l) => {
    barrier(root, x + s * u, -m + s * v, d, l);
    if (u > 0)
      shade(x + s * u, -m + s * v, d * 1.4 + 0.32, l * 1.19 + 0.25, f + 0.009);
  };
  const rect = (u, y, v, d, H, l, c, mat) => {
    B(u, y, v, d, H, l, c, mat);
    block(u, v, d, l);
  };
  const window = (u, y, v, W, H, n, frame = ink) => {
    for (const a of sides)
      B(u, y + (a * H) / 2, v, 0.155, 0.082, W + 0.124, frame, cedar);
    for (let j = 0; j <= n; j++)
      B(u, y, v + (j / n - 0.5) * W, 0.097, H, 0.054, frame, cedar);
    for (let a of sides)
      part(pane, ...p(u + a * 0.008, y, v), W, H, 1, 0xffffff, glass.clear, [
        0,
        a * Math.PI * 0.5,
        0,
      ]);
  };
  const pendant = (u, v, y, r = 0.42) => {
    C(u, (y + 2.84) / 2, v, 0.023, 2.84 - y, ink);
    C(u, y + 0.148, v, 0.095, 0.14, gilt);
    C(u, y, v, r, 0.223, amber, lit);
    for (let a of sides) C(u, y + a * 0.113, v, r + 0.032, 0.03, timber);
    light(
      u,
      y - 0.19,
      v,
      ["ramen", "soba", "tavern"].includes(plan.use) ? 2.45 : 5.2,
    );
  };
  const desk = (u, v, d, l, y = 0.78, c = timber) => {
    block(u, v, d, l);
    B(u, y - 0.047, v, d, 0.094, l, c, cedar);
    for (let a of sides)
      for (let b of sides)
        B(
          u + a * (d / 2 - 0.085),
          y / 2,
          v + b * (l / 2 - 0.085),
          0.088,
          y - 0.07,
          0.088,
          ink,
          cedar,
        );
  };
  const seat = (u, v) => {
    C(u, 0.236, v, 0.094, 0.472, ink);
    C(u, 0.042, v, 0.37, 0.068, ink);
    C(u, 0.495, v, 0.445, 0.113, 0x785244, cedar);
    block(u, v, 0.425, 0.425);
  };
  const stack = (u, y, v, n = 3) => {
    for (let j = 0; j < n; j++)
      B(
        u,
        y + 0.027 + j * 0.052,
        v,
        0.23,
        0.05,
        0.31,
        j % 2 ? 0x656357 : 0xe6c9a0,
        solid,
        [0, j * 0.12, 0],
      );
  };
  const pot = (u, y, v, scale = 1) => {
    C(u, y + 0.183 * scale, v, 0.396 * scale, 0.361 * scale, 0x985b43, solid);
    C(u, y + 0.35 * scale, v, 0.45 * scale, 0.074 * scale, 0xc28868, solid);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      part(
        api.spray,
        ...p(
          u + 0.176 * scale * Math.sin(a),
          y + scale * (0.48 + 0.045 * i),
          v + 0.176 * scale * Math.cos(a),
        ),
        0.716 * scale,
        0.66 * scale,
        1,
        i % 2 ? 0x709154 : 0x485a40,
        api.leafMat,
        [a * 0.2, a, 0.25],
      );
    }
  };
  return {
    ...api,
    ...plan,
    B,
    C,
    rect,
    p,
    block,
    line,
    light,
    label,
    window,
    pendant,
    desk,
    seat,
    stack,
    pot,
    paper,
  };
}

export function shell(k) {
  const {
    B,
    block,
    side: s,
    half: h,
    depth: D,
    opening: w,
    floor: f,
    window,
    lit,
    cedar,
    lime,
    polished,
    metal,
  } = k;
  const civic = !!metal,
    frame = civic ? 0x515c6a : 0x543427,
    wall = civic ? 0x818c9b : 0xe4caa2;
  const rail = civic ? polished : cedar;
  if (["books", "flowers", "tavern", "soba", "fruit"].includes(k.use)) {
    const v = k.use === "books" ? -2.461 : 1.84;
    B(-0.174, 1.514, v, 0.093, 0.746, 0.926, frame, rail);
    for (let i = -1; i <= 1; i++) {
      const t = v + i * 0.276,
        y = 1.559 + 0.042 * Math.sin(i * 2);
      B(-0.229, y, t, 0.019, 0.479, 0.248, i ? milk : 0xb5ad86);
      B(-0.242, y + 0.171, t, 0.011, 0.04, 0.176, ink);
      for (let j = 0; j < 6; j++)
        B(
          -0.242,
          y + 0.09 - j * 0.046,
          t,
          0.014,
          0.01,
          j % 3 ? 0.193 : 0.128,
          timber,
        );
    }
    B(-0.199, 2.193, v, 0.203, 0.337, 0.49, ink);
    for (let j = -3; j <= 3; j++)
      B(-0.312, 2.192 + j * 0.039, v, 0.033, 0.012, 0.398, 0x999486, polished);
  }
  B(
    D / 2,
    -0.078,
    0,
    D + 0.21,
    0.156,
    2 * h,
    civic ? 0x4d5664 : 0x926342,
    rail,
  );
  const count = civic ? 10 : 26;
  for (let i = 1; i < count; i++)
    B(D / 2, 0.002, ((2 * i) / count - 1) * h, D, 0.004, 0.009, ink);
  B(D, 1.45, 0, 0.145, 2.9, h * 2, wall, lime);
  B(D / 2, 2.89, 0, D + 0.13, 0.16, 2 * h, civic ? 0x3c434f : 0xb49775, lime);
  for (let a of sides) {
    B(D / 2, 1.44, h * a, D, 2.88, 0.14, wall, lime);
    for (let y of [0.14, 2.64])
      B(D / 2, y, (h - 0.09) * a, D, 0.185, 0.087, frame, rail);
    const span = h - w / 2,
      v = a * (w / 2 + span / 2),
      sill = f > 0.3 ? 0.64 : civic ? 0.14 : k.use === "bakery" ? 0.119 : 0.315;
    block(0, v, 0.27, span);
    B(0, sill / 2, v, 0.224, sill, span, frame, rail);
    B(0, 2.63, v, 0.28, 0.5, span, wall, lime);
    window(
      0,
      (sill + 2.38) * 0.5,
      v,
      span - 0.115,
      2.38 - sill,
      civic ? 3 : 4,
      frame,
    );
    B(-0.02, 1.265, a * (w / 2 + 0.034), 0.336, 2.53, 0.127, frame, rail);
    // Open leaves sit behind the jambs, clear of the walking lane.
    const leaf = w * 0.51,
      mid = a * (w / 2 + leaf * 0.5 + 0.13);
    window(0.174, 1.21, mid, leaf, 2.32, 1, frame);
    B(0.094, 1.09, a * (w / 2 + 0.214), 0.063, 0.42, 0.052, gilt, polished);
    if (!civic)
      for (let j = 0; j < 6; j++)
        B(
          0.16,
          0.61,
          a * (w / 2 + 0.16 + (j * leaf) / 6),
          0.068,
          1.144,
          0.032,
          frame,
          cedar,
        );
  }
  B(-0.018, 2.609, 0, 0.335, 0.383, w + 0.2, frame, rail);
  B(-0.079, 0.012, 0, 0.296, 0.024, w, gilt, polished);
  for (let j = 0; j < 5; j++) {
    const u = ((j + 0.5) * D) / 5;
    B(u, 2.728, 0, 0.11, 0.153, h * 2, frame, rail);
    if (civic) B(u, 2.642, 0, 0.047, 0.018, h * 1.8, 0xffedd5, lit);
  }
  const steps = f > 0.3 ? 3 : 1;
  for (let i = 0; i < steps; i++) {
    const height = 0.05 + (f - 0.05) * (1 - i / steps);
    B(
      -0.235 - i * 0.32,
      height * 0.5 - f,
      0,
      0.339,
      height,
      w + 0.47,
      0x928578,
      lime,
    );
    B(
      -0.394 - i * 0.32,
      height - f - 0.028,
      0,
      0.034,
      0.044,
      w + 0.46,
      0xbeae98,
    );
  }
}

export function slope(k, y, pitch, over = 0.77) {
  const { B, side, half: h, depth: D, cedar, polished } = k;
  const span = D * 0.5 + over,
    H = pitch * span;
  for (let a of sides) {
    const u = D * 0.5 + a * span * 0.5;
    const tilt = [0, 0, -a * side * Math.atan(pitch)];
    B(
      u,
      y + H / 2,
      0,
      Math.hypot(H, span),
      0.19,
      h * 2 + 0.63,
      0x393641,
      polished,
      tilt,
    );
    B(D / 2 + a * span, y - 0.103, 0, 0.19, 0.219, 2 * h + 0.76, timber, cedar);
    for (let j = -11; j <= 11; j++)
      B(
        u,
        y + 0.112,
        (j * (h + 0.26)) / 11,
        Math.hypot(H, span),
        0.062,
        0.053,
        0x595563,
        polished,
        tilt,
      );
    for (let b of sides)
      B(
        u,
        y + H * 0.5 - 0.038,
        b * (h + 0.35),
        Math.hypot(H, span),
        0.216,
        0.16,
        ink,
        cedar,
        tilt,
      );
  }
  B(D / 2, y + H + 0.078, 0, 0.296, 0.222, h * 2 + 0.833, ink);
  for (let j = 0; j < 12; j++)
    B(
      D / 2,
      y + (H * (j + 0.5)) / 12,
      0,
      D * (1 - j / 12),
      H / 12,
      2 * h - 0.09,
      0x6b5041,
      cedar,
    );
}
