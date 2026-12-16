import * as T from "three";
// The soft horizon is only for microfacet lighting. Street glass and the
// ground use their own, camera-dependent reflections.
export function surfaces(scene, texture) {
  const env = texture(256, 128, (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 128);
    for (const [h, col] of [
      [0, "#28395d"],
      [0.44, "#91b0d1"],
      [0.53, "#52617d"],
      [0.66, "#55434b"],
      [1, "#171422"],
    ])
      grad.addColorStop(h, col);
    c.fillStyle = grad;
    c.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 14; i++) {
      c.fillStyle = i % 3 ? "#c7e6ff" : "#ffdbae";
      c.fillRect((i * 79) % 256, 49 + Math.sin(i) * 14, i % 3 ? 2 : 7, 14);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 0.56;
  // Packed red ambient occlusion, green roughness. All three materials sample
  // the same deterministic grit, with wood grain along the longer axis.
  const n = 128,
    data = new Uint8Array(4 * n * n);
  let seed = 83;
  for (let j = 0; j < data.length; j += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const u = seed >>> 24;
    data.set([191 + (u >> 2), 149 + Math.floor(u * 0.41), 255, 255], j);
  }
  const pack = new T.DataTexture(data, n, n);
  pack.generateMipmaps = true;
  pack.minFilter = T.LinearMipMapLinearFilter;
  pack.magFilter = T.LinearFilter;
  pack.wrapS = pack.wrapT = T.RepeatWrapping;
  pack.needsUpdate = true;
  function surface(name, roughness, metalness, height) {
    const m = new T.MeshStandardMaterial({
      name,
      roughness,
      metalness,
      roughnessMap: pack,
      aoMap: pack,
      aoMapIntensity: 0.65,
      bumpMap: pack,
      bumpScale: height,
    });
    m.customProgramCacheKey = () => name;
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <uv_vertex>",
        `
 #include <uv_vertex>
 #ifdef USE_INSTANCING
 vec3 stretch=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec2 size=abs(normal.x)>.5 ? stretch.zy : abs(normal.y)>.5 ? stretch.xz : stretch.xy;
 vec2 base=uv*max(vec2(.19),size)+instanceMatrix[3].xz*.83;
 ${name === "cedar" ? "base*=size.x>size.y?vec2(.12,1.68):vec2(1.68,.12);" : "base*=.87;"}
 vRoughnessMapUv=base;vAoMapUv=base;vBumpMapUv=base;
 #endif
 `,
      );
    };
    return m;
  }
  return {
    cedar: surface("cedar", 0.78, 0.035, 0.007),
    lime: surface("lime", 0.94, 0, 0.004),
    alloy: surface("alloy", 0.48, 0.51, 0.0012),
  };
}
