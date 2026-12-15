import * as T from "three";

// Cross-sections along each loaf. The same indexed meshes are instanced on
// both the window shelves and the outdoor trays, with independent bake tones.
const tau = 2 * Math.PI;
const signed = (n, p) => Math.sign(n) * Math.pow(Math.abs(n), p);
function bakeShape(type) {
  const positions = [],
    colors = [],
    indices = [];
  const rows = type === 0 ? 64 : 40,
    sides = 20;
  for (let i = 0; i <= rows; i++) {
    const t = (i / rows) * 2 - 1,
      end = Math.max(0, 1 - t * t);
    for (let j = 0; j < sides; j++) {
      const a = (tau * j) / sides,
        c = Math.cos(a),
        h = Math.sin(a);
      let x,
        y,
        z = t * 0.5,
        crumb = 0;
      if (type === 0) {
        // Slashes across the crown expose pale crumb.
        const cut =
          Math.max(0, Math.cos(t * 15.71 + c * 2.6)) ** 2 * Math.max(0, h) ** 3;
        const r = end ** 0.37 * (1 - 0.11 * cut);
        x = 0.5 * c * r;
        y = 0.42 + 0.56 * h * r;
        crumb = cut;
      } else if (type === 1) {
        // Rolled crescent with a bowed spine and alternating pastry seams.
        const fold = Math.abs(Math.sin(13 * t + 0.7 * h)) ** 0.37;
        const r = (0.68 + 0.32 * fold) * end ** 0.62 * (1 - 0.52 * Math.abs(t));
        x = 0.62 * t * t - 0.22 + 0.31 * r * c;
        y = 0.44 + 0.52 * r * h - 0.29 * t * t;
        crumb = 0.47 * (1 - fold);
      } else if (type === 2) {
        // Pullman tin with a triple dome above the rim.
        const r = (1 - Math.abs(t) ** 10) ** 0.17;
        x = 0.5 * signed(c, 0.31) * r;
        y =
          0.43 +
          0.43 * signed(h, 0.34) * r +
          Math.max(h, 0) * (0.06 + 0.071 * Math.cos(3 * Math.PI * t));
      } else {
        const twist = a + t * 10;
        const r = (0.84 + 0.16 * Math.cos(twist * 3)) * end ** 0.33;
        x = 0.5 * c * r;
        y = 0.45 + 0.49 * h * r;
        crumb = 0.29 * (1 + Math.cos(twist * 3));
      }
      positions.push(x, Math.max(0, y), z);
      const tint = new T.Color(type === 2 ? 0xffc679 : 0xe79043);
      tint
        .lerp(
          new T.Color(0x873412),
          Math.min(0.92, 0.52 * y + 0.12 * Math.cos(19 * t + 3 * a) + 0.14),
        )
        .lerp(new T.Color(0xffde95), crumb)
        .multiplyScalar(0.73 + 0.36 * Math.min(1, y * 3));
      colors.push(tint.r, tint.g, tint.b);
      if (i < rows) {
        const p = i * sides + j,
          q = i * sides + ((j + 1) % sides);
        indices.push(p, q, p + sides, q, q + sides, p + sides);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const recipes = [0, 1, 2, 3].map(bakeShape);
const crust = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.86,
  emissive: 0x1e0902,
});
crust.onBeforeCompile = (shader) => {
  shader.vertexShader =
    "varying vec3 crumbPos;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\ncrumbPos=position;",
    );
  shader.fragmentShader =
    "varying vec3 crumbPos;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 vec3 grain=fract(floor(crumbPos*vec3(29.,25.,72.))*vec3(.1031,.1030,.0973));
 grain+=dot(grain,grain.yzx+33.33);
 float flake=fract((grain.x+grain.y)*grain.z);
 diffuseColor.rgb*=.84+.28*flake;
 diffuseColor.rgb+=smoothstep(.94,.999,flake)*vec3(.21,.132,.061);`,
    );
};
const paper = new T.MeshLambertMaterial({ emissive: 0x312013 });
export function breadTray(part, box, p, u, y, v, width, length, seed) {
  const type = seed % 4;
  box(...p(u, y + 0.009, v), width, 0.018, length, 0xffe5ae, paper);
  const [nx, nz, h] = [
    [4, 1, 0.134],
    [3, 3, 0.136],
    [3, 2, 0.214],
    [3, 2, 0.145],
  ][type];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      if (nx * nz > 5 && i === 2 && j === 0 && seed % 3 === 0) continue;
      const k = i * 3 + j * 7 + seed;
      const x = u + width * ((i + 0.5) / nx - 0.5),
        z = v + length * ((j + 0.5) / nz - 0.5);
      const w = (width / nx) * (0.81 + 0.057 * Math.sin(k)),
        d = (length / nz) * (0.87 + 0.055 * Math.cos(k));
      part(
        recipes[type],
        ...p(x, y + 0.018, z),
        w,
        h * (1 + 0.064 * Math.sin(k)),
        d,
        [0xfff6dd, 0xffdfbd, 0xfffef7, 0xf3d4bf][k % 4],
        crust,
        [0, 0.045 * Math.sin(2 * k) + (type === 1 && j % 2 ? Math.PI : 0), 0],
      );
    }
}
