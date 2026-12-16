import * as T from "three";

// The inner ward shares no storefront templates, menu boards or merchandise.
export function institutions({
  box,
  part,
  beam,
  roundBase,
  ball,
  solid,
  lit,
  polished,
  glow,
  texture,
  glass,
  breeze,
}) {
  const plane = new T.PlaneGeometry(),
    ring = new T.TorusGeometry(0.5, 0.015, 7, 52);
  const dark = 0x191e2b,
    steel = 0x536278,
    bronze = 0x906c48,
    porcelain = 0xa2a1a8,
    ink = 0x101420;
  const prism = new T.OctahedronGeometry(0.5);
  const core = new T.IcosahedronGeometry(0.5, 1),
    cage = new T.SphereGeometry(0.5, 24, 14);
  const orbit = new T.MeshBasicMaterial({
    wireframe: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const hologram = new T.MeshPhongMaterial({
    flatShading: true,
    emissive: 0x2d1512,
    shininess: 45,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  for (const mat of [orbit, hologram])
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.pulse = breeze;
      shader.vertexShader =
        "uniform float pulse;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
    vec3 transformed=position;
    float a=pulse*.379+instanceMatrix[3].z;
    transformed.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xz;
    transformed.y+=.035*sin(2.2*a);
   `,
        );
    };
  const screens = Array.from(
    { length: 3 },
    (_, i) =>
      new T.MeshBasicMaterial({
        map: texture(512, 256, (c) => {
          const col = ["#a1cfeb", "#ff946c", "#83f5e9"][i];
          c.fillStyle = "#0d1826";
          c.fillRect(0, 0, 512, 256);
          c.strokeStyle = "#283952";
          c.lineWidth = 1;
          for (let k = 0; k <= 512; k += 16) {
            c.beginPath();
            c.moveTo(k, 0);
            c.lineTo(k, 256);
            c.moveTo(0, k);
            c.lineTo(512, k);
            c.stroke();
          }
          c.fillStyle = col;
          c.strokeStyle = col;
          for (let k = 0; k < 5; k++) {
            c.beginPath();
            c.ellipse(
              181,
              123,
              43 + k * 20,
              77 - k * 8,
              k * 0.54 + 2 * i,
              0,
              Math.PI * 2,
            );
            c.stroke();
          }
          for (let j = 0; j < 95; j++) {
            const a = j * 2.41,
              r = Math.sqrt(j + 1) * 9.6;
            c.fillRect(
              180 + Math.cos(a) * r,
              122 + Math.sin(a) * r,
              2 + (j % 4),
              3,
            );
          }
          for (let k = 0; k < 22; k++) {
            c.fillStyle = k % 4 ? col : "#476077";
            c.fillRect(
              338,
              26 + 9 * k,
              16 + 103 * Math.abs(Math.sin(k + i * 2)),
              k % 4 ? 2 : 4,
            );
            c.fillRect(477, 26 + 9 * k, 6, 4);
          }
          for (let j = 0; j < 22; j++)
            c.fillRect(42 + j * 12, 225, 8, 2 + 6 * (j % 3));
        }),
      }),
  );
  const seal = new T.MeshBasicMaterial({
    map: texture(512, 216, (c) => {
      c.fillStyle = "#161928";
      c.fillRect(0, 0, 512, 216);
      c.fillStyle = "#b59872";
      c.fillRect(19, 22, 4, 171);
      c.fillRect(42, 85, 424, 2);
      c.font = "22px monospace";
      c.fillText("IX  /  RESTRICTED     00-01", 44, 61);
      c.fillStyle = "#98b3be";
      c.fillText("REGISTRY     CLOSED", 44, 127);
      c.fillStyle = "#ffcca1";
      c.fillText("ACCESS       ACTIVE", 44, 172);
    }),
  });
  return function hall(s, x, z, index, lift = 0) {
    // Paired lots are individually assigned to different civic functions.
    const theme = (
      s < 0
        ? [0, 1, 2, 0, 2, 3, 4, 3, 2, 4, 1, 2, 0, 1, 0, 2, 4]
        : [1, 0, 4, 1, 3, 2, 3, 4, 3, 2, 4, 1, 2, 0, 4, 1, 0]
    )[index - 39];
    const hue = [0xffc682, 0xa5cfea, 0x7ce0f3, 0xff7347, 0x77e6bf][theme];
    const rot = [0, (-s * Math.PI) / 2, 0];
    const p = (u, h, v) => [s * (x + u), h + lift, z + s * v];
    const B = (u, h, v, W, H, D, c, m = solid, r) =>
      box(...p(u, h, v), W, H, D, c, m, r);
    const C = (u, h, v, r, H, c, m = solid) =>
      part(roundBase, ...p(u, h, v), r, H, r, c, m);
    const hoop = (u, h, v, r, c, angle = 0) =>
      part(ring, ...p(u, h, v), r, r, r, c, lit, [
        angle,
        (-s * Math.PI) / 2,
        0,
        "YXZ",
      ]);
    const data = (u, h, v, w, d, t = 0) =>
      part(plane, ...p(u, h, v), w, d, 1, 0xffffff, screens[t], rot);
    const rod = (a, b, r, c) => beam(p(...a), p(...b), r, c, polished);
    B(2.8, 0.103, 0, 5.78, 0.17, 9.58, dark, polished);
    B(2.8, 3.088, 0, 5.79, 0.165, 9.6, steel);
    B(5.74, 1.63, 0, 0.26, 3, 9.58, ink);
    for (let j = -6; j <= 6; j++) {
      const v = j * 0.732;
      B(5.564, 1.61, v, 0.122, 2.734, 0.704, j % 2 ? dark : 0x333842, polished);
      B(2.85, 0.196, v, 5.65, 0.014, 0.008, steel);
      if (j % 2 === 0) B(2.76, 2.992, v, 4.973, 0.062, 0.052, hue, lit);
      if (j % 3 === 0) B(5.482, 1.627, v, 0.037, 2.446, 0.038, hue, lit);
    }
    part(
      plane,
      ...p(0.014, 1.602, 0),
      9.536,
      2.84,
      1,
      0xffffff,
      glass.clear,
      rot,
    );
    for (let j = -3; j <= 3; j++) {
      B(0, 1.627, j * 1.58, 0.136, 2.946, 0.058, steel, polished);
      B(0.087, 2.891, j * 1.58, 0.205, 0.252, 0.119, dark);
    }
    for (let a of [-1, 1]) {
      B(2.763, 1.62, a * 4.771, 5.62, 2.878, 0.096, dark);
      B(2.874, 0.239, a * 4.66, 5.689, 0.042, 0.051, hue, lit);
      B(-0.059, 1.584 + a * 1.374, 0, 0.166, 0.061, 9.552, steel);
    }
    // The central observation room and the first archive each have a secondary
    // work area behind the street-facing exhibits.
    if (index === 41 && s < 0) {
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.284;
        const v = Math.sin(a) * 3.71,
          u = 4.82 - 0.91 * (1 - Math.cos(a));
        B(u, 1.114, v, 0.64, 0.144, 0.861, steel, polished, [0, -a * 0.24, 0]);
        B(u, 1.33, v, 0.15, 0.45, 0.113, bronze);
        data(u - 0.148, 1.58, v, 0.715, 0.409, j % 2 ? 1 : 2);
        C(u - 0.41, 0.49, v, 0.084, 0.63, steel);
        C(u - 0.41, 0.798, v, 0.39, 0.089, dark);
      }
    }
    if (index === 49 && s < 0) {
      // Back of the extraction head. Only visible through the archive gallery.
      B(1.369, 1.878, 2.08, 0.16, 0.401, 0.87, dark, polished);
      part(plane, ...p(1.281, 1.878, 2.08), 0.8, 0.334, 1, 0xffffff, seal, rot);
    }
    if (theme === 1 && !lift) {
      B(1.592, 2.64, 0, 0.161, 0.157, 9.16, steel);
      const v = ((index % 5) - 2) * 1.041;
      B(1.58, 1.871, v, 0.26, 1.45, 0.229, bronze);
      B(1.91, 1.385, v, 0.816, 0.097, 0.66, steel);
      for (let k = 0; k < 3; k++)
        B(
          1.89,
          1.5 + k * 0.127,
          v,
          0.589,
          0.101,
          0.562,
          k === 1 ? bronze : dark,
        );
    }
    if (theme === 3) {
      for (let a of [-1, 1]) {
        for (let j = 0; j < 5; j++)
          B(
            3.71,
            1.89 + j * 0.155,
            a * 4.31,
            2.97,
            0.085,
            0.08,
            steel,
            polished,
          );
        B(1.38, 1.23, a * 4.01, 0.46, 1.97, 0.58, dark);
        data(1.138, 1.51, a * 4.01, 0.448, 0.702, 1);
      }
    }
    if (theme === 0) {
      // Reception dais, the six-part seal on a fluted wall, queue rails.
      for (let a of [-1, 1]) {
        const v = 3.44 * a;
        B(2.837, 1.553, v, 0.602, 2.657, 0.67, dark);
        for (let j = -2; j <= 2; j++)
          B(2.498, 1.554, v + 0.129 * j, 0.077, 2.592, 0.047, bronze);
        B(2.418, 1.553, v, 0.055, 2.316, 0.027, hue, lit);
        B(2.834, 0.385, v, 0.869, 0.28, 0.939, steel);
        B(2.834, 2.84, v, 0.869, 0.204, 0.939, steel);
      }
      for (let j = -18; j <= 18; j++)
        B(
          4.913,
          1.56,
          j * 0.241,
          0.169,
          2.72,
          0.127,
          j % 2 ? bronze : steel,
          polished,
        );
      hoop(4.68, 1.918, 0, 1.447, hue);
      for (let j = 0; j < 6; j++) {
        let t = (j * Math.PI) / 3;
        B(
          4.678,
          1.918 + 0.424 * Math.sin(t),
          0.424 * Math.cos(t),
          0.082,
          0.055,
          0.548,
          hue,
          lit,
          [-t - 0.755, 0, 0],
        );
      }
      for (let i = 0; i < 3; i++)
        B(
          3.61,
          0.263 + i * 0.112,
          0,
          3.03 - i * 0.36,
          0.126,
          5.94 - i * 0.436,
          steel,
        );
      B(2.827, 0.882, 0, 0.734, 0.726, 4.31, dark);
      B(2.823, 1.248, 0, 0.802, 0.115, 4.43, porcelain);
      B(2.452, 0.944, 0, 0.03, 0.067, 4.31, bronze, lit);
      for (let a of [-1, 1]) {
        B(2.76, 1.439, a * 1.45, 0.24, 0.327, 0.562, ink);
        data(2.633, 1.443, a * 1.45, 0.517, 0.234);
        for (let i = 0; i < 3; i++) {
          C(0.628 + i * 0.734, 0.64, a * 1.596, 0.061, 0.901, bronze, polished);
          C(0.628 + i * 0.734, 0.254, a * 1.596, 0.276, 0.13, steel);
        }
        B(1.362, 1.045, a * 1.596, 1.492, 0.106, 0.021, dark);
      }
    } else if (theme === 1 || theme === 4) {
      for (let k = -4; k <= 4; k++) {
        const v = k * 1.043,
          u = theme === 1 ? 2.994 : 1.92;
        B(u, 1.609, v, 1.414, 2.759, 0.895, ink, polished);
        for (let j = 0; j < 11; j++) {
          B(
            u - 0.721,
            0.424 + j * 0.233,
            v,
            0.083,
            0.193,
            0.832,
            j % 3 ? dark : steel,
          );
          B(
            u - 0.772,
            0.425 + j * 0.233,
            v - 0.237,
            0.026,
            0.031,
            0.205,
            j % 3 === 0 ? hue : 0x476475,
            lit,
          );
          for (let a = 0; a < 3; a++)
            B(
              u - 0.771,
              0.435 + j * 0.233,
              v + 0.176 + a * 0.071,
              0.021,
              0.028,
              0.036,
              (j + k + a) % 5 ? hue : 0xffc390,
              lit,
            );
        }
        if (theme === 1 && k % 3 === 0) {
          B(1.123, 0.797, v, 0.513, 1.16, 0.723, steel);
          data(0.849, 1.172, v, 0.687, 0.394);
        }
      }
      if (theme === 4)
        for (let k = 0; k < 4; k++)
          B(
            1.024,
            2.791 - k * 0.116,
            0,
            0.103,
            0.104,
            9.47,
            k % 3 === 0 ? steel : dark,
          );
    } else if (theme === 2) {
      data(5.43, 1.726, 0, 4.077, 2.21);
      C(2.525, 0.486, 0, 2.252, 0.536, dark);
      C(2.525, 0.754, 0, 2.32, 0.055, hue, lit);
      C(2.525, 0.799, 0, 2.363, 0.058, steel);
      part(cage, ...p(2.525, 1.822, 0), 1.637, 1.637, 1.637, hue, orbit);
      part(core, ...p(2.525, 1.822, 0), 0.676, 0.676, 0.676, hue, hologram);
      for (let a of [-1, 1]) {
        hoop(2.525, 1.789, 0, 2.093, hue, a * 1.18);
        for (let k = 0; k < 3; k++) {
          let v = a * (2.19 + k * 0.814);
          B(1.559, 0.68, v, 0.56, 0.952, 0.751, dark);
          data(1.26, 1.333, v, 0.736, 0.416, 2);
          B(1.4, 1.081, v, 0.496, 0.062, 0.727, steel);
        }
      }
      glow(...p(1.94, 1.865, 0), hue, 2.649, 0.26);
    } else {
      // Enclosed industrial bays. Moving crystalline workpieces and suspended tooling.
      B(2.86, 0.527, 0, 2.19, 0.65, 9.37, dark);
      for (let k = -11; k <= 11; k++) {
        B(1.753, 0.528, k * 0.386, 0.047, 0.431, 0.334, steel);
        for (let a of [-1, 1])
          B(
            1.721,
            0.511 + a * 0.102,
            k * 0.386,
            0.023,
            0.032,
            0.234,
            k % 3 ? ink : bronze,
          );
      }
      for (let k = -12; k <= 12; k++)
        B(2.86, 0.881, k * 0.37, 2.211, 0.092, 0.305, steel, polished);
      B(2.896, 2.801, 0, 0.637, 0.224, 9.34, bronze);
      for (let j = -1; j <= 1; j++) {
        const v = j * 2.885;
        C(2.781, 1.007, v, 1.482, 0.15, ink);
        C(2.781, 2.52, v, 0.61, 0.079, bronze);
        for (let a of [-1, 1]) {
          B(2.791, 2.412, v + a * 0.264, 0.152, 0.328, 0.074, steel);
          B(2.793, 2.342, v + a * 0.261, 0.212, 0.081, 0.128, porcelain);
        }
        C(2.781, 1.099, v, 1.245, 0.062, hue, lit);
        part(prism, ...p(2.781, 1.747, v), 1.003, 1.234, 1.105, hue, hologram);
        hoop(3.195, 1.708, v, 1.689, hue);
        C(2.781, 2.626, v, 0.452, 0.392, steel);
        for (let a of [-1, 1]) {
          const p1 = [2.133, 1.055, v + a * 1.021],
            p2 = [2.17, 1.895, v + a * 1.143],
            p3 = [2.48, 2.269, v + a * 0.568];
          rod(p1, p2, 0.178, bronze);
          rod(p2, p3, 0.151, porcelain);
          for (let pt of [p1, p2, p3])
            part(ball, ...p(...pt), 0.245, 0.245, 0.245, steel, polished);
        }
        data(5.47, 1.651, v, 1.828, 1.055, 1);
      }
    }
    return theme;
  };
}
