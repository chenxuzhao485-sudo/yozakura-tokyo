import { ink, gilt, timber, amber, milk, sides, slope } from "./kit.js";
import * as T from "three";
const bowl = new T.LatheGeometry(
  [
    [0, 0],
    [0.08, 0],
    [0.102, 0.058],
    [0.153, 0.113],
    [0.151, 0.13],
    [0.14, 0.13],
    [0.125, 0.108],
    [0.075, 0.043],
    [0, 0.045],
  ].map((p) => new T.Vector2(...p)),
  16,
);
const colors = [0xf4b79d, 0xedd59e, 0xd194ba, 0xc54935, 0xc5d494];
function counter(k, u, v) {
  const { B, rect, stack, cedar, lit } = k;
  rect(u, 0.447, v, 0.85, 0.89, 1.74, timber, cedar);
  B(u, 0.931, v, 1.011, 0.095, 1.831, 0xae7947, cedar);
  B(u, 1.064, v, 0.427, 0.16, 0.477, ink);
  B(u, 1.252, v, 0.176, 0.269, 0.44, 0x544740);
  B(u - 0.091, 1.258, v, 0.014, 0.146, 0.327, 0x7fbbb4, lit);
  stack(u - 0.11, 1, v + 0.548);
}
function canopy(k, c, style) {
  const { B, half: h, depth: D, side, cedar, lit, polished } = k;
  if (style % 2 === 0) slope(k, 2.99, 0.163 + 0.063 * style, 0.58);
  else {
    B(D / 2, 3.062, 0, D + 0.89, 0.366, h * 2 + 0.444, c, cedar);
    B(D / 2, 3.289, 0, D + 0.99, 0.088, h * 2 + 0.477, ink, polished);
    for (let j = 0; j <= 16; j++)
      B(-0.51, 3.442, h * (j / 8 - 1), 0.141, 0.692, 0.061, timber, cedar);
    B(-0.51, 3.827, 0, 0.173, 0.106, 2 * h + 0.314, ink);
  }
  const reach = style === 1 ? 0.84 : 0.613;
  for (let j = 0; j < 18; j++) {
    const v = (j - 8.5) * ((2 * h) / 18);
    B(
      -reach * 0.51,
      2.76,
      v,
      reach + 0.33,
      0.106,
      h / 9 + 0.009,
      style === 1 && j % 2 ? milk : c,
      cedar,
      [0, 0, 0.263 * side],
    );
    B(
      -reach - 0.095,
      2.559,
      v,
      0.092,
      0.259,
      h / 9 - 0.01,
      style === 1 && j % 2 ? milk : c,
    );
  }
  for (let a of sides) {
    B(-0.128, 1.34, a * (h - 0.06), 0.243, 2.81, 0.215, c, cedar);
    B(-0.441, 2.486, a * (h - 0.32), 0.72, 0.067, 0.081, amber, lit);
  }
}
export function bakery(k) {
  const {
    B,
    C,
    p,
    part,
    box,
    rect,
    lit,
    cedar,
    pendant,
    label,
    breadTray,
    half: h,
  } = k;
  canopy(k, 0x904935, 1);
  for (let side of sides) {
    const u = 0.849,
      v = 2.568 * side;
    rect(u, 0.29, v, 0.933, 0.579, 2.526, timber, cedar);
    for (let j = 0; j < 3; j++) {
      B(u, 0.591 + 0.39 * j, v, 0.931, 0.057, 2.572, 0xaa734b, cedar);
      B(u - 0.423, 0.543 + 0.39 * j, v, 0.021, 0.02, 2.42, amber, lit);
      for (let t = -1; t <= 1; t++) {
        const a = v + t * 0.81;
        breadTray(
          part,
          box,
          p,
          u,
          0.63 + 0.39 * j,
          a,
          0.802,
          0.759,
          4 + j + t + (side + 1),
        );
        B(u - 0.463, 0.615 + 0.39 * j, a, 0.041, 0.121, 0.214, milk);
        B(u - 0.488, 0.628 + 0.39 * j, a, 0.012, 0.017, 0.14, ink);
      }
    }
    for (let a of sides)
      B(u, 1, v + a * 1.277, 0.971, 1.037, 0.078, timber, cedar);
    pendant(1.4, v, 2.151);
  }
  counter(k, 3.481, 1.696);
  rect(3.55, 0.439, -2.63, 1.21, 0.891, 2.122, 0x975937, cedar);
  for (let j = 0; j < 2; j++)
    breadTray(
      part,
      box,
      p,
      3.449,
      0.901,
      -2.98 + 0.884 * j,
      0.926,
      0.837,
      3 - j,
    );
  rect(5.302, 1.082, -1.076, 1.019, 2.12, 3.158, 0x565253);
  for (let j = 0; j < 3; j++) {
    B(4.776, 0.576 + 0.565 * j, -1.076, 0.076, 0.429, 2.751, ink);
    B(4.73, 0.576 + 0.565 * j, -1.076, 0.037, 0.261, 2.37, 0xb05328, lit);
    B(4.642, 0.762 + 0.565 * j, -1.076, 0.106, 0.054, 2.1, 0xa69880);
  }
  for (let j = 0; j < 3; j++) {
    B(5.346, 0.266 + j * 0.581, 2.645, 0.791, 0.53, 1.47, 0x9f784d);
    B(4.943, 0.347 + j * 0.581, 2.645, 0.041, 0.117, 0.351, ink);
  }
  label(-0.201, 2.266, 2.5, "焼きたてのパン", 1.759, 0.311);
  pendant(3.357, -2.49, 2.149);
  // A cooling rack leaves a sight line beyond the glass display.
  for (let a of sides)
    for (let b of sides)
      B(4.83 + a * 0.312, 1.067, 1.155 + b * 0.574, 0.048, 2.137, 0.048, ink);
  for (let j = 0; j < 5; j++) {
    B(4.83, 0.378 + 0.367 * j, 1.155, 0.701, 0.052, 1.194, 0x90877a);
    breadTray(part, box, p, 4.83, 0.413 + 0.367 * j, 1.155, 0.627, 1.073, j);
  }
  k.block(4.83, 1.155, 0.701, 1.194);
  for (let j = 0; j < 4; j++) {
    const y = 0.531 + j * 0.404;
    B(4.719, y, 0.166, 0.09, 0.31, 0.276, 0x312d30);
    C(4.63, y, 0.166, 0.068, 0.071, amber, lit);
  }
  k.light(4.46, 2.318, 1.243, 5);
}
export function eatery(k) {
  const { ball } = k;
  const {
    B,
    C,
    p,
    part,
    line,
    rect,
    seat,
    desk,
    lit,
    polished,
    cedar,
    half: h,
    depth: D,
    lantern,
    label,
    pendant,
    side,
    block,
  } = k;
  const pub = k.use === "tavern",
    noodle = k.use === "ramen",
    c = pub ? 0x532722 : noodle ? 0x993e2b : 0x454334;
  canopy(k, c, pub ? 3 : noodle ? 2 : 0);
  for (let a of sides) {
    lantern(...p(-0.381, 2.025, a * (h - 0.69)));
    for (let i = 0; i < 9; i++)
      B(
        -0.202,
        1.172,
        a * (h - 0.075 - i * 0.115),
        0.071,
        2.341,
        0.045,
        timber,
        cedar,
      );
  }
  const title = pub ? "酒処" : noodle ? "らあめん" : "手打そば";
  B(-0.23, 2.405, 0, 0.131, 0.074, 3.24, timber, cedar);
  for (let i = 0; i < 6; i++) {
    const v = (i - 2.5) * 0.499;
    B(-0.262, 2.192, v, 0.039, 0.39, 0.478, c);
    B(-0.292, 2.037, v, 0.009, 0.017, 0.469, milk, lit);
  }
  label(
    -0.292,
    2.211,
    0,
    title,
    1.611,
    0.284,
    pub ? "#50241a" : noodle ? "#913328" : "#464234",
  );
  function serving(u, v) {
    part(bowl, ...p(u, 1.029, v), 1, 1, 1, 0xe4c693);
    C(u, 1.139, v, 0.263, 0.012, 0x936134);
    for (let j = 0; j < 2; j++)
      B(
        u,
        1.182,
        v + 0.024 * j,
        0.422,
        0.014,
        0.015,
        0xc4a76e,
        cedar,
        [0, 0.27, 0],
      );
  }
  if (pub) {
    for (let z of [-2.411, 2.411]) {
      desk(1.464, z, 1.18, 1.436, 0.764);
      for (let a of sides) {
        seat(1.46, z + a * 1.033);
        C(1.46, 0.862, z + a * 0.45, 0.125, 0.196, milk);
      }
      pendant(1.56, z, 2.037, 0.461);
    }
    for (let j = 0; j < 4; j++) {
      B(
        D - 0.41,
        0.657 + 0.432 * j,
        -1.384,
        0.492,
        0.069,
        3.665,
        timber,
        cedar,
      );
      for (let b = 0; b < 14; b++) {
        const v = -3 + b * 0.243,
          y = 0.841 + 0.432 * j,
          c = [0x4b5632, 0x87512a, 0x826c42][b % 3];
        C(D - 0.4, y, v, 0.131, 0.299, c);
        C(D - 0.4, y + 0.205, v, 0.059, 0.136, c);
        C(D - 0.4, y, v, 0.136, 0.108, milk);
      }
    }
    block(D - 0.41, -1.384, 0.492, 3.665);
  }
  const u = pub ? 3.93 : 2.78;
  rect(u, 0.457, 0, 0.859, 0.915, 5.68, 0x633322, cedar);
  B(u, 0.965, 0, 1.124, 0.108, 5.92, 0xbd8549, cedar);
  for (let j = -3; j <= 3; j++) {
    if (j !== 0 && (!pub || Math.abs(j) < 2)) seat(u - 0.837, j * 0.801);
    if (j % 2 === 0) serving(u - 0.21, j * 0.804);
  }
  for (let v of [-1.56, 0, 1.56]) pendant(u - 0.09, v, 2.214, 0.301);
  const v = pub ? 2.05 : -0.276;
  for (let j = -3; j <= 3; j++) {
    const z = 0.762 * j;
    if (j % 2 !== 0) {
      C(u + 0.174, 1.146, z, 0.138, 0.22, 0x371b17);
      C(u + 0.174, 1.284, z, 0.076, 0.066, 0xc04a25);
      C(u + 0.174, 1.148, z, 0.141, 0.088, 0xf1d5ae);
      C(u + 0.176, 1.124, z + 0.211, 0.142, 0.208, 0x8e5038);
      for (let n = 0; n < 7; n++)
        B(
          u + 0.172 + (n % 3) * 0.021,
          1.289,
          z + 0.169 + 0.015 * n,
          0.011,
          0.313,
          0.011,
          milk,
          cedar,
          [0.06 * (n - 3), 0, 0],
        );
    }
  }
  for (let j = -16; j <= 16; j++)
    B(u - 0.443, 0.503, j * 0.169, 0.049, 0.726, 0.068, timber, cedar);
  C(D - 0.921, 1.557, v + 1.07, 0.093, 0.635, 0xc2b7a1);
  for (let j = 0; j < 4; j++) {
    const y = 0.331 + 0.422 * j;
    B(D - 0.113, y, v, 0.064, 0.403, 3.332, 0x7c8581);
    for (let n = -4; n <= 4; n++)
      B(D - 0.155, y, v + n * 0.35, 0.031, 0.403, 0.019, 0x4b5150);
  }
  if (!pub) {
    const z = 2.657;
    rect(D - 0.467, 0.461, z, 0.762, 0.899, 1.818, timber, cedar);
    for (let j = 0; j < 4; j++) {
      B(D - 0.42, 0.963 + j * 0.401, z, 0.841, 0.067, 1.886, timber, cedar);
      for (let n = 0; n < 5 && j < 3; n++) {
        const q = z - 0.682 + n * 0.345;
        C(
          D - 0.469,
          1.127 + j * 0.401,
          q,
          0.204,
          0.239,
          (n + j) % 3 ? 0xb86437 : 0x625b39,
        );
        C(D - 0.469, 1.119 + j * 0.401, q, 0.209, 0.097, milk);
        C(D - 0.469, 1.264 + j * 0.401, q, 0.219, 0.045, ink);
      }
    }
    B(D - 0.209, 1.207, -2.93, 0.234, 2.399, 1.697, 0x564033, cedar);
    for (let j = -6; j <= 6; j++)
      B(
        D - 0.347,
        1.213,
        -2.93 + j * 0.112,
        0.052,
        2.318,
        0.036,
        0x946944,
        cedar,
      );
    B(D - 0.419, 1.275, -2.32, 0.062, 0.39, 0.049, gilt);
    block(D - 0.213, -2.93, 0.263, 1.718);
    for (let j = -2; j <= 2; j++) {
      const z = v + j * 0.473;
      B(D - 1.306, 1.732, z, 0.059, 0.347, 0.047, ink);
      part(
        ball,
        ...p(D - 1.31, 1.532, z),
        0.102,
        0.214,
        0.19,
        0x8e8681,
        polished,
      );
    }
    line([D - 1.31, 1.897, v - 1.29], [D - 1.31, 1.897, v + 1.29], 0.041, ink);
  }
  rect(D - 0.625, 0.397, v, 0.977, 0.817, 2.94, 0x696b6b, polished);
  for (let t of [-1, 0, 1]) {
    C(D - 0.606, 0.989, v + t * 0.719, 0.583, 0.352, 0x9b988c);
    C(D - 0.606, 1.181, v + t * 0.719, 0.621, 0.048, 0xbeb89e);
  }
  B(D - 0.643, 2.114, v, 1.121, 0.394, 3.2, 0x54585d, polished);
  B(D - 0.718, 1.891, v, 0.828, 0.043, 2.793, amber, lit);
  B(D - 0.65, 2.514, v, 0.632, 0.626, 0.87, 0x898784, polished);
  C(D - 0.645, 3.886, v, 0.422, 2.37, 0x7c8381);
  C(D - 0.645, 5.11, v, 0.611, 0.128, ink);
  for (let j = 0; j < 6; j++) {
    B(1 + j * 0.36, 1.694, -h + 0.117, 0.302, 0.903, 0.069, 0xc29158, cedar);
    for (let i = 0; i < 4; i++)
      B(1 + j * 0.36, 1.909 - 0.134 * i, -h + 0.159, 0.153, 0.042, 0.019, ink);
  }
}
export function market(k) {
  const {
    B,
    C,
    half: h,
    p,
    part,
    flowerMat,
    spray,
    rect,
    block,
    pot,
    label,
    pendant,
    cedar,
    ball,
    lit,
  } = k;
  const floral = k.use === "flowers";
  canopy(k, floral ? 0x325146 : 0x916835, floral ? 0 : 1);
  for (let a of sides) {
    const v = a * 2.516;
    for (let j = 0; j < 3; j++) {
      const u = j === 0 && k.front > 4.49 ? -0.455 : 0.234 + j * 0.498;
      const y = 0.313 + 0.31 * j;
      rect(u, y * 0.5, v, 0.472, y, 2.074, timber, cedar);
      for (let t = 0; t < 5; t++) {
        const z = v - 0.806 + t * 0.401;
        if (floral) {
          pot(u, y, z, 0.635);
          for (let n = 0; n < 3; n++)
            part(
              spray,
              ...p(u, y + 0.576 + 0.051 * n, z),
              0.48,
              0.379,
              0.5,
              colors[(j + t) % 5],
              flowerMat,
              [0.29, n * 1.264, 0.374 * j],
            );
        } else
          for (let n = 0; n < 6; n++)
            part(
              ball,
              ...p(
                u + 0.153 * ((n % 3) - 1),
                y + 0.086,
                z + (n < 3 ? 0.079 : -0.08),
              ),
              0.142,
              0.161,
              0.144,
              [0xed9336, 0x92a74a, 0xc74227][j],
            );
      }
    }
    pendant(1.703, v, 2.104);
    B(4.261, 1.406, a * (h - 0.184), 3.271, 2.74, 0.196, 0x755340, cedar);
    for (let j = 0; j < 3; j++) {
      B(
        4.261,
        0.278 + 0.734 * j,
        a * (h - 0.436),
        3.189,
        0.078,
        0.553,
        timber,
        cedar,
      );
      for (let i = 0; i < 6; i++) {
        const x = 3.047 + i * 0.471,
          y = 0.318 + 0.734 * j,
          v = a * (h - 0.433);
        if (floral) pot(x, y, v, 0.42 + 0.063 * ((i * 3 + j) % 5));
        else {
          B(
            x,
            y + 0.165,
            v,
            0.446,
            0.332,
            0.474,
            j % 2 ? 0xbc8953 : 0xa27141,
            cedar,
          );
          B(x, y + 0.196, v - a * 0.241, 0.137, 0.056, 0.021, ink);
          B(x, y + 0.086, v - a * 0.243, 0.206, 0.072, 0.023, milk);
        }
      }
    }
    block(4.261, a * (h - 0.436), 3.189, 0.553);
  }
  counter(k, 3.417, 1.497);
  const d = k.depth - 0.151;
  B(d, 1.368, 0, 0.176, 2.69, 6.591, 0x443d32, cedar);
  for (let i = -5; i <= 5; i++) {
    B(d - 0.104, 1.35, i * 0.569, 0.113, 2.68, 0.057, timber, cedar);
    if (floral && i % 2 === 0) {
      const y = 2.102 + 0.179 * Math.cos(i * 4);
      C(d - 0.373, y + 0.341, i * 0.569, 0.027, 0.755, ink);
      pot(d - 0.373, y - 0.337, i * 0.569, 0.694);
      for (let a of sides)
        part(
          spray,
          ...p(d - 0.365, y + 0.081, i * 0.569),
          0.611,
          0.441,
          0.56,
          colors[Math.abs(i)],
          flowerMat,
          [0, a * 0.871, 0],
        );
    }
  }
  k.block(d - 0.057, 0, 0.376, 6.591);
  B(d - 0.559, 2.603, 0, 0.078, 0.044, 5.972, amber, lit);
  k.light(d - 1, 2.28, 0, 8.06);
  rect(4.197, 0.411, -1.895, 1.36, 0.829, 1.77, 0x916547, cedar);
  if (floral) {
    for (let i = 0; i < 4; i++) {
      const z = -2.517 + i * 0.42;
      pot(4.158, 0.829, z, 0.91);
      for (let n = 0; n < 3; n++)
        part(
          spray,
          ...p(4.156, 1.591 + 0.062 * n, z),
          0.534,
          0.407,
          0.47,
          colors[i],
          flowerMat,
          [0.37, n * 1.17, 0.26 * i],
        );
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const z = -2.462 + 0.568 * i;
      B(4.208, 0.892, z, 1.16, 0.124, 0.532, 0x87633c, cedar);
      for (let a of sides)
        B(4.208, 0.998, z + a * 0.255, 1.16, 0.148, 0.036, timber, cedar);
      for (let j = 0; j < 12; j++)
        part(
          ball,
          ...p(
            3.771 + (j % 4) * 0.281,
            1.067,
            z + (Math.floor(j / 4) - 1) * 0.151,
          ),
          0.21,
          0.157,
          0.147,
          [0x98a641, 0xf58238, 0xbc3541][i],
        );
    }
    B(3.424, 1.259, 0.982, 0.363, 0.451, 0.347, 0x6c766d);
    B(3.424, 1.499, 0.982, 0.501, 0.05, 0.45, 0xb4b1a4);
    B(3.229, 1.321, 0.982, 0.029, 0.129, 0.235, ink);
    for (let j = -1; j <= 1; j++) {
      B(d - 0.184, 1.74, j * 1.31, 0.072, 1.089, 1.17, milk);
      B(d - 0.235, 1.952, j * 1.31, 0.031, 0.179, 0.952, 0xb3512f);
      for (let n = 0; n < 4; n++)
        B(d - 0.232, 1.754 - n * 0.108, j * 1.31, 0.033, 0.039, 0.71, ink);
    }
  }
  label(
    -0.193,
    2.157,
    -2.337,
    floral ? "季節の生花" : "旬の果実",
    1.509,
    0.373,
    "#253830",
    "#e5e3b4",
  );
}
