import * as T from "three";
import { CABIN, ENTRY, HALF_DOOR } from "./boarding.mjs";

export function terminal({
  assembly,
  box,
  beam,
  part,
  lit,
  polished,
  roundBase,
  glow,
  texture,
}) {
  const z = -CABIN,
    front = -ENTRY,
    tau = Math.PI * 2;
  const navy = 0x172135,
    steel = 0x546982,
    silver = 0xb2bec7,
    copper = 0xbf8656,
    pearl = 0xffdaa0,
    cyan = 0x83edff;
  const pane = new T.MeshPhongMaterial({
    color: 0x678fab,
    specular: 0xd8faff,
    transparent: true,
    opacity: 0.145,
    depthWrite: false,
    shininess: 66,
  });
  const plane = new T.PlaneGeometry();
  const screen = new T.MeshBasicMaterial({
    map: texture(512, 768, (c) => {
      c.fillStyle = "#091528";
      c.fillRect(0, 0, 512, 768);
      c.strokeStyle = "#5bbbce";
      c.lineWidth = 2;
      for (let i = 0; i < 80; i++) {
        const a = (i * Math.PI) / 40;
        const r = i % 5 ? 168 : 155;
        c.beginPath();
        c.moveTo(256 + r * Math.sin(a), 337 + r * Math.cos(a));
        c.lineTo(256 + 175 * Math.sin(a), 337 + 175 * Math.cos(a));
        c.stroke();
      }
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.ellipse(256, 337, 134, 34 + i * 14, -0.64 + i * 0.35, 0, tau);
        c.stroke();
      }
      c.fillStyle = "#ffce88";
      c.beginPath();
      c.arc(256, 337, 19, 0, tau);
      c.fill();
      c.fillStyle = "#b7f3ff";
      c.textAlign = "center";
      c.font = "32px monospace";
      c.fillText("O R B I T   /   01", 256, 88);
      c.font = "bold 40px sans-serif";
      c.fillText("地 上 口", 256, 634);
      c.font = "23px monospace";
      c.fillText("STANDBY   •   0000 M", 256, 697);
    }),
  });
  const pt = (a, r, y) => [Math.sin(a) * r, y, z + Math.cos(a) * r];
  const radial = (a, r, y, w, h, d, color, mat = polished) =>
    box(...pt(a, r, y), w, h, d, color, mat, [0, a, 0]);
  // Hollow annuli leave a direct view up the well, even from inside.
  const rings = new Map();
  function belt(r, w, y, h, color, mat = polished) {
    const f = (r - w) / r;
    if (!rings.has(f)) {
      const rim = new T.Shape();
      rim.absarc(0, 0, 1, 0, tau, false);
      const hole = new T.Path();
      hole.absarc(0, 0, f, 0, tau, true);
      rim.holes.push(hole);
      rings.set(
        f,
        new T.ExtrudeGeometry(rim, {
          depth: 1,
          bevelEnabled: false,
          curveSegments: 64,
        }),
      );
    }
    const g = rings.get(f);
    part(g, 0, y, z, r, r, h, color, mat, [-Math.PI / 2, 0, 0]);
  }
  const base = assembly(() => {
    for (const [r, w, y, h, col] of [
      [13.5, 7.8, 6.7, 0.38, navy],
      [13.54, 7.83, 7.08, 0.065, cyan],
      [13.4, 7.7, 7.15, 1.19, steel],
      [13.6, 7.9, 8.34, 0.16, silver],
      [12.4, 6.7, 8.5, 0.46, navy],
      [11.7, 6, 8.97, 0.08, pearl],
      [10.4, 4.7, 9.05, 0.72, steel],
      [8.95, 3.25, 9.77, 0.21, copper],
      [5.72, 2.92, 4.34, 0.56, navy],
      [5.74, 2.92, 4.9, 0.1, silver],
      [5.75, 1.47, 5, 0.97, steel],
      [5.8, 1.36, 5.97, 0.075, pearl],
      [5.78, 1.07, 6.05, 0.66, navy],
      [4.86, 1.78, 4.26, 0.08, steel],
      [4.44, 0.045, 4.21, 0.08, pearl],
      [3.09, 0.11, 4.18, 0.1, cyan],
      [2.92, 0.065, 4.2, 0.09, copper],
    ])
      belt(r, w, y, h, col, col === cyan || col === pearl ? lit : polished);
    for (let j = 0; j < 72; j++) {
      const a = (j * tau) / 72;
      radial(a, 13.43, 7.74, 1.09, 1.04, 0.17, j % 3 ? navy : silver);
      radial(a, 13.53, 7.75, 0.77, 0.12, 0.05, j % 3 ? cyan : pearl, lit);
      if (j % 2 === 0) {
        radial(a, 9.44, 6.53, 0.23, 0.36, 7.4, steel);
        radial(a, 10.24, 6.342, 0.065, 0.02, 4.65, j % 6 ? cyan : pearl, lit);
        radial(
          a,
          3.76,
          4.19,
          0.05,
          0.082,
          1.2,
          j % 6 ? navy : pearl,
          j % 6 ? polished : lit,
        );
      }
      if (j % 6 === 0)
        beam(pt(a, 5.46, 4.81), pt(a, 9.84, 6.65), 0.49, steel, polished);
    }
    // Steel ribs, laminated panorama glass, handrail and skirting.
    for (let j = 2; j <= 21; j++) {
      const a = ((j + 0.5) * tau) / 24;
      radial(a, 5.08, 2.18, 1.343, 4.31, 0.06, 0xcedfea, pane);
      radial(a, 5.05, 0.32, 1.348, 0.53, 0.32, navy);
      radial(a, 4.872, 0.506, 1.29, 0.033, 0.046, cyan, lit);
      radial(a, 5.047, 4.04, 1.35, 0.49, 0.38, navy);
      radial(a, 4.84, 3.8, 1.24, 0.043, 0.1, pearl, lit);
      radial(a, 4.734, 1.03, 1.25, 0.066, 0.079, copper);
      const b = (j * tau) / 24;
      radial(b, 5.05, 2.16, 0.115, 4.3, 0.24, silver);
      radial(b, 4.914, 2.16, 0.048, 4.23, 0.055, navy);
      radial(b, 4.87, 1, 0.047, 0.071, 0.36, steel);
      if (j % 4 === 2) {
        radial(b, 5.38, 3.34, 0.5, 6.61, 0.57, steel);
        radial(b, 4.86, 2.22, 0.033, 2.82, 0.07, cyan, lit);
      }
    }
    part(roundBase, 0, 0.04, z, 10.54, 0.154, 10.54, navy, polished);
    for (const [r, col, w] of [
      [4.47, cyan, 0.03],
      [4.25, steel, 0.17],
      [2.73, copper, 0.045],
      [2.51, pearl, 0.018],
      [1.1, steel, 0.16],
      [0.88, cyan, 0.04],
    ])
      belt(
        r,
        w,
        0.117,
        0.006,
        col,
        col === cyan || col === pearl ? lit : polished,
      );
    for (let j = 0; j < 48; j++)
      radial(
        (tau * j) / 48,
        2.25,
        0.125,
        0.022,
        0.005,
        j % 4 ? 0.13 : 0.34,
        j % 4 ? steel : pearl,
        j % 4 ? polished : lit,
      );
    box(0, 0.061, front + 0.39, 3.82, 0.154, 2.26, steel, polished);
    for (let k = 0; k < 10; k++)
      box(0, 0.141, front + 0.12 * k, 3.6, 0.009, 0.043, navy);
    for (let s of [-1, 1]) {
      // Bearing housings and gold slip joints.
      for (let k = 0; k < 5; k++) {
        const f = 0.09 + k * 0.188;
        box(
          s * (6.23 + 2.58 * f),
          6.73 * f,
          front + 0.25 + 0.32 * f,
          1.32,
          0.173,
          1.36,
          k % 2 ? navy : copper,
          polished,
          [0, 0, -s * 0.366],
        );
      }
      box(s * 8.76, 6.48, front + 0.57, 1.97, 0.47, 1.92, steel, polished);
      box(s * 6.28, 0.32, front + 0.25, 1.77, 0.615, 1.69, steel, polished);
      for (let k = -2; k <= 2; k++)
        box(
          s * 6.28 + k * 0.292,
          0.35,
          front + 1.12,
          0.053,
          0.356,
          0.044,
          copper,
          polished,
        );
      // Two buttresses cradle the circular transfer deck.
      beam(
        [s * 6.23, 0, front + 0.25],
        [s * 8.81, 6.73, front + 0.57],
        1.12,
        silver,
        polished,
      );
      beam(
        [s * 6.19, 0.25, front + 0.87],
        [s * 8.55, 6.27, front + 1.21],
        0.094,
        pearl,
        lit,
      );
      box(s * 4.26, 2.15, front - 0.48, 4.74, 4.31, 0.56, navy, polished);
      box(s * 4.78, 2.14, front - 0.13, 3.62, 4.2, 0.22, steel, polished);
      for (let k = 0; k < 16; k++) {
        const x = s * (3.08 + k * 0.2);
        box(x, 2.21, front + 0.027, 0.11, 3.92, 0.18, navy, polished);
        if (k % 4 === 0)
          box(x, 2.17, front + 0.128, 0.038, 2.8, 0.056, cyan, lit);
      }
      box(s * 2.39, 2.12, front + 0.18, 1.13, 4.24, 0.4, silver, polished);
      box(s * 2.41, 2.12, front + 0.416, 0.91, 4.16, 0.1, navy, polished);
      box(s * 1.844, 1.95, front + 0.435, 0.067, 3.91, 0.09, pearl, lit);
      part(
        plane,
        s * 2.39,
        1.65,
        front + 0.476,
        0.64,
        0.96,
        1,
        0xffffff,
        screen,
      );
      // Interior wall segments on each side of the return passage.
      box(s * 2.17, 2.19, front - 0.59, 0.79, 4.24, 0.44, steel, polished);
      box(s * 2.21, 1.72, front - 0.831, 0.72, 1.19, 0.063, navy);
      part(
        plane,
        s * 2.21,
        1.72,
        front - 0.87,
        0.62,
        0.93,
        1,
        0xffffff,
        screen,
        [0, Math.PI, 0],
      );
      for (let j = 0; j < 4; j++)
        beam(
          [s * 0.81, 0.034, front + 2.4 + j * 1.87],
          [0, 0.034, front + 1.97 + j * 1.87],
          0.04,
          cyan,
          lit,
        );
      glow(s * 1.87, 3.6, front + 0.58, 0xffbc78, 1.84, 0.46);
    }
    box(0, 4.49, front, 13.4, 0.7, 1.22, navy, polished);
    box(0, 4.89, front, 13.7, 0.18, 1.45, silver, polished);
    box(0, 4.19, front + 0.671, 12.7, 0.05, 0.14, cyan, lit);
    box(0, 3.86, front, 3.63, 0.62, 1.55, steel, polished);
    box(0, 3.563, front + 0.732, 3.55, 0.064, 0.12, pearl, lit);
    for (let j = 0; j < 3; j++)
      for (let s of [-1, 1])
        beam(
          [s * 0.325, 3.65 + 0.145 * j, front + 0.795],
          [0, 3.79 + 0.145 * j, front + 0.795],
          0.045,
          cyan,
          lit,
        );
  });
  const leaves = [-1, 1].map((s) =>
    assembly(() => {
      const w = HALF_DOOR;
      box((s * w) / 2, 1.82, front, w, 3.48, 0.15, steel, polished);
      box(
        (s * w) / 2,
        1.82,
        front + 0.082,
        w - 0.09,
        3.31,
        0.047,
        navy,
        polished,
      );
      box(s * 0.048, 1.82, front + 0.124, 0.048, 3.44, 0.058, cyan, lit);
      for (let i = 0; i < 32; i++) {
        const a = ((i + 0.5) * Math.PI) / 32;
        box(
          s * 0.923 * Math.sin(a),
          1.81 + 0.923 * Math.cos(a),
          front + 0.138,
          0.081,
          0.052,
          0.051,
          i % 4 ? copper : pearl,
          i % 4 ? polished : lit,
          [0, 0, -s * a],
        );
      }
      for (let i = 0; i < 8; i++)
        box(
          s * (0.29 + 0.167 * i),
          1.817,
          front + 0.112,
          0.038,
          1.28 + 0.193 * i,
          0.036,
          steel,
          polished,
        );
    }),
  );
  return (d, opening) => {
    base.visible = d > 425;
    leaves.forEach((door, i) => {
      door.visible = base.visible;
      door.position.x = (i ? 1 : -1) * opening * (HALF_DOOR + 0.032);
    });
  };
}
