import * as T from "three";
import roomsUrl from "./rooms.png";

// View-dependent tint and reflected night sky on the outside of real window openings.
export function interiors({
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
  atlas,
  grain,
  breeze,
  leafMat,
  flowerMat,
  spray,
}) {
  const sheet = new T.MeshBasicMaterial({ map: loadSheet(roomsUrl) });
  const walls = Array.from({ length: 9 }, (_, i) =>
    tileGeometry(new T.PlaneGeometry(), i, 3, 3),
  );
  const pane = new T.PlaneGeometry();
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { street: { value: atlas }, grain: { value: grain } },
    vertexShader: `varying vec3 wp;
 void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 wp; uniform sampler2D street,grain;
 void main(){
 vec3 v=normalize(cameraPosition-wp);float incidence=abs(v.x);
 vec2 projected=vec2(wp.z+v.z*5.,wp.y-v.y*2.);
 vec2 st=vec2(.509,.754)+fract(projected*vec2(.089,.27)) * vec2(.48,.23);
 vec3 glint=texture2D(street,st).rgb;
 float dirt=texture2D(grain,wp.zy*vec2(.19,.022)).x;
 float f=pow(1.-incidence,2.);
 gl_FragColor=vec4(vec3(.039,.074,.105)+glint*.4+vec3(.07,.084,.115)*f,.065+.29*f+.054*dirt);
 #include <colorspace_fragment>
 }`,
  });
  const porcelain = new T.LatheGeometry(
    [
      [0.054, 0],
      [0.056, 0.024],
      [0.093, 0.048],
      [0.13, 0.123],
      [0.118, 0.123],
      [0.081, 0.048],
      [0, 0.03],
    ].map((v) => new T.Vector2(...v)),
    20,
  );
  const smooth = new T.SphereGeometry(0.5, 16, 10);
  const round = new T.CylinderGeometry(0.5, 0.5, 1, 22);
  const shadeShape = new T.CylinderGeometry(0.19, 0.5, 1, 20);
  const store = new T.MeshLambertMaterial({ emissive: 0x110803 });
  store.onBeforeCompile = (program) => {
    program.uniforms.grain = { value: grain };
    program.vertexShader =
      "varying vec3 interiorPoint;\n" +
      program.vertexShader.replace(
        "#include <project_vertex>",
        "interiorPoint=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>",
      );
    program.fragmentShader =
      "uniform sampler2D grain; varying vec3 interiorPoint;\n" +
      program.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec2 st=vec2(dot(interiorPoint.xz,vec2(.134,.065)),interiorPoint.y*.034);
 float strip=texture2D(grain,st).r;
 diffuseColor.rgb*=vec3(1.25,1.,.815)*(.69+strip*.56);
 `,
      );
  };
  const napkin = new T.PlaneGeometry(1, 1, 12, 7);
  const pos = napkin.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, 0.033 * Math.cos(pos.getX(i) * 15) + 0.05 * pos.getY(i));
  napkin.computeVertexNormals();
  const steam = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: breeze },
    vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float t;
 void main(){
 float v=st.y,u=st.x-.5;float b=sin(9.*v-t*2.)*.109+cos(v*15.+t)*.043;
 float a=.23*exp(-70.*pow(abs(u-b),2.))*(1.-v)*(.64+.36*sin(13.*v-3.1*t));
 gl_FragColor=vec4(1.,.86,.7,a);
 }`,
  });
  const textiles = new Map();
  function fabric(ch, bg, fg) {
    const key = ch + bg + fg;
    if (!textiles.has(key)) {
      const map = texture(192, 256, (c) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 192, 256);
        c.fillStyle = fg;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "bold 127px Yu Mincho,serif";
        c.fillText(ch, 96, 134, 152);
        c.fillRect(0, 240, 192, 3);
        c.fillStyle = "#1d0b0b27";
        for (let j = 0; j < 192; j += 3) c.fillRect(j, 0, 1, 256);
      });
      textiles.set(key, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
    }
    return textiles.get(key);
  }
  const names = {
    ramen: "ラーメン",
    coffee: "珈琲",
    soba: "そば",
    fruit: "青果",
    books: "古本",
    senbei: "せんべい",
    bakery: "パン",
    tea: "茶房",
    flowers: "花",
    bento: "弁当",
    tavern: "酒処",
    sento: "ゆ",
  };
  const backs = {
    ramen: 0,
    soba: 0,
    bento: 0,
    tavern: 1,
    bakery: 2,
    tea: 3,
    home: 4,
    study: 6,
    tatami: 3,
    sento: 5,
    books: 6,
    senbei: 7,
    coffee: 8,
    fruit: 7,
    flowers: 5,
    lounge: 4,
  };
  const menuMaps = new Map();
  function board(word) {
    if (!menuMaps.has(word))
      menuMaps.set(
        word,
        new T.MeshBasicMaterial({
          map: texture(104, 384, (c) => {
            c.fillStyle = "#c69358";
            c.fillRect(0, 0, 104, 384);
            for (let j = 0; j < 31; j++) {
              c.fillStyle = j % 3 ? "#e4ad6c32" : "#7f462622";
              c.fillRect(j * 3.36, 0, 2, 384);
            }
            c.font = "bold 74px Yu Mincho,serif";
            c.textAlign = "center";
            c.fillStyle = "#352018";
            Array.from(word).forEach((v, j) =>
              c.fillText(v, 52, 94 + j * 84, 87),
            );
          }),
        }),
      );
    return menuMaps.get(word);
  }
  // Front depth, floor elevation, centre, clear width, height, room purpose.
  return function room(s, x, base, z, w, h, type, seq = 0) {
    const home = ["home", "study", "tatami"].includes(type);
    const sit = ["tea", "coffee", "lounge"].includes(type);
    const meal = ["ramen", "soba", "tavern", "bento"].includes(type);
    const shop = !home;
    const d = home ? 3.35 : 3.94;
    const k = w * 0.5;
    const p = (u, y, v) => [s * (x + u), base + y, z + v * s];
    const rot = [0, (-s * Math.PI) / 2, 0];
    const B = (u, y, v, W, H, D, c, m = store, r) =>
      box(...p(u, y, v), W, H, D, c, m, r);
    const C = (u, y, v, r, H, c, m = store) =>
      part(round, ...p(u, y, v), r, H, r, c, m);
    const O = (u, y, v, W, H, D, c, m = store) =>
      part(smooth, ...p(u, y, v), W, H, D, c, m);
    const plank = seq % 2 ? 0x7c4327 : 0x945732,
      frame = seq % 3 ? 0x48271e : 0x342624;
    const dark = 0x281716,
      paper = 0xffd99e,
      cream = 0xf9bb6e,
      bronze = 0x95582d;
    const panel = (i, u, v, width, side = 0) =>
      part(
        walls[i],
        ...p(u, h / 2, v),
        width,
        h,
        1,
        home ? 0xefd1bd : 0xffe5ca,
        sheet,
        side ? [0, s * side > 0 ? Math.PI : 0, 0] : rot,
      );
    B(d + 0.104, h * 0.5, 0, 0.153, h, w, frame);
    B(d / 2, -0.055, 0, d, 0.115, w, 0x70442b);
    B(d / 2, h + 0.054, 0, d + 0.06, 0.11, w, 0x46261f);
    const back = backs[type] ?? 4;
    const split = home ? 1 : 2;
    for (let j = 0; j < split; j++)
      panel(
        j && type === "ramen" ? 1 : back,
        d,
        ((j - 0.5 * (split - 1)) * w) / split,
        w / split,
      );
    for (let a of [-1, 1]) {
      B(d / 2, h / 2, a * (k + 0.046), d + 0.08, h, 0.09, plank);
      panel(
        home ? 5 : type === "books" ? 6 : back,
        d * 0.5,
        (k - 0.022) * a,
        d,
        a,
      );
      B(-0.025, h / 2, k * a, 0.146, h + 0.06, 0.122, frame, solid);
    }
    for (let i = 0; i < 6; i++)
      B(((i + 0.4) * d) / 6, h - 0.035, 0, 0.071, 0.07, w, frame);
    // Glass sits at the reveal. All fittings below are meshes behind it.
    const sill = home ? 0.63 : meal ? 0.4 : 0.145;
    B(0, sill * 0.5, 0, 0.13, sill, w, frame, solid);
    for (let j = 0; j < Math.floor(w * 5); j++)
      B(
        -0.075,
        sill * 0.5,
        -k + 0.14 + j * 0.2,
        0.03,
        sill,
        0.022,
        plank,
        solid,
      );
    B(0, h - 0.064, 0, 0.139, 0.149, w, dark);
    B(-0.041, sill, 0, 0.201, 0.078, w, plank);
    part(
      pane,
      ...p(0.012, (h + sill) * 0.5, 0),
      w,
      h - sill,
      1,
      0xffffff,
      glass,
      rot,
    );
    const frames = home ? 3 : 4;
    for (let j = 1; j < frames; j++)
      B(
        -0.017,
        (h + sill) * 0.5,
        -k + (j * w) / frames,
        0.085,
        h - sill,
        0.047,
        frame,
        solid,
      );
    B(-0.045, h - 0.369, 0, 0.07, 0.048, w, frame, solid);
    if (home && seq % 3 === 1)
      for (let j = 1; j < 13; j++)
        B(-0.043, h - 0.221, -k + (w * j) / 13, 0.025, 0.299, 0.022, frame);
    const hang = (u, v, drop, size) => {
      C(u, h - drop / 2, v, 0.016, drop, dark);
      part(
        shadeShape,
        ...p(u, h - drop, v),
        size,
        0.21,
        size,
        home ? paper : 0x8d3c24,
        home ? lit : store,
      );
      O(u, h - drop - 0.108, v, size * 0.56, 0.126, size * 0.56, paper, lit);
      glow(...p(u - 0.055, h - drop - 0.159, v), 0xffb867, size * 3.16, 0.39);
    };
    const leg = (u, v, y = 0.32) => C(u, y * 0.5, v, 0.062, y, dark);
    const plant = (u, y, v, r) => {
      part(
        shadeShape,
        ...p(u, y + 0.105, v),
        0.234,
        0.215,
        0.234,
        0x8f5037,
        store,
        [Math.PI, 0, 0],
      );
      for (let i = 0; i < 5; i++)
        part(
          spray,
          ...p(
            u + 0.145 * Math.cos(i),
            y + 0.28 + 0.097 * i,
            v + 0.135 * Math.sin(i),
          ),
          r,
          r,
          1,
          i === 4 && shop ? 0xf1a990 : 0x5e8545,
          i === 4 && shop ? flowerMat : leafMat,
          [0.19, i * 1.6, 0.27],
        );
    };
    const shadow = (u, v, W, D) =>
      shade(s * (x + u), z + s * v, W, D, base + 0.007);
    if (home || sit) {
      const y = home ? 0.387 : 0.77,
        n = home ? 1 : 2;
      if (type === "tatami" || type === "tea")
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 2; k++)
            B(
              ((j + 0.5) * d) / 4,
              0.016,
              ((k - 0.5) * w) / 2,
              d / 4 - 0.026,
              0.025,
              w / 2 - 0.05,
              0xb49865,
            );
      for (let i = 0; i < n; i++) {
        const v = (i - 0.5 * (n - 1)) * w * 0.436;
        const u = 1.38 + (seq % 3) * 0.172;
        hang(u, v, 0.51 + (seq % 2) * 0.147, home ? 0.523 : 0.382);
        if (home) B(u, y, v, 0.89, 0.093, 1.41, plank);
        else C(u, y, v, 1.034, 0.083, plank);
        if (home)
          for (let a of [-1, 1])
            for (let b of [-1, 1]) leg(u + a * 0.354, v + b * 0.552, y);
        else leg(u, v, y);
        for (let a of [-1, 1]) {
          C(u, y + 0.092, v + a * 0.295, 0.101, 0.105, paper);
          if (home)
            B(
              u,
              0.077,
              v + 0.962 * a,
              0.632,
              0.098,
              0.531,
              seq % 2 ? 0x7d3934 : 0x837e69,
            );
          else {
            C(u, 0.412, v + 0.74 * a, 0.426, 0.094, 0x91442c);
            leg(u, v + 0.74 * a, 0.401);
            B(u, 0.677, v + 0.919 * a, 0.385, 0.496, 0.057, 0x693125);
          }
        }
        O(u - 0.09, y + 0.146, v, 0.246, 0.199, 0.233, 0x49594a);
        C(u - 0.09, y + 0.253, v, 0.103, 0.036, 0x70603b);
        shadow(u, v, 2, 2.85);
      }
      if (home) {
        B(2.78, 0.41, -k * 0.62, 0.652, 0.735, 1.343, plank);
        for (let j = 0; j < 3; j++)
          B(2.439, 0.172 + 0.217 * j, -k * 0.62, 0.042, 0.194, 1.231, 0x673a27);
        plant(2.549, 0.812, -k * 0.63, 0.413);
        // Gathered curtain along one or both sides.
        for (let a of [-1, 1])
          for (let j = 0; j < 5 + (seq % 3); j++)
            B(
              0.164 + 0.042 * (j % 2),
              h * 0.5,
              a * (k - 0.074 - 0.107 * j),
              0.078,
              h - 0.076,
              0.113,
              seq % 2 ? 0xb38e72 : 0x9b735c,
            );
        B(0.196, sill, k - 0.67, 0.46, 0.075, 0.68, plank);
        plant(0.286, sill + 0.034, k - 0.65, 0.374);
      } else plant(0.514, 0.012, k - 0.373, 0.671);
    } else if (meal) {
      B(2.26, 0.5, 0, 0.62, 0.994, w - 0.381, plank);
      B(2.166, 1.038, 0, 0.91, 0.087, w - 0.224, 0xbb7846);
      B(1.771, 0.19, 0, 0.083, 0.065, w - 0.38, bronze);
      for (let j = 0; j < 33; j++)
        B(
          1.943,
          0.537,
          ((j - 16) * (w - 0.52)) / 33,
          0.034,
          0.937,
          0.061,
          0x4f2918,
        );
      B(1.713, 0.94, 0, 0.054, 0.052, w - 0.262, 0xa57b49);
      for (let j = 0; j < 5; j++) {
        const v = (j - 2) * w * 0.169;
        C(1.237, 0.362, v, 0.094, 0.697, 0x564640);
        C(1.237, 0.052, v, 0.393, 0.067, 0x493631);
        C(1.237, 0.701, v, 0.426, 0.114, type === "soba" ? 0x935d36 : 0xa22f1a);
        shadow(1.237, v, 0.856, 0.773);
        if (j % 2 === 0) hang(1.862, v, 0.476, 0.369);
        if (j === 1 || j === 3) {
          part(porcelain, ...p(1.989, 1.077, v), 1.33, 1.3, 1.33, 0xe2cbb7);
          C(1.989, 1.209, v, 0.256, 0.015, 0x8a4b1a);
          part(
            pane,
            ...p(1.99, 1.593, v),
            0.593,
            0.764,
            1,
            0xffffff,
            steam,
            rot,
          );
          for (let a of [-1, 1])
            B(
              1.837,
              1.24,
              v + 0.026 * a,
              0.319,
              0.012,
              0.011,
              0x6b241c,
              store,
              [0, 0.19, 0.13],
            );
        } else {
          C(2.04, 1.198, v, 0.093, 0.216, 0x5b2217);
          C(2.04, 1.338, v, 0.051, 0.076, 0xa6351d);
          C(2.133, 1.176, v + 0.14, 0.119, 0.192, cream);
          for (let k = 0; k < 7; k++)
            B(
              2.13 + 0.033 * Math.sin(k),
              1.319,
              v + 0.147 + 0.038 * Math.cos(k),
              0.009,
              0.207,
              0.008,
              0xd6ac69,
            );
        }
      }
    } else {
      for (let a of [-1, 1]) hang(1.12, a * k * 0.47, 0.43, 0.43);
      if (type === "flowers") {
        for (let j = 0; j < 8; j++)
          plant(
            0.55 + (j % 2) * 0.48,
            0,
            ((j - 3.5) * w) / 9,
            0.59 + (j % 3) * 0.14,
          );
      } else if (type === "books") {
        for (let m of [-1, 1]) {
          const v = m * k * 0.57;
          for (let j = 0; j < 4; j++) {
            B(0.988, 0.138 + j * 0.417, v, 0.61, 0.071, k * 0.774, plank);
            for (let i = 0; i < 17; i++) {
              const h = 0.19 + 0.161 * Math.abs(Math.cos(i * j + i));
              B(
                0.928,
                0.174 + j * 0.417 + h / 2,
                v + (i - 8) * k * 0.041,
                0.308,
                h,
                k * 0.037,
                [0x915841, 0xe2bf87, 0x784738, 0x454137, 0xad9067][
                  (i * 7 + j) % 5
                ],
              );
            }
          }
        }
      } else {
        B(1.13, 0.421, 0, 0.802, 0.811, w - 0.548, plank);
        for (let v of [-k + 0.24, 0, k - 0.24])
          B(1.14, 1.113, v, 0.948, 0.534, 0.047, plank);
        for (let j = 0; j < 2; j++) {
          B(1.14, 0.88 + 0.456 * j, 0, 0.98, 0.068, w - 0.319, 0x926545);
          for (let i = 0; i < 9; i++) {
            let v = (i - 4) * w * 0.097;
            if (type === "fruit") {
              for (let n = -1; n <= 1; n++)
                for (let q = 0; q < 3; q++)
                  O(
                    0.88 + q * 0.23,
                    0.998 + j * 0.456,
                    v + n * 0.146,
                    0.162,
                    0.163,
                    0.149,
                    [0xd04733, 0x95a43c, 0xf19329][(i + j) % 3],
                  );
            } else if (type === "senbei") {
              C(
                1.12,
                1.09 + j * 0.456,
                v,
                0.272,
                0.316,
                i % 3 ? 0xad6b36 : 0xd6ab73,
              );
              C(1.12, 1.252 + j * 0.456, v, 0.302, 0.051, 0x713727);
              C(1.12, 1.111 + j * 0.456, v, 0.277, 0.061, paper);
            } else if (type === "sento")
              B(1.17, 1.129 + j * 0.456, v, 0.465, 0.351, w * 0.088, 0x92532d);
            else
              for (let k = 0; k < 3; k++)
                O(
                  0.878 + 0.244 * k,
                  0.996 + j * 0.456,
                  v,
                  0.206,
                  0.164,
                  0.353,
                  [0xd79957, 0xa95a24, 0xcb8032][(i + j) % 3],
                );
          }
        }
      }
    }
    if (
      shop &&
      names[type] &&
      !["flowers", "books", "bakery", "fruit"].includes(type)
    ) {
      const chars = Array.from(names[type]),
        step = type === "sento" ? 0.84 : 0.507;
      const bg =
        type === "ramen"
          ? "#872d26"
          : type === "sento"
            ? "#343048"
            : type === "soba"
              ? "#ccad83"
              : "#63382a";
      B(-0.27, h - 0.253, 0, 0.069, 0.076, step * chars.length + 0.305, plank);
      chars.forEach((ch, j) =>
        part(
          napkin,
          ...p(-0.266, h - 0.571, (j - (chars.length - 1) * 0.5) * step),
          step - 0.019,
          0.632,
          1,
          0xffffff,
          fabric(ch, bg, type === "soba" ? "#43301f" : "#f5d9ab"),
          rot,
        ),
      );
    }
    if (type === "soba" || type === "ramen" || type === "tavern") {
      const list =
        type === "ramen"
          ? ["醤油", "塩らー麺", "味噌"]
          : type === "soba"
            ? ["もり", "かけ", "天ぷら"]
            : ["串焼", "地酒", "湯豆腐"];
      list.forEach((text, j) => {
        const v = -k + 0.462 + j * 0.284;
        B(-0.169, 1.72, v, 0.071, 0.948, 0.263, plank);
        part(
          pane,
          ...p(-0.212, 1.72, v),
          0.239,
          0.894,
          1,
          0xffffff,
          board(text),
          rot,
        );
      });
    }
  };
}
