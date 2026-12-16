import { sides, ink, timber, gilt, milk, amber, slope, shell } from "./kit.js";

const bindings = [
  0x5b3931, 0x27504d, 0xb58f51, 0x8c3532, 0x43546b, 0xd2b787, 0x624457,
];
export function shelves(k, u, v, span, rows = 5) {
  const { B, block, cedar, lit } = k;
  block(u, v, 0.407, span);
  B(
    u + 0.176,
    0.2 + rows * 0.181,
    v,
    0.066,
    rows * 0.373 + 0.32,
    span,
    0x3e2a25,
    cedar,
  );
  for (let a of sides)
    B(
      u,
      0.2 + rows * 0.181,
      v + a * span * 0.5,
      0.417,
      rows * 0.373 + 0.32,
      0.064,
      timber,
      cedar,
    );
  for (let j = 0; j <= rows; j++) {
    const y = 0.153 + j * 0.364;
    B(u, y, v, 0.426, 0.048, span, timber, cedar);
    if (j === rows) {
      B(u - 0.176, y - 0.033, v, 0.033, 0.016, span - 0.11, amber, lit);
      break;
    }
    const n = Math.floor((span - 0.12) / 0.095),
      step = (span - 0.12) / n;
    for (let i = 0; i < n; i++) {
      const q = i * 7 + j * 13 + Math.floor(Math.abs(v) * 23);
      const z = v + (i + 0.5 - n * 0.5) * step,
        h = 0.198 + 0.092 * Math.abs(Math.sin(q * 0.73));
      const x = u - 0.023 - 0.026 * Math.sin(q * 0.38);
      B(
        x,
        y + 0.024 + h * 0.5,
        z,
        0.237,
        h,
        step * 0.93,
        bindings[(q + i) % 7],
      );
      if (i % 3 === 0)
        B(x - 0.12, y + 0.172, z, 0.007, 0.023, step * 0.71, milk);
    }
  }
}
export function home(k) {
  const {
    B,
    C,
    block,
    rect,
    side: s,
    front,
    half: h,
    depth: D,
    floor: f,
    window,
    cedar,
    lime,
    lit,
    polished,
    light,
    pendant,
    stack,
    seat,
    desk,
    pot,
  } = k;
  const edge = 4.64 - front;
  for (let a of sides) {
    const m = (h + 1.03) / 2,
      span = h - 1.03;
    B(edge, 0.16, a * m, 0.231, 0.87, span, 0x9f907d, lime);
    block(edge, a * m, 0.256, span);
    B(edge, 0.632, a * m, 0.292, 0.09, span + 0.037, ink);
    for (let j = 0; j < 12; j++)
      B(
        edge,
        0.86,
        a * (1.1 + (span * j) / 12),
        0.061,
        0.44,
        0.068,
        timber,
        cedar,
      );
    B(edge, 1.08, a * m, 0.103, 0.065, span, ink);
    B(edge, 0.4, 1.094 * a, 0.314, 1.463, 0.294, 0xc2ac8c, lime);
    B(edge, 1.233, 1.094 * a, 0.233, 0.221, 0.23, amber, lit);
    B(edge, 1.366, 1.094 * a, 0.341, 0.057, 0.327, ink);
    B(edge / 2, 0.138, a * h, -edge, 0.91, 0.13, timber, cedar);
    for (let j = 0; j < 6; j++) {
      const u = edge + 0.58 + j * 0.404;
      B(
        u,
        0.062 - f,
        a * 0.43,
        0.372,
        0.084,
        0.81,
        j % 2 ? 0x857970 : 0x998878,
        lime,
      );
    }
  }
  B(edge - 0.216, 0.73, 1.094, 0.255, 0.338, 0.486, 0x943c31, polished);
  B(edge - 0.348, 0.812, 1.094, 0.022, 0.045, 0.366, ink);
  B(edge - 0.351, 0.673, 1.094, 0.024, 0.075, 0.17, 0xd8bfa4);
  for (let a of sides) {
    const v = a * 2.46;
    rect(-1.86, -0.138, v, 2.05, 0.267, 1.48, 0x59483f);
    for (let j = 0; j < 6; j++)
      pot(
        -2.62 + j * 0.301,
        0,
        v + 0.32 * Math.sin(j * 3.71),
        0.44 + 0.42 * Math.abs(Math.sin(j)),
      );
  }
  B(-0.523, 2.49, 0, 1.54, 0.146, 3.07, ink);
  for (let a of sides) {
    B(-0.86, 1.157, a * 1.221, 0.126, 2.55, 0.126, timber, cedar);
    block(-0.86, a * 1.221, 0.126, 0.126);
    B(-0.88, 2.34, a * 1.221, 0.222, 0.164, 0.242, gilt);
  }
  light(-0.87, 2.167, 0, 9);
  if (k.use === "home") {
    const mid = 0.49,
      span = h * 1.59;
    B(3.59, 4.083, mid, 5.93, 2.652, span, 0xd8c8ab, lime);
    for (let a of sides) {
      const v = mid + a * span * 0.232;
      B(0.597, 4.081, v, 0.082, 1.659, span * 0.404, 0xc29269, k.paper);
      window(0.528, 4.081, v, span * 0.413, 1.691, 4);
    }
    B(0.028, 2.984, mid, 1.443, 0.176, span + 0.17, 0x584039, cedar);
    for (let j = 0; j < 32; j++)
      B(
        -0.626,
        3.48,
        mid + span * (j / 31 - 0.5),
        0.059,
        0.948,
        0.046,
        ink,
        polished,
      );
    B(-0.626, 3.978, mid, 0.105, 0.081, span + 0.16, timber, cedar);
    for (let a of sides)
      B(-0.06, 3.46, mid + (a * span) / 2, 1.186, 0.85, 0.057, timber, cedar);
    for (let i = 0; i < 3; i++) pot(-0.25, 3.084, mid + 1.02 + i * 0.42, 0.62);
    B(3, 2.887, 0, 7.224, 0.162, h * 2 + 0.37, ink);
    slope(k, 5.49, 0.284, 0.47);
  } else slope(k, 3.02, 0.427);
  // Condenser, drainage and the shoe recess.
  rect(-0.36, 0.075, -h + 0.714, 0.557, 0.766, 1.13, 0xb0ada3);
  for (let j = 0; j < 14; j++)
    B(-0.659, -0.194 + 0.04 * j, -h + 0.62, 0.047, 0.018, 0.671, 0x484340);
  C(-0.19, 1.187, h - 0.154, 0.112, 2.914, 0x655048);
  rect(0.751, 0.497, 1.67, 0.536, 0.977, 1.213, 0x774530, cedar);
  pot(0.751, 1.01, 1.568, 0.47);
  for (let a of sides)
    B(0.69, 0.05, 0.54 + a * 0.106, 0.277, 0.089, 0.123, 0x574035);
  // Clear centre aisle connects the sitting room and the rear study.
  rect(2.59, 0.215, -2.05, 1.17, 0.335, 1.61, timber, cedar);
  stack(2.49, 0.39, -1.79);
  B(2.63, 0.015, -2.112, 2.88, 0.019, 3.037, 0x997450);
  for (let j = 0; j < 3; j++) {
    const u = 1.71 + j * 0.83;
    rect(u, 0.29, -h + 0.56, 0.807, 0.48, 0.982, 0x5b675e);
    B(u, 0.735, -h + 0.188, 0.28, 0.777, 0.791, 0x526053);
    B(u, 0.53, -h + 0.497, 0.781, 0.141, 0.709, 0x86826a);
  }
  for (let j = 0; j < 12; j++)
    B(3.913, 1.284, -h + 0.16 + 0.169 * j, 0.117, 2.568, 0.069, timber, cedar);
  block(3.913, -h + 1.104, 0.13, 2.033);
  desk(5.665, 0.05, 0.918, 2.42);
  seat(4.727, 0.36);
  stack(5.473, 0.787, -0.654, 4);
  B(5.778, 1.035, 0.631, 0.082, 0.471, 0.38, gilt);
  B(5.728, 1.038, 0.631, 0.022, 0.365, 0.31, 0x595653);
  C(5.617, 1.037, -0.934, 0.043, 0.516, gilt);
  C(5.617, 1.35, -0.934, 0.34, 0.289, amber, lit);
  light(5.426, 1.487, -0.8, 2.48);
  B(6.189, 1.647, -0.233, 0.094, 1.27, 2.77, 0x594233, cedar);
  B(6.128, 1.647, -0.233, 0.05, 1.13, 2.62, 0x94775c);
  for (let j = 0; j < 7; j++) {
    const v = -1.32 + 0.34 * j,
      y = 1.728 + 0.19 * Math.sin(j * 3.7);
    B(6.091, y, v, 0.018, 0.349, 0.268, j === 4 ? 0x636762 : milk);
    for (let i = 0; i < 4; i++)
      B(
        6.076,
        y + 0.094 - i * 0.045,
        v,
        0.011,
        0.011,
        0.18 - 0.02 * (i % 3),
        0x614538,
      );
    C(6.061, y + 0.151, v, 0.035, 0.041, gilt);
  }
  for (let i = 0; i < 6; i++)
    B(
      5.48 + i * 0.051,
      0.823,
      0.056,
      0.042,
      0.069,
      0.396,
      i % 2 ? milk : timber,
    );
  for (let a of sides) {
    B(2.34, 1.77, a * (h - 0.118), 0.936, 1.19, 0.094, timber, cedar);
    B(2.34, 1.77, a * (h - 0.178), 0.82, 1.046, 0.031, 0x99866a);
    for (let j = 0; j < 5; j++)
      B(
        2.34,
        1.508 + j * 0.045,
        a * (h - 0.205),
        0.68 - j * 0.115,
        0.026,
        0.031,
        0x534736,
      );
  }
  if (k.use === "home") {
    rect(5.821, 0.365, 2.53, 0.63, 0.723, 2.231, timber, cedar);
    for (let j = 0; j < 3; j++) {
      B(5.469, 0.365, 1.823 + j * 0.699, 0.087, 0.56, 0.652, 0x8a5b3a, cedar);
      B(5.398, 0.499, 1.823 + j * 0.699, 0.079, 0.044, 0.188, gilt, polished);
    }
    pot(5.728, 0.739, 3.093, 0.968);
    B(6.151, 1.633, 2.329, 0.112, 1.542, 1.458, ink);
    B(6.085, 1.633, 2.329, 0.043, 1.434, 1.349, 0xe6bb8d, k.paper);
    for (let j = -3; j <= 3; j++) {
      B(6.039, 1.633, 2.329 + j * 0.218, 0.035, 1.46, 0.021, timber, cedar);
      B(6.039, 1.633 + j * 0.227, 2.329, 0.036, 0.022, 1.349, timber, cedar);
    }
    rect(5.985, 1.281, -2.706, 0.281, 2.56, 1.983, 0x906344, cedar);
    for (let j = 0; j < 2; j++) {
      B(
        5.823,
        1.263,
        -3.174 + j * 0.928,
        0.067,
        2.306,
        0.887,
        0xbc9c74,
        k.lime,
      );
      B(5.776, 1.101, -2.868 + j * 0.331, 0.035, 0.169, 0.058, ink);
    }
  }
  if (k.use === "study") {
    shelves(k, 5.842, 2.43, 1.815, 5);
    shelves(k, 5.761, -2.594, 2.32, 6);
    desk(2.663, 2.278, 1.34, 2.075, 0.712);
    stack(2.31, 0.72, 2.862, 6);
    stack(2.29, 0.72, 2.329, 3);
    seat(3.77, 2.178);
    for (let j = 0; j < 9; j++)
      B(1.307, 1.313, h - 0.314 - j * 0.172, 0.097, 2.621, 0.06, timber, cedar);
    block(1.307, h - 0.993, 0.103, 1.527);
    B(-0.564, 2.507, -2.616, 1.286, 0.132, 2.828, ink);
    for (let j = 0; j < 12; j++)
      B(-0.536, 1.478, -3.6 + j * 0.082, 0.06, 1.805, 0.036, 0x90613f, cedar);
    block(-0.536, -3.149, 0.074, 0.97);
  }
  pendant(2.496, -1.912, 2.17, 0.697);
  pendant(2.46, 2.162, 2.266);
  rect(2.935, 0.346, h - 0.575, 1.72, 0.649, 0.93, 0x746045, cedar);
  pot(2.44, 0.706, h - 0.485, 0.934);
}
export function books(k) {
  const {
    B,
    rect,
    desk,
    seat,
    pot,
    stack,
    half: h,
    depth: D,
    cedar,
    lit,
    pendant,
    label,
    light,
  } = k;
  slope(k, 3.011, 0.273, 0.96);
  for (let a of sides) {
    shelves(k, D - 0.389, 2.63 * a, 2.29, 6);
    shelves(k, 0.734, 2.475 * a, 2.29, 3);
    B(-0.38, 1.327, a * (h - 0.11), 0.214, 2.93, 0.216, ink, cedar);
    pendant(0.87, a * 2.254, 2.124, 0.31);
    pendant(3.76, a * 2.498, 2.207, 0.366);
  }
  shelves(k, D - 0.39, 0, 2.7, 6);
  desk(3.628, -2.137, 1.281, 2.017, 0.74);
  for (let j of [-1, 1]) {
    seat(3.626, -2.137 + j * 1.331);
    stack(3.676, 0.748, -2.077 + j * 0.41, 2);
  }
  rect(2.926, 0.482, 2.108, 0.819, 0.964, 2.164, timber, cedar);
  B(2.893, 1, 2.108, 1.013, 0.077, 2.284, 0x9a7246, cedar);
  B(2.891, 1.183, 2.48, 0.443, 0.258, 0.564, 0x52504b);
  stack(2.776, 1.042, 1.689);
  for (let a of sides) pot(4.919, 0, h * a * 0.843, 0.814);
  B(-0.467, 2.606, 0, 0.227, 0.516, 2.706, 0x473223, cedar);
  label(-0.598, 2.606, 0, "古 本 と 珈 琲", 2.399, 0.406, "#342921", "#f9d791");
  light(-0.979, 2.37, 0, 5.2);
  // Street-side periodicals, slanted ledges and folded spines.
  rect(-0.508, 0.419, 2.308, 0.483, 0.989, 1.276, timber, cedar);
  for (let j = 0; j < 2; j++)
    for (let i = -1; i <= 1; i++) {
      const v = 2.308 + i * 0.381,
        y = 0.47 + j * 0.461;
      B(-0.771, y, v, 0.087, 0.421, 0.336, i === 1 ? 0xab7962 : milk);
      for (let n = 0; n < 5; n++)
        B(
          -0.819,
          y + 0.139 - n * 0.051,
          v,
          0.017,
          n === 0 ? 0.038 : 0.012,
          n === 4 ? 0.135 : 0.266,
          ink,
        );
      B(-0.841, y - 0.147, v, 0.054, 0.065, 0.379, gilt);
    }
}
export function office(k) {
  const {
    B,
    C,
    half: h,
    depth: D,
    rect,
    block,
    pendant,
    polished,
    lit,
    light,
    seat,
    pot,
    stack,
  } = k;
  for (let a of sides) {
    rect(3.46, 0.479, a * 1.62, 1.08, 0.947, 2.66, 0x435565, polished);
    B(3.414, 0.963, a * 1.62, 1.284, 0.095, 2.758, 0xbcab91);
    B(2.895, 0.738, a * 1.62, 0.087, 0.053, 2.65, 0xffdbac, lit);
    B(3.416, 1.739, a * 2.896, 0.117, 1.62, 0.13, gilt, polished);
    B(3.416, 2.482, a * 1.62, 0.17, 0.145, 2.698, gilt, polished);
    B(3.397, 2.421, a * 1.62, 0.14, 0.026, 2.37, 0xffe6c2, lit);
    stack(3.081, 1.021, a * 1.03, 3);
    seat(4.421, a * 1.67);
    rect(1.49, 0.616, a * 2.978, 0.536, 1.216, 0.866, 0x344255, polished);
    B(1.426, 1.469, a * 2.978, 0.311, 0.832, 0.991, ink, polished);
    B(1.254, 1.489, a * 2.978, 0.039, 0.635, 0.841, 0x253d54);
    for (let j = 0; j < 7; j++)
      B(
        1.218,
        1.698 - j * 0.064,
        a * 2.978,
        0.023,
        0.023,
        0.21 + (j % 4) * 0.13,
        j === 0 ? amber : 0x87d9de,
        lit,
      );
    for (let j = 0; j < 3; j++)
      rect(1.38 + j * 0.741, 0.297, a * 4.006, 0.649, 0.521, 0.872, 0x53636e);
    light(2.317, 2.466, a * 1.75, 10, 0xffdab0);
  }
  for (let j = -17; j <= 17; j++)
    B(
      D - 0.136,
      1.314,
      j * 0.239,
      0.201,
      2.621,
      0.084,
      j % 3 ? 0x33485b : gilt,
      polished,
    );
  B(D - 0.281, 1.668, 0, 0.171, 1.674, 4.849, 0x24303f);
  for (let j = -8; j <= 8; j++) {
    const H = 0.721 + 0.45 * Math.cos(0.38 * j);
    B(
      D - 0.378,
      1.668,
      j * 0.221,
      0.061,
      H,
      0.071,
      Math.abs(j) > 4 ? 0x7da4b1 : amber,
      lit,
    );
  }
  rect(3.46, 0.479, 0, 1.08, 0.947, 0.583, 0x475567, polished);
  B(3.414, 0.963, 0, 1.284, 0.095, 0.587, 0xbcab91);
  rect(4.86, 1.303, -3.49, 0.154, 2.606, 1.472, 0x293440, polished);
  for (let a of sides)
    B(4.771, 1.31, -3.49 + a * 0.663, 0.035, 2.496, 0.033, 0x8bcbd8, lit);
  for (let a of sides) {
    B(2.878, 0.483, 1.62 * a, 0.061, 0.428, 1.22, 0x283946);
    for (let j = 0; j < 8; j++)
      B(
        2.828,
        0.483,
        a * 1.62 - 0.49 + j * 0.14,
        0.038,
        0.318,
        0.027,
        gilt,
        polished,
      );
    B(3.215, 1.22, a * 2.276, 0.298, 0.396, 0.602, ink);
    B(3.061, 1.241, a * 2.276, 0.029, 0.263, 0.449, 0x567b82, lit);
  }
  B(2.416, 0.012, 0, 2.7, 0.021, 1.13, 0x313d47);
  for (let a of sides)
    B(2.416, 0.025, a * 0.561, 2.71, 0.009, 0.026, gilt, lit);
}
import { market, bakery, eatery } from "./shops.js";
import { archive, gallery } from "./labs.js";
export function buildPrototype(k) {
  k.metal = ["office", "archive", "factory", "data"].includes(k.use);
  shell(k);
  ({
    home,
    study: home,
    books,
    office,
    ramen: eatery,
    soba: eatery,
    tavern: eatery,
    flowers: market,
    fruit: market,
    bakery,
    archive,
    factory: gallery,
    data: gallery,
  })[k.use](k);
}
