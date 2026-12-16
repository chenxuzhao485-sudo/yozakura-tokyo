import * as T from "three";
import { ink, amber, gilt, sides } from "./kit.js";
const windowPane = new T.PlaneGeometry();
const ring = new T.TorusGeometry(0.5, 0.012, 6, 48);
const bone = 0xb1afa4,
  steel = 0x4b5668,
  blue = 0xa7dceb,
  slate = 0x222938;
function kiosk(k, u, v) {
  const { rect, B, polished, lit } = k;
  rect(u, 0.56, v, 0.67, 1.12, 1.044, steel, polished);
  B(u, 1.427, v, 0.34, 0.696, 1.124, slate, polished);
  B(u - 0.181, 1.432, v, 0.019, 0.579, 0.926, 0x234759);
  for (let j = 0; j < 8; j++)
    B(
      u - 0.2,
      1.683 - j * 0.064,
      v - 0.268 + 0.126 * Math.sin(j),
      0.017,
      0.016,
      0.209,
      j === 0 ? amber : blue,
      lit,
    );
  B(u - 0.425, 0.956, v, 0.313, 0.083, 0.976, bone, polished);
  for (let j = 0; j < 10; j++)
    B(u - 0.53, 1.004, v - 0.371 + 0.081 * j, 0.091, 0.02, 0.06, ink);
}
export function archive(k) {
  const { rect, B, C, block, depth: D, lit, polished, seat, stack, light } = k;
  for (let a of sides) {
    const v = a * 2.85;
    for (let t = 0; t < 3; t++) {
      const u = 1.137 + t * 1.847;
      block(u, v, 0.741, 2.672);
      B(u, 1.302, v, 0.64, 2.604, 2.581, 0x2b3641);
      for (let i = 0; i < 6; i++) {
        const y = 0.411 + 0.342 * i;
        for (let j = 0; j < 5; j++) {
          const z = v + (j - 2) * 0.463;
          B(
            u - 0.355,
            y,
            z,
            0.134,
            0.319,
            0.439,
            (j + i + t) % 4 === 0 ? 0x90734e : 0x606575,
            polished,
          );
          B(u - 0.441, y + 0.073, z, 0.054, 0.058, 0.224, 0xdacab9);
          B(u - 0.451, y - 0.048, z, 0.067, 0.034, 0.159, ink);
        }
      }
      B(u, 2.662, v, 0.743, 0.103, 2.693, gilt, polished);
      B(u - 0.406, 2.633, v, 0.033, 0.035, 2.39, amber, lit);
    }
    B(2.937, 0.021, a * 1.34, 5.688, 0.038, 0.048, gilt, polished);
  }
  kiosk(k, 4.813, 0);
  for (let n = -9; n <= 9; n++)
    B(D - 0.11, 1.334, n * 0.14, 0.108, 2.633, 0.076, steel, polished);
  B(D - 0.211, 2.043, 0, 0.088, 0.752, 2.22, slate);
  for (let j = -12; j <= 12; j++)
    B(
      D - 0.268,
      2.021,
      j * 0.077,
      0.026,
      j % 3 ? 0.243 : 0.429,
      0.029,
      amber,
      lit,
    );
  block(D - 0.164, 0, 0.225, 2.734);
  light(3.174, 2.342, 0, 11, 0xffca92);
  stack(4.663, 1.124, 0.376, 3);
}
export function gallery(k) {
  const {
    B,
    C,
    p,
    block,
    line,
    part,
    rect,
    depth: D,
    lit,
    polished,
    light,
    glass,
    ball,
  } = k;
  const assembly = k.use === "factory";
  const tint = assembly ? amber : blue;
  // Full-height observation partition. All equipment stays behind the barrier.
  part(
    windowPane,
    ...p(3.083, 1.472, 0),
    8.79,
    2.544,
    1,
    0xffffff,
    glass.clear,
    [0, (-k.side * Math.PI) / 2, 0],
  );
  block(3.083, 0, 0.138, 9.61);
  for (let v of [-4.4, -2.55, 2.55, 4.4])
    B(3.083, 1.366, v, 0.154, 2.794, 0.087, steel, polished);
  for (let y of [0.136, 2.687]) B(3.072, y, 0, 0.271, 0.24, 9.579, steel);
  for (let a of sides) {
    light(4.417, 2.218, a * 2.252, 9.73, tint);
    B(3.007, 0.278, a * 2.5, 0.04, 0.022, 3.728, tint, lit);
  }
  kiosk(k, 2.27, 1.681);
  kiosk(k, 2.27, -2.526);
  B(1.668, 1.486, 4.019, 0.516, 0.791, 0.113, steel, polished);
  B(1.668, 1.524, 3.955, 0.354, 0.362, 0.024, 0x4b7776, lit);
  B(1.668, 1.262, 3.955, 0.263, 0.038, 0.024, amber, lit);
  rect(1.668, 1.315, 4.336, 2.032, 2.61, 0.406, slate, polished);
  for (let a of sides)
    B(1.668 + a * 0.82, 1.305, 4.104, 0.069, 2.441, 0.03, tint, lit);
  if (assembly) {
    for (let u of [3.633, 4.506])
      B(u, 0.621, 0, 0.149, 0.256, 8.971, steel, polished);
    for (let j = -18; j <= 18; j++)
      part(
        ball,
        ...p(4.08, 0.65, j * 0.234),
        0.91,
        0.163,
        0.173,
        0x83888a,
        polished,
      );
    for (let j = -2; j <= 2; j++) {
      const v = j * 1.622;
      B(4.056, 0.795, v, 0.803, 0.093, 0.997, slate);
      C(4.056, 0.951, v, 0.664, 0.236, 0x827966);
      C(4.056, 1.102, v, 0.491, 0.066, tint, lit);
    }
    for (let a of sides) {
      const v = a * 1.801;
      C(5.169, 0.513, v, 0.681, 0.956, steel);
      const joints = [
        [5.169, 1.037, v],
        [5.321, 2.12, v + a * 0.495],
        [4.187, 1.827, v * 0.57],
        [4.015, 1.334, v * 0.72],
      ];
      joints.forEach((q, j) => {
        part(ball, ...p(...q), 0.329, 0.369, 0.373, slate, polished);
        if (j > 0)
          line(joints[j - 1], q, j === 3 ? 0.119 : 0.237, 0xc59b67, polished);
      });
      for (let d of sides)
        B(
          4.011,
          1.222,
          v * 0.72 + d * 0.124,
          0.069,
          0.257,
          0.054,
          steel,
          polished,
        );
    }
  } else {
    for (let a of sides) {
      for (let j = 0; j < 3; j++) {
        const v = a * (1.997 + j * 0.904);
        B(4.914, 1.338, v, 0.951, 2.531, 0.877, slate, polished);
        for (let row = 0; row < 15; row++) {
          const y = 0.273 + row * 0.147;
          B(4.421, y, v, 0.079, 0.114, 0.766, 0x464e5d, polished);
          B(
            4.37,
            y,
            v + 0.248,
            0.032,
            0.037,
            0.093,
            row % 4 === 0 ? amber : blue,
            lit,
          );
          B(4.369, y, v - 0.098, 0.024, 0.063, 0.406, ink);
        }
        for (let n = 0; n < 4; n++)
          line(
            [4.47, 2.38, v + n * 0.061],
            [3.341, 2.599, v + n * 0.061],
            0.029,
            n % 2 ? steel : gilt,
          );
      }
      for (let j = 0; j < 6; j++)
        B(
          4.086,
          2.514 - j * 0.076,
          a * 4.266,
          1.74,
          0.041,
          0.13,
          bone,
          polished,
        );
    }
    C(4.426, 0.375, 0, 1.553, 0.674, steel);
    for (let j = 0; j < 3; j++)
      part(
        ring,
        ...p(4.426, 1.519, 0),
        1.238,
        1.51,
        1.372,
        j === 1 ? 0xff8e95 : blue,
        lit,
        [0.59 * j, 1.57 + j * 0.881, 0.286 * j],
      );
    for (let j = 0; j < 39; j++) {
      const a = j * 2.402,
        r = 0.434 * Math.sqrt(1 - ((j - 19) / 20) ** 2);
      part(
        ball,
        ...p(
          4.426 + r * Math.sin(a),
          1.499 + (j - 19) * 0.025,
          r * Math.cos(a),
        ),
        0.059,
        0.059,
        0.059,
        0xff8c9c,
        lit,
      );
    }
  }
}
