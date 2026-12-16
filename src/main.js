import { glassworks } from "./glass.js";
import { institutions } from "./authority.js";
import { civic } from "./civic.js";
import { parcelAt, districtIndex } from "./parcels.mjs";
import { depots } from "./warehouse.js";
import { makeCitadel, moat } from "./citadel.js";
import {
  TRACK,
  STAIRS,
  GATE,
  nextTrain,
  railFrame,
  bridgeLock,
} from "./access.mjs";
import { railway } from "./railway.js";
import { homesBuilder } from "./homes.js";
import { interiors } from "./interiors.js";
import { shopfront } from "./shopfront.js";
import { breadTray } from "./bakery.js";
import { makeShrine } from "./shrine.js";
import { landmarks } from "./landmarks.js";
import { terminal } from "./terminal.js";
import { ENTRY, CABIN, doorPosition, aboard } from "./boarding.mjs";
import { controls, sprintHeld } from "./input.js";
import { barrier, stepWalk, walkHeight, SPRINT_SPEED } from "./walk.mjs";
import { createRoute, site } from "./route.mjs";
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
// Layer 1 carries visual detail too small for the lower resolution
// reflection pass. Reflector retains layer 0, including actual lamps.
cam.layers.enable(1);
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
 // Seen above the torii from the road, away from the red nova.
 float moon=distance(d,normalize(vec3(-1.,.74,-.296)));
 float disc=1.-smoothstep(.047,.05,moon);
 col+=vec3(.64,.76,1.)*(disc*(1.61+.24*fbm(d.xy*294.))+.24*exp(-moon*11.)+.18*exp(-moon*23.))*(1.24-f*.67);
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
const road = new Reflector(new T.PlaneGeometry(820, 2940), {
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
shader.uniforms.clockTime = { value: 0 };
shader.uniforms.moat = {
  value: new T.Vector3(moat.centre, moat.inner, moat.outer),
};
shader.vertexShader = shader.vertexShader
  .replace("varying vec4 vUv;", "varying vec4 vUv; varying vec2 ground;")
  .replace("vUv =", "ground=position.xy; vUv =");
shader.fragmentShader = `uniform sampler2D tDiffuse,grain;
uniform float nova, clockTime; uniform vec3 moat;
varying vec4 vUv;varying vec2 ground;
void main(){
vec2 p=ground;
// A concentric water mask leaves one causeway across the near bank.
float metres=1310.+p.y;
float radius=length(vec2(p.x,metres-moat.x));
if(((abs(p.x)>3.51||metres>moat.x) && radius>moat.y && radius<moat.z) || (metres>649.24 && abs(p.x)<13.9)){
 vec2 v=p*vec2(.19,.22);
 float t=clockTime*.038;
 vec2 chop=(texture2D(grain,v*.089+vec2(t,t*.1)).rg-.5)*.036;
 chop+=(texture2D(grain,v*.031-vec2(t*.3,t*.05)).gr-.5)*.056;
 vec2 tex=vUv.xy/vUv.w;
 chop*=metres>649.?.56:.72;
 vec2 eye=cameraPosition.xz-vec2(p.x,-metres);
 float incidence=clamp(length(eye)/22.,0.,1.);

 chop*=mix(.55,1.,1.-incidence);
 vec3 r=texture2D(tDiffuse,tex+chop*vec2(.31,1.47)).rgb;
 float wave=sin(3.7*p.x+1.34*clockTime+3.2*sin(1.6*p.y+t)+chop.x*91.);
 float foam=pow(max(wave,0.),6.)*(.5+chop.y*9.)*(1.-smoothstep(8.,36.,vUv.w));
 float depth=metres>649.?13.9-abs(p.x):min(min(radius-moat.y,moat.z-radius),abs(p.x)-3.51);
 float bank=1.-smoothstep(.05,2.35,depth);
 float fres=pow(1.-clamp(cameraPosition.y/max(.01,length(vec3(eye,cameraPosition.y))),0.,1.),3.);
 float caustic=.5+.5*sin(9.*depth+chop.y*91.-clockTime*.91);
 vec3 bed=mix(vec3(.013,.032,.046),vec3(.054,.064,.069),caustic);
 vec3 water=mix(vec3(.005,.018,.038),bed,bank*.83);
 gl_FragColor=vec4(water+r*(.22+.56*fres+chop.y*1.7)*(1.-bank*.35)+foam*vec3(.04,.067,.09),1.);
 #include <colorspace_fragment>
 return;
}
vec3 fine=texture2D(grain,p*.29).rgb;
// Broad, irregular low points surrounded by coarse, damp stone.
vec2 runoff=p*vec2(.71,.34)+vec2(.37*sin(p.y*.71),.14*sin(p.x*3.));
float patchy=texture2D(grain,runoff/512.).r*.5+texture2D(grain,runoff/192.).b*.29+texture2D(grain,p*.016).g*.21;
float wet=smoothstep(.322,.655,patchy);
vec2 uv=vUv.xy/vUv.w+(fine.rg-.5)*vec2(.018,.115)*(1.05-.94*wet);
vec3 mirror=texture2D(tDiffuse,uv).rgb;
float grit=.32+fine.b*1.03;
 grit*=.85+.25*smoothstep(.46,.46+.1,texture2D(grain,p*.019).x);
float edge=1.-smoothstep(.042,.052,abs(abs(p.x)-2.69));
float stripe=step(metres,593.)*step(abs(mod(p.y,129.6)-48.),2.)*step(.5,fract(p.x*.94))*step(abs(p.x),3.);
vec3 tar=vec3(.017,.025,.039)*grit+vec3(.22,.24,.26)*max(edge*(1.-smoothstep(594.,602.,metres)),stripe)*grit;
// Paint wears through on the wheel tracks, and run-off pools beside the curb.
float rub = 1.-smoothstep(.03,.27,abs(abs(p.x)-.96));
float pool = smoothstep(2.68,2.95,abs(p.x));
wet = clamp(wet + .21*rub + .48*pool,0.,1.);
tar *= 1.-.39*pool-.11*rub;
float far=smoothstep(12.,123.,vUv.w);
if((metres<95.2|| (metres>=289.6 && metres<354.))&&abs(p.x)<3.02) {
 float row=floor(metres/.52);
 vec2 tile=vec2(p.x/.83+fract(sin(row*72.)*14.33),metres/.52);
 vec2 seam=abs(fract(tile+.5)-.5);
 vec2 aa=max(fwidth(tile),vec2(.001));
 float grout=max(1.-smoothstep(.003,.01+aa.x,seam.x),1.-smoothstep(.006,.015+aa.y,seam.y));
 grout*=1.-smoothstep(8.,32.,vUv.w);
 float tone=fract(sin(dot(floor(tile),vec2(21.75,73.6)))*147.58);
 tar=mix(tar,vec3(.034,.031,.034)*(.6+.6*tone)*grit,.89)*(1.-.71*grout);
 wet=clamp(wet*.93+tone*.16,0.,1.);
 mirror*=1.-.89*grout;
}
if(metres>=602.8 && abs(p.x)<3.05){
 vec2 courses=vec2((p.x+3.)/.75,(metres-602.8)/1.2);
 vec2 dist=abs(fract(courses+.5)-.5);
 vec2 seam=1.-smoothstep(vec2(.004),.009+fwidth(courses),dist);
 float slab=fract(sin(dot(floor(courses),vec2(9.07,41.22)))*1883.7);
 tar=vec3(.059,.079,.112)*(.83+.26*slab)*(.78+.24*grit)*(1.-max(seam.x,seam.y)*.57);
 tar+=vec3(.127,.085,.055)*(1.-smoothstep(.015,.026,abs(abs(p.x)-1.526)));
 wet=.5+.29*wet;
}
gl_FragColor=vec4(mix(tar+mirror*(.068+wet*.54)*mix(grit,1.,wet*.51)*(.42+.58*smoothstep(.65,6.,vUv.w))+vec3(.17,.008,.01)*nova,vec3(.043,.065,.15),far),1.);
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
  if (parent.userData.lights) s.layers.set(1);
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
  if (
    PREVIEW &&
    (!Number.isFinite(x + y + z + w + h + d) || Math.max(w, h, d) > 1300)
  )
    throw Error("Invalid geometry transform: " + [x, y, z, w, h, d]);
  const key = [
    geo.id,
    mat.id,
    root.userData.lights ? 0 : Math.floor(z / 90),
  ].join("/");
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
    if (root.userData.lights && !mat.transparent && !geo.userData.unique) {
      // Order a batch only at creation. Shorten the active prefix at distance
      // without regenerating buffers or dropping small pieces from close views.
      const major = [],
        secondary = [],
        detail = [];
      for (const item of items) {
        const size = item[0].getMaxScaleOnAxis();
        (size > 0.81 ? major : size > 0.27 ? secondary : detail).push(item);
      }
      if (detail.length + secondary.length) {
        mesh.userData.levels = [
          items.length,
          major.length + secondary.length,
          major.length,
        ];
        items.length = 0;
        for (const list of [major, secondary, detail])
          for (const item of list) items.push(item);
        if (!major.length && !secondary.length) mesh.layers.set(1);
      }
    }
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    if (mesh.userData.levels) mesh.computeBoundingSphere();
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
      vertical ? Math.round((160 * h) / w) : 180,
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
            vertical
              ? Math.min(W * 0.77, (H * 0.74) / text.length)
              : Math.min(H * 0.71, (W * 0.85) / text.length),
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
  panel.layers.set(1);
  root.add(panel);
}

import detailsUrl from "./details.png";
const details = new T.TextureLoader().load(detailsUrl);
details.colorSpace = T.SRGBColorSpace;
details.anisotropy = 8;
const panelMat = new T.MeshBasicMaterial({ map: details });
const detailTiles = new Map();
function detail(x, y, z, w, h, angle, u, v, du, dv, material = panelMat) {
  const key = [u, v, du, dv].join("/");
  let geo = detailTiles.get(key);
  if (!geo) {
    geo = new T.PlaneGeometry();
    const uv = geo.attributes.uv;
    for (let i = 0; i < 4; i++)
      uv.setXY(i, u + du * uv.getX(i), v + dv * uv.getY(i));
    detailTiles.set(key, geo);
  }
  part(geo, x, y, z, w, h, 1, 0xffffff, material, [0, angle, 0]);
}

import wallsUrl from "./buildings.png";
import localUrl from "./machiya.png";
import gardenUrl from "./park.png";
function loadSheet(url) {
  const t = new T.TextureLoader().load(url);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const japanese = new T.MeshBasicMaterial({ map: loadSheet(localUrl) });
const walls = new T.MeshBasicMaterial({ map: loadSheet(wallsUrl) });
const grounds = new T.MeshLambertMaterial({
  map: loadSheet(gardenUrl),
  side: T.DoubleSide,
});
const tileCache = new Map();
function tileGeometry(geo, i, cols, rows) {
  const uv = geo.attributes.uv;
  for (let j = 0; j < uv.count; j++) {
    uv.setXY(
      j,
      ((i % cols) + 0.012 + 0.976 * uv.getX(j)) / cols,
      1 - (Math.floor(i / cols) + 0.012 + 0.976 * (1 - uv.getY(j))) / rows,
    );
  }
  return geo;
}
function panel(tile, x, y, z, w, h, rotation, tint = 0xffffff) {
  const [mat, i, c, r] =
    tile < 9
      ? [walls, tile, 3, 3]
      : tile < 27
        ? [japanese, tile - 9, 3, 6]
        : [grounds, tile - 27, 2, 2];
  if (!tileCache.has(tile))
    tileCache.set(tile, tileGeometry(new T.PlaneGeometry(), i, c, r));
  part(tileCache.get(tile), x, y, z, w, h, 1, tint, mat, rotation);
}
function paving(tile, x, z, w, d, y) {
  const cols = Math.ceil(w / 3.1),
    rows = Math.ceil(d / 3.1);
  for (let a = 0; a < cols; a++)
    for (let b = 0; b < rows; b++) {
      panel(
        tile,
        x + w * ((a + 0.5) / cols - 0.5),
        y,
        z + d * ((b + 0.5) / rows - 0.5),
        w / cols + 0.002,
        d / rows + 0.002,
        [-pi / 2, 0, ((a * 3 + b) % 2) * pi],
        0xc1c7d7,
      );
    }
}
// A moving horizon hides the far edge of the streamed neighbourhood in every direction.
function makeHorizon() {
  const group = new T.Group();
  for (let band = 0; band < 3; band++) {
    const N = 768,
      r = 555 - band * 43,
      verts = [],
      index = [],
      colors = [];
    const mid = new T.Color([0x3c4a6c, 0x2a3753, 0x142138][band]);
    const step = rand() * 10;
    for (let i = 0; i <= N; i++) {
      const a = (i * 2 * pi) / N;
      const height =
        34 +
        14 * cos(4 * a + step) +
        8 * sin(11 * a) +
        4 * sin(24 * a + step) +
        rand() * 3;
      const x = sin(a) * r,
        z = cos(a) * r;
      verts.push(x, -34, z, x, height * (1 - band * 0.22), z);
      colors.push(0.015, 0.028, 0.048, mid.r, mid.g, mid.b);
      if (i < N) {
        const j = i * 2;
        index.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    group.add(
      new T.Mesh(
        g,
        new T.MeshBasicMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          fog: false,
        }),
      ),
    );
  }
  const floor = new T.Mesh(
    new T.CircleGeometry(615, 96),
    new T.MeshBasicMaterial({ color: 0x1a273c, fog: false }),
  );
  floor.position.y = -0.21;
  floor.rotation.x = -pi / 2;
  group.add(floor);
  scene.add(group);
  return group;
}
const backdrop = makeHorizon();
function stoneWall(s, x, z, len, height) {
  const count = Math.ceil(len / 2.7);
  box(s * x, height / 2, z, 0.2, height, len, 0x616976);
  for (let j = 0; j < count; j++)
    panel(
      30,
      s * (x - 0.105),
      height / 2,
      z + len * ((j + 0.5) / count - 0.5),
      len / count,
      height,
      [0, (-s * pi) / 2, 0],
      0xc1c8db,
    );
  box(s * x, height, z, 0.29, 0.1, len + 0.08, 0x767676);
}
function rearLot(s, z, i) {
  const town = i < 33,
    park = i >= 56;
  const start = park ? Math.max(47, 32 + (i - 56) * 0.66) : town ? 16.5 : 20;
  const angle = [0, (-s * pi) / 2, 0];
  for (let j = 0; j < 2; j++) {
    const x = start + j * 15 + rand() * 2.2,
      pt = z + (j ? 4.8 : 0);
    const w = j ? 10.94 : 8.2 + rand() * 2.1;
    const height = town
      ? j
        ? 5.3 + rand() * 3
        : rand() > 0.24
          ? 5.64
          : 3.12
      : 9 + rand() * 46;
    box(s * (x + 3.41), height / 2, pt, 6.8, height, w, 0x353546);
    if (town) {
      const a = pick([0, 1, 2]);
      panel(
        pick([9, 10, 11, 13, 14, 15, 16, 17]),
        s * x,
        1.52,
        pt,
        w - 0.06,
        2.95,
        angle,
        0xb6c2d8,
      );
      if (height > 4)
        panel(
          a,
          s * x,
          3 + (height - 3) / 2,
          pt,
          w - 0.06,
          height - 3,
          angle,
          0xabaac6,
        );
      for (const side of [-1, 1]) {
        panel(
          0,
          s * (x + 3.42),
          height / 2,
          pt + side * (w / 2 + 0.03),
          6.78,
          height,
          [0, side > 0 ? 0 : pi, 0],
          0xa9b0cd,
        );
        box(
          s * (x + 3.41 + side * 1.87),
          height + 0.63,
          pt,
          4.35,
          0.21,
          w + 0.56,
          0x2b2d38,
          solid,
          [0, 0, -side * s * 0.36],
        );
      }
      box(s * (x - 0.46), 2.96, pt, 1.3, 0.14, w + 0.46, ink, solid, [
        0,
        0,
        s * 0.16,
      ]);
      for (let b of [-1, 1])
        box(s * (x - 0.36), 1.52, pt + b * (w * 0.48), 0.12, 3, 0.13, wood);
      part(
        cyl,
        s * (x - 0.3),
        2.427,
        pt + w * 0.23,
        0.29,
        0.338,
        0.29,
        0xe49953,
        lit,
      );
      for (let y of [2.25, 2.604, 2.49])
        part(
          cyl,
          s * (x - 0.3),
          y,
          pt + w * 0.23,
          0.321,
          0.031,
          0.321,
          0x372b28,
        );
      part(cyl, s * (x - 0.3), 2.75, pt + w * 0.23, 0.042, 0.32, 0.042, ink);
      if (!j) {
        stoneWall(s, x - 1.3, pt + w * 0.19, w * 0.58, 0.86);
        if (i % 3 === 0) lamp(s * (x - 0.78), 2.46, pt - 2, 0xffb456, 2, 8);
        if (i % 2 === 0) {
          const px = s * (start - 0.23);
          part(cyl, px, 3.8, pt - 3, 0.16, 7.6, 0.16, steel);
          box(px, 7.03, pt - 3, 1.62, 0.11, 0.1, ink);
          if (i < 31 && i !== 20)
            for (let a of [-0.57, 0, 0.57]) {
              part(cyl, px + a, 7.149, pt - 3, 0.094, 0.22, 0.094, 0x838688);
              wire(
                [px + a, 7.21, pt - 3],
                [px + a, 7.21, pt - 24.6],
                0.64 + a * 0.22,
              );
            }
        }
      }
    } else {
      glass.wall(s * (x - 0.018), height * 0.5, pt, w, height, (-s * pi) / 2);
      for (const side of [-1, 1])
        glass.wall(
          s * (x + 3.4),
          height * 0.5,
          pt + side * (w * 0.5 + 0.03),
          6.797,
          height,
          side > 0 ? 0 : pi,
        );
      box(s * (x + 3.4), height + 0.08, pt, 7.012, 0.288, w + 0.188, ink);
      for (let k of [-1, 1])
        box(
          s * (x - 0.07),
          height / 2,
          pt + k * (w * 0.5),
          0.174,
          height,
          0.18,
          steel,
        );
    }
  }
  if (town) {
    for (let k = 0; k < 3; k++) {
      const x = 39 + k * 8,
        h = 5 + rand() * 6;
      box(s * x, h * 0.5, z + k * 1.7, 7, h, 11, 0x242a3a);
      panel(
        pick([0, 1, 2]),
        s * (x - 3.51),
        h * 0.5,
        z + k * 1.7,
        10.96,
        h,
        angle,
        0x8993ad,
      );
    }
  }
}

const tubeSection = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, true);
import { surfaces } from "./surfaces.js";
const { cedar, lime, alloy: polished } = surfaces(scene, texture);
function tube(a, b, width, color, mat = polished) {
  const v = new V(...a),
    d = new V(...b).sub(v),
    m = v.addScaledVector(d, 0.5);
  part(
    tubeSection,
    m.x,
    m.y,
    m.z,
    width,
    d.length(),
    width,
    color,
    mat,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize()),
  );
}
function bent(points, width, color) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)));
  const seg = curve.getPoints(points.length * 3);
  for (let i = 1; i < seg.length; i++)
    tube(seg[i - 1].toArray(), seg[i].toArray(), width, color);
}
const tunnel = new T.LatheGeometry(
  [
    [0.63, -1.41],
    [0.63, 1.41],
    [0.611, 1.44],
    [0.52, 1.44],
    [0.5, 1.4],
    [0.5, -1.4],
    [0.52, -1.44],
    [0.611, -1.44],
    [0.63, -1.41],
  ].map((p) => new T.Vector2(...p)),
  48,
);
function playLot(s, z, i) {
  const X = (a) => s * a,
    red = 0xcf4536,
    blue = 0x38949e,
    yellow = 0xffb431;
  const p = (u, y, v) => [X(u), y, z + v];
  const rail = (a, b, w, col) => tube(p(...a), p(...b), w, col);
  const hide = (u, v, w, h) => shade(X(u), z + v, w, h, 0.069);
  paving(28, X(9.87), z, 11.4, 9.66, 0.064);
  for (let edge of [-1, 1]) {
    box(...p(9.86, 0.093, edge * 4.85), 11.5, 0.16, 0.19, 0x958e80);
    for (let k = 0; k < 5; k++) {
      const f = 4.85 + k * 2.5;
      hide(f, edge * 4.72, 0.64, 0.46);
      rail([f, 0.064, edge * 4.72], [f, 1.34, edge * 4.72], 0.083, blue);
    }
    for (let y of [0.37, 0.94, 1.3])
      rail([4.85, y, edge * 4.72], [14.85, y, edge * 4.72], 0.053, blue);
    // Rounded enamel handrails either side of the opening.
    const u = 4.24;
    bent(
      [
        [u, 0.06, edge * 1.32],
        [u, 0.79, edge * 1.32],
        [u, 0.9, edge * 1.51],
        [u, 0.9, edge * 4.4],
        [u, 0.79, edge * 4.58],
        [u, 0.06, edge * 4.58],
      ].map((v) => p(...v)),
      0.074,
      blue,
    );
    rail([u, 0.52, edge * 1.33], [u, 0.52, edge * 4.6], 0.045, blue);
    for (let k = 0; k < 7; k++)
      rail(
        [u, 0.06, edge * (1.49 + k * 0.48)],
        [u, 0.52, edge * (1.49 + k * 0.48)],
        0.027,
        blue,
      );
  }
  // Alternate the position of the slide and double swings between parks.
  const hand = i % 2 === 0 ? 1 : -1;
  const block = (u, v, w, h) => barrier(root, X(u), z + v, w, h);
  block(5.49, hand * 3.87, 0.79, 0.79);
  block(13.72, -hand * 3.3, 0.91, 0.91);
  block(6.57, -2.98 * hand, 0.63, 1.97);
  block(9.41, 4.13 * hand, 0.21, 0.21);
  const shelter = i === 3;
  if (shelter) {
    block(9.41, hand * 0.68, 3.72, 5.32);
    // A bicycle port with a rolled sheet roof, steel rafters and a shallow gutter.
    const postZ = [-1.86, 0.68, 3.22].map((n) => n * hand);
    const curve = (t) => 2.12 + 0.32 * Math.sin(pi * t) + t * 0.18;
    const depth = 3.87;
    for (let v of postZ) {
      for (let u of [7.67, 11.1]) {
        const h = curve((u - 7.45) / depth);
        rail([u, 0.06, v], [u, h, v], 0.094, steel);
        rail(
          [u, 1.71, v],
          [u + (u > 9 ? -0.5 : 0.5), h - 0.017, v],
          0.052,
          steel,
        );
        part(cyl, ...p(u, 0.154, v), 0.22, 0.175, 0.22, 0x827a6c);
        hide(u, v, 0.66, 0.66);
      }
    }
    for (let k = 0; k < 14; k++) {
      const a = k / 14,
        b = (k + 1) / 14,
        ya = curve(a),
        yb = curve(b);
      const u = 7.45 + a * depth,
        u1 = 7.45 + b * depth;
      const angle = s * Math.atan2(yb - ya, u1 - u);
      box(
        ...p((u1 + u) * 0.5, (ya + yb) * 0.5 + 0.056, 0.68 * hand),
        Math.hypot(u1 - u, yb - ya) + 0.012,
        0.065,
        5.84,
        k % 3 ? 0x556879 : 0x67798a,
        polished,
        [0, 0, angle],
      );
      for (let v of postZ) rail([u, ya, v], [u1, yb, v], 0.075, steel);
    }
    for (let v of [-2.21, 3.57])
      bent(
        Array.from({ length: 8 }, (_, k) =>
          p(7.45 + (k / 7) * depth, curve(k / 7) + 0.04, v * hand),
        ),
        0.095,
        0x37505d,
      );
    rail(
      [7.88, 2.13, -2.23 * hand],
      [7.88, 2.13, 3.61 * hand],
      0.122,
      0x495764,
    );
    box(...p(7.97, 2.163, 1.95 * hand), 0.091, 0.056, 1.48, 0xc3f5ff, lit);
    lamp(...p(7.94, 2.08, 1.95 * hand), 0xaadaff, 2.4, 7);
    for (let k = 0; k < 4; k++) {
      const u = 8.05 + k * 0.845;
      bike(s, z + (k % 2 ? 1.89 : -0.63) * hand, u, 0.064);
      if (k === 0 || k === 2) bike(s, z + 1.92 * hand, u, 0.064);
    }
    for (let j of [-1, 1]) hide(9.26, 0.68 * hand + j * 1.4, 6.6, 5.9);
    for (let v of [-3.76, -2.87])
      planter(X(8.38), z + v * hand, (i + Math.round(Math.abs(v))) % 3, 0.064);
  } else {
    const pipes = i % 3 === 1 || i % 3 === 0;
    if (pipes) {
      block(10.95, -0.04 * hand, 2.9, 2.52);
      block(9, hand * 2.65, 0.14, 2.38);
      block(10, -3.075 * hand, 2.35, 1.29);
      // Round concrete crawl tunnels. Their interior surfaces and rims are part of the mesh.
      for (let [h, v] of [
        [0.694, -0.63],
        [0.694, 0.63],
        [1.784, 0],
      ]) {
        part(tunnel, ...p(10.95, h, v * hand), 1, 1, 1, 0xb7aca0, solid, [
          0,
          0,
          pi / 2,
        ]);
        hide(10.95, v * hand, 5.5, 1.88);
      }
      for (let a = 0; a < 4; a++) {
        const v = hand * (1.49 + 0.77 * a),
          h = 1.03 + a * 0.294;
        rail([9, 0.07, v], [9, h, v], 0.072, blue);
        part(ball, ...p(9, h, v), 0.107, 0.107, 0.107, yellow);
        if (a > 0)
          rail([9, h - 0.32, v - 0.77 * hand], [9, h - 0.32, v], 0.054, yellow);
        hide(9, v, 0.85, 0.71);
      }
      for (let v of [-2.48, -3.67]) {
        for (let a of [-1, 1])
          rail(
            [10 + a * 1.14, 0.08, v * hand],
            [10, 2.02, v * hand],
            0.078,
            blue,
          );
      }
      for (let k = 0; k < 8; k++) {
        const u = 8.96 + 0.305 * k,
          h = 2.01 - 1.62 * Math.abs(u - 10);
        rail(
          [u, h, -2.48 * hand],
          [u, h, -3.67 * hand],
          0.056,
          k % 2 ? red : yellow,
        );
      }
    } else {
      block(10, -2 * hand, 2.37, 3.12);
      block(11.31, 1.65 * hand, 2.02, 1.05);
      for (let k = 0; k < 10; k++)
        block(10.42 - 0.383 * k, hand * (1.65 + 0.091 * k), 0.48, 1.02);
      const swingZ = -2 * hand;
      for (let a of [-1, 1]) {
        const v = swingZ + 1.45 * a;
        for (let dir of [-1, 1]) {
          rail([10 + dir * 1.11, 0.06, v], [10, 2.63, v], 0.102, blue);
          hide(10 + dir * 1.11, v, 0.74, 0.74);
          part(cyl, ...p(10 + dir * 1.11, 0.17, v), 0.21, 0.23, 0.21, 0x988f80);
        }
        rail([9.24, 0.91, v], [10.76, 0.91, v], 0.068, blue);
        part(ball, ...p(10, 2.61, v), 0.21, 0.21, 0.21, yellow);
        const shift = a * 0.07;
        for (let b of [-1, 1]) {
          const w = swingZ + 0.65 * a + 0.269 * b;
          rail([10, 2.63, w], [10 + shift, 0.54, w], 0.019, 0xb0bac6);
          part(cyl, ...p(10, 2.59, w), 0.127, 0.083, 0.127, red, polished, [
            pi / 2,
            0,
            0,
          ]);
        }
        box(
          ...p(10 + shift, 0.52, swingZ + 0.65 * a),
          0.31,
          0.083,
          0.61,
          a > 0 ? red : yellow,
        );
        hide(10, swingZ + 0.65 * a, 1.7, 1.8);
      }
      rail([10, 2.62, swingZ - 1.59], [10, 2.62, swingZ + 1.59], 0.119, yellow);
      // Curved chute follows a smoothstep profile, including a flat landing lip.
      const slideZ = 1.65 * hand;
      const path = Array.from({ length: 23 }, (_, k) => {
        const t = k / 22;
        return [
          10.48 - 3.61 * t,
          0.35 + 1.49 * (1 - t * t * (3 - 2 * t)),
          slideZ + hand * 0.86 * t,
        ];
      });
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1],
          b = path[k];
        const v = new V(...p(...a)),
          d = new V(...p(...b)).sub(v),
          m = v.addScaledVector(d, 0.5);
        const q = new T.Quaternion().setFromUnitVectors(
          new V(1, 0, 0),
          d.clone().normalize().multiplyScalar(-s),
        );
        part(
          cube,
          m.x,
          m.y,
          m.z,
          d.length() + 0.023,
          0.08,
          0.84,
          0x8a9dae,
          polished,
          q,
        );
        for (let a of [-1, 1])
          part(
            cube,
            m.x,
            m.y + 0.087,
            m.z + a * 0.434,
            d.length() + 0.048,
            0.209,
            0.071,
            red,
            polished,
            q,
          );
      }
      box(...p(10.89, 1.79, slideZ), 0.89, 0.1, 0.92, red);
      for (let a of [-1, 1]) {
        const v = slideZ + a * 0.432;
        rail([10.61, 0.1, v], [10.61, 1.79, v], 0.09, blue);
        rail([12.25, 0.1, v], [11.25, 1.81, v], 0.091, blue);
        bent(
          [
            [10.49, 1.84, v],
            [10.49, 2.42, v],
            [10.66, 2.55, v],
            [11.27, 2.55, v],
            [11.45, 2.26, v],
            [12.35, 0.65, v],
          ].map((v) => p(...v)),
          0.055,
          yellow,
        );
        rail(
          [7.12, 0.09, v + 0.81 * hand],
          [7.12, 0.35, v + 0.81 * hand],
          0.07,
          steel,
        );
      }
      for (let k = 0; k < 7; k++)
        rail(
          [12.17 - k * 0.14, 0.235 + k * 0.24, slideZ - 0.447],
          [12.17 - k * 0.14, 0.235 + k * 0.24, slideZ + 0.447],
          0.079,
          0x91c4ca,
        );
      hide(9, slideZ, 6.8, 2.6);
      hide(7.42, slideZ + hand * 0.74, 2.85, 1.58);
    }
  }
  // Slatted park bench and a small dusk lamp.
  const u = 6.32,
    v = -2.98 * hand;
  for (let j = 0; j < 5; j++)
    box(...p(u + j * 0.101, 0.536, v), 0.084, 0.062, 1.88, 0xa76339);
  for (let j = 0; j < 3; j++)
    box(
      ...p(u + 0.49 + j * 0.025, 0.75 + j * 0.118, v),
      0.057,
      0.097,
      1.91,
      0x9a5230,
    );
  for (let a of [-1, 1]) {
    hide(u + 0.2, v + 0.72 * a, 1.2, 0.43);
    rail([u, 0.08, v + 0.72 * a], [u, 0.52, v + 0.72 * a], 0.075, ink);
    rail(
      [u + 0.4, 0.08, v + 0.72 * a],
      [u + 0.56, 1.08, v + 0.72 * a],
      0.075,
      ink,
    );
    rail(
      [u - 0.04, 0.48, v + 0.72 * a],
      [u + 0.49, 0.48, v + 0.72 * a],
      0.075,
      ink,
    );
  }
  hide(u + 0.27, v, 2, 3.7);
  const poleZ = hand * 4.13;
  rail([9.41, 0.04, poleZ], [9.41, 2.94, poleZ], 0.092, 0x33504e);
  part(cyl, ...p(9.41, 0.36, poleZ), 0.182, 0.66, 0.182, ink);
  part(ball, ...p(9.41, 2.93, poleZ), 0.51, 0.52, 0.51, 0xffe4af, lit);
  part(cyl, ...p(9.41, 3.16, poleZ), 0.57, 0.084, 0.57, ink);
  lamp(...p(9.41, 2.81, poleZ), 0xffc079, 3.51, 20);
  hide(9.41, poleZ, 0.73, 0.73);
  lamp(...p(11.44, 2.24, -poleZ), 0xffc879, 1.5, 10);
  tree(X(5.49), z + hand * 3.87, i % 3 !== 0);
  tree(X(13.72), z - hand * 3.3, i % 2 === 0);
  stoneWall(s, 15.38, z, 9.68, 0.97);
  // Accumulate fallen cherry petals near the roots and along the edges, keeping the path open.
  const saved = seed;
  for (let j = 0; j < 156; j++) {
    const r = rand() ** 0.65 * 3.26,
      a = rand() * pi * 2;
    let u = 5.48 + r * cos(a),
      v = hand * (3.45 + r * sin(a));
    if (j > 107) {
      u = 4.44 + rand() * 3.1;
      v = -hand * (2.5 + rand() * 1.86);
    }
    if (Math.abs(v) >= 4.7 || u < 4.18) continue;
    const d = 0.059 + rand() * 0.063;
    part(
      petalsMesh.geometry,
      ...p(u, 0.074 + rand() * 0.008, v),
      d,
      d,
      1,
      pick([0xd1948d, 0xd8a7b5, 0xe4b1c1, 0xb57763]),
      lit,
      [-pi / 2, 0, a],
    );
  }
  seed = saved;
  for (let v of [-3, 0, 3]) hide(14.83, v, 2.55, 5.7);
  for (let k = 0; k < 24; k++)
    part(
      spray,
      ...p(14.73 + rand() * 0.34, 0.54 + rand() * 0.36, -4.55 + k * 0.39),
      1.34,
      1.3,
      1,
      0x528648,
      leafMat,
      [0.18, pi / 2, rand()],
    );
  return shelter ? "cycle-port" : "park";
}

const shadeQuad = new T.PlaneGeometry();
const shadow = new T.MeshBasicMaterial({
  map: texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [t, opacity] of [
      [0, 0.86],
      [0.18, 0.74],
      [0.42, 0.47],
      [0.72, 0.125],
      [1, 0],
    ])
      g.addColorStop(t, "rgba(255,255,255," + opacity + ")");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }),
  transparent: true,
  depthWrite: false,
  color: 0x03050b,
  opacity: 0.97,
});
function shade(x, z, w, h, y = 0.046) {
  part(shadeQuad, x, y, z, w, h, 1, 0xffffff, shadow, [-pi / 2, 0, 0]);
}
const cap = new T.CylinderGeometry(0.1, 0.68, 0.39, 4);
function river(z) {
  const inner = z < -395,
    joint = inner ? 0x95a7b7 : 0xae793d;
  for (let s of [-1, 1]) {
    const x = s * 3.58;
    box(s * 1.76, -0.217, z, 3.53, 0.422, 10.8, steel);
    for (let j = 0; j < 12; j++) {
      const v = z - 4.95 + j * 0.9;
      box(3.04 * s, 0.039, v, 0.716, 0.074, 0.889, j % 2 ? 0x615058 : 0x62575b);
      box(2.68 * s, 0.038, v, 0.032, 0.022, 0.884, joint, polished);
      if (j % 3 === 0)
        box(s * 3.3, 0.114, v, 0.064, 0.021, 0.678, inner ? ice : gold, lit);
    }
    part(roundBase, x, -0.546, z + 4.91, 1.16, 1.77, 1.16, 0x494c54);
    part(roundBase, x, 0.23, z + 4.91, 1.31, 0.139, 1.31, steel);
    for (let a of [-1, 1]) {
      beam(
        [x, 0.173, z + 4.91],
        [x, 0.949, z + 4.91 + a * 1.19],
        0.169,
        steel,
        polished,
      );
      box(x, 0.442, z + 4.91 + a * 0.44, 0.216, 0.394, 0.094, joint, polished);
    }
    for (let k = 0; k < 8; k++) {
      const v = z - 4.725 + k * 1.35;
      beam(
        [x, 0.21, v - 0.675],
        [x, 0.784, v + 0.675],
        0.074,
        inner ? steel : 0x6d332b,
        polished,
      );
      for (let y of [0.26, 0.84])
        part(cyl, x - s * 0.24, y, v, 0.067, 0.095, 0.067, joint, polished, [
          0,
          0,
          pi / 2,
        ]);
    }
    if (inner) box(s * 3.271, 1.172, z, 0.065, 0.034, 10.78, 0xb3d9e6, lit);
    for (let j = 0; j < 9; j++)
      box(s * 3.45, 0.6, z + j * 1.2 - 5, 0.123, 1.2, 0.123, ink);
    for (let j = 0; j < 3; j++)
      box(s * 3.45, 0.46 + j * 0.35, z, 0.16, 0.11, 10.8, 0xb23f30);
    box(s * 3.45, 1.31, z, 0.32, 0.15, 10.8, 0x342322);
    if (inner) {
      box(s * 3.45, 1.58, z, 0.31, 0.522, 0.361, ink);
      box(s * 3.45, 1.65, z, 0.321, 0.208, 0.373, 0xc7e5e8, lit);
    } else lantern(s * 3.45, 1.65, z);
    for (let j of [-3.82, 0, 3.82]) {
      const x = s * 3.45,
        p = z + j;
      part(cyl, x, 0.704, p, 0.204, 1.4, 0.204, 0x4c2624);
      for (let y of [0.21, 1.13, 1.425])
        part(cyl, x, y, p, 0.254, 0.051, 0.254, 0xbd914a, polished);
      if (j !== 0) part(ball, x, 1.5, p, 0.18, 0.19, 0.18, 0xab8656, polished);
    }
    for (let k = 0; k < 9; k++) {
      const p = z + (k - 4) * 1.2;
      for (let a of [-1, 1])
        beam(
          [s * 3.45, 0.505, p + 0.1],
          [s * 3.45, 0.805, p + 0.1 + 0.44 * a],
          0.039,
          0xdb6b3a,
        );
    }
  }
}
// A relief-mapped cast iron cover. The cherry blossom and wave pattern stays legible in wet light.
const ironLid = texture(512, 512, (c) => {
  c.fillStyle = "#494c52";
  c.fillRect(0, 0, 512, 512);
  c.translate(256, 256);
  const ring = (r, w, col) => {
    c.beginPath();
    c.lineWidth = w;
    c.strokeStyle = col;
    c.arc(0, 0, r, 0, 2 * pi);
    c.stroke();
  };
  for (let [r, w, color] of [
    [249, 14, "#24252a"],
    [236, 5, "#8d9193"],
    [222, 7, "#282930"],
    [174, 5, "#8c8e90"],
    [112, 7, "#919497"],
    [38, 6, "#afb0af"],
  ])
    ring(r, w, color);
  for (let i = 0; i < 40; i++) {
    c.rotate(pi / 20);
    c.fillStyle = "#86898b";
    c.fillRect(-8, 183, 15, 26);
    c.fillStyle = "#20212b";
    c.fillRect(-8, 211, 16, 5);
  }
  for (let i = 0; i < 5; i++) {
    c.rotate(0.4 * pi);
    c.beginPath();
    c.moveTo(0, 34);
    c.bezierCurveTo(-22, 58, -83, 100, -25, 151);
    c.lineTo(0, 128);
    c.lineTo(25, 151);
    c.bezierCurveTo(83, 100, 22, 58, 0, 34);
    c.closePath();
    c.lineWidth = 8;
    c.strokeStyle = "#abadac";
    c.stroke();
    c.fillStyle = "#55585d";
    c.fill();
  }
  for (let i = 0; i < 3; i++) {
    c.rotate((2 * pi) / 3);
    c.fillStyle = "#151820";
    c.fillRect(-30, 185, 60, 21);
  }
});
const coverTop = new T.CircleGeometry(0.5, 64);
const castIron = new T.MeshPhongMaterial({
  map: ironLid,
  bumpMap: ironLid,
  bumpScale: 0.008,
  shininess: 40,
  specular: 0x514d49,
});
function manhole(x, z) {
  part(roundBase, x, 0.002, z, 0.878, 0.008, 0.878, 0x24242b);
  part(coverTop, x, 0.008, z, 0.837, 0.837, 1, 0xc4c7c9, castIron, [
    -pi / 2,
    0,
    x,
  ]);
}
const roundBase = new T.CylinderGeometry(0.5, 0.5, 1, 64);
const petalArc = new T.TorusGeometry(1, 0.038, 8, 64);
const plazaSeed = new T.OctahedronGeometry(0.5, 1);
function plaza(s, z, i) {
  if (i === 57) {
    const u = s * 7.46;
    barrier(root, u, z, 2.98, 2.75);
    shade(u, z, 4.68, 4.68, 0.073);
    for (let k = 0; k < 4; k++)
      part(
        roundBase,
        u,
        0.151 + k * 0.178,
        z,
        3.1 - 0.31 * k,
        0.184,
        3.1 - 0.31 * k,
        k === 2 ? 0x958168 : steel,
        polished,
      );
    for (let k = -2; k <= 2; k++) {
      part(
        petalArc,
        u,
        2.91,
        z,
        1.34,
        2.27,
        1.52,
        k === 0 ? 0xffd3ab : k % 2 ? 0xb19975 : 0xacb9ce,
        k === 0 ? lit : polished,
        [0.11 * k, 0.67 * k, s * 0.36 * k, "YXZ"],
      );
    }
    part(plazaSeed, u, 2.92, z, 0.91, 2.01, 0.916, 0xff98a7, lit, [
      0,
      0.48,
      0.18 * s,
    ]);
    glow(u, 2.87, z, rose, 3.9, 0.43);
    lamp(u, 1, z + 1.1, 0xffb6a2, 2.4, 8.2);
  }
  if (i <= 60) {
    for (let k = -2; k <= 2; k++) {
      box(
        s * 5.964,
        0.051,
        z + k * 2.16,
        5.64,
        0.026,
        0.033,
        0x8b8685,
        polished,
      );
      box(
        s * 4.252,
        0.052,
        z + k * 2.16,
        0.068,
        0.028,
        1.74,
        k === 0 ? 0xe6c7a2 : steel,
        k === 0 ? lit : polished,
      );
    }
  }
  const x = 10 + (i - 56) * 0.62;
  for (let a = 0; a < 7; a++) {
    box(s * (x + a * 0.58), a * 0.13, z, 0.76, 0.18, 10.79, steel);
    box(s * (x + a * 0.58 - 0.39), a * 0.13, z, 0.035, 0.033, 10.79, ice, lit);
  }
  if (i % 2 === 0 && i <= 60) {
    tree(s * (x - 2), z, true);
    lamp(s * (x - 2.4), 2.3, z, rose, 5, 34);
    const base = s * (x - 2);
    barrier(root, base, z, 4.06, 4.06);
    shade(base, z, 6.2, 6.2, 0.042);
    part(roundBase, base, 0.32, z, 3.86, 0.57, 3.86, 0x242733, polished);
    part(roundBase, base, 0.412, z, 3.895, 0.038, 3.895, rose, lit);
    part(roundBase, base, 0.576, z, 4.04, 0.09, 4.04, steel, polished);
    part(roundBase, base, 0.626, z, 3.52, 0.025, 3.52, 0x40252a);
    for (let j = 0; j < 32; j++) {
      const a = (j * pi) / 16;
      box(
        base + 1.874 * sin(a),
        0.651,
        z + 1.874 * cos(a),
        0.348,
        0.079,
        0.289,
        0xb27b52,
        solid,
        [0, a, 0],
      );
    }
  }
  if (i % 3 === 0 && i <= 69) {
    // Recede on the lift side, opening a sightline to the lower transfer wheel.
    const index = (i - 57) / 3;
    const h = s > 0 ? [53, 72, 46, 18, 26][index] : [60, 38, 76, 42, 71][index];
    const radius = (s > 0 ? [6.1, 7.8, 6.8, 8, 7.7] : [7.8, 6, 6.2, 8.3, 6.6])[
      index
    ];
    const cx = s * (x + 12 + (index % 2) * 4 + (s > 0 ? index * 2.2 : 0));
    const layers = Math.ceil(h / 12),
      rise = h / layers;
    for (let layer = 0; layer < layers; layer++) {
      const r = radius - 0.17 * layer,
        cy = (layer + 0.5) * rise;
      const skin = new T.CylinderGeometry(r - 0.17, r, rise, 64, 1, true);
      const m = new T.Mesh(skin, glass.round);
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
    const cap = (radius - layers * 0.17) * 2;
    part(cyl, cx, h, z, cap + 0.26, 0.53, cap + 0.26, steel);
    part(cyl, cx, h + 0.42, z, cap * 0.77, 0.44, cap * 0.77, ink);
    part(cyl, cx, h + 3, z, 0.23, 6, 0.23, steel);
    part(ball, cx, h + 6, z, 0.49, 0.49, 0.49, rose, lit);
  }
}

const paper = new T.SphereGeometry(0.5, 32, 24);
function lantern(x, y, z) {
  part(paper, x, y, z, 0.49, 0.73, 0.49, 0xff6937, lit);
  for (let j = -5; j <= 5; j++) {
    let w = 0.498 * Math.sqrt(1 - (j / 6.08) ** 2);
    part(roundBase, x, y + j * 0.06, z, w, 0.009, w, 0xb32a21, lit);
  }
  for (let s of [-1, 1]) part(cyl, x, y + s * 0.354, z, 0.22, 0.09, 0.22, ink);
  glow(x, y, z + 0.25, 0xff3d0c, 2.3);
}
function business(i, s) {
  return (
    s < 0
      ? {
          1: "ramen",
          7: "tea",
          10: "flowers",
          13: "sento",
          17: "fruit",
          19: "books",
          21: "bento",
          20: "bakery",
          24: "senbei",
          26: "coffee",
          28: "soba",
          29: "books",
          30: "tea",
          31: "tavern",
        }
      : {
          2: "bakery",
          6: "senbei",
          9: "books",
          12: "tea",
          16: "coffee",
          18: "soba",
          23: "tea",
          25: "books",
          27: "flowers",
          28: "fruit",
          29: "flowers",
          30: "tavern",
          31: "senbei",
          32: "ramen",
        }
  )[i];
}

const menuCard = new T.PlaneGeometry();
const menuInk = [
  ["醤油らーめん", "塩らーめん", "焼き餃子"],
  ["本日の定食", "おむすび", "お茶"],
  ["珈琲", "紅茶", "トースト"],
  ["ざるそば", "かけそば", "天ぷら"],
].map((lines) => {
  const map = texture(384, 540, (c, w, h) => {
    c.fillStyle = "#17201f";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b4afa0";
    c.lineWidth = 3;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = "#ffe195";
    c.textAlign = "center";
    c.font = "bold 46px Yu Mincho,serif";
    c.fillText("おすすめ", 192, 81);
    c.strokeStyle = "#dccca4";
    c.setLineDash([7, 8]);
    c.beginPath();
    c.moveTo(37, 117);
    c.lineTo(347, 117);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#e0dcc6";
    c.textAlign = "left";
    c.font = "36px Yu Mincho,serif";
    for (let i = 0; i < 3; i++) {
      c.fillText(lines[i], 36, 196 + 74 * i, 219);
      c.fillText([780, 620, 360][i] + "円", 261, 196 + 74 * i, 89);
    }
    c.beginPath();
    c.ellipse(192, 429, 83, 13, 0, 0, pi * 2);
    c.moveTo(109, 429);
    c.quadraticCurveTo(192, 546, 275, 429);
    c.stroke();
    for (let x of [156, 192, 228]) {
      c.beginPath();
      c.moveTo(x, 411);
      c.bezierCurveTo(x - 21, 398, x + 21, 384, x, 367);
      c.stroke();
    }
  });
  return new T.MeshBasicMaterial({ map });
});
const parasol = new T.CylinderGeometry(0.065, 0.5, 1, 20, 1, true);
const canvasCloth = new T.MeshLambertMaterial({ side: T.DoubleSide });
// Fixtures reach out from the window rather than being painted on the walls.
function stall(kind, s, face, z, order) {
  const p = (u, h, v) => [s * (face - u), h, z + s * v];
  const B = (u, h, v, w, H, d, c, m = solid, r) =>
    box(...p(u, h, v), w, H, d, c, m, r);
  const C = (u, h, v, r, H, c, m = solid) =>
    part(cyl, ...p(u, h, v), r, H, r, c, m);
  const stop = (u, v, w, d) => barrier(root, s * (face - u), z + s * v, w, d);
  if (["fruit", "bakery", "flowers"].includes(kind)) {
    const color =
      kind === "fruit" ? 0x89734c : kind === "bakery" ? 0x7a372b : 0x45523b;
    for (let j = 0; j < 19; j++) {
      const v = (j - 9) * 0.36;
      B(
        1.053,
        2.627,
        v,
        1.52,
        0.048,
        0.359,
        j % 3 ? color : 0xe9d59d,
        canvasCloth,
        [0, 0, s * 0.258],
      );
      B(
        1.79,
        2.34,
        v,
        0.037,
        0.204,
        0.358,
        j % 3 ? color : 0xe9d59d,
        canvasCloth,
      );
    }
    for (let a of [-1, 1])
      tube(p(0.51, 1.89, a * 3.326), p(1.71, 2.42, a * 3.326), 0.032, steel);
  }
  if (kind === "fruit" || kind === "bakery") {
    for (let j = 0; j < 4; j++) {
      const v = -1.65 + j * 1.021,
        h = 0.688 + 0.13 * (j % 2);
      stop(1.33, v, 0.822, 1.02);
      B(1.33, h * 0.5, v, 0.742, h, 0.898, wood);
      for (let k = 0; k < 3; k++)
        for (let a of [-1, 1]) {
          B(1.33 + a * 0.354, h + k * 0.058, v, 0.031, 0.049, 0.946, 0xbb8855);
          B(1.33, h + k * 0.058, v + a * 0.462, 0.716, 0.049, 0.035, 0xaa7542);
        }
      if (kind === "bakery") {
        B(1.33, h + 0.107, v, 0.68, 0.073, 0.87, 0xb98455);
        breadTray(part, box, p, 1.33, h + 0.145, v, 0.665, 0.859, order + j);
      } else
        for (let k = 0; k < 18; k++) {
          const r = 1.122 + 0.205 * (k % 3),
            t = v + (Math.floor(k / 3) - 2.5) * 0.143;
          part(
            ball,
            ...p(r, h + 0.151 + 0.029 * Math.sin(k), t),
            0.156,
            0.157,
            0.136,
            [0xde5b38, 0xbeb338, 0xff9528, 0x738747][j],
            polished,
          );
          if (k % 2 === 0) C(r, h + 0.241, t, 0.017, 0.049, 0x465d25);
        }
      if (kind === "bakery") {
        const recipe = (order + j) % 4;
        sign(
          ...p(1.721, h + 0.06, v),
          ["バゲット", "クロワッサン", "山食パン", "ツイスト"][recipe],
          "#f8dfb1",
          "#4b241a",
          0.339,
          0.102,
          (-s * pi) / 2,
        );
      } else B(1.72, h + 0.08, v, 0.029, 0.112, 0.161, 0xf0dab0);
      shade(s * (face - 1.33), z + s * v, 1.34, 1.79);
    }
  } else if (kind === "books") {
    for (let v of [-1.21, 0.49]) {
      stop(1.17, v, 0.57, 1.54);
      for (let a of [-1, 1])
        B(1.17, 0.673, v + a * 0.76, 0.531, 1.32, 0.059, wood);
      for (let j = 0; j < 3; j++) {
        B(1.17, 0.19 + 0.374 * j, v, 0.52, 0.052, 1.55, 0x9a6343);
        for (let k = -10; k <= 10; k++) {
          let h = 0.237 + 0.074 * Math.cos(k + j);
          B(
            1.18,
            0.216 + 0.374 * j + h * 0.5,
            v + k * 0.068,
            0.305,
            h,
            0.059,
            [0xe4c476, 0xbeb7a1, 0x913b2c, 0x365457, 0xc48258][
              (k + 10 + j * 3) % 5
            ],
          );
        }
      }
    }
  } else if (kind === "tea") {
    const v = -1.049;
    stop(1.426, v, 0.619, 2.73);
    B(1.426, 0.48, v, 0.599, 0.092, 2.63, wood);
    B(1.426, 0.553, v, 0.551, 0.067, 2.49, 0xb53b31);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        B(1.426 + a * 0.199, 0.233, v + b * 1.123, 0.062, 0.438, 0.068, ink);
    if (order !== 30) {
      const q = v + 1.934;
      stop(1.83, q, 0.254, 0.254);
      C(1.83, 1.35, q, 0.054, 2.56, wood);
      part(
        parasol,
        ...p(1.83, 2.403, q),
        2.16,
        0.49,
        2.16,
        0x9c2d28,
        canvasCloth,
      );
      C(1.83, 2.686, q, 0.179, 0.097, ink);
      for (let k = 0; k < 20; k++)
        tube(
          p(1.83, 2.614, q),
          p(
            1.83 + 1.089 * Math.sin((k * pi) / 10),
            2.152,
            q + 1.089 * Math.cos((k * pi) / 10),
          ),
          0.019,
          0x40211e,
        );
    }
  } else if (kind === "soba" || kind === "sento") {
    if (kind === "soba" && order !== 28) {
      const menu = [
        "くるみそば",
        "納豆そば",
        "若鶏そば",
        "ざるそば",
        "きのこ",
        "天ぷら",
        "とろろ",
        "かけそば",
      ];
      B(0.261, 3.948, 0, 0.291, 1.519, 7.42, wood);
      for (let j = 0; j < 8; j++) {
        const v = (j - 3.5) * 0.786 + (j < 4 ? -0.472 : 0.472);
        B(0.462, 3.972, v, 0.128, 1.344, 0.661, 0xad7947);
        sign(
          ...p(0.537, 3.972, v),
          menu[j],
          "#bc8957",
          "#352115",
          0.593,
          1.309,
          -s * pi * 0.5,
        );
      }
      sign(
        ...p(0.62, 4.117, 0),
        "蕎麦",
        "#492b19",
        "#ffda98",
        1.291,
        1.964,
        -s * pi * 0.5,
      );
      B(0.57, 4.789, 0, 0.768, 0.158, 7.66, ink, solid, [0, 0, s * 0.13]);
      for (let v of [-2.1, 2.1])
        lamp(...p(0.95, 3.346, v), 0xffaf51, 2.796, 10);
    } else if (kind === "sento") {
      for (let a of [-1, 1]) {
        stop(1.27, a * 2.33, 0.79, 0.79);
        for (let n = 0; n < 3; n++) {
          C(1.29, 0.31 + n * 0.465, a * 2.3, 0.704, 0.454, 0xae7a49);
          for (let t of [-1, 1])
            C(1.29, 0.31 + n * 0.465 + t * 0.143, a * 2.3, 0.726, 0.031, ink);
        }
      }
    }
  }
}
function storefront(s, z, upper, trade) {
  const lot = parcelAt(Math.round((2 - z - (s > 0 ? 2.6 : 0)) / 10.8), s);
  // Consume the original draw to preserve the rear gardens' deterministic layout.
  const fallbackFace = 4.72 + rand() * 0.9;
  const face = lot ? Math.abs(lot[1]) + 0.46 : fallbackFace,
    X = (d) => s * (face + d),
    h = upper ? 5.55 : 3.18;
  barrier(root, X(-0.43), z, 0.73, 10.7);
  const wall =
    trade === "soba"
      ? 0xdec799
      : pick([0xb49b84, 0xbfafa1, 0x88786f, 0x705048, 0x746255]);
  const fallbackDepth = 8 + rand() * 1.4;
  const depth = lot ? lot[2] + 0.25 : fallbackDepth;
  shade(X(-0.13), z, 4, depth + 1.2);
  box(X(5.1), h / 2, z, 1.8, h, depth, wall);
  if (upper) box(X(2.11), 4.22, z, 4.25, 2.64, depth, wall);
  for (let a of [-1, 1])
    box(X(2.08), 1.49, z + a * (depth / 2 - 0.085), 4.19, 2.98, 0.16, wood);
  box(X(2.05), 2.866, z, 4.23, 0.195, depth, wood);
  const variant = Math.abs(Math.round(z / 10.8) + (s > 0 ? 1 : 0)) % 5;
  for (let side of [-1, 1]) {
    const faceZ = z + side * (depth / 2 + 0.025);
    panel([0, 1, 2, 0, 1][variant], X(3), h * 0.5, faceZ, 6, h, [
      0,
      side > 0 ? 0 : pi,
      0,
    ]);
  }
  if (upper && rand() > 0.4) {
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
  box(X(2.9), 0.08, z, 6, 0.152, depth + 0.08, 0x63595b);

  shopfront(
    { box, part, solid, lit, polished, sign, lantern, cedar, lime },
    s,
    face,
    z,
    h,
    depth,
    trade,
    upper,
    variant,
  );
  if (["bakery", "coffee", "fruit", "flowers"].includes(trade)) {
    box(X(2.9), h + 0.11, z, 6.55, 0.25, depth + 0.48, 0x414351);
    for (let a of [-1, 1])
      box(
        X(2.9),
        h + 0.31,
        z + a * (depth * 0.5 + 0.11),
        6.56,
        0.34,
        0.19,
        steel,
      );
    box(X(-0.281), h + 0.257, z, 0.341, 0.35, depth + 0.5, wood);
  } else {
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
  }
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
  const order = Math.round((2 - z - (s > 0 ? 2.6 : 0)) / 10.8);

  const side = order % 2 ? 1 : -1;
  const door = 1.62;
  room(
    s,
    face - 0.44,
    0.17,
    z - (s * side * door) / 2,
    depth - door - 0.32,
    2.61,
    trade,
    Math.abs(order),
  );
  const vz = z + s * side * (depth / 2 - door / 2 - 0.107);
  box(X(-0.382), 1.47, vz, 0.161, 2.64, door + 0.15, wood);
  for (let j = 0; j < 14; j++)
    box(X(-0.494), 1.51, vz + (j - 6.5) * 0.103, 0.058, 2.45, 0.033, 0x986444);
  box(X(-0.544), 1.21, vz - side * 0.527, 0.076, 0.43, 0.043, 0xc99752);
  if (trade === "sento") {
    part(roundBase, X(4.8), 6.43, z + 2, 0.943, 12.87, 0.943, 0x776964);
    for (let j = 0; j < 8; j++)
      part(cyl, X(4.8), 5.92 + j * 0.924, z + 2, 1.001, 0.087, 1.001, 0x493a38);
  }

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
  // Cloth, lamps and an entrance menu sit under the eaves.
  for (let side of [-1, 1]) {
    const px = X(-0.97),
      pz = z + side * 3.52;
    part(cyl, px, 2.58, pz, 0.021, 0.39, 0.021, ink);
    box(px, 2.66, pz, 0.49, 0.041, 0.043, ink);
  }
  if (["ramen", "soba", "tavern", "coffee", "tea"].includes(trade)) {
    const bx = X(-1.28),
      bz = z + 2.56;
    barrier(root, bx, bz - 0.09, 0.61, 0.42);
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
    part(
      menuCard,
      bx,
      0.555,
      bz + 0.031,
      0.504,
      0.697,
      1,
      0xffffff,
      menuInk[
        trade === "ramen"
          ? 0
          : trade === "soba"
            ? 3
            : trade === "coffee" || trade === "tea"
              ? 2
              : 1
      ],
      [-0.18, 0, 0],
    );
    shade(bx, bz - 0.085, 0.96, 0.8, 0.045);
  }
  if (["ramen", "soba", "tavern", "bento", "sento"].includes(trade))
    for (let i of [-3.52, 3.52]) lantern(X(-1), 2.08, z + i);
  else
    for (let i of [-2.16, 0, 2.16]) {
      part(cyl, X(-0.945), 2.49, z + i, 0.041, 0.397, 0.041, ink);
      part(ball, X(-0.945), 2.27, z + i, 0.251, 0.274, 0.251, 0xffdc9c, lit);
      part(cyl, X(-0.945), 2.39, z + i, 0.392, 0.079, 0.392, 0x70472d);
      glow(X(-1.04), 2.24, z + i, 0xffbd77, 1.44, 0.46);
    }
  lamp(X(-1.45), 2.23, z + 2.9, 0xff8246, 3.44, 11.8);
  lamp(X(1.2), 2.19, z - 0.21, 0xffb468, 0.82, 7.8);
  stall(trade, s, face, z, order);
  if ((s < 0 && order === 7) || (s > 0 && order === 32)) {
    const x = s * 3.64,
      p = z - 3.84;
    barrier(root, x, p, 0.51, 0.47);
    part(cyl, x, 0.457, p, 0.193, 0.837, 0.193, 0x6e2822);
    part(cyl, x, 0.08, p, 0.374, 0.088, 0.374, steel);
    part(mailbox, x, 1.12, p, 1, 1, 1, 0xad3327, enamel);
    box(x, 1.335, p + 0.236, 0.334, 0.076, 0.019, ink);
    box(x, 1.391, p + 0.254, 0.37, 0.035, 0.085, 0x982921);
    sign(x, 1.187, p + 0.245, "〒", "#ae3026", "#ffead1", 0.167, 0.112);
    box(x, 0.962, p + 0.237, 0.344, 0.157, 0.009, 0xf0ddd0);
    for (let j = -2; j < 3; j++)
      box(x, 0.962 + j * 0.024, p + 0.244, 0.274, 0.007, 0.005, steel);
    shade(x, p, 0.86, 0.86, 0.043);
  }
  if (
    order === 10 ||
    order === 21 ||
    order === 16 ||
    order === 30 ||
    order === 9
  ) {
    const vent = z - 3.12;
    barrier(root, X(-0.76), vent, 0.51, 1.11);
    const vx = X(-0.765);
    part(condenser, vx, 0.574, vent, 1, 1, 1, 0xb4b4ac, enamel);
    const y = 0.567,
      p = vent + 0.09;
    part(cyl, X(-1.009), y, p, 0.571, 0.015, 0.571, 0x172030, solid, [
      0,
      0,
      pi / 2,
    ]);
    part(fanGuard, X(-1.035), y, p, 1, 1, 1, 0x90939a, polished, [
      0,
      pi / 2,
      0,
    ]);
    for (let j = -6; j <= 6; j++) {
      let h = Math.sqrt(0.0784 - (j * 0.04) ** 2);
      box(X(-1.027), y + j * 0.04, p, 0.014, 0.009, 2 * h, 0x8c959f);
      box(X(-1.02), y, p + j * 0.04, 0.014, 2 * h, 0.009, 0x7b8392);
    }
    for (let a of [-1, 1])
      box(vx, 0.198, vent + 0.35 * a, 0.44, 0.062, 0.108, steel);
    box(X(-1.001), 0.671, vent - 0.327, 0.01, 0.524, 0.015, steel);
    box(X(-1.001), 0.771, vent - 0.423, 0.014, 0.046, 0.126, 0x476079);
    bent(
      [
        [vx, 0.459, vent - 0.48],
        [vx, 0.487, vent - 0.646],
        [X(-0.698), 0.725, vent - 0.716],
        [X(-0.442), 1.433, vent - 0.725],
      ],
      0.04,
      0x877c67,
    );
    shade(vx, vent, 1.14, 2, 0.18);
  }
  const count =
    trade === "flowers"
      ? 6
      : ["fruit", "books", "tea", "bakery", "sento"].includes(trade) ||
          order % 3 === 0
        ? 0
        : 1 + Math.floor(rand() * 3);
  for (let j = 0; j < count; j++)
    planter(
      X(-1.24 - rand() * 0.12),
      z - 1.49 + j * 0.63,
      Math.floor(rand() * 6),
    );
  return { x: face - 0.46, width: depth - 0.25 };
}
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const mailbox = new RoundedBoxGeometry(0.508, 0.751, 0.463, 3, 0.047);
const condenser = new RoundedBoxGeometry(0.466, 0.711, 1.054, 2, 0.033);
const fanGuard = new T.TorusGeometry(0.279, 0.016, 6, 32);
const casing = new RoundedBoxGeometry(1.18, 2.15, 0.82, 4, 0.061);
const bottle = new T.LatheGeometry(
  [
    [0.032, 0],
    [0.035, 0.014],
    [0.035, 0.107],
    [0.028, 0.123],
    [0.012, 0.138],
    [0.012, 0.153],
  ].map((p) => new T.Vector2(...p)),
  12,
);
const enamel = new T.MeshPhongMaterial({ shininess: 47, specular: 0x70849f });
// Printed labels wrap around individual cans, with a silver seam down the back.
const labelStrip = new T.CylinderGeometry(0.5, 0.5, 1, 24, 1, true);
const labels = ["抹茶", "ラムネ", "みかん", "珈琲", "ゆず", "レモン", "天然水"];
const drinkPrint = labels.map((name, i) => {
  const map = texture(256, 128, (c) => {
    const base = [
      "#246244",
      "#294878",
      "#c05d31",
      "#6c2324",
      "#859744",
      "#e3a523",
      "#bac7c6",
    ][i];
    const g = c.createLinearGradient(0, 0, 256, 0);
    for (const [t, v] of [
      [0, 0.33],
      [0.4, 0.15],
      [0.64, 0],
      [0.95, 0.59],
      [1, 0.49],
    ])
      g.addColorStop(t, "rgba(0,0,0," + v + ")");
    c.fillStyle = base;
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = i === 6 ? "#195384" : "#f8efe1";
    c.fillRect(0, 9, 256, 4);
    c.fillRect(0, 115, 256, 3);
    c.textAlign = "center";
    c.font = "bold 29px Yu Mincho, serif";
    c.fillText(name, 128, 68);
    c.font = "bold 9px sans-serif";
    c.fillText("ETERNAL BLOOM  •  350ml", 128, 88);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 128);
  });
  return new T.MeshBasicMaterial({ map });
});
function vending(s, z) {
  const x = s * 3.92;
  barrier(root, x, z, 1.21, 1.04);
  const style = z > -14 ? 0 : pick([0, 1, 2]);
  const color = [0xac1826, 0xe3e3de, 0x164088][style];
  shade(x, z, 2.4, 2.1, 0.044);
  part(casing, x, 1.168, z, 1, 1, 1, color, enamel);
  for (let side of [-1, 1]) {
    box(x + 0.46 * side, 0.096, z, 0.15, 0.13, 0.74, ink);
    box(x + side * 0.59, 1.16, z + 0.32, 0.018, 2, 0.027, 0x38435b);
    box(x + side * 0.555, 1.469, z + 0.433, 0.033, 1.07, 0.051, steel);
    for (let i = 0; i < 12; i++)
      box(
        x + 0.594 * side,
        0.38 + 0.022 * i,
        z - 0.07,
        0.014,
        0.011,
        0.35,
        0x253248,
      );
  }
  detail(
    x,
    1.162,
    z + 0.414,
    1.147,
    2.095,
    0,
    style * 0.1667 + 0.006,
    0.006,
    0.155,
    0.48,
  );
  box(x, 1.488, z + 0.424, 1.094, 0.977, 0.017, 0x566779, lit);
  const colors = [
    0x266e5d, 0x274a85, 0xeb6836, 0x972024, 0x92b432, 0xffbc37, 0xe1e8ed,
  ];
  for (let j = 0; j < 3; j++) {
    const y = 1.054 + j * 0.315;
    for (let i = 0; i < 11; i++) {
      const bx = x + (i - 5) * 0.094;
      const id = (i * 3 + style + j * 3) % labels.length,
        tint = colors[id];
      if ((i + j) % 3 === 0) {
        part(bottle, bx, y + 0.059, z + 0.47, 1.05, 1.36, 1.05, 0x93a4aa, lit);
        part(cyl, bx, y + 0.269, z + 0.47, 0.034, 0.028, 0.034, tint, lit);
      } else
        part(cyl, bx, y + 0.148, z + 0.47, 0.071, 0.169, 0.071, 0x9caeaf, lit);
      part(
        labelStrip,
        bx,
        y + 0.144,
        z + 0.47,
        0.074,
        0.132,
        0.074,
        0xffffff,
        drinkPrint[id],
        [0, pi, 0],
      );
      part(
        ball,
        bx,
        y + 0.026,
        z + 0.53,
        0.064,
        0.025,
        0.021,
        j === 0 ? 0xfe673c : 0x55baff,
        lit,
      );
    }
    box(x, y + 0.025, z + 0.47, 1.096, 0.064, 0.111, 0x243445);
    box(x, y + 0.061, z + 0.49, 1.09, 0.012, 0.079, 0xa4bcc5, lit);
  }
  box(x, 0.288, z + 0.437, 0.887, 0.2, 0.07, ink);
  box(x, 0.31, z + 0.484, 0.794, 0.116, 0.04, 0x445161);
  box(x, 0.2, z + 0.49, 0.92, 0.04, 0.123, steel);
  box(x + 0.364, 0.846, z + 0.448, 0.254, 0.235, 0.07, 0x242a30);
  box(x + 0.35, 0.896, z + 0.485, 0.159, 0.037, 0.009, 0x75ffb6, lit);
  part(cyl, x + 0.4, 0.815, z + 0.49, 0.068, 0.023, 0.068, steel, enamel, [
    pi / 2,
    0,
    0,
  ]);
  box(x + 0.4, 0.815, z + 0.506, 0.009, 0.05, 0.01, ink);
  lamp(x, 1.45, z + 0.72, 0x85beef, 0.88, 2.46);
}
const wheel = new T.TorusGeometry(0.33, 0.026, 12, 60),
  rim = new T.TorusGeometry(0.304, 0.013, 8, 56);
const fender = new T.TorusGeometry(0.377, 0.019, 7, 48, pi * 1.05);
const sprocket = new T.TorusGeometry(0.09, 0.011, 8, 30);
function bike(s, z, offset = 3.58, floor = 0.037) {
  const x = s * offset,
    dir = pick([1, -1]),
    paint = pick([0xe2bb85, 0x78a5ad, 0xac4131, 0xb8c6c6]);
  barrier(root, x, z, 0.47, 1.87);
  const p = (dx, y, v) => [
    x + dx + 0.075 * y * s,
    y + floor - 0.037,
    z + v * dir,
  ];
  const bar = (a, b, w = 0.026, c = paint) => tube(p(...a), p(...b), w, c);
  const facing = [0, pi / 2, 0.0, "YXZ"];
  shade(x, z, 1.5, 3.25, floor + 0.006);
  for (let a of [-1, 1]) shade(x, z + a * 0.548, 0.22, 0.56, floor + 0.008);
  for (const a of [-1, 1]) {
    const v = a * 0.548;
    for (let [g, c] of [
      [wheel, 0x101319],
      [rim, 0xb5c5cb],
    ])
      part(g, ...p(0, 0.394, v), 1, 1, 1, c, polished, facing);
    part(fender, ...p(0, 0.394, v), 1, 1, 1.92, paint, polished, [
      0,
      pi / 2,
      0.08,
      "YXZ",
    ]);
    bar([-0.081, 0.394, v], [0.081, 0.394, v], 0.049, steel);
    for (let k = 0; k < 28; k++) {
      const t = (k * pi) / 14;
      bar(
        [0.027 * (k % 2 ? 1 : -1), 0.394, v],
        [0, 0.394 + 0.303 * sin(t), v + 0.303 * cos(t)],
        0.0044,
        0xa1b7be,
      );
    }
    for (let side of [-1, 1]) {
      bar(
        [side * 0.063, 0.394, v],
        [side * 0.039, 0.829, a > 0 ? 0.371 : -0.194],
        0.022,
      );
      if (a < 0)
        bar([side * 0.065, 0.394, v], [side * 0.042, 0.326, -0.022], 0.019);
    }
  }
  bar([0, 0.334, -0.02], [0, 1, -0.24], 0.039);
  bar([0, 0.805, 0.364], [0, 1.079, 0.316], 0.035, steel);
  for (let dh of [0, 0.089])
    bent(
      [
        [0, 0.34 + dh, -0.02],
        [0, 0.408 + dh, 0.164],
        [0, 0.599 + dh, 0.296],
        [0, 0.8 + dh, 0.363],
      ].map((a) => p(...a)),
      0.03,
      paint,
    );
  part(ball, ...p(0, 1.003, -0.239), 0.203, 0.098, 0.314, 0x402825, polished);
  part(
    sprocket,
    ...p(-s * 0.07, 0.34, -0.024),
    1,
    1,
    1,
    steel,
    polished,
    facing,
  );
  for (let k of [-1, 1]) {
    bar(
      [-0.07 * s, 0.34 + k * 0.09, -0.02],
      [-0.07 * s, 0.394 + 0.031 * k, -0.55],
      0.011,
      ink,
    );
    bar(
      [0.07 * k, 0.34, -0.024],
      [0.111 * k, 0.34 + 0.124 * k, -0.012 + 0.08 * k],
      0.017,
      steel,
    );
    box(
      ...p(0.142 * k, 0.34 + 0.124 * k, -0.012 + 0.08 * k),
      0.115,
      0.027,
      0.066,
      ink,
    );
    bent(
      [
        [0, 1.08, 0.316],
        [k * 0.189, 1.09, 0.315],
        [k * 0.254, 1.157, 0.216],
        [k * 0.25, 1.17, 0.083],
      ].map((a) => p(...a)),
      0.023,
      0xc3d0da,
    );
    bar([k * 0.25, 1.17, 0.083], [k * 0.25, 1.17, 0.191], 0.037, 0x2e2523);
    bar([k * 0.056, 0.394, -0.548], [k * 0.121, 0.817, -0.66], 0.014, steel);
    bar([k * 0.121, 0.817, -0.71], [k * 0.121, 0.817, -0.29], 0.021, steel);
  }
  for (let i = 0; i < 7; i++)
    bar(
      [-0.12, 0.817, -0.69 + i * 0.061],
      [0.12, 0.817, -0.69 + i * 0.061],
      0.013,
      steel,
    );
  bar([-0.055 * s, 0.36, -0.41], [-0.24 * s, 0.048, -0.5], 0.021, steel);
  // Tapered wire basket and dynamo lamp.
  for (let j = 0; j < 4; j++)
    for (let a of [-1, 1]) {
      const w = 0.139 + j * 0.014,
        d = 0.106 + j * 0.012,
        y = 0.846 + j * 0.078;
      bar([a * w, y, 0.548 - d], [a * w, y, 0.548 + d], 0.01, steel);
      bar([-w, y, 0.548 + a * d], [w, y, 0.548 + a * d], 0.01, steel);
    }
  for (let j = -4; j <= 4; j++)
    for (let a of [-1, 1]) {
      bar(
        [j * 0.035, 0.846, 0.548 + a * 0.106],
        [j * 0.045, 1.08, 0.548 + a * 0.142],
        0.006,
        steel,
      );
      bar(
        [a * 0.14, 0.846, 0.548 + j * 0.026],
        [a * 0.181, 1.08, 0.548 + j * 0.036],
        0.006,
        steel,
      );
    }
  part(ball, ...p(0, 0.829, 0.69), 0.083, 0.089, 0.1, 0xffdda9, lit);
}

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
const poleZ = (i) => (i === 10 ? -224.25 : -15.63 - i * 21.6);
function pole(i) {
  const z = poleZ(i),
    s = i % 2 ? -1 : 1,
    x = s * 3.23;
  barrier(root, x, z, 0.32, 0.32);
  if (i < 19) {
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
      if (i < 15)
        wire(
          [x + j * 0.57, 8.38, z],
          [x + j * 0.57, 8.38, poleZ(i + 2)],
          1.43 + j * 0.21,
        );
      if (i < 16 && j >= 0)
        wire(
          [x + j * 0.28, 6.65, z],
          [-x + j * 0.28, 6.65, poleZ(i + 1)],
          1.12 + j * 0.15,
        );
    }
    for (let j = 0; j < 7; j++)
      part(
        cyl,
        x,
        1.1 + j * 0.112,
        z,
        0.253,
        0.113,
        0.253,
        j % 2 ? ink : 0xd99e28,
      );
    for (let y of [0.982, 1.855])
      part(cyl, x, y, z, 0.268, 0.068, 0.268, 0x363337, polished);
    part(cyl, x, 0.162, z, 0.306, 0.286, 0.306, 0x62606a);
    shade(x, z, 0.656, 0.71, 0.106);
    // Weatherproof junction box, bands and a curved conduit.
    box(x - s * 0.191, 3.19, z, 0.035, 0.56, 0.29, 0x70737c);
    for (let k = 0; k < 6; k++)
      box(x - s * 0.212, 3.042 + k * 0.028, z, 0.01, 0.011, 0.182, ink);
    bent(
      [
        [x, 2.99, z + 0.132],
        [x, 2.84, z + 0.247],
        [x, 2.66, z + 0.232],
        [x, 2.41, z + 0.119],
      ],
      0.032,
      ink,
    );
  } else part(cyl, x, 2.55, z, 0.14, 5.1, 0.14, steel);
  box(x - s * 0.65, 5.08, z, 1.37, 0.08, 0.14, steel);
  box(x - s * 1.16, 5.037, z, 0.803, 0.088, 0.423, 0x37373e);
  box(x - s * 1.16, 4.97, z, 0.739, 0.065, 0.357, 0xfff5ce, lit);
  for (let a of [-1, 1])
    box(x - s * 1.16, 4.97, z + 0.19 * a, 0.788, 0.065, 0.022, steel);
  tube([x, 4.72, z], [x - s * 0.649, 5.02, z], 0.051, steel);
  lamp(x - s * 1.16, 4.88, z, i < 21 ? 0xffcc83 : 0x77caff, 4, 24);
}

const length = 648,
  chunk = 64.8,
  blocks = new Map();
const districts = [
  "萤川住宅街",
  "绯铃参道",
  "月见坂",
  "夕凪小站",
  "琥珀商店街",
  "星汐环河",
  "核心区 · 议政厅",
  "核心区 · 军工廊",
  "核心区 · 中枢",
  "核心区 · 天穹广场",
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
const barkMat = new T.MeshLambertMaterial({ map: grounds.map });
function limbGeometry(bend, tip, facets) {
  const geo = new T.CylinderGeometry(0.5, 0.5, 1, facets, 8, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getY(i) + 0.5,
      angle = Math.atan2(pos.getZ(i), pos.getX(i));
    const radius =
      (1 - (1 - tip) * u) *
      (1 + 0.102 * sin(5 * angle + u * 2) + 0.055 * sin(8 * angle - u * 5)) *
      (1 + 0.29 * Math.exp(-u * 10));
    pos.setX(i, pos.getX(i) * radius + bend * sin(pi * u));
    pos.setZ(i, pos.getZ(i) * radius + 0.24 * sin(2 * pi * u));
  }
  geo.computeVertexNormals();
  return tileGeometry(geo, 0, 2, 2);
}
const limbs = [
  limbGeometry(0.34, 0.66, 22),
  limbGeometry(-0.45, 0.35, 12),
  limbGeometry(0.68, 0.23, 8),
];
function limb(a, b, r, level) {
  const p = new V(...a),
    d = new V(...b).sub(p),
    m = p.addScaledVector(d, 0.5);
  part(
    limbs[level],
    m.x,
    m.y,
    m.z,
    r,
    d.length() + r * 0.17,
    r,
    0xbaad9f,
    barkMat,
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize()),
  );
}
const blooms = texture(256, 256, (c) => {
  for (let i = 0; i < 108; i++) {
    const a = rand() * pi * 2,
      t = Math.sqrt(rand()) * 106;
    c.save();
    c.translate(128 + t * cos(a), 128 + t * sin(a));
    c.rotate(rand() * 6);
    const r = 5 + rand() * 8;
    for (let j = 0; j < 5; j++) {
      c.rotate(1.25664);
      c.fillStyle = pick([
        "#ffedf1",
        "#f3d2cc",
        "#ffd4e1",
        "#eab5c5",
        "#d2a2ac",
      ]);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(r * 0.34, -r * 0.43, r * 0.86, -r * 0.44, r, -r * 0.11);
      c.lineTo(0.87 * r, 0);
      c.lineTo(r, 0.11 * r);
      c.bezierCurveTo(r * 0.82, r * 0.41, r * 0.38, r * 0.41, 0, 0);
      c.fill();
    }
    c.fillStyle = "#cc6479";
    c.beginPath();
    c.arc(0, 0, r * 0.18, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#ffedc0";
    c.fillRect(-0.62, -0.62, 1.24, 1.24);
    c.restore();
  }
});
const flowerMat = new T.MeshLambertMaterial({
  map: blooms,
  alphaTest: 0.42,
  side: T.DoubleSide,
  emissive: 0x1c0810,
});
const breeze = { value: 0 };
for (const mat of [leafMat, flowerMat]) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = breeze;
    shader.vertexShader =
      "uniform float windTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
 #include <begin_vertex>
 vec3 center=instanceMatrix[3].xyz;
 float wave=sin(dot(center,vec3(.59,.36,.32))+windTime*1.18)+.37*sin(center.z*1.8+windTime*2.71);
 transformed.x+=wave*.068*(uv.y+.1);
 transformed.z+=wave*.041*uv.y;
 `,
      );
  };
}
function tree(x, z, pink = false) {
  const form = Math.abs(Math.round(x * 4 + z * 7)) % 4;
  const crown = 1.9 + rand() * 1.33 + (form === 2 ? 0.53 : 0),
    spread =
      (1.31 + rand() * 0.64) * (form === 2 ? 0.82 : form === 1 ? 1.2 : 1);
  const lean = (rand() - 0.5) * 0.85,
    dir = rand() * pi;
  const origin = [x, 0.025, z],
    bend = [x + lean * 0.47, crown * 0.6, z - 0.2],
    top = [x + lean, crown, z + 0.12];
  const thickness = 0.37 + rand() * 0.2;
  limb(origin, bend, thickness, 0);
  limb(bend, top, thickness * 0.73, 0);
  shade(x, z, 3.3, 3.2, 0.077);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.047 + dir;
    limb(
      [x + 0.029, 0.515, z - 0.05],
      [x + 0.69 * sin(a), 0.036, z + 0.69 * cos(a)],
      thickness * 0.49,
      1,
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = dir + i * 2.39996,
      r = spread * (0.32 + 0.74 * rand());
    const center = i === 0 ? bend : top;
    const mid = [
      center[0] + r * 0.7 * sin(a),
      center[1] + 0.56 + rand() * 0.72,
      center[2] + r * 0.7 * cos(a),
    ];
    limb(center, mid, 0.126 + rand() * 0.119, 1);
    for (let k = 0; k < 3; k++) {
      const q = a + (k - 1) * 0.76 + rand() * 0.34;
      const end = [
        mid[0] + r * 0.73 * sin(q),
        mid[1] +
          0.35 +
          rand() * 1.21 +
          (form === 0 ? -0.48 * r : form === 2 ? 0.62 : 0),
        mid[2] + r * 0.73 * cos(q),
      ];
      limb(mid, end, 0.097, 2);
      for (let j = 0; j < 7; j++) {
        const b = rand() * pi * 2,
          e = 0.15 + rand() * 0.86;
        const twig = [
          end[0] + cos(b) * e,
          end[1] + rand() * 0.93 - e * (form === 0 ? 0.98 : 0.51),
          end[2] + sin(b) * e,
        ];
        if (j < 2) limb(end, twig, 0.035, 2);
        const tint = pink
          ? pick([0xffadbf, 0xffbdd4, 0xffdaef, 0xd9829c])
          : pick([0x417b52, 0x468057, 0x688449, 0x324f40]);
        part(
          spray,
          ...twig,
          1.04 + rand() * 0.58,
          0.84 + rand() * 0.54,
          1,
          tint,
          pink ? flowerMat : leafMat,
          [rand() * 2.8 - 1.4, b, rand() * pi],
        );
        if (j % 3 === 1)
          part(
            spray,
            twig[0],
            twig[1] - 0.29,
            twig[2],
            0.98,
            0.74,
            1,
            pink ? 0xca6995 : 0x2c4939,
            pink ? flowerMat : leafMat,
            [0.52, b + pi * 0.5, 0.2],
          );
      }
    }
  }
}
const ceramics = [
  [
    [0.3, 0],
    [0.35, 0.02],
    [0.36, 0.14],
    [0.465, 0.81],
    [0.499, 0.83],
    [0.5, 0.965],
    [0.47, 1],
    [0.41, 1],
    [0.41, 0.82],
  ],
  [
    [0.3, 0],
    [0.32, 0.07],
    [0.45, 0.26],
    [0.51, 0.55],
    [0.49, 0.73],
    [0.386, 0.91],
    [0.42, 0.94],
    [0.42, 1],
    [0.36, 1],
    [0.35, 0.85],
  ],
  [
    [0.314, 0],
    [0.41, 0.1],
    [0.46, 0.32],
    [0.47, 0.35],
    [0.46, 0.4],
    [0.498, 0.84],
    [0.53, 0.92],
    [0.51, 1],
    [0.43, 1],
    [0.41, 0.81],
  ],
].map(
  (profile) =>
    new T.LatheGeometry(
      profile.map((v) => new T.Vector2(...v)),
      32,
    ),
);
const blade = new T.PlaneGeometry(1, 1, 2, 7);
for (let i = 0; i < blade.attributes.position.count; i++) {
  const v = blade.attributes.uv.getY(i),
    u = blade.attributes.uv.getX(i) - 0.5;
  blade.attributes.position.setXYZ(
    i,
    u * Math.pow(sin(pi * v), 0.69),
    v - 0.63 * v * v * v,
    v * v * 0.8 - Math.abs(u) * 0.07,
  );
}
blade.computeVertexNormals();
const wax = new T.MeshPhongMaterial({ side: T.DoubleSide, specular: 0x202c29 });
function planter(x, z, style, floor = 0.041) {
  const r = 0.31 + rand() * 0.225,
    h = r * (0.73 + rand() * 0.5);
  barrier(root, x, z, r, r);
  shade(x, z, r * 2.36, r * 2.36, floor + 0.004);
  part(
    ceramics[style % 3],
    x,
    floor,
    z,
    r,
    h,
    r,
    pick([0xbd6442, 0xae6146, 0xc0b288, 0x437681, 0x5b485b]),
    polished,
  );
  part(cyl, x, h * 0.91 + floor, z, 0.809 * r, 0.04, 0.809 * r, 0x2e201b);
  const leaves = pick([
    [0x357555, 0x609246, 0x7aa457],
    [0x69995a, 0x407943, 0x889951],
    [0x358463, 0x387454, 0x537c37],
  ]);
  for (let j = 0; j < 19; j++) {
    const a = j * 2.4,
      w = r * (0.41 + 0.65 * rand());
    part(
      blade,
      x,
      h * 0.93 + floor + 0.009,
      z,
      style % 2 ? 0.064 : 0.107,
      w * 1.33,
      w * 1.13,
      pick(leaves),
      wax,
      [(-1.11 * j) / 19 + 0.16, a, 0.19 * sin(a * 1.4), "YXZ"],
    );
  }
  const petals = pick([0xffbaa0, 0xb5a3fb, 0xff6985, 0xf6dd8a]);
  if (style % 3 !== 0)
    for (let i = 0; i < 5; i++) {
      const p = [
        x + 0.14 * cos(i * 2.39),
        h + 0.29 + rand() * 0.26,
        z + 0.14 * sin(i * 2.39),
      ];
      tube([x, h, z], p, 0.009, 0x48823a);
      for (let a = 0; a < 3; a++)
        part(spray, ...p, 0.15, 0.16, 0.15, petals, flowerMat, [
          0.44,
          (a * pi) / 3,
          0.23,
        ]);
    }
}

function shrine(s, z) {
  makeShrine(
    {
      part,
      box,
      solid,
      lit,
      beam,
      tube,
      ball,
      cyl,
      roundBase,
      tree,
      paving,
      panel,
      shade,
      lamp,
      glow,
      block: (...args) => barrier(root, ...args),
      spray,
      leafMat,
      wood,
      ink,
      polished,
    },
    s,
    z,
  );
}
import railUrl from "./rail.png";
const trainSkin = new T.MeshBasicMaterial({ map: loadSheet(railUrl) });
const railPanels = Array.from({ length: 4 }, (_, i) =>
  tileGeometry(new T.PlaneGeometry(), i, 1, 4),
);
import { carriage } from "./carriage.js";
const glass = glassworks({ nova, grain, part });
const halls = institutions({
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
});
const depot = depots({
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
});
import { spaces } from "./places/layout.mjs";
import { kit } from "./places/kit.js";
import { buildPrototype } from "./places/prototypes.js";
const placeTools = {
  part,
  box,
  beam,
  solid,
  lit,
  cedar,
  lime,
  polished,
  glass,
  lamp,
  shade,
  barrier,
  sign,
  ball,
  spray,
  flowerMat,
  leafMat,
  lantern,
  breadTray,
};
function city(s, z, t, plan) {
  const index = Math.round(-z / 10.8),
    lot = parcelAt(index, s),
    front = Math.abs(lot[1]);
  const lift = depot(s, z, index, front) || 0;
  const x = front + 1.23;
  const theme = plan
    ? ["administration", "archive", "command", "industry", "data"].indexOf(
        lot[3],
      )
    : halls(s, front, z, index, lift);
  if (plan) buildPrototype(kit(placeTools, root, plan));
  const color = [0xf6cb8a, 0xa5cfea, 0x85d7e5, 0xff8345, 0x74cebb][theme];
  const base = lift + 3.18;
  const rise =
    theme === 3
      ? 6.35 + (index % 3)
      : lift
        ? 7.1 + (index % 4)
        : (index < 43 ? 16 : 13 + 25 * t * t) + ((index * 7 + s * 3) % 10);
  const h = base + rise;
  if (!plan) barrier(root, s * (x - 0.53), z, 1.54, 10.75);
  if (lift) {
    box(s * (front + 6.9), lift - 0.14, z, 10.41, 0.38, 10.37, steel);
    for (let a of [-1, 1])
      box(s * (front + 0.26), lift / 2, z + 4.94 * a, 0.48, lift, 0.39, steel);
    box(s * (front + 5.6), lift, z, 11.53, 0.33, 10.41, steel);
  }
  box(s * (x + 7.55), lift + 1.59, z, 4.9, 3.18, 10.36, 0x495366);
  for (let a of [-1, 1])
    box(s * (x + 2.09), lift + 1.58, z + a * 4.951, 6.57, 3.16, 0.38, steel);
  glass.record(s, s * front, z, h);
  civic(
    { box, part, beam, solid, polished, glass, lit },
    s,
    z,
    front,
    base,
    h,
    theme,
    index,
  );
  if (lift) return { front, kind: lot[3] };
  // Deep shop thresholds cover the gap beneath the inset ground-floor glazing.
  for (let j = 0; j < 10; j++) {
    const p = z + (j - 4.5) * 0.966;
    box(s * (x - 1.095), 0.084, p, 1.15, 0.151, 0.954, 0x666774);
    box(s * (x - 1.678), 0.143, p, 0.018, 0.026, 0.945, 0x969da3, polished);
  }
  for (let j of [-1, 1]) {
    box(
      s * (x - 1.171),
      1.655,
      z + j * 4.774,
      0.324,
      3.15,
      0.111,
      0x232c39,
      polished,
    );
    box(s * (x - 1.35), 1.653, z + j * 4.774, 0.04, 2.98, 0.038, steel);
  }
  shade(s * (x - 1.68), z, 2.24, 11, 0.042);
  box(s * (x - 0.71), 3.36, z, 2.34, 0.28, 9.64, ink);
  box(s * (x - 1.89), 3.36, z, 0.076, 0.042, 9.61, color, lit);
  lamp(s * (x - 1.89), 3.14, z, color, 4, 17);
  return {
    front: x - 1.23,
    kind: ["administration", "archive", "command", "industry", "data"][theme],
  };
}
import { districtsArt } from "./districts.js";
const decorate = districtsArt({
  box,
  beam,
  part,
  tube,
  ball,
  cyl,
  lit,
  solid,
  polished,
  lamp,
  sign,
  glow,
  barrier,
  shade,
  leafMat,
  flowerMat,
  spray,
  texture,
  lantern,
  glass,
});
function buildBlock(n) {
  seed = 1459 + n * 729;
  root = new T.Group();
  root.userData.lights = [];
  root.userData.sites = [];
  root.userData.centre = (n + 0.5) * chunk - 2;
  root.userData.barriers = [];
  for (let i = 6 * n; i < 6 * n + 6; i++) {
    const z = 2 - i * 10.8,
      t = T.MathUtils.clamp((i - 31) / 24, 0, 1);
    for (let s of [-1, 1]) {
      const p = z + (s > 0 ? -2.6 : 0);

      const mark = (kind, x, width = 9.66, center = p) => {
        if (i >= 0 && -center <= length + width / 2)
          root.userData.sites.push(site(i, s, kind, s * x, center, width));
      };
      if (i === 22 || (i === 21 && s === 1)) {
        if (i === 21) mark("station", 4.15, 2.715, -STAIRS);
        if (i === 22 && s === -1) {
          rail.build(root);
          mark("crossing", 3.48, 7.14, -TRACK);
        }
        continue;
      }
      if (
        !(s < 0 && i >= 4 && i <= 6) &&
        i <= 72 &&
        (i < 33 || i > 39) &&
        i !== 23
      )
        rearLot(s, p, i);
      if (i >= 56) {
        plaza(s, z, i);
        mark("plaza", 4.95, 10.8, z);
        continue;
      }
      if (i === 33) {
        citadel.garden(s, z, root);
        continue;
      }
      if (i >= 34 && i <= 38) {
        if (s === 1) river(z);
        if (i === 36 && s === -1) mark("moat", 3.45, 54, -386.8);
        if (i === 38 && s === 1) mark("gate", 3.06, 3.62, -GATE);
        continue;
      }

      if (s === -1 && i >= 4 && i <= 6) {
        if (i === 5) {
          shrine(s, p);
          mark("shrine", 5.75, 30);
        }
        continue;
      }
      if ((i === 2 && s < 0) || ((i === 3 || i === 15) && s > 0)) {
        mark(playLot(s, p, i), 4.24);
        if (i === 2) bike(-1, p - 2.09);
        continue;
      }

      const plan = spaces[(s < 0 ? "L" : "R") + String(i).padStart(3, "0")];
      if (i >= 39) {
        const entry = city(s, p, t, plan);
        mark(entry.kind, entry.front, 9.57);
        continue;
      }
      const trade = business(i, s);
      if (plan) {
        buildPrototype(kit(placeTools, root, plan));
        mark(trade ? "shop" : "house", plan.front, plan.half * 2 + 0.14);
      } else if (trade) {
        const front = storefront(
          s,
          p,
          ![6, 10, 19, 30, 32, 42].includes(i),
          trade,
        );
        mark("shop", front.x, front.width);
      } else {
        const front = residence(s, p, i);
        mark("house", front.x, front.width);
      }
      if ((i === 1 && s > 0) || (i === 18 && s < 0) || (i === 29 && s > 0))
        vending(s, p + 4.97);
      if ((i === 12 && s < 0) || (i === 25 && s < 0) || (i === 31 && s > 0))
        bike(s, p - 2);
    }
    decorate(i, root);
    if (i > 0 && i !== 22 && i % 3 === 1 && i < 39 && (i < 34 || i > 38))
      manhole(i % 2 ? -0.989 : 1.25, z + 3.17);
    if (i % 2 === 0 && i < 33) pole(i / 2);
    if (i === 60) {
      root.userData.sites.push(site(61, 0, "elevator", 0, -ENTRY, 3.56));
      const edge = -649.13;
      for (let s of [-1, 1]) {
        for (let h of [0.08, 0.38, 0.67, 0.94])
          box(
            s * 10.49,
            h,
            edge,
            6.4,
            h > 0.9 ? 0.079 : 0.039,
            0.085,
            steel,
            polished,
          );
        for (let k = 0; k <= 5; k++) {
          let x = s * (7.29 + k * 1.28);
          box(x, 0.52, edge, 0.081, 1.04, 0.109, ink);
          box(x, 1.06, edge, 0.092, 0.064, 0.114, gold, lit);
        }
        lamp(s * 1.64, 3.1, -ENTRY + 0.98, 0xffca8f, 2.1, 12);
        lamp(s * 2.84, 3.63, -CABIN, 0xaecbff, 1.47, 17);
      }
    }
    if (i === 43 || i === 50) {
      for (let side of [-1, 1]) barrier(root, side * 4.1, z, 0.56, 1.58);
      box(0, 11, z, 36, 1.15, 3.4, steel);
      for (let side of [-1, 1]) {
        const faceZ = z + side * 1.739;
        box(0, 11.11, faceZ, 15.05, 0.825, 0.079, ink);
        for (let j = -10; j <= 10; j++) {
          const x = j * 0.712;
          box(
            x,
            11.11,
            faceZ + side * 0.052,
            0.589,
            0.612,
            0.041,
            0x35455b,
            polished,
          );
          box(
            x,
            11.201,
            faceZ + side * 0.079,
            0.492,
            0.032,
            0.023,
            j % 4 ? 0x546a77 : ice,
            lit,
          );
          beam(
            [x - 0.346, 10.689, faceZ + side * 0.122],
            [x + 0.346, 11.53, faceZ + side * 0.122],
            0.083,
            steel,
          );
        }
        beam([side * 4.1, 7.5, z], [side * 1.25, 10.51, z], 0.31, steel);
      }
      for (let k = -9; k <= 9; k++)
        box(k * 0.59, 10.36, z, 0.11, 0.16, 3.56, ink);
      box(0, 10.8, z + 1.74, 36, 0.13, 0.05, ice, lit);
      for (let s of [-1, 1]) box(s * 4.1, 5.5, z, 0.52, 11, 1.52, ink);
    }
    if (i === 28 || i === 30 || i === 32) {
      wire([-4, 4.88, z], [4, 4.88, z], 0.64);
      for (let k = -3; k <= 3; k++) lantern(k, 3.86 + k * k * 0.04, z);
    }
  }
  for (let s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const index = n * 6 + k;
      if ((index >= 34 && index <= 38) || index > 60) continue;
      const p = 2 - index * 10.8;
      box(s * 13, -0.08, p, 20, 0.2, 10.8, 0x514c54);
      paving(29, s * 10.36, p, 10.86, 10.8, 0.03);
    }
    if (n >= 10) continue;
    paving(29, s * 3.97, -(n + 0.5) * chunk + 6, 1.94, chunk, 0.037);
    for (let i = 0; i < 60; i++) {
      const z = 5.46 - n * chunk - i * 1.08;
      if (z < -648.8 || Math.abs(z + TRACK) < 3.21) continue;
      box(s * 3.08, 0.049, z, 0.29, 0.1, 1.062, 0x87818a);
      if (i % 6 === 0)
        for (let j = -5; j <= 5; j++)
          box(s * 2.9, 0.013, z + j * 0.065, 0.17, 0.025, 0.04, ink);
    }
  }
  bake();
  // Keep silhouettes at long range. Small fittings and spoke assemblies need only the near blocks.
  const fines = new Set([
    labelStrip,
    tubeSection,
    rim,
    wheel,
    sprocket,
    fender,
    bottle,
    fanGuard,
    blade,
    shadeQuad,
    petalsMesh.geometry,
    ...ceramics,
  ]);
  root.userData.lod = root.children.filter(
    (o) => o.userData.levels || o.isSprite || fines.has(o.geometry),
  );
  for (const mesh of root.userData.lod) {
    mesh.userData.fitting = fines.has(mesh.geometry);
    if (mesh.userData.fitting) mesh.layers.set(1);
  }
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
        if (o.isInstancedMesh) {
          o.dispose();
          if (o.geometry.userData.unique) o.geometry.dispose();
        }
        if (o.isSprite) o.material.dispose();
        if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose();
      });
      scene.remove(g);
      blocks.delete(i);
    } else lights.push(...g.userData.lights);
  }
}

// Flush the instance batch into its own transform, so moving parts rotate as a unit.
function assembly(draw) {
  const previous = root;
  const group = new T.Group();
  root = group;
  draw();
  bake();
  root = previous;
  scene.add(group);
  return group;
}
const rail = railway({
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
});
function localTrain() {
  const group = new T.Group();
  root = group;
  for (let i = 0; i < 3; i++) {
    const z = -13.22 * i;
    carriage({ box, part, lit, polished, cyl, beam }, z, i);
    box(0, 3.54, z, 1.55, 0.26, 4.91, 0xa2a4ad);
    box(0, 0.588, z, 2.67, 0.238, 12.49, ink);
    for (let a of [-1, 1]) {
      for (let k of [-1, 1]) {
        const u = z + 3.956 * a + 0.816 * k;
        for (let edge of [-1, 1])
          part(
            roundBase,
            edge * 0.662,
            0.52,
            u,
            0.61,
            0.162,
            0.61,
            0x292933,
            polished,
            [0, 0, pi / 2],
          );
      }
      box(0, 0.609, z + 3.956 * a, 2.372, 0.416, 2.64, 0x2c2830);
      for (let k = 0; k < 9; k++)
        box(a * 0.647, 3.719, z + k * 0.371 - 1.49, 0.234, 0.072, 0.139, steel);
    }
    if (i === 1) {
      for (let side of [-1, 1]) {
        beam(
          [side * 0.467, 3.739, z - 1.15],
          [side * 0.467, 4.482, z + 0.466],
          0.068,
          ink,
        );
        beam(
          [side * 0.467, 4.482, z + 0.466],
          [side * 0.467, 5.457, z - 0.876],
          0.058,
          steel,
        );
      }
      box(0, 5.477, z - 0.876, 2.16, 0.077, 0.118, ink);
    }
    if (i !== 2) box(0, 1.775, z - 6.593, 2.213, 2.821, 0.486, ink);
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) {
        let p = z + 3.677 * k;
        box(s * 1.437, 1.87, p, 0.039, 2.25, 0.036, ink);
        for (let a of [-1, 1])
          box(s * 1.434, 1.87, p + 0.83 * a, 0.035, 2.33, 0.037, steel);
        box(s * 1.42, 0.64, p, 0.18, 0.088, 1.72, steel);
      }
      box(s * 1.409, 3.272, z, 0.066, 0.089, 12.866, 0x354c52);
      if (i !== 0) continue;
      box(s * 0.77, 2.13, z + 6.49, 1.08, 1.34, 0.1, 0x162c3a);
      box(s * 0.87, 1.14, z + 6.49, 0.45, 0.25, 0.1, 0xffedac, lit);
      if (i === 0) glow(s * 0.87, 1.14, z + 6.64, 0xffe299, 3, 0.7, group);
    }
  }
  for (let a of [-1, 1]) {
    box(a * 1.238, 1.963, 6.488, 0.098, 2.648, 0.154, steel);
    box(a * 0.761, 2.127, -32.959, 1.09, 1.329, 0.083, 0x152231);
    box(a * 0.925, 1.015, -32.984, 0.317, 0.154, 0.083, 0xff3226, lit);
    box(a * 0.829, 2.726, 6.564, 0.899, 0.035, 0.033, steel);
    beam([a * 1.07, 1.515, 6.568], [a * 0.721, 2.141, 6.566], 0.026, steel);
  }
  for (let y of [0.771, 1.419, 2.832])
    box(0, y, 6.561, 2.776, 0.073, 0.072, 0x315144);
  for (let k = -4; k <= 4; k++)
    box(k * 0.126, 0.96, 6.536, 0.029, 0.261, 0.059, ink);
  box(0, 2.989, 6.505, 1.971, 0.478, 0.121, ink);
  sign(0, 3.01, 6.574, "各停　夕凪", "#191b21", "#ffb96a", 1.86, 0.39);
  bake();
  root = scene;
  scene.add(group);
  return group;
}
const train = localTrain();
train.rotation.y = pi / 2;
let trainSeconds = null;
const inheritedKey = Object.freeze({ owner: "brother", recordActive: true });
const checkKey = bridgeLock();

const skyline = new T.Group();
root = skyline;
const distant = new T.MeshBasicMaterial({ fog: false });

for (let i = 0; i < 84; i++) {
  const x = (i % 2 ? 1 : -1) * (25 + rand() * 277),
    h = 12 + rand() ** 2 * 69,
    z = -45 - rand() * 77;
  const w = 6 + rand() * 15;
  box(x, h / 2, z, w, h, 15, pick([0x233657, 0x334775, 0x243958]), distant);
  glass.wall(x, h * 0.5, z + 7.56, w, h);
  const side = Math.sign(x);
  glass.wall(x - side * (w * 0.5 + 0.034), h * 0.5, z, 15, h, (-side * pi) / 2);
  box(x, h + 0.84, z, w * 0.81, 1.67, 12, 0x182c4a, distant);
  box(
    x,
    h + 1.72,
    z,
    w * 0.814,
    0.13,
    12.1,
    i % 3 === 0 ? 0x52949e : 0x5979a4,
    distant,
  );
  box(x, h + 2.36, z, w * 0.63, 1.25, 10.1, 0x15243b, distant);
  box(x, h + 3.12, z, 0.51, 0.36, 0.51, rose, distant);
}
const buildLift = landmarks({ part, box, beam, glow, skyline });
bake();
scene.add(skyline);
root = scene;
assembly(buildLift);
const drawTerminal = terminal({
  assembly,
  box,
  beam,
  part,
  lit,
  polished,
  roundBase,
  glow,
  texture,
});
let boarding = 0;
const citadel = makeCitadel({
  spray,
  leafMat,
  assembly,
  box,
  beam,
  part,
  glow,
  lit,
  solid,
  polished,
  roundBase,
  ball,
  shade,
  paving,
  tree,
  barrier,
  lamp,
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
  new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  }),
  840,
);
const nano = { value: 0 };
petalsMesh.material.onBeforeCompile = (shader) => {
  shader.uniforms.nano = nano;
  const head =
    "varying float seedID; varying vec2 petalPos; uniform float nano;\n";
  shader.vertexShader =
    head +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
 #include <begin_vertex>
 seedID=fract(float(gl_InstanceID)*.618034);
 petalPos=position.xy;
 transformed.z=.32*position.x*position.x+.12*position.y*position.y;
 `,
    );
  shader.fragmentShader =
    head +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 float robot=smoothstep(seedID*.62,seedID*.62+.38,nano);
 float circuit=1.-smoothstep(.024,.044,abs(abs(petalPos.x)-.174*step(.04,petalPos.y)));
 float dotLight=1.-smoothstep(.067,.12,length(petalPos-vec2(0.,-.156)));
 vec3 tint=mix(vec3(.48,.93,1.),vec3(1.,.32,.49),step(.3,seedID));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.207,.147,.24),tint*1.57,clamp(dotLight+circuit,0.,1.)),robot*.91);
 diffuseColor.a*=(.46+.53*fract(seedID*13.79))*smoothstep(seedID*.38,seedID*.38+.12,.326+nano*.24);
 `,
    );
};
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
    new T.Color(pick([0xff7197, 0xffccd8, 0xff96b7, 0xffdddd, 0xffbecf])),
  );
}
let distance = 0,
  phase = 0,
  yaw = 0,
  pitch = 0.11,
  lateral = 0,
  groundLift = 0,
  elapsed = 0;
const keys = controls($("world"), (dx, dy) => {
  yaw += dx;
  pitch = T.MathUtils.clamp(pitch + dy, -1.36, 1.46);
});
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
import { setupSound } from "./sound.js";
const raining = setupSound();
const drizzle = new T.BufferGeometry();
const drops = new Float32Array(6 * 1250);
for (let i = 0; i < drops.length; i += 6) {
  const x = rand() * 16 - 8,
    y = rand() * 12,
    z = rand() * 34 - 20;
  drops.set([x, y, z, x + 0.025, y - 0.11 - rand() * 0.116, z], i);
}
drizzle.setAttribute("position", new T.BufferAttribute(drops, 3));
const rainLines = new T.LineSegments(
  drizzle,
  new T.LineBasicMaterial({
    color: 0xcadff8,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  }),
);
rainLines.frustumCulled = false;
scene.add(rainLines);
function updateRain(t) {
  rainLines.visible = raining();
  if (!rainLines.visible) return;
  rainLines.position.z = -distance;
  rainLines.position.x = lateral;
  const positions = drizzle.attributes.position;
  for (let i = 0; i < positions.count; i += 2) {
    const y = (i * 7.7183 - t * (9 + (i % 5))) % 12;
    const height = ((y + 12) % 12) - 0.28;
    // Hide only the drops beneath the roof. Rain stays visible through the glazing.
    const underRoof =
      (height < 3.2 &&
        sheltered(positions.getX(i) + lateral, distance - positions.getZ(i))) ||
      (distance > 610 &&
        Math.hypot(
          positions.getX(i) + lateral,
          positions.getZ(i) - distance + CABIN,
        ) < 13.56 &&
        height < 7);
    positions.setY(i, underRoof ? -1 : height);
    positions.setY(i + 1, underRoof ? -1 : height - 0.14 - (i % 13) * 0.008);
  }
  positions.needsUpdate = true;
}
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
  window.seek = (d, y = 0, p = 0.11, time = 0, x = 0) => {
    lateral = x;
    yaw = y;
    pitch = p;
    slow = 0;
    distance = d;
    elapsed = time;
    trainSeconds = time;
    boarding = d > ENTRY - 11 ? 1 : 0;
    groundLift = walkHeight(x, d);
    stream(d);
    return Array.from(
      blocks.values(),
      ({ userData: { centre, sites, barriers } }) => ({
        centre,
        sites,
        barriers,
      }),
    ).filter((chunk) => Math.abs(chunk.centre - d) < 55);
  };
const room = interiors({
  part,
  box,
  cyl,
  ball,
  lit,
  solid,
  shade,
  glow,
  texture,
  loadSheet,
  tileGeometry,
  glass: glass.clear,
  grain,
  breeze,
  leafMat,
  flowerMat,
  spray,
});
const residence = homesBuilder({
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
});
import { sheltered } from "./places/layout.mjs";
import points from "./interaction_points.json";
import { interactionIndex } from "./interactions.mjs";
const route = createRoute(length, blocks);
const districtAt = (d) => districts[districtIndex(d)];
stream(distance);
route.update(distance, districtAt(distance), yaw, pitch, lateral);
window.eternalBloom = Object.freeze({
  ...route.api,
  interactions: interactionIndex(points),
});
window.yozakura = window.eternalBloom;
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
  const t = elapsed;
  const forward = Number(keys.has("KeyW")) - Number(keys.has("KeyS"));
  const right = Number(keys.has("KeyD")) - Number(keys.has("KeyA"));
  const sprint = sprintHeld(keys);
  trainSeconds = nextTrain(
    trainSeconds,
    dt,
    lateral,
    distance,
    sprint && (forward || right) ? SPRINT_SPEED : 0,
  );
  const crossing = railFrame(trainSeconds ?? -1);
  boarding = doorPosition(boarding, dt, lateral, distance);
  const opening = boarding * boarding * (3 - 2 * boarding);
  const access = {
    opening,
    train: crossing,
    gate: checkKey(distance, dt, inheritedKey),
  };
  const next = stepWalk(
    lateral,
    distance,
    yaw,
    forward,
    right,
    dt,
    length,
    blocks,
    access,
    sprint,
  );
  lateral = next.x;
  distance = next.d;
  // Longer strides keep the camera sway slow even on a fast pass through town.
  phase += next.travel * (sprint ? 1.22 : 2.18);
  groundLift = T.MathUtils.lerp(
    groundLift,
    walkHeight(lateral, distance),
    1 - Math.exp(-dt * 13),
  );
  stream(distance);
  for (const [n, group] of blocks) {
    const gap = Math.abs(distance - (n + 0.5) * chunk + 2) - chunk * 0.5;
    const level = gap < 27 ? 0 : gap < 68 ? 1 : 2;
    if (group.userData.level !== level) {
      group.userData.level = level;
      for (const o of group.userData.lod) {
        if (o.userData.levels) o.count = o.userData.levels[level];
        o.visible =
          !(level === 2 && (o.userData.fitting || o.isSprite)) && o.count !== 0;
      }
    }
  }
  cam.position.set(
    lateral + 0.022 * cos(yaw) * sin(phase * 0.5),
    1.63 + groundLift + 0.019 * sin(phase),
    -distance,
  );
  cam.rotation.set(pitch, yaw, 0, "YXZ");
  breeze.value = t;
  backdrop.position.z = stars.position.z = sky.position.z = -distance;
  skyline.position.z = -distance - 425 + distance * 0.328;
  drawTerminal(distance, opening);
  const nearRail = Math.abs(distance - TRACK) < 119;
  rail.draw(crossing, nearRail);
  train.visible =
    nearRail &&
    trainSeconds !== null &&
    crossing.trainX < 137 &&
    crossing.trainX > -84;
  train.position.set(crossing.trainX, 0, -TRACK);
  citadel.draw(access.gate, distance);
  const message = aboard(lateral, distance)
    ? "已登舱　·　待机中，可原路离舱"
    : distance > ENTRY - 11 && Math.abs(lateral) < 5
      ? "太空电梯　·　地面登舱口"
      : access.gate.message
        ? access.gate.message
        : distance < 0.1 && t < 5
          ? "哥哥留下的令牌仍然有效。"
          : "";
  $("notice").textContent = message;
  const district = aboard(lateral, distance)
    ? "太空电梯 · 地面层"
    : districtAt(distance);
  $("name").textContent = district;
  route.update(distance, district, yaw, pitch, lateral);
  $("distance").textContent = Math.floor(distance) + " / " + length + " m";
  $("progress").style.width = (100 * distance) / length + "%";
  lights.sort(
    (a, b) =>
      Math.hypot(a.x - lateral, a.z + distance + 1.3) -
      Math.hypot(b.x - lateral, b.z + distance + 1.3),
  );
  pools.forEach((l, i) => {
    const p = lights[i];
    l.position.set(p.x, p.y, p.z);
    l.color.set(p.color);
    l.intensity =
      p.power *
      (1 - T.MathUtils.smoothstep(Math.abs(p.z + distance + 3), 10, 23));
  });
  nano.value = T.MathUtils.smoothstep(distance, 174, 572);
  petals.forEach(([x, y, z, a, r], i) => {
    const depth = ((z + 2600 - distance) % 65) - 12;
    const guided = nano.value;
    const wind =
      sin(t * (0.43 + 0.08 * a) + a) * 1.47 + 0.32 * sin(t * 1.89 + z);
    const h = (y + 12 - ((t * (0.54 + 0.115 * a)) % 12)) % 12;
    const orbit = 3.68 + 2.85 * sin(t * 0.38 + z) + 0.32 * sin(t * 1.32 + x);
    tmp.position.set(
      x + lateral + wind * (1 - guided * 0.74) + guided * 0.49 * cos(z + t),
      i % 3 === 1 ? h : h + (orbit - h) * guided,
      -distance - depth + 0.5 * guided * sin(t + z),
    );
    tmp.rotation.set(
      t * (0.55 + 0.13 * a) + a,
      sin(t * 0.8 + a) + guided * t * 0.4,
      a + 0.44 * t,
    );
    tmp.scale.setScalar(
      (tmp.position.y < 3.2 && sheltered(tmp.position.x, -tmp.position.z)) ||
        (distance > 570 &&
          Math.hypot(tmp.position.x, tmp.position.z + CABIN) < 5.5 &&
          tmp.position.y < 6)
        ? 0
        : r,
    );
    tmp.updateMatrix();
    petalsMesh.setMatrixAt(i, tmp.matrix);
  });
  petalsMesh.instanceMatrix.needsUpdate = true;
  updateRain(t);
  shader.uniforms.clockTime.value = t;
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
