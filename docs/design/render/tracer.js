// A small WebGL2 path tracer: soft area light, sun, bounced colour and clear-coat gloss.
// Used offline only, to bake the story scenes from the project's own Three.js models.
import { Vector3 } from "three";

/* ------------------------------------------------------------ scene -> flat triangles */

const LAYERS = { back: 1, cast: 2, front: 4 };

function flatten(root) {
  root.updateMatrixWorld(true);
  const mats = [];
  const matIndex = new Map();
  const P = [];
  const N = [];
  const M = [];
  const F = [];
  const v = new Vector3();
  const e1 = new Vector3();
  const e2 = new Vector3();
  root.traverse((node) => {
    if (!node.isMesh || !node.visible) return;
    let layer = 0;
    let ghost = 0;
    for (let n = node; n; n = n.parent) {
      if (!layer && n.userData.layer) layer = LAYERS[n.userData.layer];
      if (n.userData.ghost) ghost = 1;
    }
    layer ||= LAYERS.back;
    const m = node.material;
    if (m.userData.skip) return;
    if (!matIndex.has(m)) {
      matIndex.set(m, mats.length);
      mats.push(m);
    }
    const id = matIndex.get(m);
    const g = node.geometry;
    const pos = g.getAttribute("position");
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const nor = g.getAttribute("normal");
    const idx = g.index;
    const count = idx ? idx.count : pos.count;
    const normalMatrix = node.matrixWorld.clone().invert().transpose();
    const flip = node.matrixWorld.determinant() < 0;
    for (let i = 0; i < count; i += 3) {
      const tri = [0, 1, 2].map((k) => (idx ? idx.getX(i + k) : i + k));
      if (flip) tri.reverse();
      const base = P.length;
      for (const j of tri) {
        v.fromBufferAttribute(pos, j).applyMatrix4(node.matrixWorld);
        P.push(v.x, v.y, v.z);
      }
      e1.set(P[base + 3] - P[base], P[base + 4] - P[base + 1], P[base + 5] - P[base + 2]);
      e2.set(P[base + 6] - P[base], P[base + 7] - P[base + 1], P[base + 8] - P[base + 2]);
      if (!(e1.cross(e2).lengthSq() > 1e-16)) {
        P.length = base;
        continue;
      }
      for (const j of tri) {
        v.fromBufferAttribute(nor, j).transformDirection(normalMatrix);
        N.push(v.x, v.y, v.z);
      }
      M.push(id);
      F.push(layer * 2 + ghost);
    }
  });
  return { P: new Float32Array(P), N: new Float32Array(N), M, F, mats };
}

/* ------------------------------------------------------------ BVH (binned SAH) */

function buildBvh(P, count) {
  const order = new Uint32Array(count).map((_, i) => i);
  const C = new Float32Array(count * 3);
  const B = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    for (let a = 0; a < 3; a++) {
      const x = P[i * 9 + a];
      const y = P[i * 9 + 3 + a];
      const z = P[i * 9 + 6 + a];
      const lo = Math.min(x, y, z);
      const hi = Math.max(x, y, z);
      B[i * 6 + a] = lo;
      B[i * 6 + 3 + a] = hi;
      C[i * 3 + a] = (lo + hi) / 2;
    }
  }
  const nodes = [];
  const BINS = 16;
  const area = (b) => {
    const x = b[3] - b[0];
    const y = b[4] - b[1];
    const z = b[5] - b[2];
    return x < 0 ? 0 : x * y + y * z + z * x;
  };
  const empty = () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  const grow = (b, o, k) => {
    for (let a = 0; a < 3; a++) {
      if (o[k + a] < b[a]) b[a] = o[k + a];
      if (o[k + 3 + a] > b[3 + a]) b[3 + a] = o[k + 3 + a];
    }
  };
  const build = (start, end) => {
    const at = nodes.length;
    const box = empty();
    const cb = empty();
    for (let i = start; i < end; i++) {
      const t = order[i];
      grow(box, B, t * 6);
      for (let a = 0; a < 3; a++) {
        const c = C[t * 3 + a];
        if (c < cb[a]) cb[a] = c;
        if (c > cb[3 + a]) cb[3 + a] = c;
      }
    }
    const node = { box, start, count: end - start, right: 0 };
    nodes.push(node);
    if (end - start <= 4) return at;
    let best = Infinity;
    let axis = -1;
    let split = 0;
    for (let a = 0; a < 3; a++) {
      const size = cb[3 + a] - cb[a];
      if (size < 1e-7) continue;
      const bins = Array.from({ length: BINS }, () => ({ b: empty(), n: 0 }));
      for (let i = start; i < end; i++) {
        const t = order[i];
        const k = Math.min(BINS - 1, Math.floor(((C[t * 3 + a] - cb[a]) / size) * BINS));
        bins[k].n++;
        grow(bins[k].b, B, t * 6);
      }
      const right = new Array(BINS);
      let b = empty();
      let n = 0;
      for (let k = BINS - 1; k > 0; k--) {
        grow(b, bins[k].b, 0);
        n += bins[k].n;
        right[k] = area(b) * n;
      }
      b = empty();
      n = 0;
      for (let k = 0; k < BINS - 1; k++) {
        grow(b, bins[k].b, 0);
        n += bins[k].n;
        const cost = area(b) * n + right[k + 1];
        if (n && n < end - start && cost < best) {
          best = cost;
          axis = a;
          split = k + 1;
        }
      }
    }
    if (axis < 0 || (best >= area(box) * (end - start) && end - start <= 12)) return at;
    const size = cb[3 + axis] - cb[axis];
    let i = start;
    let j = end - 1;
    while (i <= j) {
      const k = Math.min(BINS - 1, Math.floor(((C[order[i] * 3 + axis] - cb[axis]) / size) * BINS));
      if (k < split) i++;
      else {
        const t = order[i];
        order[i] = order[j];
        order[j--] = t;
      }
    }
    if (i === start || i === end) return at;
    node.count = 0;
    build(start, i);
    node.right = build(i, end);
    return at;
  };
  build(0, count);
  return { nodes, order };
}

/* ------------------------------------------------------------ GLSL */

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D tTri, tNrm, tBvh, tMat, tImg0, tImg1;
uniform vec2 uRes; uniform int uFrame; uniform int uVis; uniform bool uEnvSeen;
uniform vec3 uPos, uFwd, uRight, uUp; uniform float uTan, uAper, uFocus; uniform vec2 uShift;
uniform vec3 uSunDir, uSunCol; uniform float uSunSize;
uniform vec3 uTop, uHor, uBot;
uniform int uLights; uniform vec4 uLp[12]; uniform vec3 uLu[12], uLv[12], uLc[12];
uniform int uImgMode;
out vec4 o;
uvec4 s;
void seed(){ s = uvec4(gl_FragCoord.xy, uint(uFrame), uint(uFrame)*1664525u+7u); }
uvec4 pcg(uvec4 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.w; v.y+=v.z*v.x; v.z+=v.x*v.y; v.w+=v.y*v.z; v^=v>>16u; v.x+=v.y*v.w; v.y+=v.z*v.x; v.z+=v.x*v.y; v.w+=v.y*v.z; return v; }
float rnd(){ s=pcg(s); return float(s.x>>8)/16777216.; }
vec2 rnd2(){ s=pcg(s); return vec2(s.xy>>8)/16777216.; }
ivec2 at(int i){ return ivec2(i&4095, i>>12); }
struct Hit{ float t; int tri; vec2 uv; };

bool tri(int i, vec3 ro, vec3 rd, inout Hit h, int mask, bool shadow){
  vec4 a=texelFetch(tTri,at(i*3),0), b=texelFetch(tTri,at(i*3+1),0), c=texelFetch(tTri,at(i*3+2),0);
  int f=int(b.w);
  if(((f>>1)&mask)==0) return false;
  if(shadow && (f&1)==1) return false;
  vec3 e1=b.xyz-a.xyz, e2=c.xyz-a.xyz, q=cross(rd,e2); float d=dot(e1,q);
  if(abs(d)<1e-10) return false; d=1./d;
  vec3 tv=ro-a.xyz; float u=dot(tv,q)*d; if(u<0.||u>1.) return false;
  vec3 r=cross(tv,e1); float v=dot(rd,r)*d; if(v<0.||u+v>1.) return false;
  float t=dot(e2,r)*d; if(t<1e-4||t>=h.t) return false;
  h.t=t; h.tri=i; h.uv=vec2(u,v); return true;
}
float boxHit(vec3 lo, vec3 hi, vec3 ro, vec3 inv, float tm){
  vec3 a=(lo-ro)*inv, b=(hi-ro)*inv; vec3 mn=min(a,b), mx=max(a,b);
  float n=max(max(mn.x,mn.y),mn.z), f=min(min(mx.x,mx.y),mx.z);
  return (f>=max(n,0.) && n<tm) ? n : 1e20;
}
Hit trace(vec3 ro, vec3 rd, float tm, int mask, bool shadow){
  Hit h; h.t=tm; h.tri=-1;
  vec3 inv=1./(rd+vec3(equal(rd,vec3(0.)))*1e-9);
  int st[40]; int sp=0; int n=0;
  for(int g=0; g<3000; g++){
    vec4 a=texelFetch(tBvh,at(n*2),0), b=texelFetch(tBvh,at(n*2+1),0);
    if(b.w>0.){
      int k=int(a.w), c=int(b.w);
      for(int i=0;i<c;i++){ if(tri(k+i,ro,rd,h,mask,shadow) && shadow){ return h; } }
      if(sp==0) break; n=st[--sp]; continue;
    }
    int l=n+1, r=int(a.w);
    vec3 la=texelFetch(tBvh,at(l*2),0).xyz, lb=texelFetch(tBvh,at(l*2+1),0).xyz;
    vec3 ra=texelFetch(tBvh,at(r*2),0).xyz, rb=texelFetch(tBvh,at(r*2+1),0).xyz;
    float dl=boxHit(la,lb,ro,inv,h.t), dr=boxHit(ra,rb,ro,inv,h.t);
    if(dl>1e19 && dr>1e19){ if(sp==0) break; n=st[--sp]; continue; }
    if(dl<=dr){ if(dr<1e19) st[sp++]=r; n=l; } else { if(dl<1e19) st[sp++]=l; n=r; }
  }
  return h;
}
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03)*.25+vn(p*4.1)*.125+vn(p*8.3)*.0625; }

struct Mat{ vec3 col; float rough; float metal; vec3 emis; bool glass; float coat; bool lamp; };
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
Mat material(int id, vec3 p, vec3 n){
  vec4 a=texelFetch(tMat,ivec2(0,id),0), b=texelFetch(tMat,ivec2(1,id),0), e=texelFetch(tMat,ivec2(2,id),0);
  vec4 q=texelFetch(tMat,ivec2(3,id),0), r=texelFetch(tMat,ivec2(4,id),0);
  Mat m; m.col=a.rgb; m.rough=a.w; m.metal=b.w; m.emis=e.rgb; m.glass=false; m.lamp=false; m.coat=q.w;
  int ty=int(e.w); float sc=q.x; vec3 c2=b.rgb;
  vec3 w=abs(n); vec2 uv = w.y>.6 ? p.xz : (w.x>w.z ? p.zy : p.xy);
  if(q.y>.5) uv=uv.yx;
  if(ty==1){ // planks: grain runs along uv.y
    float k=floor(uv.x*sc); float g=fbm(vec3(uv.x*sc*7.+k*9., uv.y*1.3+k*5., k)); float g2=fbm(vec3(uv.x*sc*28., uv.y*2.+k, k+4.));
    m.col=mix(a.rgb,c2,clamp(g*.75+g2*.45-.18+(h1(vec3(k,2.,5.))-.5)*.35,0.,1.));
    float f=abs(fract(uv.x*sc)-.5); m.col*= 1.-.55*smoothstep(.478,.497,f);
  } else if(ty==2){ // tiles with grout
    vec2 g=uv*sc; vec2 f=abs(fract(g)-.5); float k=h1(vec3(floor(g),1.));
    m.col*= .93+.12*k; m.col=mix(m.col,c2,smoothstep(.472,.488,max(f.x,f.y)));
  } else if(ty==3||ty==13){ // emissive picture
    vec2 t=vec2((w.x>w.z?p.z:p.x)-r.x, p.y-r.y)/r.zw; vec3 c=lin((ty==3?texture(tImg0,t):texture(tImg1,t)).rgb);
    m.emis=c*a.rgb; m.col=vec3(0.); 
  } else if(ty==4){ // terrazzo
    vec2 g=uv*sc; vec2 i=floor(g); float k=h1(vec3(i,3.)); vec2 cc=vec2(h1(vec3(i,7.)),h1(vec3(i,9.)))*.5+.25;
    float d=length((fract(g)-cc)*vec2(1.,.6+k)); if(d<.1+.2*k) m.col=mix(m.col,c2,k>.6?1.:.55);
  } else if(ty==5){ // marble
    float v=fbm(p*sc+3.*fbm(p*sc*1.7)); m.col=mix(m.col,c2,smoothstep(.06,.0,abs(v-.47))*.55+.12*v);
  } else if(ty==6){ // stripes
    m.col=mix(m.col,c2,step(.5,fract(uv.x*sc)));
  } else if(ty==7){ // woven or plaster softness
    m.col=mix(m.col,c2,fbm(p*sc)*.9);
  } else if(ty==8){ // brick
    vec2 g=uv*vec2(sc,sc*2.2); g.x+=.5*step(1.,mod(g.y,2.)); vec2 f=abs(fract(g)-.5); float k=h1(vec3(floor(g),1.));
    m.col=mix(m.col*(.78+.4*k),c2,max(smoothstep(.45,.475,f.x),smoothstep(.41,.45,f.y)));
  } else if(ty==9){ // foliage, mossy light and dark
    float k=fbm(p*sc); m.col=mix(m.col,c2,smoothstep(.28,.62,k));
  } else if(ty==10){ m.glass=true; }
  else if(ty==11){ m.lamp=true; }
  else if(ty==12){ // check
    vec2 g=floor(uv*sc); m.col=mix(m.col,c2,mod(g.x+g.y,2.));
  } else if(ty==14){ // glowing gradient, bottom to top
    m.emis=mix(a.rgb,c2,smoothstep(r.x,r.y,p.y))*e.r; m.col=vec3(0.);
  } else if(ty==15){ // lit windows on a facade
    vec2 g=uv*vec2(sc,sc*q.z); vec2 f=abs(fract(g)-.5); float k=h1(vec3(floor(g),floor(p.z)));
    float win=step(f.x,.3)*step(f.y,.34); m.col=mix(m.col,m.col*.55+c2*.12,win); m.emis=win*step(1.-r.x,k)*c2*(.5+k)*r.y;
  }
  return m;
}
vec3 env(vec3 d){ return d.y>0. ? mix(uHor,uTop,pow(d.y,.55)) : mix(uHor,uBot,pow(-d.y,.5)); }
void basis(vec3 n, out vec3 t, out vec3 b){ t=normalize(abs(n.y)<.95?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))); b=cross(n,t); }
vec3 cosDir(vec3 n){ vec2 u=rnd2(); float r=sqrt(u.x), a=6.2831853*u.y; vec3 t,b; basis(n,t,b); return normalize(t*r*cos(a)+b*r*sin(a)+n*sqrt(1.-u.x)); }
float D(float nh,float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }
float V1(float x,float a){ float k=a*.5; return 1./(x*(1.-k)+k); }
vec3 bsdf(Mat m, vec3 n, vec3 v, vec3 l){ // includes cosine
  float nl=dot(n,l), nv=max(dot(n,v),.02); if(nl<=0.) return vec3(0.);
  vec3 h=normalize(l+v); float a=max(m.rough*m.rough,.03); float vh=max(dot(v,h),0.);
  vec3 f0=mix(vec3(.04),m.col,m.metal); vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
  vec3 sp=F*D(max(dot(n,h),0.),a)*V1(nl,a)*V1(nv,a)*.25;
  return (m.col*(1.-m.metal)*(1.-F)/3.14159+sp)*nl;
}
float shadow(vec3 p, vec3 l, float d){
  float k=1.; vec3 q=p;
  for(int i=0;i<4;i++){ Hit h=trace(q,l,d,7,true); if(h.tri<0) return k;
    int id=int(texelFetch(tTri,at(h.tri*3),0).w); if(int(texelFetch(tMat,ivec2(2,id),0).w)!=10) return 0.;
    k*=.92; q+=l*(h.t+1e-3); d-=h.t+1e-3; }
  return 0.;
}
vec3 direct(vec3 p, vec3 n, vec3 v, Mat m){
  vec3 L=vec3(0.);
  if(uSunCol.r+uSunCol.g+uSunCol.b>0.){
    vec3 t,b; basis(uSunDir,t,b); vec2 u=rnd2(); float r=sqrt(u.x)*uSunSize, a=6.2831853*u.y;
    vec3 l=normalize(uSunDir+t*r*cos(a)+b*r*sin(a));
    if(dot(n,l)>0.) L+=uSunCol*bsdf(m,n,v,l)*shadow(p,l,1e4);
  }
  if(uLights>0){
    int i=min(uLights-1,int(rnd()*float(uLights))); vec4 c=uLp[i]; vec2 u=rnd2(); vec3 q, ln; float ar; bool sph=c.w>0.;
    if(sph){ vec3 dir=normalize(p-c.xyz), t,b; basis(dir,t,b); float z=u.x, r=sqrt(1.-z*z), a=6.2831853*u.y;
      ln=t*r*cos(a)+b*r*sin(a)+dir*z; q=c.xyz+ln*c.w; ar=6.2831853*c.w*c.w; }
    else { q=c.xyz+uLu[i]*(u.x-.5)+uLv[i]*(u.y-.5); vec3 cr=cross(uLu[i],uLv[i]); ar=length(cr); ln=cr/ar; }
    vec3 l=q-p; float d=length(l); l/=d; float cl=-dot(ln,l);
    if(cl>0. && dot(n,l)>0.) L+=uLc[i]*bsdf(m,n,v,l)*cl*ar/(d*d+.0004)*float(uLights)*shadow(p,l,d-(sph?c.w*.05+.02:.002));
  }
  return L;
}
vec3 seenLights(vec3 ro, vec3 rd, float t){ // glossy rays may see the soft boxes
  vec3 L=vec3(0.); 
  for(int i=0;i<uLights;i++){ vec4 c=uLp[i]; if(c.w>0.) continue; vec3 cr=cross(uLu[i],uLv[i]); vec3 ln=normalize(cr);
    float dn=dot(rd,ln); if(dn>-1e-4) continue; float d=dot(c.xyz-ro,ln)/dn; if(d<1e-3||d>t) continue;
    vec3 q=ro+rd*d-c.xyz; float a=dot(q,uLu[i])/dot(uLu[i],uLu[i]), b=dot(q,uLv[i])/dot(uLv[i],uLv[i]);
    if(abs(a)<.5&&abs(b)<.5) L+=uLc[i]; }
  return L;
}
vec4 path(vec3 ro, vec3 rd){
  vec3 T=vec3(1.), L=vec3(0.); bool spec=true; float alpha=1.; int depth=0; bool first=true; int mask=uVis; bool coatRay=false;
  for(int b=0;b<9;b++){
    Hit h=trace(ro,rd,1e5,first?mask:7,false);
    if(!first && coatRay) { vec3 e=seenLights(ro,rd,h.t); L+=T*min(e,vec3(6.)); }
    if(h.tri<0){ if(first){ if(!uEnvSeen) return vec4(L,0.); } L+=T*env(rd); break; }
    vec4 a=texelFetch(tTri,at(h.tri*3),0); int id=int(a.w);
    vec3 n0=texelFetch(tNrm,at(h.tri*3),0).xyz, n1=texelFetch(tNrm,at(h.tri*3+1),0).xyz, n2=texelFetch(tNrm,at(h.tri*3+2),0).xyz;
    vec3 n=normalize(n0*(1.-h.uv.x-h.uv.y)+n1*h.uv.x+n2*h.uv.y);
    vec3 gn=normalize(cross(texelFetch(tTri,at(h.tri*3+1),0).xyz-a.xyz,texelFetch(tTri,at(h.tri*3+2),0).xyz-a.xyz));
    if(dot(gn,rd)>0.) gn=-gn; if(dot(n,gn)<0.) n=-n;
    vec3 p=ro+rd*h.t; Mat m=material(id,p,n); vec3 v=-rd;
    if(m.glass){ float c=abs(dot(n,rd)); float F=.05+.95*pow(1.-c,5.);
      if(rnd()<F*(first?.8:.4)){ rd=reflect(rd,n); ro=p+gn*2e-3; coatRay=true; spec=true; first=false; }
      else { T*=mix(vec3(1.),m.col,.5); ro=p+rd*2e-3; if(first && !uEnvSeen){ } }
      continue; }
    if(m.lamp){ if(spec) L+=T*m.emis; } else L+=T*m.emis*(spec||first?1.:.8);
    if(dot(n,v)<.02) n=normalize(n+v*(.03-dot(n,v)));
    p+=gn*1.5e-3;
    vec3 dl=T*direct(p,n,v,m); L+= first?dl:min(dl,vec3(5.));
    first=false; depth++; if(depth>5) break;
    vec3 f0=mix(vec3(.04),m.col,m.metal); vec3 F=f0+(1.-f0)*pow(1.-max(dot(n,v),0.),5.)*(1.-m.rough*.7);
    float ps=clamp((F.r+F.g+F.b)/3.+m.metal,.08,.95)*step(m.rough,.72);
    if(rnd()<ps){ float al=max(m.rough*m.rough,.02); vec2 u=rnd2(); float ct=sqrt((1.-u.x)/(1.+(al*al-1.)*u.x)), st=sqrt(1.-ct*ct), ph=6.2831853*u.y;
      vec3 t,bt; basis(n,t,bt); vec3 hh=normalize(t*st*cos(ph)+bt*st*sin(ph)+n*ct); rd=reflect(rd,hh); if(dot(rd,gn)<=0.) break;
      T*=F/ps; spec=true; coatRay=true; }
    else { rd=cosDir(n); if(dot(rd,gn)<=0.) break; T*=m.col*(1.-m.metal)*(1.-F)/(1.-ps); spec=false; coatRay=false; }
    ro=p;
    if(depth>2){ float q=clamp(max(T.r,max(T.g,T.b)),.05,.95); if(rnd()>q) break; T/=q; }
  }
  return vec4(L,alpha);
}
void main(){
  seed(); vec2 j=rnd2()+rnd2()-1.; // tent filter
  vec2 c=((gl_FragCoord.xy+.5*j)/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)*uTan+uShift*2.*uTan;
  vec3 rd=normalize(uFwd+uRight*c.x+uUp*c.y), ro=uPos;
  if(uAper>0.){ vec2 u=rnd2(); float r=sqrt(u.x)*uAper,a=6.2831853*u.y; vec3 f=ro+rd*(uFocus/dot(rd,uFwd)); ro+=uRight*r*cos(a)+uUp*r*sin(a); rd=normalize(f-ro); }
  vec4 q=path(ro,rd); if(any(isnan(q))||any(isinf(q))) q=vec4(0.); q.rgb=min(q.rgb,vec3(14.)); o=q;
}`;

/* ------------------------------------------------------------ driver */

const srgbToLinear = (c) => c.clone();

function program(gl, frag) {
  const pr = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, frag],
  ]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  return pr;
}

function dataTexture(gl, data, w, h) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
  return t;
}

const pack = (count) => {
  const h = Math.ceil(count / 4096);
  return [new Float32Array(4096 * h * 4), h];
};

export function materialRow(m) {
  const u = m.userData;
  const c = srgbToLinear(m.color ?? { r: 1, g: 1, b: 1, clone: () => ({ r: 1, g: 1, b: 1 }) });
  const c2 = u.color2 ?? c;
  const e = m.emissive ? m.emissive.clone().multiplyScalar(m.emissiveIntensity) : { r: 0, g: 0, b: 0 };
  const basic = m.isMeshBasicMaterial && !u.type;
  const em = basic ? { r: c.r * 0.9, g: c.g * 0.9, b: c.b * 0.9 } : e;
  if (u.type === 14) em.r = 1;
  const r = u.rect ?? [0, 0, 1, 1];
  return [
    ...[c.r, c.g, c.b, basic ? 1 : (m.roughness ?? 1)],
    ...[c2.r, c2.g, c2.b, m.metalness ?? 0],
    ...[em.r, em.g, em.b, u.type ?? 0],
    ...[u.scale ?? 1, u.turn ? 1 : 0, u.ratio ?? 1, 0],
    ...r,
  ];
}

/** Returns renderLayer(visibleLayers, width, height, samples) -> Float32Array (linear, alpha). */
export async function createTracer({ root, camera, sun, env, lights = [], images = [] }) {
  const { P, N, M, F, mats } = flatten(root);
  const count = M.length;
  const { nodes, order } = buildBvh(P, count);
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { powerPreference: "high-performance" });
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_float_blend");
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "?";

  const [tp, th] = pack(count * 3);
  const [tn] = pack(count * 3);
  for (let i = 0; i < count; i++) {
    const t = order[i];
    for (let k = 0; k < 3; k++) {
      const o = (i * 3 + k) * 4;
      for (let a = 0; a < 3; a++) {
        tp[o + a] = P[t * 9 + k * 3 + a];
        tn[o + a] = N[t * 9 + k * 3 + a];
      }
      tp[o + 3] = k === 0 ? M[t] : k === 1 ? F[t] : 0;
    }
  }
  const [bp, bh] = pack(nodes.length * 2);
  nodes.forEach((n, i) => {
    bp.set([n.box[0], n.box[1], n.box[2], n.count ? n.start : n.right], i * 8);
    bp.set([n.box[3], n.box[4], n.box[5], n.count], i * 8 + 4);
  });
  const mp = new Float32Array(5 * mats.length * 4);
  mats.forEach((m, i) => mp.set(materialRow(m), i * 20));

  const pr = program(gl, TRACE);
  gl.useProgram(pr);
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(pr, "p"));
  gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  const bind = (unit, name, tex) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u(name), unit);
  };
  gl.activeTexture(gl.TEXTURE7);
  const texes = [
    ["tTri", dataTexture(gl, tp, 4096, th)],
    ["tNrm", dataTexture(gl, tn, 4096, th)],
    ["tBvh", dataTexture(gl, bp, 4096, bh)],
    ["tMat", dataTexture(gl, mp, 5, mats.length)],
  ];
  texes.forEach(([n, t], i) => bind(i, n, t));
  for (let i = 0; i < 2; i++) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (images[i]) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[i]);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u("tImg" + i), 4 + i);
  }

  const pos = new Vector3(...camera.pos);
  const fwd = new Vector3(...camera.target).sub(pos);
  const focus = camera.focus ?? fwd.length();
  fwd.normalize();
  const right = fwd.clone().cross(new Vector3(0, 1, 0)).normalize();
  const up = right.clone().cross(fwd);
  gl.uniform3fv(u("uPos"), pos.toArray());
  gl.uniform3fv(u("uFwd"), fwd.toArray());
  gl.uniform3fv(u("uRight"), right.toArray());
  gl.uniform3fv(u("uUp"), up.toArray());
  gl.uniform1f(u("uTan"), Math.tan((camera.fov * Math.PI) / 360));
  gl.uniform1f(u("uFocus"), focus);
  gl.uniform2fv(u("uShift"), camera.shift ?? [0, 0]);
  gl.uniform3fv(u("uSunDir"), sun ? new Vector3(...sun.dir).normalize().toArray() : [0, 1, 0]);
  gl.uniform3fv(u("uSunCol"), sun ? sun.color : [0, 0, 0]);
  gl.uniform1f(u("uSunSize"), sun?.size ?? 0.03);
  gl.uniform3fv(u("uTop"), env.top);
  gl.uniform3fv(u("uHor"), env.horizon);
  gl.uniform3fv(u("uBot"), env.bottom);
  gl.uniform1i(u("uLights"), lights.length);
  if (lights.length) {
    gl.uniform4fv(u("uLp"), lights.flatMap((l) => [...l.at, l.radius ?? 0]));
    gl.uniform3fv(u("uLu"), lights.flatMap((l) => l.u ?? [1, 0, 0]));
    gl.uniform3fv(u("uLv"), lights.flatMap((l) => l.v ?? [0, 1, 0]));
    gl.uniform3fv(u("uLc"), lights.flatMap((l) => l.color));
  }

  async function renderLayer(visible, w, h, samples, aperture) {
    const mask = visible.reduce((a, l) => a | LAYERS[l], 0);
    canvas.width = w;
    canvas.height = h;
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.SCISSOR_TEST);
    gl.uniform2f(u("uRes"), w, h);
    gl.uniform1i(u("uVis"), mask);
    gl.uniform1i(u("uEnvSeen"), visible.includes("back") ? 1 : 0);
    gl.uniform1f(u("uAper"), aperture ?? camera.aperture ?? 0);
    const rows = Math.max(1, Math.ceil((w * h) / 350000));
    const px = new Uint8Array(4);
    for (let f = 0; f < samples; f++) {
      gl.uniform1i(u("uFrame"), f + 1);
      for (let r = 0; r < rows; r++) {
        const y0 = Math.floor((h * r) / rows);
        gl.scissor(0, y0, w, Math.floor((h * (r + 1)) / rows) - y0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.flush();
      }
      if (f % 4 === 3) {
        // Wait for the GPU so frames never pile up into a driver timeout.
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        while (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 1));
        gl.deleteSync(sync);
      }
    }
    void px;
    const out = new Float32Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, out);
    for (let i = 0; i < out.length; i++) out[i] /= samples;
    gl.deleteFramebuffer(fb);
    gl.deleteTexture(tex);
    return out;
  }
  return { renderLayer, info: `${gpu}, ${count} triangles, ${nodes.length} nodes` };
}
