import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
const $ = (id) => document.getElementById(id);
const gl = new T.WebGLRenderer({
  canvas: $("world"),
  antialias: true,
  powerPreference: "high-performance",
});
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(65, 1, 0.055, 970);
const V = T.Vector3,
  pi = Math.PI,
  { sin, cos } = Math;
let seed = 4789;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = (a) => a[Math.floor(rand() * a.length)];
scene.fog = new T.FogExp2(0x354878, 0.0064);
const ambient = new T.HemisphereLight(0xb3ceff, 0xb8919c, 1.04);
const sun = new T.DirectionalLight(0x98cfff, 1.65);
sun.position.set(-20, 45, -28);
const flash = new T.DirectionalLight(0xff1928, 0);
flash.position.set(-15, 22, -40);
scene.add(ambient, sun, flash);
function texture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const grain = texture(512, 512, (c, w, h) => {
  const im = c.createImageData(w, h);
  for (let i = 0; i < im.data.length; i += 4) {
    im.data[i] = rand() * 255;
    im.data[i + 1] = rand() * 255;
    im.data[i + 2] = rand() * 255;
    im.data[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
});
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.colorSpace = T.NoColorSpace;
const nova = { value: 0 };
const sky = new T.Mesh(
  new T.SphereGeometry(730, 40, 24),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { grain: { value: grain }, nova },
    vertexShader: `varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray;
 uniform sampler2D grain;
 uniform float nova;
 float fbm(vec2 p){
 float v=0.,a=.54;
 for(int i=0;i<6;i++){v+=a*texture2D(grain,p/512.).x;p=mat2(1.74,1.12,-1.12,1.74)*p;a*=.51;}
 return v;}
 void main(){
 vec3 d=normalize(ray); float h=max(.0,d.y);
 vec2 uv=d.xz/(.16+h)*vec2(2.,4.);
 float f=fbm(uv*1.65+fbm(uv*2.6)*2.1);
 vec3 col=mix(vec3(.116,.196,.372),vec3(.003,.006,.038),smoothstep(.0,.63,h));
 col=mix(col,vec3(.009,.013,.049),smoothstep(.38,.72,f)*.88);
 vec2 p=d.xy-vec2(-.268,.421);
 float r=length(p)+.0001;
 float energy=1.+nova*6.;
 float ring=exp(-abs(r-.099-f*.024)*155.);
 float fire=.009/r+exp(-r*6.)*(.12+f*.55)+ring*.42+exp(-abs(p.y)*620.-abs(p.x)*8.)+exp(-abs(p.x)*680.-abs(p.y)*18.);
 col+=vec3(1.,.066,.084)*energy*fire*(.45+1.5*f)*max(.0,-d.z);
 col+=vec3(1.,.82,.63)*exp(-r*115.)*5.*max(.0,-d.z);
 col+=vec3(.74,.019,.018)*nova;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  }),
);
scene.add(sky);
const starPoints = [];
for (let i = 0; i < 4200; i++)
  starPoints.push((rand() - 0.5) * 900, rand() * 360, -240 - rand() * 180);
const stars = new T.Points(
  new T.BufferGeometry().setAttribute(
    "position",
    new T.Float32BufferAttribute(starPoints, 3),
  ),
  new T.PointsMaterial({
    color: 0xd7f4ff,
    opacity: 0.73,
    transparent: true,
    fog: false,
    size: 0.92,
    sizeAttenuation: false,
    depthWrite: false,
  }),
);
scene.add(stars);
const road = new Reflector(new T.PlaneGeometry(70, 2940), {
  textureWidth: 768,
  textureHeight: 432,
  multisample: 0,
  clipBias: 0.001,
});
road.rotation.x = -pi / 2;
road.position.z = -1310;
scene.add(road);
const shader = road.material;
shader.uniforms.grain = { value: grain };
shader.uniforms.nova = nova;
shader.vertexShader = shader.vertexShader
  .replace("varying vec4 vUv;", "varying vec4 vUv; varying vec2 ground;")
  .replace("vUv =", "ground=position.xy; vUv =");
shader.fragmentShader = `uniform sampler2D tDiffuse,grain;
uniform float nova;
varying vec4 vUv;varying vec2 ground;
void main(){
vec2 p=ground;
vec3 fine=texture2D(grain,p*.29).rgb;
float patchy=texture2D(grain,p*.003).g*.6+texture2D(grain,p*.014).r*.4;
float wet=smoothstep(.35,.67,patchy);
vec2 uv=vUv.xy/vUv.w+(fine.rg-.5)*vec2(.018,.115)*(1.05-.94*wet);
vec3 mirror=texture2D(tDiffuse,uv).rgb;
float grit=.32+fine.b*1.03;
 grit*=.85+.25*smoothstep(.46,.46+.1,texture2D(grain,p*.019).x);
float edge=1.-smoothstep(.042,.052,abs(abs(p.x)-2.69));
float stripe=step(abs(mod(p.y,129.6)-48.),2.)*step(.5,fract(p.x*.94))*step(abs(p.x),3.);
vec3 tar=vec3(.017,.025,.039)*grit+vec3(.22,.24,.26)*max(edge,stripe)*grit;
float far=smoothstep(12.,123.,vUv.w);
gl_FragColor=vec4(mix(tar+mirror*(.14+wet*.53)*grit+vec3(.17,.008,.01)*nova,vec3(.043,.065,.15),far),1.);
#include <colorspace_fragment>
}`;
let root = scene;
const glowTex = texture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [v, a] of [
    [0, 1],
    [0.08, 0.68],
    [0.26, 0.23],
    [0.6, 0.052],
    [1, 0],
  ])
    g.addColorStop(v, "rgba(255,255,255," + a + ")");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function glow(x, y, z, color, size, opacity = 0.6, parent = root) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: glowTex,
      opacity,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  s.scale.set(size, size, 1);
  s.position.set(x, y, z);
  parent.add(s);
  return s;
}
const solid = new T.MeshLambertMaterial(),
  lit = new T.MeshBasicMaterial();
// Project fine grain and vertical timber streaks in world space to keep texel sizes consistent.
solid.onBeforeCompile = (program) => {
  program.uniforms.surface = { value: grain };
  program.vertexShader =
    "varying vec3 streetPos;\n" +
    program.vertexShader.replace(
      "#include <project_vertex>",
      `
 vec4 localPoint=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localPoint=instanceMatrix*localPoint;
 #endif
 streetPos=(modelMatrix*localPoint).xyz;
 #include <project_vertex>`,
    );
  program.fragmentShader =
    "uniform sampler2D surface; varying vec3 streetPos;\n" +
    program.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 vec2 plan=streetPos.xz+streetPos.y*vec2(.8,.45);
 float fleck=texture2D(surface,plan*.48).g;
 float patina=texture2D(surface,plan*.006).b;
 float streak=texture2D(surface,vec2(dot(streetPos.xz,vec2(.17,.18)),streetPos.y*.007)).r;
 diffuseColor.rgb*=(.36+.34*fleck+.21*patina+.55*streak)*(.62+.38*smoothstep(.0,.45,streetPos.y));
 `,
    );
};
const cube = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 9),
  ball = new T.SphereGeometry(0.5, 12, 9);
const batches = new Map(),
  tmp = new T.Object3D();
function part(geo, x, y, z, w, h, d, color, mat = solid, rotation) {
  const key = [geo.id, mat.id, Math.floor(z / 45)].join("/");
  if (!batches.has(key)) batches.set(key, { geo, mat, items: [] });
  tmp.position.set(x, y, z);
  tmp.scale.set(w, h, d);
  tmp.rotation.set(0, 0, 0);
  if (rotation?.isQuaternion) tmp.quaternion.copy(rotation);
  else if (rotation) tmp.rotation.set(...rotation);
  tmp.updateMatrix();
  batches.get(key).items.push([tmp.matrix.clone(), new T.Color(color)]);
}
function bake() {
  for (const { geo, mat, items } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, items.length);
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    root.add(mesh);
  }
  batches.clear();
}
const box = (...args) => part(cube, ...args);
function beam(a, b, width, color, mat = solid) {
  const start = new V(...a),
    end = new V(...b),
    mid = start.clone().lerp(end, 0.5),
    dir = end.sub(start);
  part(
    cube,
    mid.x,
    mid.y,
    mid.z,
    width,
    dir.length(),
    width,
    color,
    mat,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()),
  );
}
const wood = 0x59312a,
  ink = 0x201c26,
  steel = 0x526171,
  gold = 0xffbe70,
  ice = 0x63eaff,
  rose = 0xff395c;
const lights = [];
function lamp(x, y, z, color, size, power) {
  glow(x, y, z, color, size);
  root.userData.lights.push({ x, y, z, color, power });
}
const pools = Array.from({ length: 6 }, () => {
  let l = new T.PointLight(0, 0, 9, 1.65);
  scene.add(l);
  return l;
});
const signs = new Map();
function sign(x, y, z, text, bg, fg, w, h, angle = 0) {
  const key = [text, bg, fg, w, h].join("/");
  if (!signs.has(key)) {
    const vertical = h > w;
    const map = texture(
      vertical ? 160 : 768,
      vertical ? 640 : 180,
      (c, W, H) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.strokeStyle = fg;
        c.lineWidth = 4;
        c.strokeRect(8, 8, W - 16, H - 16);
        c.fillStyle = fg;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font =
          "bold " +
          Math.floor(
            Math.min(
              vertical ? W * 0.77 : H * 0.71,
              ((vertical ? H : W) * 0.85) / text.length,
            ),
          ) +
          'px "Yu Mincho","SimSun",serif';
        if (vertical)
          [...text].forEach((ch, i) =>
            c.fillText(
              ch,
              W / 2,
              H * (0.09 + (0.82 * (i + 0.5)) / text.length),
            ),
          );
        else c.fillText(text, W / 2, H * 0.54);
      },
    );
    signs.set(key, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
  }
  const panel = new T.Mesh(new T.PlaneGeometry(w, h), signs.get(key));
  panel.position.set(x, y, z);
  panel.rotation.y = angle;
  root.add(panel);
}

import detailsUrl from "./details.png";
const details = new T.TextureLoader().load(detailsUrl);
details.colorSpace = T.SRGBColorSpace;
details.anisotropy = 8;
const panelMat = new T.MeshBasicMaterial({ map: details });
import surfaceUrl from "./surface.png";
const metalMap = new T.TextureLoader().load(surfaceUrl);
metalMap.colorSpace = T.SRGBColorSpace;
metalMap.anisotropy = 8;
const cladding = new T.MeshBasicMaterial({ map: metalMap });
function detail(x, y, z, w, h, angle, u, v, du, dv, material = panelMat) {
  const geo = new T.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  for (let i = 0; i < 4; i++)
    uv.setXY(i, u + du * uv.getX(i), v + dv * uv.getY(i));
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.y = angle;
  root.add(m);
}
import frontageUrl from "./frontage.png";
const atlas = new T.TextureLoader().load(frontageUrl);
atlas.colorSpace = T.SRGBColorSpace;
atlas.anisotropy = 8;
const frontMat = new T.MeshBasicMaterial({ map: atlas });
function facade(s, x, z, w, h, index) {
  const u = [0, 0.18, 0.19, 0.8, 0.81, 1],
    depth = [0, 0, 0.16, 0.16, 0, 0];
  const geo = new T.PlaneGeometry(1, 1, 5, 1);
  for (let i = 0; i < 12; i++) {
    const j = i % 6,
      k = Math.floor(i / 6);
    geo.attributes.position.setXYZ(
      i,
      (u[j] - 0.5) * w,
      (0.5 - k) * h,
      -depth[j],
    );
    geo.attributes.uv.setXY(
      i,
      ((index % 2) + 0.008 + u[j] * 0.984) / 2,
      1 - (Math.floor(index / 2) + 0.012 + 0.976 * k) / 4,
    );
  }
  const frame = new T.Mesh(geo, frontMat);
  frame.rotation.y = (-s * pi) / 2;
  frame.position.set(s * x, 0.14 + h / 2, z);
  root.add(frame);
}

const shadow = new T.MeshBasicMaterial({
  map: glowTex,
  transparent: true,
  depthWrite: false,
  color: 0x03050b,
  opacity: 0.97,
});
function shade(x, z, w, h) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), shadow);
  m.rotation.x = -pi / 2;
  m.position.set(x, 0.027, z);
  root.add(m);
}
const cap = new T.CylinderGeometry(0.1, 0.68, 0.39, 4);
function crossing(z) {
  for (let s of [-1, 1]) {
    let x = s * 3.56;
    part(cyl, x, 2.2, z, 0.122, 4.4, 0.122, 0xf4b12e);
    for (let j = 0; j < 14; j++)
      part(cyl, x, 0.25 + 0.29 * j, z, 0.13, 0.146, 0.13, ink);
    for (let a of [-1, 1]) {
      box(x, 3.96, z, 1.85, 0.19, 0.14, 0xffbf32, solid, [0, 0, a * 0.73]);
      part(cyl, x + a * 0.32, 3, z, 0.56, 0.24, 0.56, ink, solid, [
        pi / 2,
        0,
        0,
      ]);
      part(
        cyl,
        x + a * 0.32,
        3,
        z + 0.14,
        0.34,
        0.04,
        0.34,
        a === s ? rose : 0x552727,
        lit,
        [pi / 2, 0, 0],
      );
    }
    glow(x + s * 0.32, 3, z + 0.22, rose, 1.5);
  }
  for (let i of [-1, 1])
    box(0, 0.023, z - 3 + i * 0.65, 24, 0.046, 0.124, steel);
}
function river(z) {
  for (let s of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      box(s * 3.45, 0.6, z + j * 1.2 - 5, 0.123, 1.2, 0.123, ink);
    for (let j = 0; j < 3; j++)
      box(s * 3.45, 0.46 + j * 0.35, z, 0.16, 0.11, 10.8, 0xb23f30);
    box(s * 3.45, 1.31, z, 0.32, 0.15, 10.8, 0x342322);
    lantern(s * 3.45, 1.65, z);
    box(s * 13, 0.031, z, 18.5, 0.018, 10.79, 0x162f49, lit);
    for (let j = 0; j < 40; j++)
      box(
        s * (4 + rand() * 17),
        0.046,
        z + rand() * 10 - 5,
        rand() * 1.83,
        0.008,
        0.02,
        0x477094,
        lit,
      );
  }
}
function plaza(s, z, i) {
  const x = 10 + (i - 218) * 0.62;
  for (let a = 0; a < 7; a++) {
    box(s * (x + a * 0.58), a * 0.13, z, 0.76, 0.18, 10.79, steel);
    box(s * (x + a * 0.58 - 0.39), a * 0.13, z, 0.035, 0.033, 10.79, ice, lit);
  }
  if (i % 2 === 0) {
    tree(s * (x - 2), z, true);
    lamp(s * (x - 2.4), 2.3, z, rose, 5, 34);
    part(cyl, s * (x - 2), 0.35, z, 4, 0.69, 4, ink);
    part(cyl, s * (x - 2), 0.69, z, 4.1, 0.11, 4.1, rose, lit);
  }
  if (i % 3 === 0) {
    let h = 25 + rand() * 61;
    const cx = s * (x + 14);
    const layers = Math.ceil(h / 12),
      rise = h / layers;
    for (let layer = 0; layer < layers; layer++) {
      const r = 7.4 - 0.19 * layer,
        cy = (layer + 0.5) * rise;
      const glass = new T.CylinderGeometry(r - 0.17, r, rise, 64, 1, true);
      const uv = glass.attributes.uv;
      for (let j = 0; j < uv.count; j++) {
        // Sample lit offices along the curved wall.
        uv.setXY(
          j,
          0.506 + (layer % 3 === 0 ? 0.485 : 0.229) * uv.getX(j),
          0.006 + 0.485 * uv.getY(j),
        );
      }
      const m = new T.Mesh(glass, layer % 3 === 0 ? cladding : panelMat);
      m.position.set(cx, cy, z);
      root.add(m);
      part(cyl, cx, cy - rise * 0.5, z, 2 * r + 0.5, 0.47, 2 * r + 0.5, ink);
      part(
        cyl,
        cx,
        cy - rise * 0.5 + 0.18,
        z,
        2 * r + 0.59,
        0.083,
        2 * r + 0.59,
        ice,
        lit,
      );
      for (let j = 0; j < 18; j++) {
        const a = (2 * pi * j) / 18;
        beam(
          [cx + r * cos(a), cy - rise / 2, z + r * sin(a)],
          [cx + (r - 0.17) * cos(a), cy + rise / 2, z + (r - 0.17) * sin(a)],
          0.17,
          steel,
        );
      }
    }
    part(cyl, cx, h, z, 13, 0.52, 13, steel);
    part(cyl, cx, h + 0.42, z, 10, 0.44, 10, ink);
    part(cyl, cx, h + 3, z, 0.23, 6, 0.23, steel);
    part(ball, cx, h + 6, z, 0.49, 0.49, 0.49, rose, lit);
  }
}

function lantern(x, y, z) {
  part(ball, x, y, z, 0.49, 0.73, 0.49, 0xff6937, lit);
  for (let j = -5; j <= 5; j++) {
    let w = 0.49 * Math.sqrt(1 - (j / 6) ** 2);
    part(cyl, x, y + j * 0.06, z, w, 0.014, w, 0xb32a21, lit);
  }
  for (let s of [-1, 1]) part(cyl, x, y + s * 0.354, z, 0.22, 0.09, 0.22, ink);
  glow(x, y, z + 0.25, 0xff3d0c, 2.3);
}
function house(s, z, shop, upper) {
  const face = 4.72 + rand() * 0.9,
    X = (d) => s * (face + d),
    h = upper ? 5.55 : 3.18;
  const wall = pick([0xb49b84, 0xbfafa1, 0x88786f, 0x705048, 0x746255]);
  const depth = 8 + rand() * 1.4;
  shade(X(-0.13), z, 4, depth + 1.2);
  box(X(3), h / 2, z, 6, h, depth, wall);
  for (let side of [-1, 1]) {
    detail(
      X(3),
      h / 2,
      z + side * (depth / 2 + 0.023),
      6,
      h,
      side > 0 ? 0 : pi,
      0.505,
      0.506,
      0.49,
      0.489,
      cladding,
    );
  }
  if (upper) {
    const anchor = X(1.8);
    part(cyl, anchor, h + 1.6, z + 2.3, 0.056, 2.97, 0.056, steel);
    for (let k = -2; k <= 2; k++)
      box(
        anchor,
        h + 2.87,
        z + 2.3 + k * 0.24,
        1.3 + k * 0.12,
        0.024,
        0.023,
        steel,
      );
    box(anchor, h + 2.87, z + 2.3, 0.025, 0.03, 1.47, steel);
  }
  box(X(2.9), 0.24, z, 6, 0.48, depth + 0.08, 0x63595b);
  for (let i = -4; i <= 4; i++)
    box(X(-0.06), h / 2, z + (i * depth) / 8, 0.16, h, 0.14, wood);
  for (let i = 0; i < 3; i++)
    box(X(-0.07), 0.44 + i * 1.11, z, 0.16, 0.11, depth, wood);
  for (let k = 1; k < (upper ? 2 : 1); k++) {
    const y = 1.54 + k * 2.58;
    detail(
      X(-0.14),
      4.21,
      z,
      depth - 0.22,
      2.55,
      (-s * pi) / 2,
      rand() < 0.5 ? 0.005 : 0.505,
      0.505,
      0.49,
      0.49,
    );
    if (k) {
      box(X(-0.46), 3.33, z, 0.98, 0.16, 7, ink);
      box(X(-0.91), 4.09, z, 0.07, 0.07, 7, ink);
      for (let j = -19; j <= 19; j++)
        box(X(-0.92), 3.71, z + j * 0.18, 0.032, 0.76, 0.032, ink);
    }
  }
  for (let a of [-1, 1]) {
    const rot = [0, 0, -s * a * 0.39];
    box(
      X(3 + a * 1.98),
      h + 0.72,
      z,
      4.34,
      0.24,
      depth + 1,
      0x323044,
      solid,
      rot,
    );
    for (let j = -20; j <= 20; j++)
      box(
        X(3 + a * 1.98),
        h + 0.858,
        z + (j * (depth + 0.92)) / 40,
        4.33,
        0.11,
        0.094,
        0x555566,
        solid,
        rot,
      );
  }
  box(X(3), h + 1.63, z, 0.42, 0.27, depth + 1.32, ink);
  box(X(-0.53), 2.88, z, 1.54, 0.14, depth + 0.6, ink, solid, [0, 0, s * 0.21]);
  for (let i = -21; i <= 21; i++)
    part(cyl, X(-0.53), 2.97, z + i * 0.21, 0.118, 1.55, 0.118, steel, solid, [
      0,
      0,
      s * 0.21 + pi / 2,
    ]);
  for (let i = -3; i <= 3; i++)
    box(
      X(-0.53 + i * 0.21),
      2.92 + i * 0.044,
      z,
      0.032,
      0.03,
      depth + 0.6,
      ink,
    );
  for (let a of [-1, 1])
    box(X(-0.46), 1.39, z + a * 3.93, 0.14, 2.78, 0.14, wood);
  const style = shop
    ? z > -11
      ? 0
      : rand() < 0.33
        ? 5
        : pick([0, 1])
    : pick([2, 3]);
  facade(s, face - 0.46, z, depth - 0.25, 2.64, style);
  // Recessed door frames, threshold stones, gutter brackets and bundles of rafters.
  for (let j = 0; j <= 9; j++)
    box(
      X(-0.58),
      0.086,
      z + ((j - 4.5) * depth) / 10,
      0.94,
      0.17,
      depth / 10 - 0.012,
      0x8d817b,
    );
  for (let a of [-1, 1]) {
    const p = z + a * (depth / 2 - 0.13);
    part(cyl, X(-0.65), 1.47, p, 0.098, 2.94, 0.098, 0x596270);
    for (let y of [0.42, 1.93, 2.62])
      part(cyl, X(-0.65), y, p, 0.145, 0.083, 0.145, ink);
    box(X(-0.33), 1.47, p, 0.32, 2.94, 0.18, wood);
    for (let j = 0; j < 14; j++) {
      box(
        X(j * 0.413),
        1.53,
        z + a * (depth / 2 + 0.04),
        0.075,
        2.94,
        0.1,
        0x503934,
      );
    }
    box(X(3), 2.93, z + a * (depth / 2 + 0.065), 6, 0.17, 0.11, wood);
  }
  for (let j = -10; j <= 10; j++)
    box(X(-0.64), 2.69, z + (j * depth) / 20, 1.35, 0.09, 0.085, wood, solid, [
      0,
      0,
      s * 0.21,
    ]);
  part(cyl, X(-1.23), 2.73, z, 0.134, depth + 0.54, 0.134, ink, solid, [
    pi / 2,
    0,
    0,
  ]);
  if (shop) {
    // Cloth, lamps and an entrance menu sit under the eaves.
    for (let side of [-1, 1]) {
      const px = X(-0.97),
        pz = z + side * 3.52;
      part(cyl, px, 2.58, pz, 0.021, 0.39, 0.021, ink);
      box(px, 2.66, pz, 0.49, 0.041, 0.043, ink);
    }
    if (style !== 5) {
      const bx = X(-1.28),
        bz = z + 2.56;
      for (let side of [-1, 1]) {
        box(
          bx + 0.28 * side,
          0.49,
          bz,
          0.042,
          0.99,
          0.043,
          wood,
          solid,
          [-0.18, 0, 0],
        );
        box(
          bx + 0.28 * side,
          0.49,
          bz - 0.18,
          0.042,
          0.99,
          0.046,
          wood,
          solid,
          [0.18, 0, 0],
        );
      }
      box(bx, 0.55, bz, 0.59, 0.78, 0.055, wood, solid, [-0.18, 0, 0]);
      sign(bx, 0.56, bz + 0.1, "おすすめ", "#292822", "#e4d7ac", 0.52, 0.54);
    }
    for (let i of [-3.52, 3.52]) lantern(X(-1), 2.08, z + i);
    lamp(X(-1.45), 2.23, z + 2.9, 0xff642d, 4.8, 19);
  } else {
    if (rand() < 0.23) {
      box(X(-0.95), 0.94, z + 2.38, 0.37, 1.88, 0.43, 0x963036);
      box(X(-0.95), 1.54, z + 2.61, 0.23, 0.082, 0.04, ink);
      sign(X(-0.95), 1.22, z + 2.61, "〒", "#b7322c", "#fff7eb", 0.31, 0.3);
    }
    box(X(-0.52), 2.27, z - 0.18, 0.26, 0.46, 0.26, gold, lit);
    lamp(X(-0.77), 2.26, z - 0.18, 0xff9a45, 1.94, 7);
    box(X(-0.49), 0.49, z - 2.81, 0.58, 0.81, 1.16, 0xb8b2ad);
    part(cyl, X(-0.8), 0.53, z - 2.8, 0.59, 0.065, 0.59, ink, solid, [
      0,
      0,
      pi / 2,
    ]);
    for (let i = -4; i <= 4; i++)
      box(X(-0.85), 0.53 + i * 0.063, z - 2.8, 0.04, 0.021, 0.62, steel);
  }
  for (let i = 0; i < 4; i++) {
    let x = X(-0.83 - rand() * 0.43),
      pz = z - 4 + rand() * 2;
    shade(x, pz, 1.22, 1.04);
    part(cyl, x, 0.27, pz, 0.45, 0.54, 0.45, 0x9e5745);
    for (let j = 0; j < 21; j++)
      part(
        spray,
        x + rand() * 0.54 - 0.27,
        0.58 + rand() * 0.43,
        pz + rand() * 0.6 - 0.3,
        0.34,
        0.56,
        0.1,
        pick([0x80ba6c, 0x75b264, 0x599544]),
        leafMat,
        [rand() * 2, 0, rand() * 2],
      );
  }
}
function vending(s, z) {
  const x = s * 3.76;
  shade(x, z, 2.35, 2.2);
  box(x, 1.12, z, 1.2, 2.24, 0.86, 0xa72028);
  const panelIndex = z > -14 ? 0 : pick([0, 1, 2]);
  detail(
    x,
    1.12,
    z + 0.44,
    1.186,
    2.22,
    0,
    panelIndex * 0.1667 + 0.006,
    0.006,
    0.155,
    0.48,
  );
  for (let j = 0; j < 3; j++)
    box(x, 1.25 + j * 0.296, z + 0.46, 1.133, 0.021, 0.041, ink);
  box(x, 0.257, z + 0.46, 0.88, 0.029, 0.11, ink);
  lamp(x, 1.45, z + 0.8, 0x8fdfff, 2.6, 6);
}
function bike(s, z) {
  const x = s * 3.53;
  for (let a of [-1, 1]) {
    const p = z + a * 0.59;
    part(wheel, x, 0.37, p, 1, 1, 1, ink, solid, [0, pi / 2, 0]);
    for (let i = 0; i < 12; i++)
      beam(
        [x, 0.37, p],
        [x, 0.37 + 0.34 * cos(i * 0.52), p + 0.34 * sin(i * 0.52)],
        0.007,
        steel,
      );
  }
  for (let [a, b] of [
    [
      [0.37, -0.59],
      [0.92, -0.2],
    ],
    [
      [0.37, -0.59],
      [0.31, 0.03],
    ],
    [
      [0.31, 0.03],
      [0.97, -0.22],
    ],
    [
      [0.31, 0.03],
      [0.87, 0.41],
    ],
    [
      [0.8, -0.16],
      [0.87, 0.41],
    ],
    [
      [0.37, 0.59],
      [1.12, 0.34],
    ],
  ])
    beam([x, a[0], z + a[1]], [x, b[0], z + b[1]], 0.038, 0xc9c3ac);
  box(x, 1.1, z + 0.34, 0.55, 0.045, 0.04, steel);
  box(x, 0.98, z - 0.22, 0.18, 0.09, 0.28, ink);
}
const wheel = new T.TorusGeometry(0.34, 0.028, 6, 28);
function wire(a, b, sag) {
  let prev = a;
  for (let j = 1; j <= 16; j++) {
    const t = j / 16,
      next = a.map(
        (v, i) => v + (b[i] - v) * t - (i === 1 ? sag * 4 * t * (1 - t) : 0),
      );
    beam(prev, next, 0.024, 0x171323);
    prev = next;
  }
}
function pole(i) {
  const z = -11 - i * 21.6,
    s = i % 2 ? -1 : 1,
    x = s * 3.23;
  if (i < 59) {
    for (let j = 0; j < 5; j++) {
      const y = 6.8 + j * 0.24;
      part(cyl, x, y, z, 0.295, 0.07, 0.295, ink);
      part(cyl, x - 0.23, y, z, 0.036, 0.58, 0.036, steel, solid, [
        0,
        0,
        pi / 2,
      ]);
    }
    box(x, 3.2, z, 0.36, 0.65, 0.34, steel);

    part(cyl, x, 4.45, z, 0.235, 8.9, 0.235, 0x766969);
    box(x, 8.13, z, 2.65, 0.12, 0.13, ink);
    box(x, 6.61, z, 1.51, 0.11, 0.1, steel);
    part(cyl, x + s * 0.32, 7.32, z, 0.52, 0.89, 0.52, steel);
    for (let j = -2; j <= 2; j++) {
      box(x + j * 0.57, 8.29, z, 0.084, 0.27, 0.084, 0x948282);
      wire(
        [x + j * 0.57, 8.38, z],
        [x + j * 0.57, 8.38, z - 43.2],
        1.43 + j * 0.21,
      );
      if (j >= 0)
        wire(
          [x + j * 0.28, 6.65, z],
          [-x + j * 0.28, 6.65, z - 21.6],
          1.12 + j * 0.15,
        );
    }
    for (let j = 0; j < 7; j++)
      box(x, 1.1 + j * 0.11, z, 0.25, 0.061, 0.25, j % 2 ? ink : 0xffbf47);
  } else part(cyl, x, 2.55, z, 0.14, 5.1, 0.14, steel);
  box(x - s * 0.65, 5.08, z, 1.37, 0.08, 0.14, steel);
  box(x - s * 1.16, 5, z, 0.74, 0.1, 0.36, 0xfff5ce, lit);
  lamp(x - s * 1.16, 4.88, z, i < 68 ? 0xffcc83 : 0x77caff, 4, 24);
}

const length = 2400,
  chunk = 64.8,
  blocks = new Map();
const districts = [
  "萤川住宅街",
  "稻荷参道",
  "夕凪小站",
  "昭和商店街",
  "隅田旧町",
  "新桥高架",
  "星港大道",
  "中央环线",
  "天穹塔区",
  "核心区",
];
// Cutout clusters are layered around the tips of individual branches.
const spray = new T.PlaneGeometry(1, 1);
const sprig = texture(256, 256, (c) => {
  for (let j = 0; j < 110; j++) {
    const a = rand() * pi * 2,
      r = Math.sqrt(rand()) * 101;
    const light = 130 + Math.floor(rand() * 125);
    c.save();
    c.translate(128 + r * cos(a), 128 + r * sin(a));
    c.rotate(a + rand() * 2);
    c.fillStyle = "rgb(" + [light, light, light].join(",") + ")";
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(0, -12, 19, 1);
    c.quadraticCurveTo(1, 13, -14, 0);
    c.fill();
    c.restore();
  }
});
const leafMat = new T.MeshLambertMaterial({
  map: sprig,
  alphaTest: 0.48,
  side: T.DoubleSide,
});
const trunk = new T.CylinderGeometry(0.3, 0.5, 1, 8);
function branch(a, b, r) {
  const p = new V(...a),
    q = new V(...b),
    m = p.clone().lerp(q, 0.5),
    v = q.sub(p);
  part(
    trunk,
    m.x,
    m.y,
    m.z,
    r,
    v.length() + r * 0.31,
    r,
    0x482728,
    solid,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), v.normalize()),
  );
}
function tree(x, z, pink = false) {
  const palette = pink
    ? [0xff7e9a, 0xffc1d0, 0xffcada, 0xffaec5, 0xffe7ef]
    : [0x458755, 0x539366, 0x789644, 0x508673];
  const base = [x + 0.16, 1.62, z + 0.12];
  branch([x, 0, z], base, 0.53);
  shade(x, z, 4, 3.4);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      r = 1.15 + rand() * 0.92;
    const joint = [x + sin(a) * r * 0.58, 2.35 + rand(), z + cos(a) * r * 0.53];
    branch(base, joint, 0.24);
    for (let k = 0; k < 4; k++) {
      const X = x + sin(a + k * 0.31) * (r + rand()),
        Y = joint[1] + 0.78 + rand() * 1.46,
        Z = z + cos(a + k * 0.31) * (r + rand());
      const end = [X, Y, Z];
      branch(joint, end, 0.102);
      for (let j = 0; j < 9; j++) {
        const theta = rand() * pi * 2,
          rad = rand() * 1.07;
        const xx = X + cos(theta) * rad,
          yy = Y + rand() * 0.98 - rad * 0.65,
          zz = Z + sin(theta) * rad;
        if (j < 3) branch(end, [xx, yy, zz], 0.037);
        part(spray, xx, yy, zz, 1.27, 1.08, 1, pick(palette), leafMat, [
          rand() * 2 - 1,
          theta,
          rand() * 3,
        ]);
      }
    }
  }
}
function shrine(s, z) {
  for (let j = 0; j < 3; j++) {
    const x = s * (4.95 + j * 2.67);
    for (let k of [-1, 1]) {
      part(cyl, x, 2.2, z + 1.89 * k, 0.37, 4.4, 0.37, 0xb93420);
      part(cyl, x, 0.29, z + 1.89 * k, 0.45, 0.58, 0.45, ink);
    }
    box(x, 4.47, z, 0.52, 0.32, 5.72, 0xc63319);
    box(x, 4.69, z, 0.68, 0.17, 6, ink);
    box(x, 3.73, z, 0.27, 0.22, 5.11, 0xb82412);
    box(x, 4.05, z, 0.45, 0.75, 0.61, ink);
  }

  for (let a of [-1, 1]) {
    let p = z + 2.7 * a;
    part(cyl, s * 4.17, 0.55, p, 0.37, 1.1, 0.37, steel);
    box(s * 4.17, 1.11, p, 0.76, 0.17, 0.76, steel);
    box(s * 4.17, 1.44, p, 0.5, 0.54, 0.5, gold, lit);
    part(cap, s * 4.17, 1.92, p, 1, 1, 1, steel);
    lamp(s * 3.86, 1.5, p, 0xff9529, 2, 5);
    tree(s * 8, p, true);
  }
}
function station(s, z) {
  box(s * 7, 0.25, z, 6, 0.5, 9, steel);
  box(s * 7, 3.33, z, 6.7, 0.23, 10, steel);
  for (let a of [-3, 0, 3]) {
    box(s * 5, 1.83, z + a, 0.14, 3.1, 0.14, steel);
    box(s * 6.2, 0.91, z + a, 1, 0.15, 2.24, wood);
    box(s * 6.7, 1.24, z + a, 0.1, 0.71, 2.24, wood);
    box(s * 5.21, 3.15, z + a, 0.22, 0.12, 2, 0xccffff, lit);
  }
  if (Math.round(-z / 10.8) % 3 === 1)
    sign(
      s * 4,
      2.68,
      z,
      "←　夕 凪 駅　→",
      "#e4f7ef",
      "#105748",
      2.22,
      0.54,
      (-s * pi) / 2,
    );
  for (let a of [0, 1.3]) box(s * (10.4 + a), 0.12, z, 0.14, 0.2, 10.8, steel);
  for (let i = -8; i < 9; i++)
    box(s * 11, 0.05, z + i * 0.64, 2.4, 0.1, 0.23, wood);
  lamp(s * 4.5, 3, z, 0xafffff, 4, 14);
}
function city(s, z, t) {
  let h = 7 + Math.floor((rand() * 0.9 + 0.23) * t * 21) * 3,
    x = 5.3 + rand() * 2.3;
  let wall = pick([0x414354, 0x393d53, 0x46526a, 0x6f7580]);
  box(s * (x + 5), h / 2, z, 10, h, 10.36, wall);
  const color = pick([ice, 0x8399ff, rose, 0x9eefff]);
  const floors = Math.ceil((h - 3.18) / 11),
    story = (h - 3.18) / floors;
  const glazed = t < 0.64 || rand() < 0.62;
  for (let k = 0; k < floors; k++) {
    const mid = 3.18 + story * (k + 0.5);
    const u = 0.506;
    for (let side of [-1, 1])
      detail(
        s * (x + 5),
        mid,
        z + side * 5.2,
        10,
        story,
        side === 1 ? 0 : pi,
        u,
        0.005,
        0.488,
        0.49,
        glazed ? panelMat : cladding,
      );
    detail(
      s * (x - 0.6),
      mid,
      z,
      9.95,
      story,
      (-s * pi) / 2,
      glazed ? 0.504 : u,
      0.005,
      0.49,
      0.486,
      glazed ? panelMat : cladding,
    );
    box(s * (x - 0.52), mid - story * 0.5, z, 1.26, 0.3, 10.46, steel);
    if (t > 0.36) {
      for (let side of [-1, 1]) {
        beam(
          [s * (x - 1.03), mid - story * 0.5, z + side * 3.41],
          [s * (x - 1.03), mid - story * 0.5 + 1.83, z + side * 4.87],
          0.19,
          steel,
        );
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    const width = 8 - j * 2,
      capHeight = h + 0.57 + j * 0.98;
    box(s * (x + 4), capHeight, z, width, 1.08, width, steel);
    box(
      s * (x + 4),
      capHeight + 0.48,
      z,
      width + 0.26,
      0.13,
      width + 0.34,
      ink,
    );
  }
  part(cyl, s * (x + 4), h + 4, z, 0.14, 4, 0.14, steel);
  part(ball, s * (x + 4), h + 6, z, 0.27, 0.31, 0.27, rose, lit);
  for (let k = -7; k <= 7; k++)
    box(s * (x - 0.65), h / 2, z + k * 0.675, 0.077, h, 0.067, 0x293242);
  facade(s, x - 1.23, z, 9.57, 3.05, pick(t < 0.52 ? [4, 5, 7] : [4, 6, 7, 7]));
  for (let k of [-3, 0, 3]) {
    box(s * (x - 0.83), 1.35, z + k, 0.24, 2.7, 2.8, 0x192a42);
    for (let a of [-1, 1])
      box(
        s * (x - 0.98),
        1.35,
        z + k + a * 0.64,
        0.065,
        2.42,
        1.16,
        0x365676,
        lit,
      );
    box(s * (x - 1.05), 2.61, z + k, 0.06, 0.065, 2.6, color, lit);
  }
  for (let j of [-1, 1]) {
    box(s * (x - 0.55), h / 2, z + 5 * j, 1.2, h, 0.34, ink);
    if (t > 0.45)
      box(s * (x - 1.18), h / 2, z + 5 * j, 0.07, h, 0.098, color, lit);
  }
  box(s * (x - 0.71), 3.36, z, 2.34, 0.28, 9.64, ink);
  box(s * (x - 1.89), 3.36, z, 0.076, 0.042, 9.61, color, lit);
  lamp(s * (x - 1.89), 3.14, z, color, 4, 17);
}
function buildBlock(n) {
  seed = 1459 + n * 729;
  root = new T.Group();
  root.userData.lights = [];
  for (let i = 6 * n; i < 6 * n + 6; i++) {
    const z = 2 - i * 10.8,
      t = T.MathUtils.clamp((i - 44) / 173, 0, 1);
    for (let s of [-1, 1]) {
      const p = z + (s > 0 ? -2.6 : 0);
      if (i >= 218) {
        plaza(s, z, i);
        continue;
      }
      if (i >= 93 && i <= 99) {
        if (s === 1) river(z);
        continue;
      }
      if ([47, 54].includes(i)) {
        if (s === 1) crossing(z + 3);
        continue;
      }
      if (i === 2 && s === -1) {
        tree(-4.95, z, true);
        bike(-1, z);
        continue;
      }
      if (i > 4 && i < 44 && i % 5 === 0 && s === 1) {
        tree(s * 5.72, p, i > 20);
        box(s * 5, 0.66, p, 0.43, 1.32, 9.5, steel);
        continue;
      }
      if ([5, 24, 28, 32, 89].includes(i) && s < 0) shrine(s, p);
      else if ([48, 49, 50, 51, 52, 53, 115].includes(i) && s === 1)
        station(s, p);
      else if (
        i > 0 &&
        (i % 11 === 3 || i % 13 === 4) &&
        i < 145 &&
        s === (i % 2 ? 1 : -1)
      ) {
        tree(s * 5.2, p, i % 3 !== 0);
        box(s * 6, 0.34, p, 0.46, 0.68, 9.37, steel);
      } else if (i > 62 && rand() < t * 1.24) city(s, p, t);
      else {
        const shop =
          (i === 1 && s === -1) ||
          (i === 2 && s === 1) ||
          rand() < (i >= 63 && i < 98 ? 0.86 : 0.22);
        house(s, p, shop, i % 3 !== 1 || s === 1);
        if (i % 5 === 1 && s === 1) vending(s, p + 4.97);
        if (i % 6 === 2 && s === -1) bike(s, p + 2);
      }
      if (i <= 102) {
        const hh = 4 + rand() * 8;
        box(s * 22, hh / 2, p, 8, hh, 11, 0x38394c);
        for (let a = -3; a <= 3; a++)
          box(
            s * 17.94,
            hh - 2,
            p + a * 1.28,
            0.085,
            1.3,
            0.91,
            rand() < 0.46 ? 0xbc8962 : 0x172842,
            lit,
          );
      }
      if (i > 102 && i < 218) {
        let h = rand() * 110 * t + 12;
        const sideX = 24 + rand() * 6;
        box(s * sideX, h / 2, p, 12, h, 10, 0x263455);
        for (let k = 0; k < Math.ceil(h / 18); k++)
          detail(
            s * (sideX - 6.05),
            ((k + 0.5) * h) / Math.ceil(h / 18),
            p,
            9.94,
            h / Math.ceil(h / 18),
            (-s * pi) / 2,
            0.505,
            0.005,
            0.49,
            0.49,
            cladding,
          );
        for (let k = 0; k < 6; k++)
          box(
            s * (sideX - 6.13),
            h / 2,
            p + k - 2.5,
            0.08,
            h,
            0.084,
            0x476587,
            lit,
          );
      }
    }
    if (i % 2 === 0 && i < 218 && i !== 212) pole(i / 2);
    if (i > 118 && i % 10 === 0 && i < 213) {
      box(0, 11, z, 36, 1.15, 3.4, steel);
      for (let side of [-1, 1]) {
        for (let j = -2; j <= 2; j++)
          detail(
            j * 3,
            11,
            z + side * 1.71,
            3,
            1.14,
            side > 0 ? 0 : pi,
            0.01,
            0.52,
            0.48,
            0.42,
            cladding,
          );
        beam([side * 4.1, 7.5, z], [side * 1.25, 10.51, z], 0.31, steel);
      }
      for (let k = -9; k <= 9; k++)
        box(k * 0.59, 10.36, z, 0.11, 0.16, 3.56, ink);
      box(0, 10.8, z + 1.74, 36, 0.13, 0.05, ice, lit);
      for (let s of [-1, 1]) box(s * 4.1, 5.5, z, 0.52, 11, 1.52, ink);
    }
    if (i >= 65 && i < 86 && i % 3 === 0) {
      wire([-4, 4.88, z], [4, 4.88, z], 0.64);
      for (let k = -3; k <= 3; k++) lantern(k, 3.86 + k * k * 0.04, z);
    }
  }
  for (let s of [-1, 1]) {
    box(s * 13, -0.08, -(n + 0.5) * chunk + 6, 20, 0.2, chunk, 0x514c54);
    for (let i = 0; i < 60; i++) {
      const z = 5.46 - n * chunk - i * 1.08;
      box(s * 3.08, 0.049, z, 0.29, 0.1, 1.062, 0x87818a);
      if (i % 6 === 0)
        for (let j = -5; j <= 5; j++)
          box(s * 2.9, 0.013, z + j * 0.065, 0.17, 0.025, 0.04, ink);
    }
  }
  bake();
  blocks.set(n, root);
  scene.add(root);
  root = scene;
}
let region = -99;
function stream(d) {
  const n = Math.floor(d / chunk);
  if (region === n) return;
  region = n;
  for (let i = Math.max(-2, n - 2); i <= n + 3; i++)
    if (!blocks.has(i)) buildBlock(i);
  lights.length = 0;
  for (let [i, g] of blocks) {
    if (i < n - 2 || i > n + 3) {
      g.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.isSprite) o.material.dispose();
        if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose();
      });
      scene.remove(g);
      blocks.delete(i);
    } else lights.push(...g.userData.lights);
  }
}

function localTrain() {
  const group = new T.Group();
  root = group;
  for (let i = 0; i < 3; i++) {
    const z = -13.22 * i;
    box(0, 1.84, z, 2.82, 2.94, 12.89, 0x9dada9);
    box(0, 3.36, z, 2.63, 0.23, 12.86, steel);
    box(0, 3.54, z, 1.55, 0.26, 4.91, 0xa2a4ad);
    box(0, 0.56, z, 2.67, 0.56, 12.49, ink);
    for (let s of [-1, 1]) {
      for (let k = -4; k <= 4; k++) {
        const p = z + k * 1.36;
        box(s * 1.42, 2.21, p, 0.045, 1.23, 1.22, ink);
        box(s * 1.46, 2.22, p, 0.035, 1.08, 1.09, 0xffdb90, lit);
        box(s * 1.5, 2.41, p, 0.04, 0.044, 1.12, steel);
        if (k % 3 === 0) box(s * 1.5, 1.87, p, 0.04, 2.71, 0.04, steel);
      }
      box(s * 1.44, 1.29, z, 0.08, 0.42, 12.94, 0x216c56);
      box(s * 1.44, 1.53, z, 0.08, 0.09, 12.94, 0xeea44c);
      box(s * 0.77, 2.13, z + 6.49, 1.08, 1.34, 0.1, 0x162c3a);
      box(s * 0.87, 1.14, z + 6.49, 0.45, 0.25, 0.1, 0xffedac, lit);
      if (i === 0) glow(s * 0.87, 1.14, z + 6.64, 0xffe299, 3, 0.7, group);
    }
  }
  sign(0, 3.01, 6.52, "各停　夕凪", "#191b21", "#ffb96a", 1.86, 0.39);
  bake();
  root = scene;
  scene.add(group);
  return group;
}
const train = localTrain();
const skyline = new T.Group();
root = skyline;
const distant = new T.MeshBasicMaterial({ fog: false });
for (let i = 0; i < 84; i++) {
  const x = (i % 2 ? 1 : -1) * (25 + rand() * 277),
    h = 12 + rand() ** 2 * 69,
    z = -45 - rand() * 77;
  const w = 6 + rand() * 15;
  box(x, h / 2, z, w, h, 15, pick([0x233657, 0x334775, 0x243958]), distant);
  for (let j = 1; j < h; j += 2.6)
    for (let k = -1; k <= 1; k++)
      if (rand() < 0.6)
        box(
          x + k * w * 0.3,
          j,
          z + 7.61,
          w * 0.21,
          0.46,
          0.22,
          pick([0x709ac7, 0xd3a688, 0x52709e]),
          distant,
        );
  box(x, h + 1, z, 0.67, 1, 0.67, rose, distant);
}
const lattice = (i, j) => [
  -8 + cos((i * pi) / 4) * (0.94 + 6 * (1 - j / 16) ** 2),
  j * 6,
  sin((i * pi) / 4) * (0.94 + 6 * (1 - j / 16) ** 2),
];
for (let j = 0; j < 16; j++)
  for (let i = 0; i < 8; i++) {
    beam(lattice(i, j), lattice(i, j + 1), 0.38, 0xb7ebff, distant);
    beam(lattice(i, j), lattice(i + 1, j + 1), 0.15, 0x619bde, distant);
    beam(lattice(i, j), lattice(i + 1, j), 0.18, 0xf0f8ff, distant);
  }
for (let [y, w] of [
  [62, 12],
  [79, 8],
]) {
  for (let j = 0; j < 6; j++)
    part(
      cyl,
      -8,
      y + j * 0.79,
      0,
      w + j * 0.54,
      0.82,
      w + j * 0.54,
      j % 2 ? 0x232842 : 0x86efff,
      distant,
    );
}
part(cyl, -8, 104, 0, 1.3, 26, 1.3, 0xc4baff, distant);
for (let j = 0; j < 5; j++) box(-8, 95 + j * 5, 0, 1.6, 1, 1.6, rose, distant);
for (let i = -1; i <= 1; i++)
  box(
    43 + i * 2,
    310,
    0,
    i === 0 ? 1.2 : 0.42,
    620,
    1,
    i === 0 ? ice : 0x78a3de,
    distant,
  );
for (let j = 0; j < 5; j++) {
  part(cyl, 43, 42 + j * 47, 0, 7, 9, 7, 0x24375d, distant);
  for (let a of [-4, 0, 4])
    part(
      cyl,
      43,
      42 + j * 47 + a,
      0,
      a ? 10 : 18,
      0.52,
      a ? 10 : 18,
      ice,
      distant,
    );
}
bake();
scene.add(skyline);
root = scene;
const gateZ = -2300;
for (let s of [-1, 1]) {
  box(s * 3.68, 4, gateZ, 1.46, 8, 3, ink);
  for (let a of [-1, 1])
    for (let k = 0; k < 4; k++)
      detail(
        s * 3.68,
        1 + k * 2,
        gateZ + a * 1.512,
        1.44,
        2,
        a === 1 ? 0 : pi,
        0.008,
        0.51,
        0.48,
        0.48,
        cladding,
      );
  for (let k = 0; k < 6; k++)
    box(s * 3.7, 0.81 + k * 1.17, gateZ + 1.54, 1.45, 0.12, 0.21, steel);
  box(s * 3, 4, gateZ + 1.53, 0.19, 8, 0.1, ice, lit);
}
box(0, 7.44, gateZ, 9, 2, 3, ink);
for (let j = -2; j <= 2; j++)
  detail(
    j * 1.78,
    7.44,
    gateZ + 1.51,
    1.77,
    1.98,
    0,
    0.006,
    0.51,
    0.49,
    0.48,
    cladding,
  );
for (let i = -9; i <= 9; i++)
  box(
    i * 0.43,
    7.42,
    gateZ + 1.53,
    0.19,
    0.044 + 0.5 * Math.exp(-i * i * 0.07),
    0.07,
    ice,
    lit,
  );
bake();
const doors = [-1, 1].map((s) => {
  const door = new T.Mesh(cube, new T.MeshLambertMaterial({ color: steel }));
  door.scale.set(3, 6.5, 0.22);
  door.position.set(s * 1.5, 3.25, gateZ);
  scene.add(door);
  return door;
});
const petals = [];
const shape = new T.Shape();
shape.moveTo(0, -0.5);
shape.bezierCurveTo(-0.32, -0.24, -0.52, 0.38, -0.13, 0.55);
shape.lineTo(0, 0.39);
shape.lineTo(0.15, 0.55);
shape.bezierCurveTo(0.46, 0.31, 0.33, -0.19, 0, -0.5);
const petalsMesh = new T.InstancedMesh(
  new T.ShapeGeometry(shape, 5),
  new T.MeshBasicMaterial({ side: T.DoubleSide }),
  840,
);
petalsMesh.frustumCulled = false;
scene.add(petalsMesh);
for (let i = 0; i < 840; i++) {
  petals.push([
    rand() * 15 - 7.5,
    rand() * 12,
    rand() * 65,
    rand() * 6,
    0.04 + rand() * 0.105,
  ]);
  petalsMesh.setColorAt(
    i,
    new T.Color(pick([0xff7197, 0xffccd8, 0xff96b7, 0xffdddd, 0x92eaff])),
  );
}
// The hull reflects a cold horizon and the warm street below.
const hull = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: { nova, armor: { value: metalMap } },
  vertexShader: `varying vec3 surfaceNormal,eye;varying vec2 shellUV;
 void main(){
 shellUV=uv;vec4 wp=modelMatrix*vec4(position,1.);
 eye=cameraPosition-wp.xyz;
 surfaceNormal=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
 gl_Position=projectionMatrix*viewMatrix*wp;
 }`,
  fragmentShader: `varying vec3 surfaceNormal,eye;varying vec2 shellUV;uniform sampler2D armor;
 uniform float nova;
 void main(){
 vec3 n=normalize(surfaceNormal),v=normalize(eye),r=reflect(-v,n);
 float rim=pow(1.-abs(dot(n,v)),3.);
 float band=exp(-abs(r.y-.13)*14.);
 vec3 c=vec3(.009,.014,.034)+vec3(.04,.09,.2)*max(0.,r.y)+vec3(.48,.79,1.)*(band*.76+rim*.79);
 c+=vec3(.6,.14,.09)*pow(max(0.,-r.y),9.)*(.24+nova)+vec3(.74,.82,1.)*pow(max(0.,dot(r,normalize(vec3(-.45,.66,-1.)))),22.);
 c+=vec3(.76,.11,.24)*nova*rim;
 vec3 plates=texture2D(armor,vec2(.006,.506)+shellUV*.486).rgb;
 c=c*.42+plates*(.47+.65*abs(n.y))+.044*rim;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
});
const plasma = (color) => new T.MeshBasicMaterial({ color, fog: false });
const aqua = plasma(0x85faff),
  pearl = plasma(0xffde9e),
  pink = plasma(0xff4479);
function mount(g, geo, m, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geo, m);
  mesh.position.set(x, y, z);
  g.add(mesh);
  return mesh;
}
function ring(g, r, tube, mat, start = 0, arc = pi * 2) {
  const m = mount(g, new T.TorusGeometry(r, tube, 10, 80, arc), mat);
  m.rotation.z = start;
  return m;
}
function orb(g, r, mat) {
  return mount(g, new T.SphereGeometry(r, 24, 16), mat);
}
// Loft custom shell sections along swept curves. Each section carries two radii
// so the skin can taper, twist and follow a spine rather than a fixed primitive.
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
function skin(g, mat, profile, n = 32, m = 12) {
  const vertices = [],
    uv = [],
    indices = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const u = i / n,
        v = j / m;
      vertices.push(...profile(u, 2 * pi * v));
      uv.push(u, v);
      const k = i * (m + 1) + j;
      if (i < n && j < m)
        indices.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mount(g, geometry, mat);
}
function trace(g, mat, width, path, steps = 32) {
  const points = Array.from(
    { length: steps + 1 },
    (_, i) => new V(...path(i / steps)),
  );
  return mount(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), steps, width, 5, false),
    mat,
  );
}
function fuse(g) {
  const groups = new Map();
  for (const m of [...g.children]) {
    if (!m.isMesh) continue;
    m.updateMatrix();
    if (!groups.has(m.material)) groups.set(m.material, []);
    groups.get(m.material).push(m.geometry.clone().applyMatrix4(m.matrix));
    g.remove(m);
  }
  for (const [mat, geo] of groups) mount(g, mergeGeometries(geo), mat);
}
const shell = new T.MeshBasicMaterial({
  color: 0x212b40,
  side: T.DoubleSide,
  fog: false,
});
const lumen = plasma(0x45cbf1);
function ship(kind) {
  const g = new T.Group(),
    rotor = new T.Group();
  g.add(rotor);
  if (kind === 0) {
    // Three broad overlapping vanes with an open throat and an independently turning iris.
    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * pi) / 3;
      const segment = (u, v) => {
        const q = a + 2.34 * u + 0.11 * sin(v) * sin(pi * u),
          w = Math.pow(sin(pi * u), 0.58);
        const r = 2.19 + 0.26 * sin(2 * pi * u) + 0.49 * w * cos(v);
        return [r * cos(q), r * sin(q), 0.38 * cos(pi * u) + 0.58 * w * sin(v)];
      };
      skin(g, hull, segment);
      trace(g, aqua, 0.035, (u) => segment(0.12 + 0.77 * u, 2.67));
      trace(g, lumen, 0.017, (u) => segment(0.16 + 0.58 * u, 0.42));
      for (let i = 0; i < 7; i++)
        trace(
          g,
          shell,
          0.037,
          (u) => segment(0.29 + i * 0.045, 1.28 + u * 1.48),
          9,
        );
    }
    for (let j = 0; j < 11; j++) {
      const a = (2 * pi * j) / 11;
      skin(
        rotor,
        hull,
        (u, v) => {
          const q = a + 0.68 * u,
            r = 1.42 + 0.18 * cos(v) * sin(pi * u);
          return [
            r * cos(q),
            r * sin(q),
            0.19 * sin(v) * sin(pi * u) + u * 0.36 - 0.2,
          ];
        },
        12,
        7,
      );
      ring(rotor, 1.19, 0.025, aqua, a, 0.36);
    }
    orb(g, 0.39, hull);
    orb(g, 0.16, aqua).position.z = 0.33;
    glow(0, 0, 0.48, ice, 2.63, 0.92, g);
  } else if (kind === 1) {
    const drop = (u, v) => {
      const a = pi * u,
        r = 0.91 * sin(a) * (1 + 0.67 * cos(a));
      return [r * cos(v), -2.73 * cos(a), 0.87 * r * sin(v) + 0.28 * u * u];
    };
    skin(g, hull, drop, 42, 28);
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * pi) / 7;
      const fin = (u, v) => {
        const q = a + 0.49 * u,
          r =
            (1.18 + 0.16 * sin(2 * pi * u)) * (1 - u ** 2.6) +
            0.094 * sin(pi * u) * cos(v);
        return [
          r * cos(q) + 0.12 * sin(v) * sin(pi * u),
          -1.33 + 4.08 * u,
          r * sin(q) + 0.31 * u,
        ];
      };
      skin(g, hull, fin, 26, 7);
      trace(g, pearl, 0.026, (u) => fin(0.17 + 0.74 * u, 0));
    }
    glow(0, 2.65, 0.3, gold, 1.64, 0.84, g);
  } else {
    for (let i = 0; i < 5; i++) {
      const blade = (u, v) => {
        const q = (2 * pi * i) / 5 + u * 1.57,
          w = sin(pi * u),
          r = 0.69 + 2.12 * u + 0.46 * w * cos(v);
        return [r * cos(q), r * sin(q), 0.37 * w * sin(v) + 0.54 * cos(pi * u)];
      };
      skin(rotor, hull, blade);
      trace(rotor, pink, 0.034, (u) => blade(0.05 + 0.86 * u, 2.6));
    }
    orb(g, 0.48, hull);
    orb(g, 0.26, pink).position.z = 0.32;
    glow(0, 0, 0.68, rose, 3, 0.8, g);
  }
  fuse(g);
  fuse(rotor);
  return g;
}
// Carrier: ventral spine, ribbed gills, swept fins, hangars and nested dorsal armour.
const ark = new T.Group();
const taper = (u) => Math.pow(Math.max(0, sin(pi * u)), 0.62);
function body(u, v) {
  const width = taper(u) * (1.27 - 0.61 * u);
  return [
    -136 + 268 * u,
    11 * sin(5 * u) + width * 32 * sin(v),
    width * 58 * cos(v),
  ];
}
skin(ark, hull, body, 68, 32);
for (let side of [-1, 1]) {
  for (let j = 0; j < 14; j++) {
    const plate = (u, v) => {
      const p = 0.08 + j * 0.054 + u * 0.085;
      const angle = side < 0 ? pi + 0.36 : -0.36;
      const [x, y, z] = body(p, angle);
      return [
        x + 9 * cos(v) * taper(u),
        y + 20 * taper(u) * sin(v),
        z + side * (6 + 9 * cos(v)) * taper(u),
      ];
    };
    skin(ark, hull, plate, 16, 12);
    trace(
      ark,
      j % 4 ? lumen : pearl,
      0.21,
      (u) => plate(0.14 + 0.73 * u, 5.78),
      16,
    );
  }
  for (let j = 0; j < 5; j++) {
    const wing = (u, v) => {
      const w = taper(u),
        q = sin(pi * u * 0.5);
      return [
        -111 + 32 * j + (81 + 6 * j) * u + 21 * w * cos(v),
        9 - j * 5 + (11 - j * 3) * sin(pi * u) - 19 * u + 5 * w * sin(v),
        side * (20 + (81 - j * 8) * q),
      ];
    };
    skin(ark, hull, wing, 33, 10);
    trace(ark, aqua, 0.23, (u) => wing(0.22 + 0.74 * u, 3.57));
  }
  for (let j = 0; j < 6; j++) {
    const rail = (u, v) => {
      const r = taper(u) * (7 - 0.65 * j);
      return [
        15 + u * (122 - j * 7),
        -16 + 6 * j + sin(u * pi) * 6 + r * sin(v),
        side * (17 + 4 * j + 22 * u) + r * cos(v),
      ];
    };
    skin(ark, hull, rail, 32, 10);
    trace(ark, j % 2 ? aqua : pearl, 0.33, (u) => rail(0.36 + 0.61 * u, 4.38));
  }
  for (let j = 0; j < 9; j++) {
    const x = -66 + j * 13;
    trace(
      ark,
      shell,
      1.18,
      (u) => [x + sin(pi * u) * 5, -17 - 29 * u, side * (39 - 33 * u)],
      18,
    );
    trace(
      ark,
      lumen,
      0.21,
      (u) => [x + 0.5 + sin(pi * u) * 5, -19 - 29 * u, side * (39 - 33 * u)],
      18,
    );
  }
}
for (let i = 0; i < 5; i++) {
  const x = -58 + i * 22;
  skin(
    ark,
    hull,
    (u, v) => [
      x + 10 * cos(v) * taper(u),
      -12 - u * (41 - i * 4),
      19 * sin(v) * taper(u),
    ],
    21,
    12,
  );
  const vent = ring(ark, 5.4, 0.56, aqua);
  vent.rotation.x = 1.33;
  vent.position.set(x, -47 + i * 3.8, 0);
}
for (let j = 0; j < 3; j++) {
  const p = glow(-74 + j * 81, -22, 36, ice, 24, 0.86, ark);
  p.material.fog = false;
}
const lightsOnHull = [];
for (let i = 0; i < 1750; i++) {
  const u = 0.04 + 0.91 * rand(),
    v = pick([-0.8, -0.58, -0.21, 0.14, 0.45, pi + 0.65]) + rand() * 0.089;
  const [x, y, z] = body(u, v);
  lightsOnHull.push(x, y - 1.6, z * 1.09);
}
const portholes = new T.BufferGeometry();
portholes.setAttribute(
  "position",
  new T.Float32BufferAttribute(lightsOnHull, 3),
);
ark.add(
  new T.Points(
    portholes,
    new T.PointsMaterial({ color: 0xffdeb2, size: 1.09, fog: false }),
  ),
);
fuse(ark);
ark.rotation.set(-0.12, 0.09, -0.11);
scene.add(ark);
// Fixed world lanes. Cross traffic remains above the roof envelope.
// Local ships have a maximum radius of 3 m in a corridor at least 8 m wide.
const fleet = [];
function lane(kind, count, interval, y, speed, offset, cross = false) {
  const prototype = ship(kind);
  for (let i = 0; i < count; i++) {
    const g = prototype.clone();
    scene.add(g);
    fleet.push({ g, kind, i, count, interval, y, speed, offset, cross });
  }
}
lane(0, 5, 81, 20.5, 5.7, 37);
lane(1, 4, 103, 28, -9, 84);
lane(2, 3, 127, 36, 4, 101);
lane(1, 5, 78, 14.25, -6, 45, true);
function traffic(t, d) {
  // Each passage is anchored in the world. Hand over to the next ark beyond the far plane.
  const dz = ((((d - 354 + t * 0.7 + 770) % 1540) + 1540) % 1540) - 770;
  ark.position.set(193, 205, -d + dz);
  ark.scale.setScalar(1 - T.MathUtils.smoothstep(Math.abs(dz), 615, 760));
  ark.rotation.z = -0.11 + 0.025 * sin(t * 0.09);
  for (const {
    g,
    kind,
    i,
    count,
    interval,
    y,
    speed,
    offset,
    cross,
  } of fleet) {
    const span = count * interval;
    const rel =
      ((((offset + i * interval - t * (cross ? 0 : speed) - d + span * 0.5) %
        span) +
        span) %
        span) -
      span * 0.5;
    const z = -d - rel;
    g.visible = Math.abs(rel) < 154;
    g.scale.setScalar(1 - T.MathUtils.smoothstep(Math.abs(rel), 123, 153));
    if (!g.visible) continue;
    if (cross) {
      g.visible = z > -414 && z < 90;
      g.position.set(
        ((((t * speed + 74 + Math.round(-z) * 13) % 154) + 154) % 154) - 77,
        y,
        z,
      );
      g.rotation.set(0.03, 0, -pi / 2 + 0.07 * sin(t));
      g.scale.multiplyScalar(0.88);
    } else {
      const clearing = 1 - T.MathUtils.smoothstep(-z, 310, 449);
      const drift = [-0.65, 14, -15][kind] * clearing * cos(t * 0.18 + i * 2.4);
      g.position.set(
        drift + 0.24 * sin(t * 0.36 + i),
        y + 0.24 * cos(t * 0.7 + i),
        z,
      );
      g.rotation.set(
        kind === 1 ? pi / 2 : kind === 0 ? 0.55 : 0.31,
        0.18 * sin(t * 0.61),
        0.14 * sin(t * 0.24),
      );
      g.children[0].rotation.z = t * (kind === 0 ? 0.46 : -0.32);
    }
  }
}

let distance = 0,
  phase = 0,
  yaw = 0,
  pitch = 0.16,
  drag = null,
  elapsed = 0;
const keys = new Set();
onkeydown = (e) => {
  if (["KeyW", "KeyS"].includes(e.code)) {
    keys.add(e.code);
    e.preventDefault();
  }
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  drag = null;
};
document.querySelectorAll("kbd").forEach((k) => {
  const code = "Key" + k.textContent;
  k.style.touchAction = "none";
  k.style.pointerEvents = "auto";
  k.style.cursor = "pointer";
  k.onpointerdown = (e) => {
    k.setPointerCapture(e.pointerId);
    keys.add(code);
  };
  k.onlostpointercapture = () => keys.delete(code);
});
const canvas = $("world");
canvas.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag) {
    yaw += (e.clientX - drag[0]) * 0.004;
    pitch = T.MathUtils.clamp(
      pitch + (e.clientY - drag[1]) * 0.004,
      -1.25,
      1.42,
    );
    drag = [e.clientX, e.clientY];
  }
};
canvas.onlostpointercapture = () => (drag = null);
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
let audio,
  engine,
  engineLevel,
  noiseBuffer,
  stepTime = 0;
$("audio").onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    const noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
    noiseBuffer = noise;
    engine = audio.createOscillator();
    engineLevel = audio.createGain();
    engineLevel.gain.value = 0.01;
    engine.connect(engineLevel).connect(audio.destination);
    engine.start();
    let v = 0;
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      v = v * 0.984 + (Math.random() - 0.5) * 0.019;
      samples[i] = v;
    }
    const src = audio.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.connect(audio.destination);
    src.start();
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  $("audio").setAttribute("aria-pressed", audio.state === "running");
};
const composer = new EffectComposer(
  gl,
  new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 2 }),
);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new T.Vector2(640, 360), 0.35, 0.44, 0.58);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let quality = 1,
  slow = 0;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  gl.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.5,
      Math.sqrt(2304000 / (innerWidth * innerHeight)),
    ) * quality,
  );
  gl.setSize(innerWidth, innerHeight);
  composer.setSize(...gl.getDrawingBufferSize(new T.Vector2()).toArray());
}
onresize = resize;
resize();
if (PREVIEW)
  window.seek = (d) => {
    distance = d;
    elapsed = d === 313 ? 10.23 : 0;
  };
function trafficDistance() {
  return Math.min(
    ...fleet
      .filter((f) => f.g.visible)
      .map((f) => Math.hypot(f.g.position.z + distance, f.g.position.x)),
  );
}
let previous = 0;
function tick(ms) {
  const dt = Math.min(0.16, (ms - previous) * 0.001);
  previous = ms;
  elapsed += dt;
  if (dt > 0.041) slow++;
  else slow = Math.max(0, slow - 1);
  if (slow > 36 && quality > 0.64) {
    quality *= 0.8;
    resize();
    slow = 0;
  }
  const t = elapsed,
    move = Number(keys.has("KeyW")) - Number(keys.has("KeyS"));
  distance = T.MathUtils.clamp(distance + move * dt * 3.3, 0, length);
  phase += Math.abs(move) * dt * 9;
  stream(distance);
  cam.position.set(
    0.026 * sin(phase * 0.5),
    1.63 + 0.022 * sin(phase),
    -distance,
  );
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  stars.position.z = sky.position.z = -distance;
  skyline.position.z = -distance - 395 + distance * 0.081;
  train.visible = distance > 370 && distance < 685;
  train.position.set(11.05, 0, -532);
  const open = 1 - T.MathUtils.smoothstep(Math.abs(2300 - distance), 3, 14);
  doors.forEach(
    (door, i) => (door.position.x = (i ? 1 : -1) * (1.5 + open * 3.06)),
  );
  const message =
    distance >= 2399
      ? "已抵达核心区　·　S 返回"
      : distance > 2286 && distance < 2304
        ? "令牌有效　·　欢迎回来"
        : distance < 0.1 && t < 5
          ? "哥哥留下的令牌仍然有效。"
          : "";
  $("notice").textContent = message;
  $("name").textContent =
    districts[distance >= 2300 ? 9 : Math.min(8, Math.floor(distance / 240))];
  $("distance").textContent = Math.floor(distance) + " / 2400 m";
  $("progress").style.width = distance / 24 + "%";
  lights.sort(
    (a, b) => Math.abs(a.z + distance + 3) - Math.abs(b.z + distance + 3),
  );
  pools.forEach((l, i) => {
    const p = lights[i];
    l.position.set(p.x, p.y, p.z);
    l.color.set(p.color);
    l.intensity =
      p.power *
      (1 - T.MathUtils.smoothstep(Math.abs(p.z + distance + 3), 10, 23));
  });
  petals.forEach(([x, y, z, a, r], i) => {
    const depth = ((z + 2600 - distance) % 65) - 12;
    tmp.position.set(
      x + sin(t * 0.74 + a) * 1.55,
      (y + 12 - ((t * (0.58 + 0.12 * a)) % 12)) % 12,
      -distance - depth,
    );
    tmp.rotation.set(t + a, sin(t * 0.8 + a), a + 0.44 * t);
    tmp.scale.setScalar(r);
    tmp.updateMatrix();
    petalsMesh.setMatrixAt(i, tmp.matrix);
  });
  petalsMesh.instanceMatrix.needsUpdate = true;
  traffic(t, distance);
  if (audio?.state === "running") {
    const now = audio.currentTime;
    const pass = Math.exp(-Math.abs(trafficDistance()) * 0.085);
    engine.frequency.setTargetAtTime(
      44 + pass * 32 + distance * 0.005,
      now,
      0.15,
    );
    engineLevel.gain.setTargetAtTime(
      0.009 + 0.04 * pass + nova.value * 0.055,
      now,
      0.15,
    );
    if (move && now > stepTime && distance > 0 && distance < length) {
      stepTime = now + 0.35;
      const foot = audio.createBufferSource(),
        gain = audio.createGain(),
        filter = audio.createBiquadFilter();
      foot.buffer = noiseBuffer;
      filter.frequency.value = 650 + Math.random() * 390;
      foot.connect(filter).connect(gain).connect(audio.destination);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.84, now + 0.017);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      foot.start(now, Math.random() * 2, 0.23);
    }
  }
  const cycle = (t + 21) % 31;
  nova.value =
    (matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.08 : 1) *
    T.MathUtils.smoothstep(cycle, 0, 0.25) *
    Math.exp(-Math.max(0, cycle - 0.25) * 1.52);
  flash.intensity = nova.value * 6;
  composer.render();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
