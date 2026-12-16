import * as T from "three";
import { GATE } from "./access.mjs";

// One pair of concentric banks. The far arc closes behind the skyline.
// Coordinates correspond to the radial water mask in the ground shader.
export const moat = { centre: 740, outer: 380.2, inner: 326.2 };
export function makeCitadel({
  assembly,
  box,
  beam,
  part,
  glow,
  lit,
  solid,
  polished,
  roundBase,
  ball,
  shade,
  paving,
  spray,
  leafMat,
  tree,
  barrier,
  lamp,
}) {
  const pi = Math.PI,
    tau = pi * 2,
    both = [-1, 1];
  const dark = 0x191b2c,
    ash = 0x414252,
    shell = 0x777a85,
    trim = 0x9a8870,
    pearl = 0xffddb0,
    ice = 0x90c8df;
  const loop = new T.TorusGeometry(1, 0.016, 6, 80);
  const seal = new T.MeshBasicMaterial();
  function banks() {
    for (let inner of [false, true]) {
      const radius = inner ? moat.inner : moat.outer;
      const edge = Math.asin((inner ? 3.05 : 3.64) / radius);
      const n = 288,
        turn = (tau - edge * 2) / n;
      for (let j = 0; j < n; j++) {
        const a = edge + turn * (j + 0.5),
          r = inner ? -1 : 1;
        const x = Math.sin(a),
          z = Math.cos(a),
          rot = [0, a, 0];
        const strip = (offset, h, w, H, d, c, m = solid) => {
          // Do not extend foundation courses or buttresses into L039's public lobby.
          if (inner && Math.min(j, n - j - 1) < 3 && offset > 0) {
            if (offset === 3) return;
            d = Math.min(d, 1.18);
            offset = Math.min(offset, 0.74);
          }
          let rad = radius + offset * r;
          box(
            x * rad,
            h,
            z * rad - moat.centre,
            2 * rad * Math.tan(turn / 2) * w + 0.033,
            H,
            d,
            c,
            m,
            rot,
          );
        };
        strip(1.4, 0.26, 1, 0.79, 2.96, 0x434351);
        strip(3, 0.261, 1, 0.447, 4, 0x303448);
        if (Math.min(j, n - j) > 26) continue;
        if (inner) {
          const h = 5.41 + 1.26 * Math.sin(j * 0.35);
          strip(1.57, h * 0.5, 1, h, 2.95, 0x2c3043);
          for (let k = 0; k < 9; k++)
            strip(
              0.111,
              0.72 + (k * (h - 0.9)) / 9,
              0.998,
              0.065,
              0.38,
              0x505266,
            );
          strip(0.13, h, 0.998, 0.498, 0.97, 0x45495b);
          strip(0.09, h - 0.362, 0.988, 0.081, 0.892, ice, lit);
          strip(0.24, 1.146, 0.97, 0.042, 0.917, 0xffcf91, lit);
          strip(-0.251, h * 0.49, 0.115, h + 0.156, 1.39, 0x222433);
          strip(-0.957, h * 0.455, 0.025, h * 0.674, 0.075, trim);
          if (j % 4 === 1) {
            strip(1, h - 0.177, 0.448, h * 1.77, 4.19, 0x32344a);
            strip(1, h * 1.865, 0.499, 0.451, 4.377, 0x565569);
            for (let k = 0; k < 4; k++)
              strip(
                -1.122,
                h * 1.12 + k * 0.569,
                0.26,
                0.105,
                0.095,
                k === 3 ? pearl : ice,
                lit,
              );
          }
        } else {
          if (Math.min(j, n - j) < 9) {
            for (let k = 0; k < 38; k++) {
              const along = (k / 38 - 0.5) * 8.3;
              const rad = radius + 2.18 + 0.411 * Math.sin(j + k * 4.94);
              const h =
                1.5 +
                0.47 * Math.cos(j * 22.2 + k * 0.34) +
                0.22 * Math.cos(k * 11.83);
              const u = x * rad + z * along,
                v = z * rad - moat.centre - x * along;
              for (let b = 0; b < 3; b++)
                part(
                  spray,
                  u,
                  0.94 + h * b * 0.27,
                  v,
                  1.56,
                  1.54,
                  1,
                  b ? 0x577452 : 0x2c4839,
                  leafMat,
                  [0.31 + b * 0.46, k * 1.89 + 1.7 * b, 0.26 * Math.sin(j + k)],
                );
              if (k % 3 === 0)
                part(ball, u, 1.08, v, 0.937, 0.857, 1.014, 0x293c36);
            }
          }
          strip(0.76, 0.68, 1, 1.369, 1.598, 0x514945);
          strip(0.617, 1.403, 1, 0.158, 1.931, 0x323342);
          for (let k = 0; k < 5; k++)
            strip(-0.045, 0.175 + k * 0.252, 1, 0.038, 0.085, 0x252833);
          strip(0.487, 1.796, 0.073, 1.11, 0.396, 0x382b30);
          strip(0.487, 2.208, 0.126, 0.267, 0.628, 0x423733);
          strip(0.487, 1.811, 0.059, 0.541, 0.492, 0xffd78a, lit);
          if (Math.min(j, n - j) >= 9)
            strip(2.31, 1.14, 1, 0.99, 0.76, 0x243630);
        }
      }
    }
  }
  const shore = assembly(banks);
  // The ring of the city emblem separates with the two leaves of the door.
  const entry = assembly(() => {
    for (let side of both) {
      const B = (x, y, v, w, h, d, c, m = solid) =>
        box(side * x, y, v - GATE, w, h, d, c, m);
      B(5.03, 5.605, -0.39, 3.93, 11.215, 3.464, dark);
      B(7.12, 4.19, -0.33, 2.501, 8.41, 3.188, ash);
      for (let k = 0; k < 5; k++) {
        B(
          3.276 + k * 0.568,
          5.75,
          1.432,
          0.441,
          10.987 - k * 0.29,
          0.514,
          k % 2 === 0 ? ash : 0x393947,
        );
        B(
          3.276 + k * 0.568,
          2.024,
          1.744,
          0.194,
          2.697,
          0.108,
          k === 0 ? ice : trim,
          k === 0 ? lit : solid,
        );
      }
      B(3.062, 3.72, 1.781, 0.083, 7.414, 0.11, 0xffffff, seal);
      B(4.843, 11.239, -0.057, 4.27, 0.376, 4.276, shell);
      B(4.844, 11.498, -0.057, 4.051, 0.197, 3.95, dark);
      B(4.844, 11.673, -0.057, 3.92, 0.098, 3.827, trim);
      for (let k = 0; k < 7; k++)
        B(6.933, 1.11 + 0.93 * k, 1.318, 2.05, 0.118, 0.185, 0x8a8290);
      for (let k = 0; k < 4; k++)
        B(7.271, 7.346 + k * 0.179, 1.42, 1.09, 0.049, 0.098, pearl, lit);
      for (let dir of both) {
        beam(
          [side * 3.082, 5.521, dir * 1.362 - GATE],
          [side * 1.36, 7.36, dir * 1.362 - GATE],
          0.236,
          trim,
        );
        B(3.157, 1.66, dir * 1.856, 0.72, 1.426, 0.318, dark);
        for (let k = 0; k < 4; k++)
          B(
            3.157,
            1.39 + k * 0.143,
            dir * 2.025,
            0.365,
            0.047,
            0.052,
            0xffffff,
            seal,
          );
      }
    }
    box(0, 8.342, -GATE, 12.186, 2.959, 3.39, ash);
    box(0, 9.76, -GATE, 14.324, 0.299, 4.023, dark);
    box(0, 9.949, -GATE, 14.485, 0.092, 4.082, trim);
    for (let a of both) {
      box(0, 7.133, -GATE + a * 1.78, 6.407, 0.142, 0.266, pearl, lit);
      for (let k = -22; k <= 22; k++) {
        const h = 0.296 + 1.398 * Math.pow(Math.cos(k * 0.23), 2);
        box(
          k * 0.27,
          8.389,
          -GATE + a * 1.73,
          0.084,
          h,
          0.168,
          Math.abs(k) > 5 ? trim : dark,
        );
      }
      part(
        loop,
        0,
        8.46,
        -GATE + a * 1.968,
        0.956,
        0.956,
        1.77,
        0xffffff,
        seal,
      );
      for (let j = 0; j < 6; j++) {
        const q = (j * pi) / 3;
        box(
          0.526 * Math.cos(q),
          8.46 + 0.526 * Math.sin(q),
          -GATE + a * 1.966,
          0.783,
          0.081,
          0.112,
          pearl,
          lit,
          [0, 0, q + 0.79],
        );
      }
    }
  });
  const leaves = both.map((s) =>
    assembly(() => {
      const B = (u, h, v, w, H, d, c, m = solid) =>
        box(s * u, h, v, w, H, d, c, m);
      B(1.531, 3.455, 0, 3.061, 6.91, 0.346, dark);
      for (let a of both) {
        for (let k = 0; k < 10; k++) {
          B(
            0.176 + 0.301 * k,
            3.465,
            a * 0.211,
            0.267,
            6.712,
            0.132,
            k % 3 ? 0x333648 : ash,
          );
          B(0.176 + 0.301 * k, 0.276, a * 0.294, 0.253, 0.262, 0.106, trim);
        }
        B(0.061, 3.447, a * 0.292, 0.077, 6.766, 0.087, 0xffffff, seal);
        for (let j = 0; j < 3; j++) {
          const arc = new T.TorusGeometry(
            1.23 + j * 0.268,
            j === 0 ? 0.065 : 0.023,
            6,
            56,
            pi,
          );
          part(
            arc,
            0,
            3.44,
            a * 0.356,
            1,
            1,
            1,
            j === 0 ? trim : 0xffffff,
            j === 0 ? polished : seal,
            [0, 0, (-s * pi) / 2],
          );
        }
        for (let j = -6; j <= 6; j++) {
          const q = j * 0.231;
          B(
            1.953 * Math.cos(q),
            3.44 + 1.953 * Math.sin(q),
            a * 0.36,
            0.241,
            0.043,
            0.076,
            pearl,
            lit,
            [0, 0, s * q],
          );
        }
        for (let j = -3; j <= 3; j++)
          B(
            0.273,
            3.44 + j * 0.153,
            a * 0.366,
            0.265 + 0.283 * Math.cos(0.5 * j),
            0.062,
            0.11,
            0xffffff,
            seal,
          );
      }
    }),
  );
  return {
    garden(s, z, root) {
      // An open wooded setback replaces the last row of houses at the bridgehead.
      for (let i = 0; i < 6; i++) {
        const x = s * (6.25 + i * 5.67),
          v = z + (i % 2 ? -0.65 : 1.52);
        tree(x, v, i % 3 !== 1);
        box(x, 0.361, v, 3.78, 0.612, 3.38, 0x383b44);
        box(x, 0.687, v, 3.91, 0.102, 3.51, 0x6f635d);
        shade(x, v, 5, 5, 0.052);
      }
      lamp(s * 4.19, 2.357, z + 1.199, 0xffb466, 2.74, 9);
      part(roundBase, s * 4.19, 1.12, z + 1.199, 0.175, 2.24, 0.175, dark);
      part(
        roundBase,
        s * 4.19,
        2.375,
        z + 1.199,
        0.445,
        0.658,
        0.445,
        pearl,
        lit,
      );
      for (let y of [2.032, 2.736])
        box(s * 4.19, y, z + 1.199, 0.59, 0.084, 0.591, dark);
    },
    draw(gate, d) {
      shore.visible = Math.abs(d - 387) < 181;
      entry.visible = Math.abs(d - GATE) < 183;
      seal.color.setHex(
        gate.authorized
          ? 0x58f3db
          : gate.read > 0 && gate.read < 1
            ? 0xffcb67
            : 0xed4d43,
      );
      leaves.forEach((door, i) => {
        door.visible = entry.visible;
        door.position.set(both[i] * gate.open * 3.16, 0, -GATE);
      });
    },
  };
}
