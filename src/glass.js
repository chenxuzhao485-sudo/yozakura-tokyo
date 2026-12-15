import * as T from "three";

// Store the opposing street elevations as built. A reflected ray samples
// a facade only if its intersection is within that building's footprint.
export function glassworks({ nova, grain, part }) {
  const elevations = Array.from({ length: 34 }, () => new T.Vector3());
  const pane = new T.PlaneGeometry();
  const uniforms = {
    nova,
    grain: { value: grain },
    elevations: { value: elevations },
  };
  const vertexShader = `
 varying vec3 wp,N; varying vec2 wall; varying float sid;
 void main(){
  mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
   M=M*instanceMatrix;
  #endif
  vec4 pos=M*vec4(position,1.);
  wp=pos.xyz;
  N=normalize(mat3(M)*normal);
  vec3 centre=M[3].xyz;
  sid=fract(sin(dot(floor(centre.xz),vec2(.3221,1.343)))*1369.513);
  #ifdef CURVED
   wall=vec2(uv.x*43.,wp.y);
  #else
   wall=vec2((uv.x-.5)*length(M[0].xyz),wp.y);
  #endif
  gl_Position=projectionMatrix*viewMatrix*pos;
 }`;
  const fragmentShader = `
 varying vec3 wp,N;varying vec2 wall;varying float sid;
 uniform vec3 elevations[34];
 uniform sampler2D grain;uniform float nova;
 float hash(vec2 a){
  vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float line(float d,float w,float aa){return 1.-smoothstep(w,w+aa,abs(d));}
 vec3 reflected(vec3 r){
  float h=max(0.,r.y);
  vec2 st=r.xz/(.16+h)*vec2(.012,.021);
  float clouds=.61*texture2D(grain,st).x+.39*texture2D(grain,st*3.41).y;
  vec3 sky=mix(vec3(.106,.159,.312),vec3(.013,.016,.064),smoothstep(0.,.56,h))*(1.3-clouds);
  float star=length(r.xy-vec2(-.268,.421));
  sky+=vec3(1.,.075,.09)*(.02/(star+.018)+.32*exp(-abs(star-.11)*95.))*max(0.,-r.z);
  sky+=vec3(.71,.031,.029)*nova;
  // Intersect the opposing elevation at its measured setback and height.
  if(r.x*wp.x<0. && abs(r.x)>.09 && wp.z< -402. && wp.z> -610.){
    int row=r.x<0.?0:17;
    float guess=-(wp.z+r.z*(sign(r.x)*5.8-wp.x)/r.x);
    int index=int(floor((guess+(r.x<0.?2.:-.6))/10.8+.5))-39;
    for(int j=-1;j<=1;j++){
     int m=index+j;
     if(m<0||m>16)continue;
     vec3 b=elevations[m+row];
     float t=(b.x-wp.x)/r.x;
     vec3 p=wp+t*r;
     if(t>0.&&abs(p.z-b.y)<5.14&&p.y<b.z&&p.y>0.){
      vec2 grid=vec2((p.z-b.y)/1.53,p.y/3.12);
      float light=hash(floor(grid)+b.y);
      float on=step(.69,light)*step(.21,fract(grid.y))*step(.087,fract(grid.x));
      return vec3(.017,.033,.062)+on*vec3(.19,.21,.226)+vec3(.04,.31,.42)*step(4.82,abs(p.z-b.y));
     }
    }
  }
  return mix(vec3(.018,.029,.052),sky,smoothstep(-.078,.059,r.y));
 }
 void main(){
  vec3 v=normalize(cameraPosition-wp);
  vec3 n=normalize(N);
  float eye=max(.01,dot(v,n));
  float fres=.075+.73*pow(1.-eye,4.);
  vec2 size=vec2(1.24+floor(sid*3.)*.209,3.12);
  vec2 grid=(wall-vec2(.0,3.18))/size;
  vec2 cell=floor(grid),q=fract(grid);
  vec2 aa=min(fwidth(grid)*.72,vec2(.241));
  vec2 warp=(vec2(hash(cell+sid),hash(cell.yx+sid+3.))-.5)*.009;
  vec3 ray=normalize(reflect(-v,n)+vec3(warp.x,warp.y,warp.x*.7));
  vec3 env=reflected(ray);
  #ifdef CLEAR
   gl_FragColor=vec4(env*vec3(.86,1.09,1.24),.115+.65*fres);
  #else
   float row=hash(vec2(cell.y,sid*258.));
   float unit=hash(vec2(floor((cell.x+4.)/3.),cell.y)+sid*13.);
   float on=step(.57,row*.53+unit*.47);
   vec3 bulb=mix(vec3(.49,.729,1.),vec3(1.,.754,.46),smoothstep(.47,1.,sid+row*.29));
   float intensity=(.22+.6*hash(cell+sid*93.))*on;
   // Recessed ceilings, recessed lights, and movable shades at different depths.
   vec2 offset=vec2(dot(v,vec3(n.z,0.,-n.x)),v.y)/max(.12,eye);
   vec2 back=q-offset*vec2(.83,.392);
   float blind=step(.81,unit)*step(1.-row*.704,q.y);
   float ceiling=step(1.,back.y)*step(.0,q.y);
   float lightLine=line(fract(back.y*.89)-.32,.052,aa.y*2.)*step(.177,fract(back.x*.74))*ceiling;
   float beam=step(.92,fract(back.x*.34))*step(back.y,.99);
   // Project the ceiling rather than repeating a rectangle in every window.
   vec2 ceilingXY=vec2(wall.x,0.)+max(.0,(1.-q.y)*size.y)*vec2(-offset.x,1.)/max(.045,-offset.y);
   float lampRow=line(fract(ceilingXY.y*.411)-.5,.035,.042);
   float lampStrip=lampRow*step(.21,fract(ceilingXY.x*.58))*step(ceilingXY.y,6.02)*step(offset.y,-.022);
   float uprights=step(.91,fract((wall.x-.42*offset.x)/3.66));
   float consoleTop=.22+.076*hash(cell);
   float cabinet=step(back.y,consoleTop)*step(.32,fract(back.x*1.3));
   vec3 interior=(vec3(.009,.019,.038)+bulb*intensity*(.145+.12*ceiling+.28*lightLine+1.26*lampStrip))*(1.-beam*.61)*(1.-uprights*.52)*(1.-cabinet*.68);
   interior+=on*vec3(.04,.066,.08)*line(back.y-.347,.013,.011)*step(.74,fract(back.x*1.57));
   interior=mix(interior,(.025+intensity*.26)*bulb*(.9+.09*sin(q.y*154.)),blind);
   vec3 color=mix(interior,env,.27+fres*.82)*mix(vec3(.56,.802,.96),vec3(.94,.93,.96),sid);
   float seam=max(line(min(q.x,1.-q.x),.016,aa.x),line(min(q.y,1.-q.y),.012,aa.y));
   float floorBand=1.-smoothstep(.109,.15+aa.y,q.y);
   color=mix(color,vec3(.016,.023,.039)+env*.126,floorBand);
   color=mix(color,vec3(.007,.012,.023),seam*.89);
   color+=vec3(.038,.058,.075)*line(q.y-.121,.003,.007)*(1.-smoothstep(.005,.045,aa.y));
   color+=vec3(.012,.015,.02)*(1.-seam)*smoothstep(.84,.99,q.y)*on;
   float dist=length(wp-cameraPosition);
   color=mix(color,vec3(.038,.057,.127),smoothstep(32.,415.,dist)*.68);
   gl_FragColor=vec4(color,1.);
  #endif
  #include <colorspace_fragment>
 }`;
  const create = (defines = {}, clear = false) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      defines,
      transparent: clear,
      depthWrite: !clear,
    });
  const facade = create(),
    round = create({ CURVED: 1 }),
    clear = create({ CLEAR: 1 }, true);
  return {
    round,
    clear,
    record(s, x, z, h) {
      const k = Math.round(-z / 10.8) - 39 + (s > 0 ? 17 : 0);
      elevations[k].set(x, z, h);
    },
    wall(x, y, z, w, h, angle = 0) {
      part(pane, x, y, z, w, h, 1, 0xffffff, facade, [0, angle, 0]);
    },
  };
}
