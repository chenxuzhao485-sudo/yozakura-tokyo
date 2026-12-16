import * as T from "three";
// Raised, split petal tips give the nearest blossoms a silhouette edge-on.
function sakura() {
  const g = new T.BufferGeometry(),
    points = [],
    colors = [],
    indices = [];
  for (let k = 0; k < 5; k++) {
    const angle = k * Math.PI * 0.4,
      i = points.length / 3;
    for (const [r, s, h, c] of [
      [0.01, 0, 0, 0x912847],
      [0.27, -0.158, 0.04, 0xffa9c2],
      [0.474, -0.096, 0.124, 0xffe7eb],
      [0.425, 0, 0.096, 0xffd5e0],
      [0.497, 0.102, 0.143, 0xfff3f0],
      [0.27, 0.166, 0.046, 0xffafbe],
      [0.253, 0, 0.004, 0xffc4d0],
    ]) {
      points.push(
        Math.cos(angle) * r - Math.sin(angle) * s,
        Math.sin(angle) * r + Math.cos(angle) * s,
        h,
      );
      colors.push(...new T.Color(c).toArray());
    }
    for (let t = 0; t < 6; t++) indices.push(i + 6, i + t, i + ((t + 1) % 6));
  }
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const rosette = sakura(),
  blush = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    emissive: 0x2c1019,
  });
// Place each vignette in its host parcel's streaming chunk. No calls to the
// main street random sequence: walking back regenerates identical parcels.
export function districtsArt({
  box,
  beam,
  part,
  tube,
  ball,
  cyl,
  lit,
  solid,
  polished,
  lamp,
  sign,
  glow,
  barrier,
  shade,
  leafMat,
  flowerMat,
  spray,
  texture,
  lantern,
  glass,
}) {
  const both = [-1, 1],
    timber = 0x543428,
    dark = 0x24212a,
    gold = 0xb68759,
    warm = 0xffda97,
    red = 0xb43624;
  const C = (x, y, z, d, h, c, m = solid) => part(cyl, x, y, z, d, h, d, c, m);
  const wallLamp = (x, y, z, s) => {
    const u = x - s * 0.16;
    box(x, y, z, 0.08, 0.49, 0.34, timber);
    box(u, y, z, 0.23, 0.377, 0.242, warm, lit);
    for (let a of both) {
      box(u, y + a * 0.206, z, 0.328, 0.046, 0.349, dark);
      box(u - s * 0.117, y, z + a * 0.12, 0.025, 0.413, 0.025, dark);
    }
    lamp(u - s * 0.147, y, z, 0xffad58, 2.58, 6.1);
  };
  return function decorate(i, root) {
    const stop = (x, z, w, d) => barrier(root, x, z, w, d);
    if (i === 57 || i === 59)
      for (let s of both) {
        const x = s * (i === 57 ? 7.46 : 9.14),
          z = 2 - i * 10.8;
        for (let k = 0; k < 48; k++) {
          const a = (Math.PI * k) / 24;
          for (let r of [2.025, 2.544]) {
            const u = x + r * Math.cos(a),
              v = z + r * Math.sin(a);
            box(
              u,
              0.067,
              v,
              0.039,
              0.019,
              r * 0.122,
              k % 6 === 0 ? 0xffd6b0 : 0xab8a6c,
              k % 6 === 0 ? lit : polished,
              [0, -a, 0],
            );
            if (r > 2.3 && k % 3 === 0)
              C(u, 0.081, v, 0.092, 0.015, 0xffdaad, lit);
          }
        }
        if (i === 59) {
          for (let j = -9; j <= 9; j++) {
            const a = j * 0.137,
              u = x + s * 1.86 * Math.cos(a),
              v = z + 1.86 * Math.sin(a);
            box(u, 0.554, v, 0.611, 0.091, 0.242, 0xb88b6d, solid, [
              0,
              -a * s,
              0,
            ]);
            box(u, 0.442, v, 0.534, 0.133, 0.251, 0x686a76, polished, [
              0,
              -a * s,
              0,
            ]);
            box(
              u - s * 0.27 * Math.cos(a),
              0.423,
              v - 0.27 * Math.sin(a),
              0.024,
              0.037,
              0.223,
              warm,
              lit,
              [0, -a * s, 0],
            );
            if (j % 3 === 0)
              box(u, 0.224, v, 0.39, 0.348, 0.127, 0x6c707c, polished, [
                0,
                -a * s,
                0,
              ]);
            stop(u, v, 0.52, 0.28);
          }
        }
      }
    if (i === 50) {
      const z = -538;
      for (let a of both) {
        const v = z + a * 1.81;
        for (let j = -5; j <= 5; j++) {
          const x = j * 1.156;
          const y = 9.02 + 1.34 * Math.cos(x * 0.24);
          beam([x, y, v], [x, 10.7, v], 0.103, 0x677378, polished);
          if (j !== 5)
            beam(
              [x, y, v],
              [x + 1.156, 9.02 + 1.34 * Math.cos((x + 1.156) * 0.24), v],
              0.135,
              0x847460,
              polished,
            );
          if (a > 0 && j % 2 === 0)
            box(x, 10.36, z, 0.078, 0.055, 3.68, 0x788594, polished);
        }
        box(0, 11.672, v, 12.57, 0.152, 0.22, 0x788594, polished);
        box(0, 11.674, v + a * 0.12, 9.52, 0.049, 0.036, 0xa5ced9, lit);
      }
    }
    if (i === 45) {
      const z = -485.21;
      for (let a of both) {
        const v = z + a * 1.09;
        box(0, 6.18, v, 12.64, 0.2, 0.202, 0x708094, polished);
        box(0, 7.69, v, 12.64, 0.184, 0.199, 0x667382, polished);
        for (let k = -5; k < 5; k++) {
          const h = k % 2 ? 6.19 : 7.69;
          beam(
            [1.22 * k, h, v],
            [1.22 * k + 1.22, 13.88 - h, v],
            0.11,
            0x69757c,
            polished,
          );
          box(1.22 * k, 6.94, v, 0.102, 1.43, 0.144, 0x434853);
        }
        for (let k of [-3, 0, 3])
          box(k, 6.067, v, 1.6, 0.043, 0.11, 0xd0e3ea, lit);
      }
      for (let j = -1; j <= 1; j++) {
        const v = z + j * 0.571,
          y = 6.76 + 0.19 * Math.cos(j * 2);
        tube([-6.56, y, v], [6.56, y, v], 0.38, 0x8b8275, polished);
        for (let k = -3; k <= 3; k++)
          tube(
            [k * 1.64 - 0.065, y, v],
            [k * 1.64 + 0.065, y, v],
            0.454,
            j ? 0x6d747c : gold,
            polished,
          );
      }
      for (let k = -5; k <= 5; k++)
        box(k, 6.227, z, 0.092, 0.094, 2.12, 0x485868);
      for (let a of both)
        for (let k = 0; k < 4; k++) {
          if (!k)
            box(
              4.118 * a,
              5.71,
              z + 1.07,
              0.69,
              0.109,
              1.86,
              0x717780,
              polished,
            );
          box(
            4.118 * a,
            5.32 + k * 0.091,
            z + 0.55,
            0.536,
            0.049,
            0.113,
            0x87939d,
          );
          if (k === 0)
            beam(
              [a * 5.52, 3.63, z + 1.52],
              [a * 3.8, 5.69, z + 1.52],
              0.195,
              0x787b82,
            );
        }
    }
    if (i === 39)
      for (const a of both) {
        const z = -419.2 + 3.33 * a;
        box(-5.9, 0.207, z, 3.54, 0.33, 1.32, 0x555460);
        box(-5.9, 0.39, z, 3.61, 0.071, 1.39, 0x9d948b);
        box(-5.9, 0.407, z - a * 0.705, 3.48, 0.027, 0.027, warm, lit);
        stop(-5.9, z, 3.54, 1.32);
        for (let k = 0; k < 22; k++)
          part(
            spray,
            -4.47 - k * 0.137,
            0.64 + 0.127 * Math.sin(k),
            z + 0.22 * Math.cos(k * 2),
            0.94,
            0.68,
            0.7,
            0x436254,
            leafMat,
            [0.28, k * 1.91, 0.24],
          );
        for (let x of [-4.16, -6.12, -7.81]) {
          C(x, 0.539, z - a * 0.975, 0.128, 1.012, dark, polished);
          C(x, 0.89, z - a * 0.975, 0.136, 0.231, 0xffe5bd, lit);
          lamp(x, 0.827, z - a * 1.06, 0xffc68d, 1.48, 3.3);
          stop(x, z - a * 0.975, 0.148, 0.148);
        }
      }
    if (i === 33)
      for (const s of both) {
        const z = -357.68;
        for (let j = 0; j < 13; j++) {
          const x = s * (4.17 + j * 1.05);
          C(x, 0.48, z, 0.092, 0.91, 0x968055);
          for (let h of [0.34, 0.72]) C(x, h, z, 0.107, 0.072, dark);
          if (j === 12) break;
          for (let h of [0.34, 0.72])
            beam([x, h, z], [x + s * 1.05, h, z], 0.061, 0x957656);
          for (let k = 0; k < 5; k++) {
            const u = x + s * k * 0.21;
            part(
              spray,
              u,
              0.29,
              z + 0.18,
              0.6,
              0.49 + 0.28 * Math.sin(j * 31 + k),
              0.56,
              k % 2 ? 0x727440 : 0x55644e,
              leafMat,
              [0.14, 2 * j + k, -0.29],
            );
          }
          if (j % 4 === 0) {
            C(x, 0.18, z + 0.56, 0.606, 0.28, 0x817673);
            C(x, 0.562, z + 0.56, 0.305, 0.551, 0x706761);
            C(x, 0.88, z + 0.56, 0.538, 0.127, 0x88776b);
            C(x, 1.08, z + 0.56, 0.374, 0.326, warm, lit);
            part(ball, x, 1.308, z + 0.56, 0.722, 0.205, 0.722, 0x787072);
            C(x, 1.449, z + 0.56, 0.155, 0.129, 0x706663);
            lamp(x, 1.091, z + 0.78, 0xff9946, 1.931, 4.5);
          }
        }
        stop(s * 10.47, z, 13.31, 0.64);
      }

    if (i >= 27 && i <= 32) {
      const z = 2 - 10.8 * i;
      for (let a of both) {
        const v = z - (a > 0 ? 2.6 : 0);
        const x = a * 3.59;
        for (let k of both) {
          const r = v + k * 3.94;
          C(x, 1.71, r, 0.115, 3.37, timber);
          C(x, 0.196, r, 0.189, 0.304, 0x63534c);
          C(x, 2.83, r, 0.148, 0.122, gold);
          stop(x, r, 0.184, 0.184);
          beam([x, 2.877, r], [x, 3.361, r - k * 0.758], 0.088, timber);
        }
        box(x, 3.372, v, 0.166, 0.169, 8.351, timber);
        for (let j = -6; j <= 6; j++)
          box(x + a * 0.389, 3.429, v + 0.603 * j, 1.09, 0.094, 0.092, timber);
        for (let j of [-1, 1]) {
          let r = v + 2.893 * j;
          C(x, 3.066, r, 0.027, 0.55, dark);
          if ((i + j + a) % 2 === 0) lantern(x, 2.774, r);
          else {
            C(x, 2.651, r, 0.284, 0.224, 0x946340);
            for (let k = 0; k < 7; k++)
              part(
                spray,
                x + 0.12 * Math.sin(k),
                2.784,
                r + 0.14 * Math.cos(k),
                0.372,
                0.429,
                1,
                k % 2 ? 0xffcea8 : 0xdb8c88,
                flowerMat,
                [k, k * 3, 1],
              );
          }
        }
      }
    }

    if (i === 21) {
      // Pair a public departure board with a maintenance recess below the bench.
      box(16.5, 3.086, -232.87, 2.78, 0.67, 0.11, dark);
      for (let a of both) {
        C(16.5 + a, 3.619, -232.87, 0.043, 0.477, 0x596363);
        sign(
          16.5,
          3.09,
          -232.87 + a * 0.063,
          "各停   23:08    23:26",
          "#141c23",
          "#ffd197",
          2.619,
          0.492,
          a > 0 ? 0 : Math.PI,
        );
      }
      box(14.189, 1.013, -229.54, 0.491, 0.27, 0.34, 0x46423b);
      for (let j = 0; j < 6; j++)
        box(14.09 + j * 0.036, 1.017, -229.723, 0.012, 0.131, 0.019, dark);
      const x = 10.78,
        v = -229.52;
      C(x, 1.012, v, 0.28, 0.458, 0x354453);
      for (let k = 0; k < 3; k++) {
        const u = x + (k - 1) * 0.072;
        C(u, 1.343, v, 0.058, 0.616, [0x734b36, 0x2d384e, 0x843e42][k]);
        tube([u, 1.62, v], [u, 1.771, v], 0.023, gold);
        for (let n = 0; n < 6; n++) {
          const tip = (a) => [
            u,
            1.77 + 0.061 * Math.sin(a),
            v + 0.059 * (1 - Math.cos(a)),
          ];
          tube(tip(n * 0.52), tip(n * 0.52 + 0.52), 0.021, gold);
        }
      }
      stop(x, v, 0.31, 0.31);
    }

    if (i === 13) {
      // Old cedar bathhouse lockers and a small tiled porch.
      const x = -3.965,
        z = -141.16;
      box(x, 0.853, z, 0.54, 1.62, 1.63, timber);
      for (let j = 0; j < 5; j++)
        for (let k = -2; k <= 2; k++) {
          const v = z + 0.306 * k,
            y = 0.26 + j * 0.297;
          box(
            x + 0.28,
            y,
            v,
            0.038,
            0.276,
            0.281,
            (k + j) % 2 ? 0xb1744f : 0x915232,
          );
          box(
            x + 0.309,
            y + 0.02,
            v + 0.073,
            0.036,
            0.092,
            0.073,
            gold,
            polished,
          );
          box(x + 0.314, y + 0.026, v - 0.041, 0.029, 0.036, 0.055, 0xdec298);
        }
      box(x, 1.732, z, 0.67, 0.12, 1.788, 0x4b3833);
      stop(x, z, 0.57, 1.65);
      for (let a of both)
        C(-4.2, 1.193, -138.4 + a * 1.62, 0.189, 2.23, timber);
      for (let j = 0; j < 5; j++)
        box(
          -4.147,
          2.094,
          -138.4 + (j - 2) * 0.582,
          0.041,
          0.872,
          0.558,
          0x2f465e,
        );
      sign(
        -4.116,
        2.115,
        -138.4,
        "ゆ",
        "#2f465e",
        "#e9d6b3",
        0.483,
        0.61,
        Math.PI / 2,
      );
    }
    if (i === 16) {
      const x = 4.386,
        z = -174.434;
      C(x, 0.441, z, 0.13, 0.775, dark);
      C(x, 0.802, z, 0.782, 0.078, timber);
      C(x, 0.089, z, 0.589, 0.096, dark);
      for (let a of both) {
        C(x, 0.29, z + a * 0.738, 0.069, 0.447, dark);
        C(x, 0.532, z + a * 0.738, 0.43, 0.065, timber);
        C(x, 0.851, z + a * 0.16, 0.184, 0.031, 0xdac2a3);
        C(x, 0.917, z + a * 0.16, 0.097, 0.122, 0xe5be95);
        C(x, 0.98, z + a * 0.16, 0.076, 0.009, 0x4e2719);
      }
      stop(x, z, 0.798, 1.91);
    }

    if (i === 5) {
      // Twin rows step up with the incline and recede into the courtyard.
      for (let a of both) {
        for (let j = 0; j < 6; j++) {
          if (j === 4) continue;
          const u = 6.54 + j * 1.89,
            h = Math.min(1.51, 0.066 + Math.max(0, u - 7.48) * 0.412);
          const x = -u,
            v = -52 + a * (j < 3 ? 3.62 : 3.974),
            y = h + 2.102;
          box(x, h + 0.153, v, 0.413, 0.326, 0.41, 0x786758);
          C(x, h + 1.07, v, 0.131, 1.85, red);
          box(x, y, v, 0.378, 0.562, 0.379, warm, lit);
          for (let k of both) {
            box(x, y + 0.31 * k, v, 0.575, 0.084, 0.573, timber);
            for (let m of both)
              box(x + k * 0.202, y, v + m * 0.201, 0.042, 0.644, 0.042, red);
            box(x, y + 0.476, v + k * 0.207, 0.86, 0.093, 0.486, dark, solid, [
              k * 0.423,
              0,
              0,
            ]);
            box(x + k * 0.193, y, v, 0.027, 0.61, 0.032, timber);
          }
          box(x, y + 0.582, v, 0.899, 0.067, 0.092, gold);
          sign(
            x + 0.21,
            y,
            v,
            "奉燈",
            "#f8c378",
            "#764023",
            0.175,
            0.44,
            Math.PI / 2,
          );
          glow(x + 0.213, y, v, 0xff9a44, 2.16, 0.46);
          if (j % 2 === 0)
            lamp(x + 0.16, y - 0.14, v - 0.22 * a, 0xffa955, 1.6, 12);
          stop(x, v, 0.39, 0.422);
        }
        for (let j = 0; j < 6; j++) {
          const u = 4.51 + j * 0.418;
          box(-u, 0.4, -52 + a * 3.95, 0.084, 0.78, 0.081, red);
          box(-u, 0.8, -52 + a * 3.95, 0.111, 0.061, 0.109, dark);
        }
        for (let y of [0.26, 0.644])
          box(-5.57, y, -52 + a * 3.95, 2.24, 0.074, 0.085, red);
        const start = [-7.59, 0, -52 + a * 4.34],
          fork = [-6.46, 3.58, -52 + a * 4.44];
        tube(start, fork, 0.244, 0x47332e, solid);
        for (let j = 0; j < 9; j++) {
          const tip = [
            -6.34 + 2.59 * Math.sin(2.33 * j),
            4.15 + 1.184 * Math.cos(2.34 * j) + j * 0.219,
            -52 + a * (4.28 - j * 0.293),
          ];
          const elbow = [
            (tip[0] + fork[0]) * 0.5,
            tip[1] - 0.73,
            (tip[2] + fork[2]) * 0.5,
          ];
          tube(fork, elbow, 0.089, timber, solid);
          tube(elbow, tip, 0.053, timber, solid);
          for (let k = 0; k < 8; k++) {
            const bud = [
              tip[0] + Math.cos(k * 3) * 0.76,
              tip[1] + Math.sin(5 * k) * 0.48,
              tip[2] + 0.73 * Math.sin(k * 2),
            ];
            tube(tip, bud, 0.018, timber, solid);
            for (let n = 0; n < 14; n++) {
              const q = k * 2.7 + n * 2.399,
                r = 0.099 + 0.019 * n,
                span = 0.086 + 0.035 * Math.sin(n + k);
              part(
                rosette,
                bud[0] + 0.134 * Math.sin(q * 3),
                bud[1] + r * Math.cos(q),
                bud[2] + r * Math.sin(q),
                span,
                span,
                span,
                0xffffff,
                blush,
                [0.43 * Math.sin(n * 3), 1.57 + 0.99 * Math.sin(n + j), q],
              );
            }
            part(spray, ...bud, 1.14, 0.862, 1, 0xffdbdf, flowerMat, [
              -0.51 * Math.cos(j),
              1.588 + 0.39 * Math.sin(k),
              k,
            ]);
            part(spray, ...bud, 1.18, 1.074, 1, 0xffdfed, flowerMat, [
              0.19 * k,
              1.57 + k * 0.78,
              j * 0.34,
            ]);
          }
        }
        lamp(-5.91, 4.33, -52 + a * 3.28, 0xffb482, 3.21, 14);
      }
      box(-5.696, 4.468, -52, 0.115, 0.903, 0.642, gold, polished);
      sign(
        -5.625,
        4.468,
        -52,
        "緋鈴社",
        "#241b1b",
        "#dda866",
        0.562,
        0.832,
        Math.PI / 2,
      );
      const knot = (t) => [-5.709, 3.54 + 0.336 * t * t, -52 + 1.895 * t];
      for (let k = -16; k < 16; k++) {
        const P = knot(k / 16);
        tube(P, knot((k + 1) / 16), 0.075, 0xa27f4f, solid);
        if (k % 4 === 0) C(P[0], P[1] - 0.121, P[2], 0.078, 0.221, 0xa37c43);
      }
    }
    if (i === 3 || i === 0) {
      // Small garden returns, warm lamps and masonry courses facing the street.
      for (let [s, v, span] of i === 0
        ? [[1, 1.34, 3.5]]
        : [[-1, -27.38, 2.38]]) {
        const x = s * 4.26;
        box(x, 0.984, v, 0.216, 1.93, span, 0xb19a7a);
        for (let j = 0; j < 3; j++)
          for (let k = -2; k <= 2; k++)
            box(
              x - s * 0.078,
              0.138 + j * 0.197,
              v + (k * span) / 5,
              0.192,
              0.182,
              span / 5 - 0.018,
              0x544e4b,
            );
        for (let a of both)
          box(x, 1.022, v + (a * span) / 2, 0.29, 2.015, 0.169, timber);
        box(x, 1.969, v, 0.49, 0.134, span + 0.32, dark);
        for (let k = -8; k <= 8; k++)
          part(
            cyl,
            x,
            2.064,
            v + (k * span) / 16,
            0.107,
            0.53,
            0.107,
            0x464249,
            solid,
            [0, 0, Math.PI / 2],
          );
        wallLamp(x - s * 0.14, 1.52, v, s);
        for (let j = 0; j < 16; j++)
          part(
            spray,
            x - s * 0.16,
            0.52 + j * 0.073,
            v + span * 0.43 + 0.132 * Math.sin(j),
            0.596,
            0.453,
            0.65,
            0x46603f,
            leafMat,
            [j * 0.4, j * 2, j],
          );
        stop(x, v, 0.429, span);
      }
    }
  };
}
