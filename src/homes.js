import * as T from "three";

// Each lot has a separate entrance side, eave, setback and garden boundary.
const homes = {
  L0: [0, 1, 7.23, 8.81, 2, 1, 0],
  R0: [3, -1, 7.7, 7.79, 2, 0, 3],
  R1: [1, 1, 8.52, 8.51, 2, 0, 0],
  L3: [4, -1, 8.16, 8.34, 1, 2, 1],
  R4: [2, 1, 7.82, 7.49, 2, 3, 2],
  R5: [5, -1, 8.77, 8.89, 2, 2, 0],
  R7: [0, 1, 7.61, 7.83, 1, 1, 3],
  L8: [1, -1, 8.64, 8.42, 2, 0, 0],
  R8: [3, 1, 7.19, 7.91, 2, 3, 1],
  L9: [2, -1, 7.93, 8.24, 1, 2, 3],
  R10: [4, 1, 8.68, 8.49, 2, 1, 1],
  L11: [5, 1, 7.59, 8.26, 2, 0, 2],
  R11: [0, -1, 8.45, 7.24, 1, 2, 0],
  L12: [3, 1, 7.89, 8.51, 2, 3, 3],
  R13: [1, -1, 7.69, 8.18, 2, 2, 1],
  L14: [3, -1, 8.93, 7.97, 1, 0, 2],
  R14: [4, 1, 7.66, 8.36, 2, 1, 3],
  L15: [2, -1, 8.55, 8.92, 2, 2, 0],
  L16: [1, 1, 7.99, 7.83, 1, 3, 2],
  R17: [0, -1, 7.68, 8.51, 2, 1, 1],
  L18: [4, -1, 8.99, 8.85, 2, 0, 3],
  R19: [5, 1, 8.45, 7.41, 2, 3, 1],
  R20: [3, -1, 8.1, 7.66, 2, 2, 0],
  R24: [4, 1, 7.88, 8.2, 1, 1, 1],
  R26: [2, -1, 8.71, 8.49, 2, 3, 2],
  L27: [0, 1, 7.86, 8.1, 1, 0, 0],
  L23: [0, 1, 8.73, 7.72, 2, 3, 0],
  L25: [2, 1, 8.4, 8.53, 1, 1, 2],
  L32: [4, -1, 8.85, 8.21, 2, 0, 1],
};
export function homesBuilder({
  cedar,
  lime,
  room,
  box,
  part,
  beam,
  tube,
  panel,
  paving,
  solid,
  lit,
  roundBase,
  ball,
  shade,
  lamp,
  planter,
  spray,
  leafMat,
  flowerMat,
  tree,
  polished,
  breeze,
  glow,
}) {
  const cement = new T.MeshLambertMaterial({ color: 0xc2bbae });
  const plaster = [0xf1e8d5, 0xdbcfb6, 0x897569, 0xb3a5a0, 0xd4c5b7, 0x697274];
  const tile = [0x434052, 0x32333e, 0x624a47, 0x3f4352, 0x614138, 0x353441];
  const slat = [0x695049, 0x82563a, 0x4b3029, 0x3d3631, 0x6d3932, 0x3f3a3a];

  const cut = new T.Shape();
  cut.moveTo(-0.5, 0);
  cut.lineTo(0.5, 0);
  cut.lineTo(0, 1);
  cut.closePath();
  const triangle = new T.ShapeGeometry(cut);
  // Hipped roofs share a unit mesh. The ridge runs along local Z.
  const hip = new T.BufferGeometry();
  const corners = [
    [-0.5, 0, -0.5],
    [0.5, 0, -0.5],
    [0.5, 0, 0.5],
    [-0.5, 0, 0.5],
    [0, 1, -0.23],
    [0, 1, 0.23],
  ];
  hip.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 3, 3, 5, 4, 3, 4, 0].flatMap(
        (i) => corners[i],
      ),
      3,
    ),
  );
  hip.computeVertexNormals();
  const blade = new T.PlaneGeometry(0.078, 0.33, 1, 6);
  const swaying = new T.MeshLambertMaterial({ side: T.DoubleSide });
  swaying.onBeforeCompile = (shader) => {
    shader.uniforms.wind = { value: breeze };
    shader.vertexShader =
      "uniform float wind;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 float a=wind*2.+instanceMatrix[3].z;
 transformed.x+=(1.-uv.y)*(.044*sin(a)+.035*cos(a*2.4));
 transformed.z+=(1.-uv.y)*.074*sin(a+uv.y*1.6);
 `,
      );
  };
  return function residence(s, z, i) {
    const [style, door, x, w, levels, fence, garden] = homes[
      (s < 0 ? "L" : "R") + i
    ] ?? [3, -s, 7.64, 8.24, 2, 2, 3];
    const half = w / 2,
      D = 5.71,
      edge = 4.65;
    const p = (u, h, v) => [s * u, h, z + s * v];
    const B = (u, h, v, dx, dy, dz, c, m = solid, r) =>
      box(
        ...p(u, h, v),
        dx,
        dy,
        dz,
        c,
        m !== solid ? m : c === wood ? cedar : c === wall ? lime : m,
        r,
      );
    const C = (u, h, v, r, dy, c, m = solid) =>
      part(roundBase, ...p(u, h, v), r, dy, r, c, m);
    const rail = (a, b, width, c) => tube(p(...a), p(...b), width, c);
    const wall = plaster[style],
      wood = slat[style],
      roof = tile[style],
      dark = 0x25242c;
    const gate = door * (half - 1.443);
    // Three families of side elevations, chosen once by parcel, clear of the gate.
    const wing = (i + (s > 0 ? 1 : 0)) % 3;
    const vSide = -door * (half - 0.762);
    if (wing === 0) {
      for (let a of [-1, 1]) {
        B(
          x - 1.687,
          1.176,
          vSide + a * 0.719,
          0.109,
          2.278,
          0.108,
          wood,
          cedar,
        );
        B(x - 0.879, 2.333, vSide + a * 0.719, 1.93, 0.159, 0.119, wood, cedar);
      }
      for (let j = 0; j < 8; j++)
        B(x - j * 0.246, 2.414, vSide, 0.097, 0.085, 1.821, wood, cedar);
      B(x - 0.994, 0.287, vSide, 1.374, 0.123, 1.118, wood, cedar);
    } else if (wing === 1) {
      B(x - 0.479, 1.413, vSide, 1.094, 2.742, 1.433, wall, lime);
      B(x - 0.587, 2.836, vSide, 1.53, 0.14, 1.748, roof, solid, [
        0,
        0,
        s * 0.196,
      ]);
      for (let j = 0; j < 7; j++)
        B(
          x - 1.061,
          1.529,
          vSide + (j - 3) * 0.15,
          0.113,
          1.726,
          0.059,
          wood,
          cedar,
        );
    } else {
      B(x - 0.271, 0.678, vSide, 0.633, 0.834, 1.121, 0xb4b1a9);
      for (let j = 0; j < 12; j++)
        B(x - 0.605, 0.386 + j * 0.054, vSide, 0.042, 0.018, 0.916, dark);
      for (let a of [-1, 1])
        B(x - 0.272, 0.177, vSide + a * 0.426, 0.571, 0.25, 0.104, dark);
      B(x - 0.128, 1.784, vSide + 0.425, 0.123, 1.46, 0.072, 0x887765);
    }
    const layer = style === 2 || style === 4;
    const seed = Math.abs(i * 3 + (s + 1) * 2);
    function roofline(start, mid, H, depth, W, rise, across, flat = false) {
      if (W > 4 && (style === 0 || style === 5)) {
        const u = start + depth / 2,
          D = depth + (style === 0 ? 1.16 : 0.82),
          span = W + 0.88;
        B(u, H - 0.054, mid, D, 0.196, span, wood);
        part(hip, ...p(u, H, mid), D, rise, span, roof);
        rail(
          [u, H + rise, mid - span * 0.23],
          [u, H + rise, mid + span * 0.23],
          0.19,
          roof,
        );
        for (let a of [-1, 1]) {
          rail(
            [u - D * 0.5, H, mid + a * span * 0.5],
            [u + D * 0.5, H, mid + a * span * 0.5],
            0.16,
            roof,
          );
          for (let j = -9; j <= 9; j++) {
            const f = j / 9;
            rail(
              [u + a * D * 0.5, H, mid + f * span * 0.5],
              [u, H + rise, mid + f * span * 0.23],
              j % 9 ? 0.058 : 0.128,
              roof,
            );
            rail(
              [u + f * D * 0.5, H, mid + a * span * 0.5],
              [u, H + rise, mid + a * span * 0.23],
              0.048,
              roof,
            );
          }
        }
        return;
      }
      const run = (across ? W : depth) / 2 + 0.39;
      const theta = flat ? 0.069 : Math.atan(rise / run);
      const peak = flat ? run * 0.069 : rise;
      const rad = Math.hypot(run, peak);
      for (let a of [-1, 1]) {
        const rot = across ? [a * s * theta, 0, 0] : [0, 0, -a * s * theta];
        const u = start + depth / 2 + (across ? 0 : (a * run) / 2),
          v = mid + (across ? (a * run) / 2 : 0);
        B(
          u,
          H + peak * 0.5,
          v,
          across ? depth + 0.82 : rad,
          0.173,
          across ? rad : W + 0.81,
          roof,
          solid,
          rot,
        );
        B(
          u,
          H + peak * 0.5 - 0.123,
          v,
          across ? depth + 0.71 : rad,
          0.126,
          across ? rad : W + 0.7,
          wood,
          solid,
          rot,
        );
        const N = Math.ceil((across ? depth : W) * 4);
        for (let j = 0; j <= N; j++) {
          const t = (j / N - 0.5) * ((across ? depth : W) + 0.71);
          B(
            u + (across ? t : 0),
            H + peak * 0.5 + 0.104,
            v + (across ? 0 : t),
            across ? 0.073 : rad,
            0.046,
            across ? rad : 0.073,
            roof,
            solid,
            rot,
          );
        }
        if (across) {
          part(
            triangle,
            ...p(
              start + depth * 0.5 + a * (depth * 0.5 + 0.02),
              H - 0.114,
              mid,
            ),
            run * 2 - 0.59,
            peak + 0.066,
            1,
            wall,
            cement,
            [0, (s * a * Math.PI) / 2, 0],
          );
        } else {
          part(
            triangle,
            ...p(start + depth * 0.5, H - 0.114, mid + a * (W * 0.5 + 0.025)),
            run * 2 - 0.74,
            peak + 0.07,
            1,
            wall,
            cement,
            [0, a * s > 0 ? 0 : Math.PI, 0],
          );
        }
      }
      B(
        start + depth / 2,
        H + peak + 0.091,
        mid,
        across ? depth + 0.88 : 0.311,
        0.189,
        across ? 0.306 : W + 0.88,
        dark,
      );
      if (across && rise > 0.8 && !flat)
        for (let j = 0; j < 4; j++)
          B(
            start - 0.066,
            H + 0.192 + j * 0.089,
            mid,
            0.111,
            0.051,
            0.693 - 0.078 * j,
            wood,
          );
    }
    const front = (u, h, v, w, high, type = 0) => {
      B(u + 0.024, h, v, 0.181, high, w, type ? wood : wall);
      if (type)
        for (let j = 0; j < Math.floor(w / 0.156); j++)
          B(
            u - 0.072,
            h,
            v - w / 2 + 0.106 + j * 0.156,
            0.069,
            high,
            0.046,
            dark,
          );
    };
    // Each storey is a shell. There is no solid cube behind the windows.
    function floor(start, y, mid, W, depth, upper = false) {
      const H = upper ? 2.52 : 2.82;
      const opening = upper
        ? W * [0.67, 0.78, 0.58, 0.54, 0.71, 0.64][style]
        : W - 3.373 - (garden === 1 ? 0.32 : 0);
      const off = upper ? mid : mid - door * 1.174;
      const left = mid - W / 2,
        right = mid + W / 2;
      B(start + depth - 0.126, y + H * 0.5, mid, 0.251, H, W, wall);
      for (let a of [-1, 1]) {
        const e = mid + a * (W * 0.5 - 0.075);
        B(start + depth * 0.5, y + H * 0.5, e, depth, H, 0.15, wall);
        if (layer)
          for (let j = 0; j < 16; j++)
            B(
              start + depth * 0.5,
              y + 0.119 + j * 0.17,
              e + a * 0.085,
              depth,
              0.041,
              0.045,
              wood,
            );
        B(start + 0.054, y + H * 0.5, e, 0.209, H, 0.141, wood);
        // Shallow shuttered clerestories give the side alleys a different rhythm.
        const down = start + 0.302;
        C(down, y + H * 0.5, e + a * 0.168, 0.088, H, roof);
        for (let i of [0.238, 1.83])
          C(down, y + i, e + a * 0.168, 0.122, 0.053, wood);
        const u = start + (upper ? 0.535 : 0.366) * depth;
        const count = (seed + (upper ? 1 : 0)) % 2 === 0 ? 7 : 10;
        const span = count * 0.166;
        B(u, y + 1.718, e + a * 0.135, span + 0.097, 0.95, 0.081, dark);
        B(
          u,
          y + 1.718,
          e + a * 0.179,
          span,
          0.839,
          0.026,
          upper && style !== 0 ? 0x665149 : 0x374055,
          polished,
        );
        for (let j = 0; j <= count; j++)
          B(
            u + j * 0.166 - span * 0.5,
            y + 1.718,
            e + a * 0.209,
            0.036,
            0.893,
            0.061,
            wood,
          );
        B(u, y + 1.718, e + a * 0.224, span, 0.043, 0.029, dark);
        B(u, y + 2.247, e + a * 0.207, span + 0.329, 0.093, 0.479, roof);
        B(u, y + 1.241, e + a * 0.147, span + 0.229, 0.098, 0.302, wood);
      }
      B(start + depth * 0.5, y + 0.055, mid, depth, 0.11, W, wood);
      B(start + depth * 0.5, y + H - 0.097, mid, depth, 0.201, W, wood);
      const a = off - opening / 2,
        b = off + opening / 2;
      front(
        start,
        y + H * 0.5,
        (left + a) / 2,
        a - left,
        H,
        layer && (!upper || style === 2),
      );
      front(
        start,
        y + H * 0.5,
        (right + b) / 2,
        right - b,
        H,
        layer && (!upper || style === 2),
      );
      const type = upper
        ? ["home", "tatami", "study"][seed % 3]
        : ["home", "study", "tatami", "home"][garden];
      room(
        s,
        start,
        y + 0.167,
        z + s * off,
        opening,
        H - 0.39,
        type,
        seed + Number(upper),
      );
      B(start - 0.136, y + 0.724, off, 0.38, 0.118, opening + 0.19, wood);
      B(
        start - 0.179,
        y + H - 0.116,
        off,
        0.641,
        0.093,
        opening + 0.5,
        roof,
        solid,
        [0, 0, s * 0.105],
      );
      if (!upper && (style === 0 || style === 2 || style === 5)) {
        // Raised engawa, deep rain eaves, pocket screens at one end.
        const reach = style === 2 ? 1.14 : 0.82;
        for (let k = 0; k < 6; k++)
          B(
            start - (reach * (k + 0.5)) / 6,
            y + 0.178,
            off,
            reach / 6 - 0.012,
            0.091,
            opening + 0.26,
            wood,
          );
        for (let a of [-1, 1]) {
          B(
            start - reach + 0.1,
            y + 1.32,
            off + a * opening * 0.5,
            0.092,
            2.59,
            0.091,
            wood,
          );
          B(
            start - reach + 0.1,
            y + 0.036,
            off + a * opening * 0.5,
            0.203,
            0.21,
            0.204,
            0x79736d,
          );
        }
        B(
          start - reach * 0.55,
          y + 2.55,
          off,
          reach * 1.32,
          0.135,
          opening + 0.51,
          roof,
          solid,
          [0, 0, s * 0.127],
        );
        for (let j = 0; j < 8; j++)
          B(
            start - reach,
            y + 1.36,
            off - door * (opening * 0.5 - 0.091 * j),
            0.065,
            2.26,
            0.04,
            wood,
          );
      }
      if (upper && (style === 0 || style === 2 || style === 5)) {
        // Projected lattice bay.
        for (let h of [0.57, 2.32])
          B(start - 0.236, y + h, off, 0.61, 0.118, opening + 0.24, wood);
        for (let k = -6; k <= 6; k++)
          B(
            start - 0.49,
            y + 1.42,
            off + (k * opening) / 12,
            0.08,
            1.83,
            k % 3 ? 0.026 : 0.073,
            wood,
          );
        B(start - 0.49, y + 1.16, off, 0.09, 0.069, opening, wood);
      }
      if (upper && (style === 1 || style === 3 || style === 4)) {
        if (style === 1 || garden === 3) {
          rail(
            [start - 0.69, y + 1.98, off - 1.4],
            [start - 0.69, y + 1.98, off + 1.4],
            0.036,
            0x999794,
          );
          for (let a of [-1, 1])
            B(start - 0.69, y + 1.59, off + 1.4 * a, 0.048, 0.84, 0.053, dark);
          for (let j = 0; j < 4; j++) {
            const v = off - 0.87 + j * 0.561;
            B(
              start - 0.695,
              y + 1.58,
              v,
              0.045,
              0.803,
              0.484,
              [0x8885a3, 0xc1c4ba, 0xb3a399, 0x7487a0][(seed + j) % 4],
            );
            for (let a of [-1, 1])
              B(
                start - 0.708,
                y + 1.968,
                v + 0.187 * a,
                0.069,
                0.093,
                0.027,
                wood,
              );
          }
        }
        B(start - 0.394, y + 0.123, off, 0.91, 0.174, opening + 0.46, roof);
        for (let j = 0; j < 25; j++)
          B(
            start - 0.822,
            y + 0.687,
            off + (j / 24 - 0.5) * (opening + 0.33),
            0.053,
            1.01,
            0.038,
            dark,
          );
        B(start - 0.822, y + 1.183, off, 0.098, 0.083, opening + 0.43, dark);
        for (let a of [-1, 1])
          B(
            start - 0.435,
            y + 1.182,
            off + a * (opening / 2 + 0.157),
            0.853,
            0.085,
            0.061,
            dark,
          );
      }
    }
    floor(x, 0.189, 0, w, D);
    const top = 3.01;
    if (levels > 1) {
      const inset = [0.76, 0.21, 0.47, 1.416, 0.32, 1.08][style],
        W = w - inset - 0.14;
      const start = x + [0.396, 1.243, 0.267, 1.425, 0.119, 0.887][style];
      const mid = door * (inset - 0.18) * 0.5;
      floor(start, top, mid, W, D - (start - x), true);
      roofline(
        start,
        mid,
        top + 2.59,
        D - (start - x),
        W,
        1.012 + 0.15 * (seed % 4),
        style % 2 === 1,
        style === 3,
      );
      B(
        (x + start) / 2 - 0.26,
        top + 0.044,
        0,
        start - x + 0.91,
        0.195,
        w + 0.59,
        roof,
        solid,
        [0, 0, s * 0.161],
      );
    } else roofline(x, 0, 3.07, D, w, 1.177, style !== 4);
    // Covered genkan with a sliding or glazed entry.
    const u = x - 0.45;
    B(u + 0.195, 1.336, gate, 0.506, 2.402, 1.91, wall);
    B(u - 0.076, 1.393, gate, 0.088, 2.36, 1.433, wood);
    for (let j = -5; j <= 5; j++)
      B(u - 0.151, 1.378, gate + j * 0.119, 0.077, 2.21, 0.038, dark);
    B(u - 0.195, 1.192, gate + 0.419, 0.071, 0.489, 0.046, 0xb18b4f, polished);
    B(u - 0.312, 0.139, gate, 1.207, 0.202, 2.03, 0x979090);
    if (style === 1 || style === 4)
      roofline(u - 0.703, gate, 2.677, 1.27, 2.134, 0.477, true);
    else
      B(u - 0.321, 2.67, gate, 1.664, 0.151, 2.53, roof, solid, [
        0,
        0,
        s * 0.092,
      ]);
    for (let a of [-1, 1])
      B(u - 0.708, 1.417, gate + a * 0.928, 0.1, 2.529, 0.104, wood);
    B(u - 0.16, 2.112, gate - door * 0.862, 0.176, 0.318, 0.147, 0xffcb87, lit);
    lamp(...p(u - 0.312, 2.093, gate - door * 0.86), 0xffac5e, 2.135, 4.71);
    for (let a of [-1, 1]) {
      const v = a * (half - 0.178);
      C(x - 0.178, 1.542, v, 0.091, 2.997, 0x4d4852);
      for (let h of [0.38, 1.6, 2.65]) C(x - 0.178, h, v, 0.125, 0.061, dark);
    }
    if (style === 3 || style === 5) {
      // Slatted canopy over the entry walk, with a side privacy wall.
      const reach = x - edge - 0.32,
        mid = x - reach * 0.5;
      for (let j = 0; j < 11; j++)
        B(mid, 2.52, gate + (j - 5) * 0.186, reach, 0.094, 0.115, wood);
      for (let a of [-1, 1])
        B(x - reach, 1.29, gate + a * 0.876, 0.094, 2.58, 0.086, dark);
      B(mid, 0.497, gate + door * 0.89, reach, 0.957, 0.098, wall);
    }
    // Yard wall, alternating cedar slats, steel pickets and plaster with tile coping.
    const length = x - edge + 0.74;
    paving(28, s * (edge + length / 2), z, length, 9.97, 0.052);
    for (let a of [-1, 1]) {
      B(edge + length / 2, 0.522, a * 4.864, length, 1.033, 0.171, 0x979297);
      const inner = gate + a * 0.83,
        outer = a * 4.87,
        span = Math.abs(inner - outer),
        v = (inner + outer) / 2;
      const height = [0.426, 0.573, 0.272, 0.724][fence];
      const count = Math.ceil(span / 0.65);
      for (let j = 0; j < count; j++) {
        const q = v + ((j + 0.5) / count - 0.5) * span;
        B(edge, height * 0.5, q, 0.204, height, span / count - 0.009, wall);
      }
      B(edge, height, v, 0.239, 0.064, span, roof);
      if (fence === 3) {
        for (let j = 0; j < 4; j++)
          B(edge, height + 0.107 + j * 0.111, v, 0.087, 0.083, span, wood);
      } else {
        const density = Math.ceil(span / (fence === 0 ? 0.189 : 0.135));
        for (let j = 0; j <= density; j++)
          B(
            edge,
            height + 0.394,
            v + (j / density - 0.5) * span,
            0.069,
            0.752,
            fence === 1 ? 0.096 : 0.028,
            fence === 1 ? wood : dark,
          );
        B(edge, height + 0.744, v, 0.105, 0.071, span + 0.084, dark);
      }
      for (let v of [inner, outer]) {
        B(edge, 0.719, v, 0.349, 1.438, 0.296, wall);
        for (let k = 0; k < 6; k++)
          B(edge - 0.179, 0.133 + k * 0.226, v, 0.009, 0.011, 0.294, roof);
        B(edge, 1.467, v, 0.398, 0.078, 0.364, roof);
      }
    }
    for (let j = 0; j < 6; j++)
      B(
        edge + ((x - edge) * (j + 0.5)) / 6,
        0.078,
        gate,
        (x - edge) / 6 - 0.034,
        0.067,
        1.311,
        0xb7afa0,
      );
    if (fence !== 2) {
      for (let j = -6; j <= 6; j++)
        B(edge, 0.603, gate + j * 0.11, 0.044, 1.072, 0.037, dark);
      for (let y of [0.162, 0.973]) B(edge, y, gate, 0.073, 0.072, 1.61, dark);
    }
    B(
      edge - 0.235,
      1.091,
      gate - door * 0.847,
      0.141,
      0.265,
      0.392,
      garden === 2 ? 0x8d3828 : dark,
    );
    B(edge - 0.318, 1.136, gate - door * 0.847, 0.043, 0.052, 0.303, 0x94866a);
    C(edge, 1.619, gate - door * 0.841, 0.199, 0.238, 0xffdb91, lit);
    C(edge, 1.757, gate - door * 0.841, 0.266, 0.049, dark);
    glow(...p(edge - 0.149, 1.608, gate - door * 0.841), 0xffb268, 1.56, 0.378);
    // Trained garden pine, flowering pots or a weeping cherry.
    const tx = edge + (x - edge) * 0.46,
      tv = -door * (garden === 0 ? 2.46 : 2.9);
    if (garden === 0 || garden === 3) {
      rail([tx, 0.039, tv], [tx + 0.231, 2.72, tv + 0.207], 0.146, 0x493126);
      for (let k = 0; k < 5; k++) {
        const a = k * 2.4,
          r = 0.668 - k * 0.111;
        const t = tx + 0.083 * k + r * Math.sin(a),
          v = tv + 0.12 + r * Math.cos(a),
          h = 1.11 + k * 0.422;
        rail(
          [tx + 0.064 * k, h - 0.409, tv + 0.038 * k],
          [t, h, v],
          0.064,
          wood,
        );
        for (let j = 0; j < 17; j++)
          part(
            spray,
            ...p(
              t + 0.423 * Math.sin(j * 2),
              h + 0.182 * Math.cos(j * 6),
              v + 0.492 * Math.cos(j * 2),
            ),
            0.742,
            0.538,
            1,
            j % 3 ? 0x386047 : 0x57713c,
            leafMat,
            [j * 0.193, j * 1.221, j * 0.5],
          );
      }
    } else if (garden === 1) tree(s * tx, z + s * tv, true);
    for (let k = 0; k < (garden === 2 ? 7 : 3); k++)
      planter(
        s * (edge + 0.537 + (k % 2) * 0.281),
        z - s * door * (k * 0.48 + 0.051),
        k % 3,
        0.062,
      );
    for (let k = 0; k < 18; k++) {
      let v = ((k * 0.398) % 5.8) - 3.97;
      if (Math.abs(v - gate * door) < 1.33) continue;
      part(
        spray,
        ...p(edge + 0.58, 0.369, v * door),
        0.945,
        0.82,
        1,
        garden === 2 && k % 4 === 0 ? 0xe5b5c4 : 0x45604a,
        garden === 2 && k % 4 === 0 ? flowerMat : leafMat,
        [0.48, 1.39, k * 0.5],
      );
    }
    shade(s * tx, z + s * tv, 3.48, 3.05, 0.056);
    if (door > 0) {
      C(u - 0.618, 2.34, gate - 0.567, 0.016, 0.429, dark);
      part(
        ball,
        ...p(u - 0.618, 2.132, gate - 0.567),
        0.192,
        0.183,
        0.192,
        0xb6aaa5,
        polished,
      );
      part(
        blade,
        ...p(u - 0.639, 1.871, gate - 0.567),
        1,
        1,
        1,
        0xe7dabb,
        swaying,
        [0, -s * Math.PI * 0.5, 0],
      );
    }
    return { x, width: w };
  };
}
