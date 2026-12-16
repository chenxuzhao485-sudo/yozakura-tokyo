import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const hand = new T.TorusGeometry(0.094, 0.015, 6, 16);
const crown = new RoundedBoxGeometry(2.817, 0.58, 12.88, 3, 0.282);
const windowPane = new T.PlaneGeometry();
const glazing = new T.MeshPhongMaterial({
  transparent: true,
  opacity: 0.17,
  depthWrite: false,
  specular: 0xffefca,
  shininess: 47,
});
const shell = new T.MeshStandardMaterial({
  roughness: 0.49,
  metalness: 0.26,
  emissive: 0x1f1a13,
});
const fabric = new T.MeshLambertMaterial({ emissive: 0x180f0c });
export function carriage({ box, part, lit, polished, cyl, beam }, z, i) {
  const pale = 0xdcd5b9,
    dark = 0x1d2732,
    rail = 0x969c99,
    green = 0x236059,
    light = 0xffe4a4;
  const B = (x, y, v, w, h, d, c, m = shell, r) =>
    box(x, y, z + v, w, h, d, c, m, r);
  part(crown, 0, 3.141, z, 1, 1, 1, 0x9b9c90, shell);
  B(0, 0.782, 0, 2.84, 0.226, 12.89, 0x655449);
  B(0, 2.945, 0, 2.66, 0.129, 12.84, 0xc7ad7a, lit);
  for (let a of [-1, 1]) {
    B(0, 1.848, a * 6.388, 2.788, 2.69, 0.107, pale);
    B(0, 1.794, a * 6.319, 0.935, 1.953, 0.066, 0x55423b);
    B(0, 2.043, a * 6.271, 0.707, 0.972, 0.037, dark);
    B(a * 0.76, 2.851, 0, 0.252, 0.053, 12.235, light, lit);
    B(a * 1.349, 1.154, 0, 0.123, 0.837, 12.86, pale);
    B(a * 1.349, 2.839, 0, 0.124, 0.452, 12.86, pale);
    B(a * 1.374, 1.286, 0, 0.108, 0.263, 12.84, green);
    B(a * 1.385, 1.064, 0, 0.088, 0.049, 12.84, green);
    B(a * 1.317, 0.673, 0, 0.179, 0.13, 12.85, dark);
    B(a * 0.642, 2.712, 0, 0.045, 0.046, 12.38, rail);
    for (let j = -12; j <= 12; j++) {
      if (Math.abs(j) === 7 || Math.abs(j) === 8) continue;
      B(a * 0.642, 2.561, j * 0.461, 0.03, 0.304, 0.042, 0x80593e);
      part(hand, a * 0.642, 2.34, z + j * 0.461, 1, 1, 1, pale, lit);
    }
    for (let [v, width, n] of [
      [-5.48, 1.895, 1],
      [0, 5.686, 4],
      [5.48, 1.895, 1],
    ]) {
      B(a * 1.028, 1.119, v, 0.638, 0.351, width - 0.078, 0x4d3937);
      B(
        a * 1.233,
        1.488,
        v,
        0.104,
        0.613,
        width - 0.09,
        i === 1 ? 0x754044 : green,
        fabric,
        [0, 0, -a * 0.14],
      );
      for (let j = 0; j < n; j++) {
        const pitch = width / n,
          mid = v + pitch * (j + 0.5 - n / 2);
        part(
          windowPane,
          a * 1.365,
          2.097,
          z + mid,
          pitch,
          1.078,
          1,
          0xa5e0ee,
          glazing,
          [0, (a * Math.PI) / 2, 0],
        );
        for (let b of [-1, 1]) {
          B(
            a * 1.369,
            2.092,
            mid + b * (pitch * 0.5 - 0.049),
            0.114,
            1.17,
            0.099,
            pale,
          );
          B(a * 1.389, 2.092 + b * 0.519, mid, 0.116, 0.048, pitch, dark);
          B(
            a * 1.024,
            1.322,
            mid + b * pitch * 0.235,
            0.579,
            0.092,
            pitch * 0.456,
            i === 1 ? 0xaf685d : 0x5e9085,
            fabric,
          );
        }
        B(a * 1.391, 2.289, mid, 0.056, 0.026, pitch, rail);
      }
    }
    for (let b of [-1, 1]) {
      const v = b * 3.677;
      for (let k of [-1, 1]) {
        const mid = v + k * 0.415;
        B(a * 1.432, 1.832, mid, 0.039, 2.04, 0.798, rail);
        B(a * 1.457, 2.127, mid, 0.019, 0.946, 0.598, dark);
        B(a * 1.47, 2.118, mid, 0.014, 0.86, 0.513, 0xab936b, lit);
        B(a * 1.492, 2.11, mid, 0.014, 0.842, 0.041, 0x7b7562);
        B(a * 0.645, 1.83, v + k * 0.906, 0.044, 1.845, 0.044, rail);
      }
      B(a * 0.942, 0.536, b * 3.956, 0.408, 0.305, 2.394, dark);
      for (let k of [-1, 1]) {
        const pivot = b * 3.956 + k * 0.816;
        part(
          cyl,
          a * 1.109,
          0.51,
          z + pivot,
          0.276,
          0.197,
          0.276,
          rail,
          polished,
          [0, 0, Math.PI / 2],
        );
        for (let j = 0; j < 4; j++)
          B(
            a * 1.084,
            0.434 + j * 0.066,
            pivot - 0.332 * k,
            0.159,
            0.041,
            0.21,
            0x5b5b58,
          );
      }
    }
  }
}
