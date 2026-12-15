// The paired low bays break up the high-rise frontage. The outer column
// and deck always stop before the public pavement.
const lots = new Map([
  [-45, 0],
  [-46, 1],
  [44, 2],
  [46, 0],
  [47, 2],
  [-52, 2],
  [-53, 1],
  [54, 0],
]);
export function depots({
  box,
  part,
  beam,
  lit,
  solid,
  polished,
  roundBase,
  lamp,
  shade,
  sign,
  glass,
}) {
  return function build(s, z, index) {
    const variant = lots.get(index * s);
    if (variant === undefined) return;
    const door = [-1.1, 0.98, -0.42][variant] * (index % 2 ? 1 : -1);
    const x = [6.94, 8.32, 7.53][variant] + 0.21 * (index % 3);
    const h = [6.29, 7.38, 5.51][variant];
    const p = (u, y, v) => [s * (x + u), y, z + s * v];
    const B = (u, y, v, w, H, d, c, mat = solid, r) =>
      box(...p(u, y, v), w, H, d, c, mat, r);
    const pipe = (u, y, v, D, H, c, m = polished) =>
      part(roundBase, ...p(u, y, v), D, H, D, c, m);
    const truss = (a, b, w, c) => beam(p(...a), p(...b), w, c, polished);
    const dark = 0x17202f,
      steel = 0x576778,
      pale = 0x93a1ae,
      orange = 0xe08641;
    const wall = [0x3c5060, 0x607584, 0x3e474e][variant],
      mark = [0xffb55a, 0x87edf5, 0xf78b62][variant];
    glass.record(s, s * x, z, h);
    B(4.72, 0.195, 0, 13.9, 0.38, 10.35, steel);
    B(11.31, h / 2, 0, 0.46, h, 10.24, dark);
    // High clerestory and folded roof with purlins and diagonal ties.
    B(0, h - 0.92, 0, 0.36, 1.93, 10.19, wall);
    for (let i = -24; i <= 24; i++) {
      const rise = 1.19 - Math.abs(i) * 0.046;
      B(
        -0.11,
        h + rise * 0.5,
        i * 0.208,
        0.19,
        rise,
        0.208,
        i % 2 ? wall : steel,
      );
    }
    B(-0.21, h - 0.88, 0, 0.11, 0.91, 9.57, dark);
    for (let k = -8; k <= 8; k++)
      B(
        -0.282,
        h - 0.88,
        k * 0.55,
        0.062,
        0.72,
        0.491,
        (k + index) % 5 ? 0x476077 : 0xb7c6c6,
        lit,
      );
    for (let a of [-1, 1]) {
      B(5.61, h / 2, 5.09 * a, 11.76, h, 0.24, wall);
      const width = 5.04 - a * door - 2.85;
      B(0, h / 2, a * (5.04 - width * 0.5), 0.48, h, width, wall);
      for (let k = 0; k < width / 0.21; k++)
        B(
          -0.268,
          2.41,
          a * (4.976 - k * 0.21),
          0.12,
          4.29,
          0.062,
          steel,
          polished,
        );
      B(-0.19, 2.44, door + a * 2.89, 0.65, 4.2, 0.28, dark, polished);
      B(-0.535, 2.34, door + a * 2.89, 0.05, 3.95, 0.053, mark, lit);
      B(5.3, h + 0.642, a * 2.65, 12.92, 0.23, 5.56, dark, polished, [
        -a * s * 0.226,
        0,
        0,
      ]);
      for (let i = 0; i < 15; i++)
        truss(
          [i * 0.86 - 0.96, h + 1.38, 0],
          [i * 0.86 - 0.96, h + 0.13, a * 5.36],
          0.061,
          steel,
        );
      for (let u of [-1.13, 3, 7, 11.52]) {
        truss([u, h + 0.01, a * 5.39], [u, h + 1.23, 0], 0.185, pale);
        truss([u, h, 0], [u, h + 1.13, 0], 0.12, steel);
        truss([u, h, a * 3.44], [u, h + 1.14, 0], 0.094, steel);
        B(u, h, 0, 0.13, 0.14, 10.46, steel);
      }
      for (let j = 0; j < 5; j++) {
        const u = 1 + j * 2.2;
        B(u, 2.89, a * 4.77, 0.22, 5.53, 0.23, steel);
        B(u, 4.53, a * 2.185, 1.57, 0.115, 0.154, 0xc8ecff, lit);
        B(u, (4.59 + h) / 2, a * 2.185, 0.047, h - 4.59, 0.047, steel);
      }
      // Guarded loading sill.
      for (let k = 0; k < 2; k++) {
        const v = door + a * (2.58 + k * 0.54);
        pipe(-1.81, 0.553, v, 0.17, 1.04, dark);
        for (let j = 0; j < 3; j++)
          pipe(-1.81, 0.46 + j * 0.221, v, 0.179, 0.097, orange);
        pipe(-1.81, 1.08, v, 0.18, 0.045, mark, lit);
      }
    }
    B(-0.43, 4.37, door, 1.07, 0.41, 6.28, steel);
    B(-1.28, 4.03, door, 2.63, 0.125, 6.85, dark, polished, [0, 0, s * 0.071]);
    B(-2.57, 3.96, door, 0.04, 0.044, 6.75, mark, lit);
    for (let v of [-2, 0, 2])
      B(-1.193, 3.934, door + v, 0.16, 0.054, 1.17, 0xffdeab, lit);
    for (let i = 0; i < [3, 8, 5][variant]; i++)
      B(0.133, 4.27 - i * 0.16, door, 0.144, 0.151, 5.68, pale, polished);
    const label = door > 0 ? -4.07 : 4.07;
    B(-0.41, 2.44, label, 0.41, 1.31, 1.25, dark, polished);
    sign(
      ...p(-0.629, 2.46, label),
      (s > 0 ? "R" : "L") + " " + index,
      "#182433",
      "#fac693",
      1.08,
      0.53,
      (-s * Math.PI) / 2,
    );
    B(-1.04, 0.412, door, 2.32, 0.064, 5.56, steel);
    for (let k = -9; k <= 9; k++)
      B(
        -2.248,
        0.194,
        door + k * 0.274,
        0.05,
        0.283,
        0.137,
        k % 2 ? dark : orange,
        polished,
        [0.37, 0, 0],
      );
    // Two-deep pallet racks with rails, contrasting bands, recessed grips and labels.
    function crate(u, y, v, idx) {
      const tint = [0x8b6249, 0x707e86, 0x445666, 0x976338, 0xbab7a1][idx % 5];
      B(u, y + 0.103, v, 1.32, 0.192, 1.56, dark);
      B(u, y + 0.647, v, 1.216, 0.952, 1.48, tint);
      for (let a of [-1, 1]) {
        B(u, y + 0.654, v + a * 0.529, 1.27, 0.99, 0.071, steel, polished);
        B(u, y + 0.652 + a * 0.409, v, 1.256, 0.082, 1.522, dark);
        B(u - 0.642, y + 0.855, v + a * 0.352, 0.029, 0.072, 0.172, dark);
      }
      B(u - 0.63, y + 0.524, v - 0.22, 0.051, 0.196, 0.309, 0xd1bf9e);
      B(u - 0.664, y + 0.536, v - 0.22, 0.023, 0.047, 0.251, dark);
      B(u - 0.637, y + 0.41, v + 0.279, 0.034, 0.041, 0.129, mark, lit);
    }
    for (let row = 0; row < 3; row++) {
      const u = 9.44 - row * 2.31;
      for (let k = -2; k <= 2; k++) {
        if (row > 0 && Math.abs(k) < 2) continue;
        const count = 1 + ((k + index + row + 4) % 3);
        for (let j = 0; j < count; j++)
          crate(u, 0.398 + j * 1.16, k * 1.79, index + k + j);
      }
    }
    if (variant === 1) {
      for (let k = -1; k <= 1; k++) {
        const v = door + k * 1.63;
        pipe(1.89, 1.673, v, 1.26, 2.56, pale);
        for (let j = 0; j < 5; j++)
          pipe(
            1.89,
            0.584 + j * 0.56,
            v,
            1.31,
            0.13,
            j === 2 ? mark : dark,
            j === 2 ? lit : polished,
          );
        pipe(1.89, 3.037, v, 0.66, 0.21, steel);
        pipe(1.89, 3.48, v, 0.24, 0.69, 0xa9754c);
      }
    } else {
      for (let k = 0; k < (variant ? 1 : 2); k++)
        crate(0.28, 0.446 + k * 1.155, door - 1.68, index + k);
      if (!variant) crate(-1.11, 0.446, door + 0.94, index + 1);
      if (variant === 2) {
        // An overhead pick-up carriage hangs above a short roller conveyor.
        B(3.41, 3.68, door, 7.73, 0.27, 0.53, orange, polished);
        B(1.52, 3.14, door, 0.68, 0.79, 0.84, steel);
        for (let a of [-1, 1])
          B(1.52, 2.38, door + a * 0.61, 0.082, 1.13, 0.094, orange);
        for (let i = 0; i < 22; i++)
          part(
            roundBase,
            ...p(-1.88 + i * 0.26, 0.85, door + 0.58),
            0.17,
            1.54,
            0.17,
            pale,
            polished,
            [Math.PI / 2, 0, 0],
          );
        for (let a of [-1, 1])
          B(0.81, 0.69, door + 0.58 + a * 0.81, 5.78, 0.229, 0.13, dark);
        for (let u of [-1.53, 0.4, 3.3])
          for (let a of [-1, 1])
            B(u, 0.51, door + 0.58 + a * 0.78, 0.098, 0.382, 0.091, steel);
        crate(1.52, 0.94, door + 0.58, index + 3);
      }
    }
    shade(s * (x - 1.16), z, 4.18, 10.37, 0.054);
    lamp(...p(-1.15, 3.8, door), 0xffcf97, 3.2, 23);
    lamp(...p(5.82, 3.97, 0), 0xabddff, 3.17, 29);
    return { front: x - 2.24, kind: "warehouse" };
  };
}
