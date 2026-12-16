import * as T from "three";
const smooth = new T.SphereGeometry(0.5, 18, 12),
  cone = new T.ConeGeometry(0.5, 1, 12),
  hood = new T.CylinderGeometry(0.11, 0.54, 1, 4);
const votive = new T.ExtrudeGeometry(
  new T.Shape(
    [
      [-0.5, -0.36],
      [0.5, -0.36],
      [0.5, 0.19],
      [0, 0.42],
      [-0.5, 0.19],
    ].map((p) => new T.Vector2(...p)),
  ),
  { depth: 0.073, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 },
);
// Coordinates are distance into the shrine from the road centre, height and transverse offset.
export function makeShrine(
  {
    part,
    box,
    solid,
    lit,
    beam,
    tube,
    ball,
    cyl,
    roundBase,
    tree,
    paving,
    panel,
    shade,
    lamp,
    glow,
    block,
    spray,
    leafMat,
    wood,
    ink,
    polished,
  },
  s,
  z,
) {
  const p = (u, y, v) => [s * u, y, z + v];
  const B = (u, y, v, w, h, d, c, m = solid, rot) =>
    box(...p(u, y, v), w, h, d, c, m, rot);
  const C = (u, y, v, r, h, c, m = solid) =>
    part(roundBase, ...p(u, y, v), r, h, r, c, m);
  const O = (u, y, v, w, h, d, c, angle = 0, m = solid) =>
    part(smooth, ...p(u, y, v), w, h, d, c, m, [0, 0, s * angle]);
  const rail = (a, b, w, c, m = solid) => tube(p(...a), p(...b), w, c, m);
  const bar = (a, b, w, c, m = solid) => beam(p(...a), p(...b), w, c, m);
  const obstacle = (u, v, w, d) => block(s * u, z + v, w, d);
  const red = 0xb2321c,
    lacquer = 0xe34b21,
    black = 0x201e26,
    ridge = 0x403d47,
    brass = 0xd19c4e,
    rope = 0xc6a062;
  const stone = 0x918881,
    tile = 0x5b5553,
    cream = 0xffdd9c;

  const y = 1.51,
    deck = 2.23;
  // All traversable floors have matching heights in shrineHeight.
  B(17, 0.738, 0, 12, 1.46, 27, 0x635751);
  paving(28, s * 17, z, 12, 27, 1.472);
  paving(29, s * 6, z, 4.2, 7, 0.058);
  for (let i = 0; i < 10; i++) {
    const h = 0.064 + 0.143 * (i + 1),
      u = 7.5 + 0.35 * (i + 0.5);
    B(u, h * 0.5, 0, 0.351, h, 4.54, i % 2 ? 0x8c8581 : stone);
    B(u - 0.165, h - 0.023, 0, 0.044, 0.046, 4.58, 0xc2b5a4);
  }
  for (let i = 0; i < 13; i++)
    for (let a of [-1, 1]) {
      B(
        11.27 + i * 0.548,
        1.495,
        a * 0.83,
        0.538,
        0.06,
        1.647,
        i % 2 ? 0x92827b : 0x847d7b,
      );
    }
  function lampPost(u, h, v) {
    C(u, h + 0.09, v, 0.66, 0.18, tile);
    C(u, h + 0.62, v, 0.26, 1.04, stone);
    B(u, h + 1.14, v, 0.66, 0.129, 0.66, tile);
    B(u, h + 1.48, v, 0.384, 0.552, 0.384, cream, lit);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        B(u + a * 0.2, h + 1.48, v + b * 0.2, 0.046, 0.59, 0.046, black);
    for (let j = 0; j < 3; j++) {
      C(u, h + 0.23 + j * 0.409, v, 0.344, 0.062, stone);
      B(u, h + 1.33 + j * 0.15, v, 0.448, 0.02, 0.448, tile);
    }
    B(u, h + 1.79, v, 0.67, 0.089, 0.67, black);
    part(hood, ...p(u, h + 1.961, v), 1.03, 0.336, 1.03, ridge, solid, [
      0,
      Math.PI / 4,
      0,
    ]);
    O(u, h + 2.16, v, 0.156, 0.208, 0.156, brass);
    lamp(...p(u - 0.235, h + 1.42, v), 0xffab56, 2.61, 8.5);
    obstacle(u, v, 0.64, 0.64);
  }
  // A pair of seated stone foxes in red votive bibs.
  function fox(u, v) {
    for (const [h, w, H] of [
      [0.13, 1.12, 0.21],
      [0.275, 1.01, 0.107],
      [0.63, 0.821, 0.632],
      [0.998, 1.02, 0.142],
    ])
      B(u, h, v, w, H, w, h > 0.94 ? tile : stone);
    panel(30, s * (u - 0.413), 0.63, z + v, 0.812, 0.626, [
      0,
      (-s * Math.PI) / 2,
      0,
    ]);
    const a = Math.sign(v);
    // Cross sections narrow from a high cheek ridge to a fine, upturned muzzle.
    function sculpt(rings, across, c = stone) {
      const points = [],
        indices = [],
        n = 24;
      for (let j = 0; j < rings.length; j++) {
        const [x, h, t, dx, dz] = rings[j];
        for (let k = 0; k < n; k++) {
          const r = (2 * Math.PI * k) / n,
            ox = Math.cos(r) * dx,
            ov = Math.sin(r) * dz;
          points.push(
            ...p(
              u + x + (across ? 0 : ox),
              h + (across ? ox : 0),
              v + a * (t + ov),
            ),
          );
          if (j) {
            const m = (j - 1) * n + k,
              q = (j - 1) * n + ((k + 1) % n);
            indices.push(m, q, m + n, q, q + n, m + n);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      g.userData.unique = true;
      part(g, 0, 0, 0, 1, 1, 1, c, foxStone);
    }
    sculpt(
      [
        [0.097, 1.072, 0, 0.241, 0.19],
        [0.121, 1.24, 0, 0.281, 0.199],
        [0.083, 1.44, 0, 0.234, 0.168],
        [-0.009, 1.664, 0, 0.195, 0.144],
        [-0.094, 1.872, 0, 0.152, 0.142],
        [-0.099, 2.07, 0, 0.108, 0.103],
        [-0.125, 2.24, 0, 0.104, 0.102],
        [-0.148, 2.35, 0, 0, 0],
      ],
      false,
    );
    for (let b of [-1, 1]) {
      O(
        u + 0.168,
        1.287,
        v + b * 0.128,
        0.389,
        0.443,
        0.204,
        stone,
        0.476,
        foxStone,
      );
      sculpt(
        [
          [-0.221, 1.09, 0.098 * b, 0.052, 0.044],
          [-0.196, 1.24, 0.096 * b, 0.035, 0.033],
          [-0.181, 1.57, 0.097 * b, 0.053, 0.049],
          [-0.137, 1.74, 0.081 * b, 0.068, 0.057],
          [-0.091, 1.82, 0.08 * b, 0.026, 0.024],
        ],
        false,
      );
      O(
        u - 0.258,
        1.102,
        v + b * 0.091,
        0.166,
        0.077,
        0.103,
        stone,
        0,
        foxStone,
      );
    }
    for (let k = -1; k <= 1; k++) {
      O(u - 0.23, 1.109, v + a * 0.121 + k * 0.037, 0.141, 0.055, 0.046, stone);
      O(u - 0.23, 1.109, v - a * 0.121 + k * 0.037, 0.141, 0.055, 0.046, stone);
    }
    for (let j = 0; j < 4; j++)
      B(u - 0.244, 1.84 - j * 0.074, v, 0.042, 0.08, 0.34 - j * 0.038, red);
    O(u - 0.278, 1.714, v, 0.071, 0.103, 0.094, brass, 0, polished);
    // A brush-shaped tail curls up clear of the haunch.
    sculpt(
      [
        [0.229, 1.114, 0.063, 0.066, 0.08],
        [0.379, 1.231, 0.151, 0.103, 0.092],
        [0.464, 1.452, 0.204, 0.145, 0.137],
        [0.447, 1.663, 0.283, 0.158, 0.158],
        [0.39, 1.84, 0.346, 0.124, 0.115],
        [0.366, 2.006, 0.414, 0.067, 0.068],
        [0.404, 2.175, 0.444, 0, 0],
      ],
      false,
    );
    sculpt(
      [
        [0.076, 2.204, 0, 0.01, 0.012],
        [0.008, 2.228, 0, 0.14, 0.107],
        [-0.097, 2.24, 0, 0.179, 0.179],
        [-0.182, 2.227, 0, 0.151, 0.205],
        [-0.233, 2.225, 0, 0.106, 0.122],
        [-0.311, 2.235, 0, 0.069, 0.073],
        [-0.443, 2.31, 0, 0.04, 0.036],
        [-0.471, 2.318, 0, 0.008, 0.006],
      ],
      true,
    );
    for (let b of [-1, 1]) {
      sculpt(
        [
          [-0.092, 2.303, 0.111 * b, 0.108, 0.089],
          [-0.075, 2.418, 0.132 * b, 0.084, 0.065],
          [-0.043, 2.566, 0.169 * b, 0.046, 0.036],
          [-0.016, 2.643, 0.2 * b, 0, 0],
        ],
        false,
      );
      sculpt(
        [
          [-0.167, 2.357, 0.124 * b, 0.012, 0.061],
          [-0.141, 2.443, 0.141 * b, 0.01, 0.044],
          [-0.077, 2.579, 0.174 * b, 0, 0],
        ],
        false,
        0x483c39,
      );
      const side = a * b;
      rail(
        [u - 0.278, 2.247, v + side * 0.09],
        [u - 0.207, 2.287, v + side * 0.174],
        0.014,
        0x302a29,
      );
      rail(
        [u - 0.438, 2.295, v + side * 0.032],
        [u - 0.298, 2.193, v + side * 0.064],
        0.011,
        0x2c2124,
      );
    }
    O(u - 0.47, 2.319, v, 0.049, 0.043, 0.065, 0x211d20);
    O(u - 0.11, 1.969, v, 0.353, 0.114, 0.346, red, 0.28);
    sculpt(
      [
        [-0.261, 1.568, 0, 0.021, 0.082],
        [-0.313, 1.659, 0, 0.017, 0.168],
        [-0.288, 1.855, 0, 0.021, 0.152],
        [-0.23, 1.98, 0, 0.053, 0.116],
      ],
      false,
      0xad2116,
    );
    O(u - 0.312, 1.873, v, 0.052, 0.058, 0.054, brass);
    obstacle(u, v, 1.15, 1.12);
  }

  for (let a of [-1, 1]) {
    fox(5.19, a * 2.84);
    rail([5.96, 0.06, a * 2.117], [5.96, 4.9, a * 1.974], 0.426, lacquer);
    C(5.96, 0.177, a * 2.117, 0.712, 0.313, stone);
    C(5.96, 0.531, a * 2.1, 0.491, 0.52, ink);
    C(5.96, 4.799, a * 1.976, 0.614, 0.137, black);
    obstacle(5.96, a * 2.087, 0.57, 0.57);
    for (let k = 0; k < 10; k++) {
      const x = 7.668 + 0.35 * k,
        h = 0.143 * k + 0.323;
      B(x, h / 2, a * 2.38, 0.354, h, 0.291, tile);
    }
    for (let k = 0; k < 4; k++) {
      const u = 7.67 + k * 1.046;
      C(u, 0.59 + k * 0.429, a * 2.19, 0.067, 0.88, brass);
    }
    rail([7.5, 0.971, a * 2.19], [11, 2.407, a * 2.19], 0.066, brass);
    lampPost(7.1, 0.064, a * 2.81);
    lampPost(11.63, y, a * 2.865);
    lampPost(16.2, y, a * 3.262);
    for (let i = 0; i < 10; i++) {
      let u = 4.5 + 1.34 * i;
      B(u, 0.416, a * (4.09 + 0.083 * i), 1.33, 0.868, 0.41, tile);
      B(u, 1.167, a * (4.09 + 0.083 * i), 0.301, 0.721, 0.316, stone);
      B(u, 1.59, a * (4.09 + 0.083 * i), 1.35, 0.159, 0.387, stone);
    }
    for (let j = 0; j < 8; j++) {
      const u = 5.6 + j * 2.851,
        v =
          a *
          (j >= 2 && j <= 5 ? 9.21 + (j % 2) * 1.12 : 7.47 + (j % 3) * 1.02);
      tree(s * u, z + v, j === 2 || j === 6);
      for (let k = 0; k < 12; k++)
        part(
          spray,
          ...p(
            u + 0.7 * Math.cos(k),
            0.78 + (j >= 2 ? 1 : 0) + 0.7 * Math.sin(k),
            v - 0.7 * a,
          ),
          2.5,
          2.8,
          1,
          0x35523f,
          leafMat,
          [k, 0.71 * k, 0.4],
        );
    }
  }
  B(5.96, 4.112, 0, 0.262, 0.294, 6.15, lacquer);
  B(5.96, 4.492, 0, 0.32, 0.62, 0.397, red);
  for (let j = 0; j < 22; j++) {
    const v = (j - 10.5) * 0.34,
      h = 4.992 + 0.312 * (v / 3.74) ** 4;
    const a = (-1.248 * (v / 3.74) ** 3) / 3.74;
    for (let [dh, w, H, c] of [
      [0, 0.46, 0.335, red],
      [0.229, 0.581, 0.166, black],
    ])
      B(5.96, h + dh, v, w, H, 0.353, c, solid, [a, 0, 0]);
  }
  // Water basin, bamboo spout and tied wishes at the edge of the court.
  B(13.9, 1.83, -3.48, 1.84, 0.64, 1.06, tile);
  B(13.9, 2.163, -3.48, 1.63, 0.04, 0.89, 0x21374a, polished);
  for (let a of [-1, 1]) {
    B(13.9, 2.218, -3.48 + a * 0.497, 1.844, 0.157, 0.116, stone);
    B(13.9 + a * 0.86, 2.218, -3.48, 0.125, 0.157, 0.981, stone);
  }
  rail([13.98, y, -4.039], [13.98, 2.828, -4.039], 0.143, 0x8e8d4c);
  rail([13.98, 2.753, -4.08], [13.98, 2.651, -3.45], 0.084, rope);
  rail([13.98, 2.617, -3.45], [13.98, 2.173, -3.45], 0.011, 0x8fb0d9, lit);
  // Hishaku rest, cedar pavilion and a stone curb at the purification basin.
  for (let a of [-1, 1]) {
    for (let b of [-1, 1]) {
      const X = 13.9 + a * 1.09,
        V = -3.48 + b * 0.685;
      B(X, 2.64, V, 0.127, 2.26, 0.125, wood);
      B(X, 1.668, V, 0.225, 0.309, 0.219, stone);
      obstacle(X, V, 0.14, 0.14);
      bar([X, 3.26, V], [X - a * 0.42, 3.704, V], 0.083, wood);
    }
    B(13.9, 3.75, -3.48 + a * 0.69, 2.78, 0.132, 0.149, wood);
    B(13.9, 3.979, -3.48 + a * 0.52, 2.89, 0.135, 1.148, ridge, solid, [
      a * 0.35,
      0,
      0,
    ]);
    for (let k = -7; k <= 7; k++)
      rail(
        [13.9 + k * 0.19, 4.216, -3.48],
        [13.9 + k * 0.19, 3.834, -3.48 + a * 1.052],
        0.067,
        tile,
      );
    rail(
      [13.9 + a * 0.48, 2.337, -3.863],
      [13.9 + a * 0.48, 2.308, -2.788],
      0.024,
      rope,
    );
    C(13.9 + a * 0.48, 2.36, -3.76, 0.169, 0.114, rope);
    C(13.9 + a * 0.48, 2.418, -3.76, 0.145, 0.008, wood);
  }
  obstacle(13.9, -3.48, 1.84, 1.06);
  for (let a of [-1, 1])
    B(13.9 + a * 1.1, 2.52, 3.73, 0.124, 2.12, 0.143, wood);
  B(13.9, 3.608, 3.73, 2.67, 0.132, 0.654, black);
  for (let j = 0; j < 2; j++) {
    const y = 2.574 + j * 0.604;
    rail([12.83, y + 0.221, 3.73], [14.98, y + 0.221, 3.73], 0.024, rope);
    for (let i = -2; i <= 2; i++) {
      const u = 13.9 + i * 0.417,
        h = y + 0.024 * Math.sin(i * 7 + j);
      const special = i === 0 && j === 1,
        span = special ? 0.387 : 0.293;
      part(
        votive,
        ...p(u, h, 3.677),
        span,
        span,
        span,
        i === 0 ? 0xe7bd83 : i % 2 ? 0xa96b44 : 0xc78b51,
        solid,
        [0, 0, 0.048 * Math.sin(i + j)],
      );
      for (let a of [-1, 1]) {
        bar(
          [u, h + 0.081, 3.705],
          [u + a * 0.058, y + 0.224, 3.73],
          0.013,
          special ? red : rope,
        );
        bar(
          [u + a * 0.153, h - 0.081, 3.71],
          [u + a * 0.153, h + 0.086, 3.71],
          0.009,
          brass,
        );
      }
      O(u, h + 0.068, 3.666, 0.033, 0.033, 0.02, black);
      if (special)
        for (let t = 0; t < 5; t++)
          O(
            u + 0.041 * Math.cos(t * 1.257),
            h - 0.026 + 0.041 * Math.sin(t * 1.257),
            3.661,
            0.042,
            0.042,
            0.009,
            red,
          );
    }
  }
  B(13.9, 3.485, 3.61, 2.02, 0.033, 0.043, 0xffcf88, lit);
  lamp(...p(13.92, 3.4, 3.24), 0xffb66b, 1.1, 2.04);
  obstacle(13.9, 3.73, 2.3, 0.35);
  B(16.84, 2.805, 3.33, 1.14, 1.067, 0.132, wood);
  for (let a of [-1, 1]) {
    B(16.84 + a * 0.492, 2.11, 3.33, 0.096, 1.19, 0.09, wood);
    B(16.84 + a * 0.244, 2.791, 3.253, 0.439, 0.772, 0.026, cream);
    for (let n = 0; n < 5; n++)
      B(16.84 + a * 0.244, 3.019 - n * 0.087, 3.231, 0.302, 0.022, 0.026, tile);
  }
  B(16.84, 3.386, 3.33, 1.32, 0.116, 0.53, tile);
  obstacle(16.84, 3.33, 1.135, 0.27);
  // Open worship hall. Lower swept eaves extend past the veranda.
  for (let i = 0; i < 4; i++) {
    const h = 1.53 + 0.175 * (i + 1);
    B(18.22 + i * 0.323, (h + y) / 2, 0, 0.329, h - y, 3.52, stone);
  }
  B(22.879, 1.848, 0, 7.016, 0.712, 10.69, 0x51312b);
  for (let k = 0; k < 32; k++)
    B(
      22.88,
      deck - 0.042,
      (k - 15.5) * 0.331,
      7.02,
      0.084,
      0.32,
      k % 3 ? 0x894b31 : 0x764026,
    );
  for (let a of [-1, 1]) {
    B(23.4, 4.19, a * 4.96, 6.22, 3.94, 0.143, red);
    B(20.1, 3.87, a * 3.46, 0.142, 3.28, 2.72, 0x9d3120);
    for (let i = 0; i < 11; i++)
      B(19.99, 3.955, a * (2.32 + 0.235 * i), 0.122, 2.38, 0.077, 0x541f1c);
    for (let u of [19.94, 22.4, 25.49])
      for (let v of [2, 4.72]) {
        C(u, 4.158, a * v, 0.373, 3.96, lacquer);
        for (let h of [2.316, 5.718]) C(u, h, a * v, 0.433, 0.143, brass);
        for (let k = 0; k < 3; k++)
          B(
            u,
            5.907 + 0.198 * k,
            a * v,
            0.605 + 0.252 * k,
            0.213,
            0.556 + k * 0.302,
            red,
          );
      }
    for (let h of [2.45, 2.985, 3.22])
      B(19.51, h, a * 3.54, 0.111, 0.089, 3.38, red);
    for (let k = 0; k < 10; k++)
      B(19.51, 2.694, a * (1.931 + 0.35 * k), 0.068, 0.93, 0.068, lacquer);
    obstacle(19.67, 3.5 * a, 0.88, 3.67);
  }
  B(22.61, 6.382, 0, 7.296, 0.187, 10.29, 0x622520);
  B(19.811, 5.715, 0, 0.433, 0.297, 10.41, lacquer);
  for (let j = -15; j <= 15; j++) {
    B(19.9, 6.24, j * 0.342, 1.12, 0.171, 0.177, lacquer);
    B(19.32, 6.24, j * 0.342, 0.065, 0.146, 0.152, cream);
  }
  // Parametric roof. Both ridgeline tips turn up, with a second gable over the entrance.
  function roof(u, h, w, d, rise, front) {
    const nx = 32,
      nz = 48,
      pts = [],
      ind = [];
    const at = (f, v) => {
      const slope = front ? Math.abs(v) : Math.abs(f);
      const lift =
        rise * (1 - slope) ** 1.57 +
        0.44 * Math.abs(v) ** 4 +
        0.23 * Math.abs(f) ** 4;
      return p(u + f * d, h + lift, v * w);
    };
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const n = i * (nz + 1) + j;
        pts.push(...at((i / nx) * 2 - 1, (j / nz) * 2 - 1));
        if (i < nx && j < nz)
          ind.push(n, n + 1, n + nz + 1, n + 1, n + nz + 2, n + nz + 1);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.setIndex(ind);
    geo.computeVertexNormals();
    part(geo, 0, 0, 0, 1, 1, 1, 0x383746, roofMat);
    geo.userData.unique = true;
    // Lay the tile rolls on the curved roof rather than approximating a flat slope.
    const N = front ? 26 : 48;
    for (let j = 0; j <= N; j++) {
      const t = (j * 2) / N - 1;
      const atR = (r) => (front ? at(t, r) : at(r, t));
      for (let k = 0; k < 12; k++)
        tube(atR(k / 6 - 1), atR((k + 1) / 6 - 1), 0.082, j % 2 ? ridge : tile);
      for (let a of [-1, 1]) {
        const q = atR(a);
        part(
          cyl,
          ...q,
          0.13,
          0.129,
          0.13,
          brass,
          polished,
          front ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2],
        );
      }
    }
    for (let edge of [-1, 1]) {
      for (let j = 0; j < nz; j++) {
        const v = (j / nz) * 2 - 1,
          b = 2 / nz;
        for (let k = 0; k < 3; k++) {
          const a = at(edge, v),
            c = at(edge, v + b);
          a[1] -= k * 0.14;
          c[1] -= k * 0.14;
          beam(a, c, 0.17, k === 0 ? black : k === 1 ? red : 0x853024);
        }
      }
    }
    for (let j = 0; j < 32; j++) {
      const f = j / 16 - 1;
      beam(
        at(front ? f : 0, front ? 0 : f),
        at(front ? f + 0.0625 : 0, front ? 0 : f + 0.0625),
        0.23,
        ridge,
      );
    }
  }
  roof(22.8, 6.81, 6.58, 4.97, 2.6, false);
  roof(20.9, 6.52, 3.67, 3.74, 2.093, true);
  for (let i = -17; i <= 17; i++) {
    const h = 0.38 + 1.95 * (1 - Math.abs(i) / 18) ** 1.6;
    B(17.38, 6.372 + h / 2, i * 0.193, 0.164, h, 0.2, red);
  }
  for (let v of [-2.71, 2.71]) {
    C(17.91, 3.99, v, 0.286, 4.993, red);
    B(17.91, 6.22, v, 0.721, 0.238, 0.724, lacquer);
    for (let k = 0; k < 3; k++) {
      B(
        17.91,
        5.71 + k * 0.18,
        v,
        0.44 + 0.23 * k,
        0.131,
        0.54 + 0.36 * k,
        k === 1 ? cream : red,
      );
      for (let a of [-1, 1])
        B(
          17.765,
          5.74 + k * 0.18,
          v + a * (0.221 + 0.154 * k),
          0.31,
          0.211,
          0.181,
          brass,
        );
    }
    C(17.91, 1.66, v, 0.473, 0.28, stone);
    obstacle(17.91, v, 0.37, 0.37);
  }
  B(17.91, 6.025, 0, 0.381, 0.245, 6.81, red);
  for (let i = 0; i < 36; i++) {
    const v = i * 0.15 - 2.7;
    const ropeY = (b) => 5.142 + 0.579 * (b / 2.7) ** 2;
    rail(
      [17.798, ropeY(v), v],
      [17.798, ropeY(v + 0.155), v + 0.155],
      0.148,
      rope,
    );
    if (i % 6 === 3) {
      for (let l = 0; l < 4; l++)
        B(
          17.794,
          ropeY(v) - 0.113 - 0.119 * l,
          v + (l % 2) * 0.085,
          0.026,
          0.172,
          0.134,
          0xe7d8b6,
          solid,
          [l % 2 ? 0.51 : -0.38, 0, 0],
        );
    }
  }
  // Gilded screen and offering table are visible from inside the hall.
  B(25.82, 4.136, 0, 0.174, 4.094, 9.858, wood);
  for (let j = -4; j <= 4; j++) {
    B(25.677, 4.149, j * 1.023, 0.079, 3.548, 0.943, 0xbc8a47);
    B(25.59, 4.17, j * 1.023 + 0.442, 0.082, 3.59, 0.039, 0x5b2b1d);
  }

  for (let [u, r, c] of [
    [25.34, 1.59, 0xcb9747],
    [25.3, 1.396, 0xecd191],
    [25.26, 1.23, 0x393344],
  ]) {
    part(roundBase, ...p(u, 4.48, 0), r, 0.083, r, c, polished, [
      0,
      0,
      Math.PI / 2,
    ]);
  }
  B(24.8, 2.77, 0, 1.212, 1.071, 4.45, red);
  B(24.8, 3.351, 0, 1.39, 0.123, 4.76, black);
  for (let a of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      let v = a * (2.74 + 0.42 * k);
      B(25.29, 4.11, v, 0.164, 3.45, 0.247, 0x62271d);
      for (let h of [2.67, 5.44]) B(25.173, h, v, 0.143, 0.119, 0.248, brass);
    }
    for (let u of [19.95, 22.4, 25.49]) obstacle(u, 2 * a, 0.4, 0.4);
    C(24.71, 3.55, a * 2.05, 0.24, 0.36, cream);
    for (let k = 0; k < 11; k++)
      part(
        spray,
        ...p(
          24.73 + 0.08 * Math.sin(k * 4),
          3.902 + k * 0.04,
          a * (2 + 0.092 * Math.cos(k)),
        ),
        0.436,
        0.552,
        1,
        0x365343,
        leafMat,
        [k, 1.57, k * 0.34],
      );
  }
  for (let k = 0; k < 17; k++)
    B(22.5, 6.252, (k - 8) * 0.57, 6.5, 0.13, 0.09, wood);
  for (let v of [-1.74, -0.94, 0.94, 1.74]) {
    C(24.718, 3.685, v, 0.091, 0.536, cream);
    O(24.718, 4.021, v, 0.065, 0.169, 0.065, 0xffcc67, 0, lit);
    glow(...p(24.665, 4.02, v), 0xffa344, 0.91, 0.55);
  }
  for (let a of [-1, 1]) {
    for (let u of [18.72, 21.74, 24]) {
      const v = 1.51 * a;
      C(u, 5.733, v, 0.026, 0.99, black);
      O(u, 5.112, v, 0.503, 0.692, 0.503, 0xffcb71, 0, lit);
      for (let h of [4.771, 5.46]) C(u, h, v, 0.219, 0.079, ink);
      lamp(...p(u - 0.277, 5.028, v), 0xffad65, 1.88, 6.3);
    }
  }
  B(23.389, 2.681, 0, 0.832, 0.889, 2.473, 0x794627);
  for (let k = -6; k <= 6; k++)
    B(23.389, 3.151, k * 0.184, 0.945, 0.088, 0.102, 0xb88049);
  B(23.389, 2.961, 0, 0.921, 0.084, 2.617, brass);
  obstacle(23.389, 0, 0.963, 2.615);
}
const roofMat = new T.MeshLambertMaterial({ side: T.DoubleSide });

const foxStone = new T.MeshLambertMaterial({ side: T.DoubleSide });
foxStone.onBeforeCompile = (program) => {
  program.vertexShader =
    "varying vec3 stonePoint;\n" +
    program.vertexShader.replace(
      "#include <project_vertex>",
      "stonePoint=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>",
    );
  program.fragmentShader =
    "varying vec3 stonePoint;\n" +
    program.fragmentShader.replace(
      "#include <color_fragment>",
      `
#include <color_fragment>
vec3 v=floor(stonePoint*260.);
float h=fract(sin(dot(mod(v,127.),vec3(17.71,1.27,6.53)))*5478.91);
diffuseColor.rgb*=(.69+.56*h)*(.64+.35*smoothstep(1.,2.4,stonePoint.y));
`,
    );
};
