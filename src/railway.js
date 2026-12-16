import * as T from "three";
import { TRACK, ARM, STAIRS } from "./access.mjs";

// z offsets are measured towards the arriving pedestrian. Tracks run along X.
export function railway({
  assembly,
  box,
  beam,
  tube,
  part,
  solid,
  lit,
  polished,
  roundBase,
  ball,
  sign,
  glow,
  railPanels,
  trainSkin,
  paving,
  lamp,
  shade,
  barrier,
  texture,
  tree,
  wire,
  panel,
  planter,
}) {
  const pi = Math.PI,
    Z = (v) => v - TRACK;
  const iron = 0x243041,
    brass = 0xcc944a,
    cream = 0xffdf9a,
    wood = 0x754030,
    grey = 0x677785,
    black = 0x191b25,
    yellow = 0xf4b939,
    red = 0xf92728;
  const both = [-1, 1],
    B = (x, y, v, w, h, d, ...rest) => box(x, y, Z(v), w, h, d, ...rest);
  const C = (x, y, v, r, h, ...rest) =>
    part(roundBase, x, y, Z(v), r, h, r, ...rest);
  const P = (x, y, v) => [x, y, Z(v)];
  const stripe = (a, b, size, color) => beam(P(...a), P(...b), size, color);
  const pipe = (a, b, size, color) => tube(P(...a), P(...b), size, color);
  const greenLens = new T.MeshBasicMaterial(),
    redLens = new T.MeshBasicMaterial();
  const glints = [],
    arms = [];
  const glass = new T.MeshPhongMaterial({
    color: 0x7d9eb4,
    transparent: true,
    opacity: 0.235,
    depthWrite: false,
    shininess: 90,
  });
  const face = new T.PlaneGeometry();
  const timetable = new T.MeshBasicMaterial({
    map: texture(512, 512, (c) => {
      c.fillStyle = "#dfd7c2";
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = "#1e3f40";
      c.fillRect(0, 0, 512, 76);
      c.fillRect(0, 76, 67, 436);
      c.fillStyle = "#fff8df";
      c.font = "bold 37px serif";
      c.fillText("時刻表", 19, 51);
      c.font = "25px serif";
      c.fillText("夕凪線　下り", 312, 49);
      for (let j = 0; j < 12; j++) {
        const y = 106 + j * 35;
        c.fillStyle = "#fff4dd";
        c.font = "bold 25px monospace";
        c.fillText(String((j + 13) % 24).padStart(2, "0"), 18, y);
        c.fillStyle = "#887964";
        c.fillRect(68, y + 6, 440, 1);
        for (let i = 0; i < 6 - (j % 3); i++) {
          c.fillStyle = i === 1 ? "#a83926" : "#283036";
          c.fillText(
            String(i * 10 + ((i * 3 + j * 7) % 9)).padStart(2, "0"),
            88 + 68 * i,
            y,
          );
        }
      }
    }),
  });
  const dial = new T.MeshBasicMaterial({
    map: texture(256, 256, (c) => {
      c.fillStyle = "#ded5b8";
      c.fillRect(0, 0, 256, 256);
      c.translate(128, 128);
      c.fillStyle = "#282631";
      for (let i = 0; i < 60; i++) {
        c.fillRect(-1, -118, i % 5 === 0 ? 6 : 2, i % 5 === 0 ? 21 : 9);
        c.rotate(pi / 30);
      }
      c.rotate(-0.83);
      c.fillRect(-4, -65, 8, 80);
      c.rotate(2.35);
      c.fillRect(-3, -92, 6, 106);
    }),
  });
  const dialShape = new T.CircleGeometry(0.326, 48);
  const chamfer = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const ballastTex = texture(512, 512, (c) => {
    c.fillStyle = "#343037";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * 512,
        y = Math.random() * 512,
        r = 1.7 + Math.random() * 6;
      const tone = 48 + Math.round(Math.random() * 58);
      c.fillStyle = "rgb(" + tone + "," + (tone - 3) + "," + (tone + 2) + ")";
      c.beginPath();
      c.moveTo(x - r, y);
      c.lineTo(x - r * 0.48, y - r * 0.96);
      c.lineTo(x + 0.89 * r, y - r * 0.39);
      c.lineTo(x + r * 0.77, y + r * 0.71);
      c.lineTo(x - r * 0.45, y + r * 0.83);
      c.closePath();
      c.fill();
      c.strokeStyle = "#27202a";
      c.stroke();
    }
  });
  const ballast = new T.MeshLambertMaterial({ map: ballastTex });
  function rails() {
    for (let j = -23; j <= 23; j++) {
      if (j)
        part(face, ...P(j * 4.3, 0.052, 0), 4.31, 4.3, 1, 0xb5b1aa, ballast, [
          -pi / 2,
          0,
          0,
        ]);
    }
    for (let j = -146; j <= 146; j++) {
      const x = j * 0.633;
      if (Math.abs(x) < 3.6) continue;
      B(x, 0.074, 0, 0.226, 0.061, 2.31, j % 3 ? 0x504443 : 0x685959);
      if (Math.abs(x) < 26)
        for (let a of both) {
          B(x, 0.109, a * 0.664, 0.197, 0.05, 0.278, iron);
          for (let k of both)
            C(x, 0.145, a * 0.664 + k * 0.107, 0.038, 0.047, grey);
        }
    }
    for (let a of both) {
      B(0, 0.103, a * 0.664, 190, 0.045, 0.156, iron);
      B(0, 0.148, a * 0.664, 190, 0.065, 0.059, 0x604940);
      B(0, 0.193, a * 0.664, 190, 0.034, 0.081, 0xd9d4c5, polished);
      B(0, 0.212, a * 0.664, 190, 0.004, 0.035, 0x9596aa, lit);
      B(0, 0.131, a * 0.561, 7.2, 0.132, 0.06, iron);
      for (let j = -4; j <= 4; j++) {
        const x = j * 0.79;
        B(x, 0.095, 1.438 * a, 0.779, 0.174, 1.407, 0x625e62);
        for (let k of both) {
          B(x + k * 0.27, 0.186, 1.45 * a, 0.023, 0.011, 1.21, 0x403b46);
          C(x + k * 0.292, 0.191, 0.89 * a, 0.036, 0.017, iron);
        }
      }
      B(0, 0.098, a * 2.47, 7.1, 0.094, 0.84, 0x514b52, solid, [
        a * 0.12,
        0,
        0,
      ]);
      B(0, 0.009, a * 4.25, 5.34, 0.015, 0.189, 0xc2bfa8);
      for (let k = 0; k < 8; k++)
        B((k - 3.5) * 0.844, 0.015, a * 3.066, 0.416, 0.023, 0.128, 0xd69c4f);
    }
    for (let j = -4; j <= 4; j++) {
      B(0.79 * j, 0.104, 0, 0.779, 0.16, 1.026, 0x685e5a);
      for (let k = -2; k <= 2; k++)
        B(0.79 * j, 0.185, k * 0.184, 0.754, 0.006, 0.009, iron);
    }
    // Suspended contact line, drop wires, tension arms and insulators.
    for (let j = -5; j < 5; j++) {
      const x = j * 18 + 9;
      C(x, 3.42, -2.85, 0.22, 6.84, grey);
      C(x, 0.46, -2.85, 0.35, 0.88, iron);
      stripe([x, 6.04, -3.18], [x, 6.04, 0.77], 0.109, grey);
      stripe([x, 4.7, -2.85], [x, 6.02, -0.47], 0.104, grey);
      for (let q = 0; q < 4; q++)
        C(x, 5.94 - q * 0.109, 0, 0.206, 0.07, 0x878a85);
      C(x, 5.785, 0, 0.06, 0.513, iron);
      if (j < 4) {
        stripe([x, 5.53, 0], [x + 18, 5.53, 0], 0.034, 0x372b2c);
        wire(P(x, 6.29, 0), P(x + 18, 6.29, 0), 0.523);
        wire(P(x, 6.78, -2.83), P(x + 18, 6.78, -2.83), 0.34);
        for (let k = 1; k < 6; k++)
          C(
            x + 3 * k,
            5.53 + (0.76 - 2.092 * (k / 6) * (1 - k / 6)) * 0.5,
            0,
            0.018,
            0.76 - 2.092 * (k / 6) * (1 - k / 6),
            iron,
          );
      }
    }
  }
  function fence(a, b, v, y, h, color) {
    const n = Math.ceil((b - a) / 1.64);
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n;
      B(x, y + h / 2, v, 0.087, h, 0.095, color);
      B(x, y + 0.14, v, 0.169, 0.259, 0.216, 0x60616a);
    }
    for (let k of [0.28, 0.65, 0.979])
      B((a + b) / 2, y + h * k, v, b - a, 0.072, 0.073, color);
    const count = Math.floor((b - a) * 4);
    for (let i = 0; i < count; i++)
      B(
        a + ((i + 0.5) * (b - a)) / count,
        y + h * 0.606,
        v,
        0.026,
        h * 0.749,
        0.033,
        color,
      );
  }
  function cuttings() {
    for (let a of both) {
      // The open track runs into a vaulted cutting instead of ending against a house.
      const x = a * 69;
      for (let k of both) {
        B(a * 81, 3, k * 4.04, 24, 6, 2.36, iron);
        B(x, 4.14, k * 9.32, 2, 8.28, 12.6, 0x48434b);
        B(x - a * 0.78, 3.21, k * 3.21, 1.4, 6.43, 0.48, grey);
        for (let b = 0; b < 9; b++)
          B(
            x - a * 1.11,
            0.39 + b * 0.883,
            k * 9.32,
            0.108,
            0.038,
            12.22,
            iron,
          );
      }
      B(a * 82, 6.99, 0, 28, 1.98, 6.62, black);
      B(a * 93, 3.14, 0, 0.4, 6.4, 7, 0x090813);
      for (let j = 0; j < 14; j++) {
        const t = (pi * (j + 0.5)) / 14;
        B(
          x - a,
          4.34 + 2.64 * Math.sin(t),
          3.24 * Math.cos(t),
          1.38,
          0.537,
          0.781,
          grey,
          solid,
          [t - pi / 2, 0, 0],
        );
      }
      for (let j = 0; j < 9; j++) {
        const xv = a * (8.41 + j * 7.59);
        if (a < 0 || j > 5)
          for (let k of both) {
            B(xv, 1.04, k * 4.43, 7.57, 2.09, 0.27, 0x514b4c);
            B(xv, 2.14, k * 4.43, 7.61, 0.14, 0.45, 0x39363e);
            for (let q = -3; q <= 3; q++)
              B(xv + q, 1.1, k * 4.43, 0.095, 2.16, 0.33, 0x353039);
            if (j === 0 && a === -1) {
              B(-4.634, 1.392, k * 4.43, 0.085, 0.64, 0.275, 0xc99754);
              B(-4.577, 1.397, k * 4.43, 0.039, 0.506, 0.193, cream, lit);
            }
          }
      }
      for (let j = 0; j < 4; j++)
        tree(a * (51.45 + j * 5.67), Z(6.91 + (j % 2) * 1.32), j === 0);
    }
    fence(-27, -3.59, 3.14, 0, 1.09, iron);
    fence(-27, -3.59, -3.14, 0, 1.09, iron);
    fence(3.59, 47, -3.44, 0, 1.09, iron);
    for (let j = 0; j < 6; j++) {
      const x = 6.86 + j * 7.826;
      B(x, 1.265, -5.25, 7.811, 2.49, 0.29, 0x706974);
      B(x, 2.6, -5.25, 7.85, 0.242, 0.49, iron);
      for (let k = -3; k <= 3; k++)
        B(x + k * 1.117, 1.26, -5.067, 0.06, 2.57, 0.111, iron);
      for (let k = 1; k < 6; k++)
        B(x, 0.41 * k, -5.102, 7.78, 0.024, 0.028, steelTint);
      if (j % 2 === 1) tree(x, Z(-7.61), j === 1);
    }
  }
  const steelTint = 0x4a4952;
  function station(root) {
    const stop = (x, v, w, d) => barrier(root, x, Z(v), w, d);
    const entry = TRACK - STAIRS;
    // Platform is at walking height. The end stair is on the safe side of the arms.
    B(28, 0.396, 4.91, 43.62, 0.751, 6.34, 0x423a41);
    paving(29, 28, Z(4.91), 43.62, 6.34, 0.781);
    for (let j = 0; j < 8; j++) {
      const x = 8.95 + 5.45 * j;
      part(
        railPanels[3],
        ...P(x, 0.341, 1.723),
        5.45,
        0.626,
        1,
        0x8b929e,
        trainSkin,
        [0, pi, 0],
      );
      B(x, 0.674, 1.71, 5.46, 0.209, 0.193, 0x777782);
    }
    for (let j = 0; j < 6; j++) {
      const x = 4.15 + (j + 0.5) * 0.344,
        top = 0.056 + (j + 1) * 0.121;
      B(x, top / 2, entry, 0.343, top, 2.702, 0x928b85);
      B(x - 0.156, top + 0.006, entry, 0.037, 0.012, 2.679, 0xe7c07b);
      for (let a of both)
        if (j === 0 || j === 5)
          C(x, top + 0.42, entry + a * 1.314, 0.069, 0.872, iron);
    }
    for (let a of both) {
      pipe(
        [4.181, 0.975, entry + a * 1.314],
        [6.4, 1.73, entry + a * 1.314],
        0.076,
        brass,
      );
      B(
        6.32,
        1.263,
        a === 1 ? 7.65 : 3.078,
        0.09,
        0.973,
        a === 1 ? 0.891 : 2.67,
        iron,
      );
    }
    for (let j = 0; j < 103; j++) {
      const x = 6.42 + j * 0.419;
      B(x, 0.793, 2.378, 0.41, 0.029, 0.378, 0xc78b24);
      if (j < 60)
        for (let a of [-0.127, -0.044, 0.044, 0.127])
          B(x, 0.812, 2.378 + a, 0.376, 0.011, 0.037, 0xeeb443);
    }
    B(27.97, 0.789, 1.91, 43.57, 0.013, 0.091, 0xf6e6c6);
    fence(6.27, 49.46, 7.95, 0.79, 1.196, iron);
    for (let k = 0; k < 7; k++)
      C(49.44, 1.33, 2.03 + k * 0.959, 0.064, 1.142, iron);
    for (let y of [0.974, 1.47, 1.859])
      B(49.44, y, 4.91, 0.072, 0.074, 5.96, iron);
    // Two gabled spans, bolted timber trusses, visible rafters and rain gutters.
    for (let a of both) {
      B(20.22, 4.394, 5.06 + a * 1.63, 31.06, 0.196, 3.551, 0x34333c, solid, [
        a * 0.32,
        0,
        0,
      ]);
      for (let j = 0; j < 82; j++)
        B(
          4.86 + 0.38 * j,
          4.511,
          5.06 + a * 1.63,
          0.068,
          0.063,
          3.544,
          0x534d52,
          solid,
          [a * 0.32, 0, 0],
        );
      B(20.2, 3.819, 5.06 + a * 3.307, 31.25, 0.187, 0.196, 0x4c3530);
      pipe(
        [4.56, 3.76, 5.06 + a * 3.348],
        [35.84, 3.76, 5.06 + a * 3.348],
        0.142,
        iron,
      );
    }
    B(20.2, 4.984, 5.06, 31.49, 0.193, 0.396, iron);
    for (let j = 0; j < 7; j++) {
      const x = 6.983 + j * 4.58;
      B(x, 3.731, 5.06, 0.165, 0.209, 6.5, wood);
      for (let a of both) {
        const v = 5.06 + a * 1.76;
        B(x, 2.267, v, 0.178, 3.018, 0.18, wood);
        stop(x, v, 0.214, 0.214);
        B(x, 0.957, v, 0.316, 0.351, 0.337, grey);
        B(x, 3.42, v, 0.278, 0.31, 0.259, iron);
        stripe([x, 2.907, v], [x, 3.705, v + a * 0.993], 0.143, wood);
        stripe([x, 2.907, v], [x, 3.705, v - a * 0.993], 0.143, wood);
        stripe([x, 4.789, 5.06], [x, 3.751, 5.06 + a * 3.32], 0.146, wood);
        stripe([x, 3.73, 5.06], [x, 4.438, 5.06 + a * 0.91], 0.085, wood);
        B(x, 2.974, v, 0.197, 0.067, 0.196, brass);
      }
      B(x, 4.21, 5.06, 0.123, 1.08, 0.145, wood);
      if (j < 6) {
        B(x + 2.29, 3.777, 4.7, 2.36, 0.14, 0.336, iron);
        for (let q of both)
          pipe(
            [x + 1.201, 3.672, 4.7 + q * 0.085],
            [x + 3.379, 3.672, 4.7 + q * 0.085],
            0.064,
            0xffedbd,
          );
        B(x + 2.29, 3.654, 4.7, 2.215, 0.039, 0.23, 0xffedbd, lit);
        lamp(x + 2.29, 3.56, Z(4.7), 0xffd68c, 1.631, 5.183);
      }
    }
    for (let j = 0; j < 7; j++) {
      let x = 6.983 + j * 4.58;
      for (let a of both) {
        for (let k of both)
          C(x + k * 0.067, 3.432, 5.06 + a * 1.76, 0.036, 0.343, brass);
        B(x, 3.57, 5.06 + a * 1.76, 0.316, 0.085, 0.389, wood);
      }
    }
    // Station name and clock face the street. Train-facing sign and route map inside.
    B(5.315, 3.06, entry, 0.118, 0.775, 2.746, iron);
    for (let v of [-0.979, 0.979])
      C(5.315, 3.63, entry + v, 0.035, 0.614, iron);
    sign(
      5.226,
      3.06,
      Z(entry),
      "夕　凪　駅",
      "#eee0bd",
      "#223e3a",
      2.631,
      0.643,
      -pi / 2,
    );
    for (let x of [12.2, 30.121]) {
      B(x, 3.127, 2.46, 2.57, 0.652, 0.117, iron);
      for (let a of both) C(x + 0.941 * a, 3.652, 2.46, 0.04, 0.436, iron);
      sign(x, 3.127, Z(2.53), "←　夕凪　→", "#eee2cc", "#24433f", 2.49, 0.555);
      sign(
        x,
        3.127,
        Z(2.39),
        "←　夕凪　→",
        "#eee2cc",
        "#24433f",
        2.49,
        0.555,
        pi,
      );
    }
    C(8.25, 3.854, 4.04, 0.052, 1.191, iron);
    part(roundBase, ...P(8.25, 3.037, 4.04), 0.732, 0.181, 0.732, iron, solid, [
      0,
      0,
      pi / 2,
    ]);
    part(dialShape, ...P(8.151, 3.037, 4.04), 1, 1, 1, 0xffffff, dial, [
      0,
      -pi / 2,
      0,
    ]);
    for (let x of [9.44, 14.153, 23.096, 32.3, 40.08]) {
      stop(x, 6.46, 2.59, 0.718);
      shade(x, Z(6.46), 4, 1.66, 0.787);
      for (let j = 0; j < 6; j++)
        B(x, 1.218, 6.16 + j * 0.098, 2.53, 0.046, 0.083, 0x985533);
      for (let j = 0; j < 4; j++)
        B(x, 1.339 + j * 0.115, 6.73 + j * 0.014, 2.53, 0.092, 0.046, 0x8d4b28);
      for (let a of both) {
        const u = x + a * 0.986;
        pipe([u, 0.785, 6.185], [u, 1.22, 6.185], 0.073, iron);
        pipe([u, 1.19, 6.17], [u, 1.19, 6.702], 0.071, iron);
        pipe([u, 0.785, 6.625], [u, 1.753, 6.821], 0.065, iron);
      }
    }
    for (let x of [9.1, 20.6]) {
      B(x, 2.269, 7.72, 1.46, 1.555, 0.126, wood);
      C(x, 1.185, 7.72, 0.09, 0.831, iron);
      part(face, ...P(x, 2.27, 7.64), 1.347, 1.43, 1, 0xffffff, timetable, [
        0,
        pi,
        0,
      ]);
    }
    B(18.89,2.23,10.99,11.2,3.031,.14,wood)
    B(18.89,.78,9.5,11.2,.146,3.09,wood)
    for(let a of both)B(18.89+a*5.533,2.23,9.495,.14,3.04,3.09,wood)
    for(let j=-2;j<=2;j++){
      const x=18.89+j*1.832
      B(x,1.216,10.24,1.69,.166,.697,wood)
      for(let a of both) B(x+.619*a,1.029,10.23,.096,.49,.612,iron)
      for(let k=0;k<4;k++) B(x,1.377+k*.112,10.55,1.69,.084,.076,wood)
      C(x,3.309,9.18,.034,.718,iron)
      C(x,2.97,9.18,.49,.113,cream,lit)
      B(x,1.284,7.915,1.728,1.036,.148,wood)
      for(let k=-4;k<=4;k++)B(x+.171*k,1.289,7.824,.027,.945,.032,iron)
      B(x,1.822,7.879,1.843,.098,.371,wood)
      B(x,2.55,7.863,.052,1.519,.133,wood)
    }
    part(
      railPanels[2],
      ...P(18.89, 2.204, 10.904),
      11.132,
      2.841,
      1,
      0xf2d0ac,
      trainSkin,
      [0, pi, 0],
    );
    for (let j = -3; j <= 3; j++)
      B(18.89 + j * 1.833, 2.164, 7.876, 0.114, 2.819, 0.149, wood);
    B(18.89, 3.666, 9.48, 11.922, 0.21, 3.965, iron, solid, [-0.116, 0, 0]);
    B(18.89, 2.341, 7.825, 10.932, 2.489, 0.023, 0x9cbbc8, glass);
    for (let j = 0; j < 4; j++) {
      const x = 13.05 + 9.02 * j;
      B(x, 1.1, 12.19, 9.01, 2.09, 0.36, 0x646470);
      B(x, 2.221, 12.19, 9.05, 0.167, 0.509, iron);
      tree(x, Z(13.236), j % 2 === 0);
    }
    for (let x of [37, 46]) {
      C(x, 2.652, 6.407, 0.126, 3.718, iron);
      B(x, 4.538, 5.989, 0.172, 0.133, 1.07, iron);
      B(x, 4.439, 5.682, 0.38, 0.105, 0.708, cream, lit);
      lamp(x, 4.19, Z(5.682), 0xffd796, 1.8, 6);
      stop(x, 6.407, 0.18, 0.18);
    }
    for (let i = 0; i < 3; i++) planter(4.92, Z(7.78 + i * 0.66), i);
    shade(4.95, Z(entry), 2.917, 3.656, 0.041);
  }

  function signals(root) {
    glints.length = 0;
    for (let side of both)
      for (let dir of both) {
        const x = side * 3.541,
          v = dir * ARM;
        barrier(root, x, Z(v), 0.52, 0.65);
        C(x, 0.147, v, 0.589, 0.258, grey);
        B(x, 0.753, v, 0.474, 1.085, 0.526, yellow);
        B(x, 1.258, v, 0.496, 0.127, 0.531, iron);
        for (let j = 0; j < 6; j++)
          B(x, 0.46 + j * 0.051, v + dir * 0.269, 0.257, 0.016, 0.018, iron);
        for (let k of both) {
          part(
            roundBase,
            ...P(x + k * 0.241, 1.073, v),
            0.324,
            0.081,
            0.324,
            iron,
            polished,
            [0, 0, pi / 2],
          );
          part(
            roundBase,
            ...P(x + k * 0.284, 1.073, v),
            0.128,
            0.056,
            0.128,
            brass,
            polished,
            [0, 0, pi / 2],
          );
          for (let t of both)
            B(x + k * 0.147, 0.908, v + t * 0.27, 0.041, 0.042, 0.036, grey);
        }
        const pole = x + side * 0.338;
        C(pole, 2.326, v, 0.133, 4.65, yellow);
        for (let k = 0; k < 9; k++)
          C(pole, 0.42 + k * 0.484, v, 0.14, 0.242, black);
        for (let a of both) {
          B(pole, 4.051, v + dir * 0.075, 1.758, 0.207, 0.11, yellow, solid, [
            0,
            0,
            a * 0.714,
          ]);
          for (let k of both)
            B(
              pole + k * 0.46,
              4.051 + a * k * 0.399,
              v + dir * 0.139,
              0.333,
              0.211,
              0.03,
              black,
              solid,
              [0, 0, a * 0.714],
            );
        }
        const u = side * 3.42;
        B(u, 2.782, v + dir * 0.184, 1.286, 0.649, 0.241, iron);
        for (let k of both) {
          const xx = u + side * 0.31 * k;
          const dot = k > 0 ? redLens : greenLens;
          part(
            roundBase,
            ...P(xx, 2.782, v + dir * 0.34),
            0.569,
            0.196,
            0.569,
            black,
            solid,
            [pi / 2, 0, 0],
          );
          B(xx, 3.031, v + dir * 0.501, 0.578, 0.042, 0.317, iron, solid, [
            dir * 0.1,
            0,
            0,
          ]);
          part(
            ball,
            ...P(xx, 2.782, v + dir * 0.444),
            0.392,
            0.392,
            0.088,
            0xffffff,
            dot,
          );
          const aura = glow(
            ...P(xx, 2.782, v + dir * 0.568),
            k > 0 ? 0xff2917 : 0x37ffa2,
            1.71,
            0.7,
          );
          glints.push({ aura, red: k > 0 });
        }
        B(pole, 1.874, v + dir * 0.133, 0.409, 0.22, 0.129, black);
        for (let k = -1; k < 2; k++)
          B(
            pole + k * 0.083,
            1.873,
            v + dir * 0.205,
            0.047,
            0.069,
            0.015,
            0xffdda0,
            lit,
          );
      }
  }
  for (let s of both)
    for (let dir of both) {
      const arm = assembly(() => {
        for (let i = 0; i < 14; i++) {
          const x = -s * (0.126 + i * 0.25);
          box(x, 0, 0, 0.251, 0.115, 0.092, i % 2 ? 0xf5ad31 : 0x161924);
          if (i % 4 === 1)
            box(x, 0, dir * 0.049, 0.14, 0.057, 0.012, 0xffdd75, lit);
        }
        box(s * 0.189, 0, 0, 0.55, 0.212, 0.183, iron);
        part(roundBase, 0, 0, 0, 0.315, 0.222, 0.315, grey, polished, [
          pi / 2,
          0,
          0,
        ]);
        box(-s * 3.461, 0, 0, 0.095, 0.159, 0.136, 0xffffff, redLens);
      });
      arm.position.set(s * 3.541, 1.069, Z(dir * (ARM - 0.336)));
      arms.push({ arm, s });
    }
  return {
    build(root) {
      rails();
      cuttings();
      station(root);
      signals(root);
    },
    draw(frame, visible) {
      greenLens.color.setHex(frame.green ? 0x36ffa2 : 0x132825);
      redLens.color.setHex(frame.green ? 0x481e21 : 0xff2914);
      for (let { aura, red } of glints) aura.visible = red !== frame.green;
      for (let { arm, s } of arms) {
        arm.visible = visible;
        arm.rotation.z = -s * frame.raised * 1.512;
      }
    },
  };
}
