import * as T from "three";
const observatory = new T.CylinderGeometry(0.5, 0.39, 1, 32, 1, true);
const skirt = new T.CylinderGeometry(0.5, 0.35, 1, 32);
const disk = new T.CylinderGeometry(0.5, 0.5, 1, 32);
export function civic(
  { part, box, beam, lit, solid, polished, glass },
  s,
  z,
  x,
  base,
  h,
  type,
  i,
) {
  const p = (u, y, v) => [s * (x + u), base + y, z + s * v];
  const B = (u, y, v, d, H, w, c, m = solid, r) =>
    box(...p(u, y, v), d, H, w, c, m, r);
  const line = (a, b, w, c, m = polished) => beam(p(...a), p(...b), w, c, m);
  const C = (u, y, v, d, H, c, m = polished, g = disk) =>
    part(g, ...p(u, y, v), d, H, d, c, m);
  const wall = (u, y, v, w, H) =>
    glass.wall(...p(u, y, v), w, H, (-s * Math.PI) / 2);
  const ivory = 0xb9b9af,
    steel = 0x596774,
    slate = 0x344055,
    ink = 0x1e2335,
    bronze = 0x987252,
    amber = 0xffce8f,
    ice = 0x9cdbe4;
  const H = h - base;
  const block = (u, y, v, d, height, w, c) => {
    B(u + d / 2, y + height / 2, v, d, height, w, c);
    wall(u - 0.022, y + height / 2, v, w - 0.12, height - 0.14);
    for (let a of [-1, 1])
      glass.wall(
        ...p(u + d / 2, y + height / 2, v + a * (w / 2 + 0.021)),
        d - 0.14,
        height - 0.14,
        a * s === 1 ? 0 : Math.PI,
      );
  };
  B(5.48, 0.101, 0, 11.49, 0.207, 10.39, slate);
  if (type === 0 && i === 39 && s < 0) {
    // A through opening above the public lobby frames a slice of the night sky.
    const crown = H * 0.68,
      pearl = 0xe7ddca;
    for (let a of [-1, 1]) {
      block(0, 0, a * 3.59, 8.68, crown, 2.99, ink);
      B(4.31, H / 2, a * 5.08, 9.12, H, 0.23, ivory);
      // The river approach sees the outer return long before the public facade.
      glass.wall(
        ...p(4.31, H * 0.5, a * 5.214),
        8.56,
        H - 0.55,
        a * s > 0 ? 0 : Math.PI,
      );
      for (let k = 0; k <= 8; k++) {
        const u = 0.05 + 1.065 * k;
        B(u, H / 2, a * 5.26, 0.095, H - 0.23, 0.156, steel, polished);
        if (k % 4 === 0) B(u, H / 2, a * 5.361, 0.116, H - 0.11, 0.175, ivory);
      }
      for (let j = 1; j < 5; j++)
        B(4.31, (H * j) / 5, a * 5.278, 8.68, 0.105, 0.19, steel, polished);
      for (let j of [-1, 1]) {
        line(
          [4.31 + j * 4.21, 0.17, a * 5.38],
          [4.31 + j * 2.11, H * 0.98, a * 5.38],
          0.168,
          ivory,
        );
        B(4.31 + j * 3.69, H * 0.985, a * 5.38, 1.92, 0.07, 0.17, amber, lit);
      }
      B(-0.26, H / 2, a * 5.03, 0.12, H, 0.059, ice, lit);
      B(3.82, crown * 0.5, a * 2.12, 9.69, crown, 0.38, pearl);
      B(-1.04, crown * 0.5, a * 2.06, 0.095, crown, 0.088, 0xffebc7, lit);
      for (let j = 0; j < 5; j++) {
        const u = -2.7 + j * 0.625,
          y = j * 1.947;
        B(u + 1.36, y + 0.13, a * 4.376, 2.86, 0.25, 1.36, ivory);
        B(u - 0.084, y + 0.06, a * 4.376, 0.041, 0.053, 1.32, amber, lit);
      }
      line([-2.76, 0, a * 4.97], [0.49, 10.18, a * 4.97], 0.25, ivory);
      for (let v of [2.12, 4.96])
        B(-0.55, -base / 2, a * v, 0.87, base, 0.39, ivory);
    }
    block(0, crown, 0, 8.68, H - crown, 10.02, ink);
    B(3.82, crown, 0, 9.69, 0.45, 4.64, pearl);
    B(-1.04, crown - 0.12, 0, 0.095, 0.09, 4.23, 0xffebc7, lit);
    B(4.31, H, 0, 9.12, 0.27, 10.32, ivory);
    for (let k = -6; k <= 6; k++)
      B(-0.126, H * 0.84, k * 0.76, 0.16, H * 0.31, 0.067, steel);
    for (let k = 0; k < 6; k++)
      B(0.35 + k * 1.51, crown - 0.25, 0, 0.044, 0.04, 3.71, amber, lit);
  } else if (type === 0) {
    // A recessed atrium sits between two travertine wings.
    const cut = H * 0.71;
    block(2.18, 0, 0, 8.74, H, 5.15, ink);
    for (let a of [-1, 1]) {
      B(5.53, cut / 2, a * 3.81, 10.68, cut, 2.59, ivory);
      for (let k = 0; k < 4; k++)
        B(
          0.129,
          cut * 0.5,
          a * (2.75 + k * 0.64),
          0.37,
          cut - 0.09,
          0.16,
          bronze,
          polished,
        );
      for (let k = 0; k < 6; k++)
        B(1 + k * 1.79, cut * 0.5, a * 5.14, 0.31, cut, 0.091, steel);
      B(5.4, cut, a * 3.8, 11, 0.37, 2.77, ivory);
      if (base < 4)
        for (let v of [2.92, 4.17]) {
          C(-0.29, 0.29, a * v, 0.37, 6.87, ivory);
          for (let y of [-2.84, 3.39]) C(-0.29, y, a * v, 0.53, 0.19, bronze);
        }
    }
    for (let j = -2; j <= 2; j++)
      B(1.91, H / 2, j * 0.85, 0.22, H, 0.11, ivory);
    B(5.03, 3.76, 0, 12.3, 0.46, 10.471, ivory);
    B(-1.13, 3.63, 0, 0.096, 0.041, 10.23, amber, lit);
    B(6.46, H, 0, 9.78, 0.44, 6.45, ivory);
  } else if (type === 1) {
    // Individually capped archive stacks. Narrow glazed slots reveal a service spine.
    block(3.1, 0, 0, 7.83, H * 0.89, 9.8, ink);
    for (let j = -2; j <= 2; j++) {
      const tall = H * (0.83 + 0.17 * Math.cos(j * 0.83 + i)),
        u = 0.5 + Math.abs(j) * 0.51;
      B(
        4.88 + u * 0.5,
        tall / 2,
        j * 2,
        9.76 - u,
        tall,
        1.67,
        j % 2 ? steel : 0x80756b,
      );
      B(u - 0.15, tall / 2, j * 2, 0.35, tall, 1.18, slate);
      for (let k = 0; k < tall - 1; k += 2.42) {
        B(u - 0.342, k + 0.67, j * 2, 0.04, 0.74, 0.94, ink);
        B(
          u - 0.378,
          k + 0.49,
          j * 2,
          0.045,
          0.056,
          0.67,
          ((k + i + j) | 0) % 3 ? 0x788b98 : amber,
          lit,
        );
      }
      B(5, tall, j * 2, 9.91, 0.231, 1.836, bronze);
    }
  } else if (type === 2) {
    // Flared observation drum and offset service lift.
    const y = H - 4.1;
    if (i === 41 || i === 50 || i === 54) {
      for (let a of [-1, 1]) {
        const rise = y * (i === 50 ? 0.94 : 0.61);
        B(6.18, rise / 2, a * 4.148, 5.51, rise, 1.625, slate);
        for (let j = 0; j < 5; j++)
          B(
            3.331,
            rise * 0.5,
            a * (3.56 + j * 0.276),
            0.336,
            rise,
            0.089,
            bronze,
            polished,
          );
        line([3.37, rise, a * 4.14], [5.26, y, a * 2.22], 0.357, ivory);
      }
    }
    B(8.6, y / 2, -1.85, 3.25, y, 4.45, steel);
    C(5.12, y / 2, 0, 5.36, y, slate);
    for (let a of [-1, 1]) {
      line([0.6, 0, a * 4.45], [3.77, y * 0.64, a * 1.87], 0.73, ivory);
      line([0.61, 0, a * 4.04], [3.82, y * 0.64, a * 1.48], 0.109, bronze);
    }
    C(5.12, y - 0.66, 0, 8.16, 2.21, steel, polished, skirt);
    C(5.12, y + 0.39, 0, 8.65, 0.21, ice, lit);
    C(5.12, y + 1.86, 0, 10.06, 2.73, 0xffffff, glass.round, observatory);
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12;
      line(
        [5.12 + 4 * Math.cos(a), y + 0.45, 4 * Math.sin(a)],
        [5.12 + 5.06 * Math.cos(a), y + 3.23, 5.06 * Math.sin(a)],
        0.109,
        steel,
      );
    }
    C(5.12, y + 3.36, 0, 10.31, 0.343, ivory);
    C(5.12, y + 3.85, 0, 7.79, 0.75, slate);
    for (let k = -1; k <= 1; k++)
      C(5.12, H + 1.44, k * 1.64, 0.119, k ? 3.48 : 6.4, steel);
    C(5.12, H + 4.69, 0, 0.182, 0.18, 0xff7658, lit);
  } else if (type === 3) {
    // A sawtooth roof, north lights, perimeter truss and pipe gallery.
    const e = H - 1.98;
    B(10, e / 2, 0, 1.72, e, 10, steel);
    for (let a of [-1, 1]) B(5.3, e / 2, a * 5, 10.65, e, 0.19, steel);
    wall(0.55, e / 2, 0, 9.84, e - 0.21);
    for (let j = -3; j <= 3; j++)
      B(0.31, e / 2, j * 1.57, 0.39, e, 0.169, slate);
    for (let j = 0; j < 3; j++) {
      const u = j * 3.65;
      B(u + 1.8, e + 0.86, 0, 4.13, 0.21, 10.4, steel, polished, [
        0,
        0,
        s * 0.466,
      ]);
      B(u + 3.56, e + 0.79, 0, 0.145, 1.82, 10.17, 0x628795, lit);
      for (let a of [-1, 1])
        line([u, e, a * 5.17], [u + 3.56, e + 1.8, a * 5.17], 0.15, ivory);
    }
    for (let a of [-1, 1]) {
      line(
        [-0.15, e - 0.51 + a * 0.64, -4.95],
        [-0.15, e - 0.51 + a * 0.64, 4.95],
        0.128,
        bronze,
      );
      C(0.43, H * 0.52, a * 4.52, 0.418, H, steel);
    }
    for (let j = -4; j < 4; j++)
      line(
        [-0.15, e - 0.51 + (-1) ** j * 0.64, j * 1.22],
        [-0.15, e - 0.51 - (-1) ** j * 0.64, (j + 1) * 1.22],
        0.072,
        ivory,
      );
  } else {
    const n = Math.ceil(H / 4.24),
      dy = H / n;
    B(6.4, H / 2, 0, 9.17, H, 9.53, ink);
    for (let j = 0; j < n; j++) {
      const y = dy * (j + 0.5),
        u =
          i === 48
            ? 0.33 + j * 0.273
            : i === 55
              ? 0.71 + 0.66 * Math.cos(j * 0.87)
              : j % 2
                ? 0.614
                : 1.028;
      for (let a of [-1, 1]) {
        B(u + 0.71, y, a * 2.78, 1.8, dy - 0.37, 4.26, steel, polished);
        for (let k = -4; k <= 4; k++)
          B(
            u - 0.24,
            y + dy * k * 0.087,
            a * 2.78,
            0.26,
            0.139,
            3.87,
            ink,
            polished,
          );
        B(u - 0.25, y, a * 0.789, 0.09, dy - 0.61, 0.048, ice, lit);
        for (let k = 0; k < 6; k++)
          B(2.46 + k * 1.45, y, a * 4.88, 1.32, dy - 0.39, 0.58, slate);
      }
    }
    for (let a of [-1, 1]) {
      C(1.44, H / 2, a * 0.34, 0.395, H, bronze);
      for (let k = 0; k < 3; k++) {
        C(2.2 + k * 3.34, H + 0.65, a * 2.4, 2.61, 1.35, steel);
        C(2.2 + k * 3.34, H + 1.34, a * 2.4, 2.12, 0.038, ink);
      }
    }
  }
}
