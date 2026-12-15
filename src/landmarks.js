import * as T from "three";

// Assemble both silhouettes in the same instancing batches as the distant city.
export function landmarks({ part, box, beam, glow, skyline }) {
  const tau = 2 * Math.PI;
  const steel = new T.MeshLambertMaterial({ fog: false, emissive: 0x29293b });
  const lamps = new T.MeshBasicMaterial({ fog: false });
  const white = 0xf1e9db,
    dark = 0x222339,
    metal = 0x696987,
    warm = 0xffbd76,
    edge = 0xffe0af,
    blue = 0x8bc2e2,
    signal = 0xff3c36;
  const mast = new T.CylinderGeometry(0.5, 0.5, 1, 48);
  const taper = new T.CylinderGeometry(0.5, 0.39, 1, 64);
  const cap = new T.CylinderGeometry(0.44, 0.5, 1, 64);
  const hoop = new T.TorusGeometry(1, 0.014, 6, 80);
  const stone = (x, y, z, r, h, col, geo = mast, mat = steel) =>
    part(geo, x, y, z, 2 * r, h, 2 * r, col, mat);
  const light = (x, y, z, r, h, c) => stone(x, y, z, r, h, c, mast, lamps);
  const X = -14;
  // Three legs fan out at ground level, then interpolate to circular cross sections.
  function node(k, y, count = 18) {
    const arc = (k / count) * tau + 0.34;
    const t = Math.max(0, 1 - y / 82);
    const face = ((arc + 0.01 + tau / 6) % (tau / 3)) - tau / 6;
    const radius =
      (4.25 + 7.02 * t * t + 0.38 * t) *
      (1 - t * t * 0.96 * (1 - 0.55 / Math.cos(face)));
    const r = y > 86 ? 3.65 - 0.029 * (y - 86) : radius;
    return [X + Math.cos(arc) * r, y, Math.sin(arc) * r];
  }
  for (let k = 0; k < 18; k++) {
    for (let j = 0; j < 21; j++) {
      const y = j * 5;
      const a = node(k, y),
        b = node(k, y + 5);
      beam(
        a,
        b,
        k % 3 === 0 ? 0.41 : 0.255,
        k % 3 === 0 ? 0xffedd2 : 0xb4bfd5,
        k % 3 === 0 ? lamps : steel,
      );
      beam(
        a,
        node(k + 1, y + 5),
        0.175,
        k % 2 ? 0xe8def7 : 0xc7c4e5,
        k % 2 ? lamps : steel,
      );
      if (k % 2 === 0) beam(node(k + 1, y), b, 0.148, white, steel);
      beam(a, node(k + 1, y), j % 3 === 0 ? 0.2 : 0.1, 0x8589ad, steel);
      if (j % 4 === 1 && k % 3 === 0)
        stone(...a, 0.156, 0.58, j % 8 === 1 ? blue : edge, mast, lamps);
    }
  }
  stone(X, 52, 0, 2.36, 104, 0x414365);
  for (let k = 0; k < 12; k++) {
    const a = (k * tau) / 12;
    box(
      X + Math.cos(a) * 2.41,
      48,
      Math.sin(a) * 2.41,
      0.19,
      96,
      0.19,
      k % 2 ? 0x9390df : 0x627cae,
      lamps,
    );
  }
  function gallery(y, r, h, n) {
    stone(X, y - h * 0.45, 0, r * 0.83, h * 0.54, metal, taper);
    stone(X, y, 0, r, h * 0.79, 0x3b4162, taper);
    stone(X, y + h * 0.48, 0, r, h * 0.23, 0xaab0c2, cap);
    for (let [offset, rad, thick, c] of [
      [-0.66, 0.68, 0.24, warm],
      [-0.52, 0.76, 0.23, white],
      [-0.38, 0.81, 0.32, dark],
      [-0.22, 0.858, 0.22, blue],
      [0.29, 0.997, 0.26, edge],
      [0.42, 1.012, 0.37, dark],
      [0.59, 0.92, 0.21, white],
    ]) {
      light(X, y + h * offset, 0, r * rad, thick, c);
    }
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        pt = (u, v) => [
          X + r * u * Math.cos(a),
          y + h * v,
          r * u * Math.sin(a),
        ];
      beam(pt(0.816, -0.34), pt(1, 0.35), 0.095, white, steel);
      for (let j = 0; j < 2; j++) {
        const v = -0.125 + j * 0.24;
        box(
          ...pt(0.904 + v * 0.26, v),
          0.187,
          h * 0.184,
          ((r * tau) / n) * 0.64,
          (i * 7 + j * 3) % 11 < 4 ? edge : j ? 0x939be6 : 0x567597,
          lamps,
          [0, -a, 0],
        );
      }
      if (i % 8 === 0)
        stone(...pt(0.92, 0.627), 0.16, 0.32, signal, mast, lamps);
    }
  }
  gallery(84.2, 8.43, 9.28, 64);
  gallery(108.1, 5.72, 5.05, 48);
  // Open crown, tuning rings and stepped antenna.
  for (let k = 0; k < 10; k++) {
    const a = (k * tau) / 10;
    beam(
      [X + 3 * Math.cos(a), 110, 3 * Math.sin(a)],
      [X + 2.28 * Math.cos(a), 118, 2.28 * Math.sin(a)],
      0.249,
      white,
      steel,
    );
  }
  stone(X, 117.9, 0, 2.57, 0.41, metal);
  light(X, 118.25, 0, 2.63, 0.21, edge);
  stone(X, 137, 0, 0.7, 39, 0xded9df);
  for (let j = 0; j < 16; j++) {
    const r = j < 6 ? 1.55 : j < 11 ? 1.2 : 0.97,
      y = 122 + 2.12 * j;
    stone(X, y, 0, r, 1.44, j % 3 === 0 ? 0x994a4c : 0xc0b5b4);
    light(X, y + 0.77, 0, r + 0.17, 0.21, j % 3 === 0 ? signal : white);
    stone(X, y - 0.75, 0, r + 0.095, 0.22, dark);
  }
  light(X, 156.6, 0, 1.09, 0.57, signal);
  glow(X, 156.6, 0.6, signal, 6, 0.65, skyline);
  // Elevator. Cables pass through the open centre of each segmented transfer ring.
  const cx = 43,
    cz = -16;
  // Tethers disappear into the haze above the highest hub.
  const cable = new T.MeshBasicMaterial({
    fog: false,
    transparent: true,
    depthWrite: false,
  });
  cable.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float altitude;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "altitude=(instanceMatrix*vec4(transformed,1.)).y;\n#include <project_vertex>",
      );
    shader.fragmentShader =
      "varying float altitude;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "diffuseColor.a*=1.-smoothstep(493.,812.,altitude);\n#include <opaque_fragment>",
      );
  };
  // A stepped transit concourse spans the waterfront between both anchor points.
  for (const [x, z, r] of [
    [X, 0, 16.4],
    [cx, cz, 21.5],
  ]) {
    for (let level = 0; level < 3; level++) {
      const radius = r - level * 1.86,
        y = level * 3.2;
      stone(x, y + 1.5, z, radius, 3.1, 0x303653);
      light(x, y + 2.92, z, radius + 0.22, 0.19, level === 2 ? edge : blue);
      stone(x, y + 3.127, z, radius + 0.33, 0.275, metal);
      for (let i = 0; i < 40; i++) {
        const a = (tau * i) / 40,
          dx = Math.sin(a) * radius,
          dz = Math.cos(a) * radius;
        box(
          x + dx,
          y + 1.72,
          z + dz,
          radius * 0.12,
          1.133,
          0.176,
          i % 5 === level ? 0x444961 : i % 4 ? 0x7193ac : warm,
          lamps,
          [0, a, 0],
        );
      }
    }
  }
  const end = (point) => [X + point * 57, 4.57, 9.8 - point * 16];
  for (let j = 0; j < 22; j++) {
    const a = end(j / 22),
      b = end((j + 1) / 22);
    beam(a, b, 3.12, 0x202539, steel);
    for (let h of [-0.84, 0.84])
      beam(
        [a[0], a[1] + h, a[2] + 1.69],
        [b[0], b[1] + h, b[2] + 1.69],
        0.152,
        blue,
        lamps,
      );
    beam(
      [a[0], 3.57, a[2] + 1.72],
      [b[0], 5.56, b[2] + 1.72],
      0.24,
      white,
      steel,
    );
    if (j % 3 === 0) stone(a[0], 1.55, a[2], 0.356, 3.1, metal);
  }
  const point = (a, r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12,
      r = i % 2 ? 5.8 : 3.7;
    beam(
      point(a, r, 0),
      point(a, r, 846),
      i % 3 === 0 ? 0.48 : 0.32,
      i % 3 === 0 ? 0xc7c0c7 : 0x625d7a,
      cable,
    );
    if (i % 3 === 0)
      beam(point(a + 0.08, r, 0), point(a + 0.08, r, 846), 0.18, edge, cable);
  }
  stone(cx, 423, cz, 1.12, 846, dark, mast, cable);
  function ring(y, r, t, c, mat = steel) {
    part(hoop, cx, y, cz, r, r, t / 0.014, c, mat, [Math.PI / 2, 0, 0]);
  }
  function hub(y, R, height, n, phase) {
    const levels = [
      [-0.62, 0.72, metal],
      [-0.48, 0.9, 0x484962],
      [-0.35, 1, white],
      [-0.24, 0.95, warm],
      [0.29, 1, 0x827995],
      [0.46, 0.88, white],
      [0.63, 0.59, metal],
    ];
    for (const [dy, r, c] of levels)
      ring(y + dy * height, r * R, 0.42, c, c === warm ? lamps : steel);
    for (const r of [0.26, 0.45, 0.86]) ring(y, r * R, 0.66, 0xaea5ac);
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n + phase,
        b = a + tau / n;
      const p = (angle, r, h) => point(angle, r * R, y + height * h);
      const bar = (a, b, w, c, lit = false) =>
        beam(a, b, w, c, lit ? lamps : steel);
      bar(p(a, 0.97, -0.32), p(b, 0.97, 0.3), 0.32, white);
      bar(p(a, 0.97, 0.3), p(b, 0.97, -0.32), 0.23, metal);
      bar(p(a, 1, -0.35), p(a, 1, 0.29), 0.45, metal);
      if (j % 2 === 0) {
        bar(p(a, 0.19, 0.06), p(a, 0.88, 0.46), 0.55, white);
        bar(p(a, 0.19, -0.13), p(a, 0.9, -0.48), 0.61, metal);
        bar(p(a, 0.47, -0.12), p(a, 0.95, -0.34), 0.35, warm, true);
      }
      const rot = [0, -a, 0],
        seg = (R * tau) / n;
      if (j % 6 !== 0) {
        box(
          ...p(a, 0.818, 0),
          R * 0.153,
          height * 0.61,
          seg * 0.841,
          j % 3 === 0 ? 0x9f7357 : 0x434355,
          steel,
          rot,
        );
        for (let k of [-1, 1])
          box(
            ...p(a, 0.9, k * 0.151),
            0.27,
            height * 0.068,
            seg * 0.68,
            k === 1 ? edge : blue,
            lamps,
            rot,
          );
        box(
          ...p(a, 0.911, -0.322),
          R * 0.167,
          height * 0.102,
          seg * 0.891,
          j % 5 ? 0xb2abb5 : dark,
          steel,
          rot,
        );
      } else {
        box(
          ...p(a, 1.02, 0),
          R * 0.176,
          height * 0.91,
          seg * 0.88,
          0x575674,
          steel,
          rot,
        );
        for (let k of [-1, 1])
          box(
            ...p(a, 1.014, k * 0.43),
            R * 0.21,
            0.56,
            seg * 0.94,
            white,
            steel,
            rot,
          );
        box(...p(a, 1.118, 0), 0.38, 0.41, seg * 0.81, signal, lamps, rot);
        bar(p(a, 1, 0.46), p(a, 0.18, 1.97), 0.31, white);
        bar(p(a, 1, -0.46), p(a, 0.18, -1.65), 0.24, metal);
        bar(p(a, 1, 0), p(a, 1.32, 0), 0.65, metal);
        box(...p(a, 1.28, 0), 1.03, 4.12, 1.17, 0xb2b0bc, steel, rot);
        light(...p(a, 1.28, 0.27), 0.42, 0.49, signal);
      }
    }
    stone(cx, y, cz, 6.57, height * 1.35, metal);
    for (let i of [-1, 1])
      light(cx, y + i * height * 0.667, cz, 7.29, 0.42, warm);
  }
  hub(61, 16, 9, 24, 0.02);
  hub(151, 31, 14.8, 48, 0.27);
  hub(274, 23.3, 11, 36, 0.45);
  hub(451, 40, 19, 48, 0.1);
  const cabin = new T.Group();
  const mat = new T.MeshBasicMaterial({ color: warm, fog: false });
  for (let y of [-2.5, -1.5, 0, 1.5, 2.5]) {
    const m = new T.Mesh(mast, y === 0 ? steel : mat);
    m.scale.set(4, y === 0 ? 4 : 0.44, 4);
    m.position.y = y;
    cabin.add(m);
  }
  skyline.add(cabin);
  return (t) => cabin.position.set(cx, 80 + 48 * Math.sin(t * 0.071), cz + 4.4);
}
