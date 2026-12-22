/*
 * No pow() with a base that can be negative, not even by a rounding hair: GLSL leaves it undefined, many GPUs return
 * NaN, and bloom spreads one NaN pixel over the whole screen as solid black (seen on a real laptop; software WebGL
 * hides it). Squares use sq(); other bases go through max(0., …).
 */
const SQ = /* glsl */ `float sq(float x){ return x * x; }`

/** GLSL for the Genesis scene. MAX is the longest chain the uniform arrays hold (genesis + projects + next). */
export const MAX = 16

const HASH = /* glsl */ `
  ${SQ}
  float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    float n = dot(i, vec3(1., 57., 113.));
    return mix(mix(mix(h11(n), h11(n + 1.), f.x), mix(h11(n + 57.), h11(n + 58.), f.x), f.y),
               mix(mix(h11(n + 113.), h11(n + 114.), f.x), mix(h11(n + 170.), h11(n + 171.), f.x), f.y), f.z);
  }`

/**
 * Sky, baked once into a texture: near-black, a warm horizon where the chain goes, a cold one opposite. Below the
 * horizon it holds its own reflection, so sky and ground are one gradient; when the floor mesh added that reflection
 * itself, the far edge of the mesh drew a line across the picture.
 */
export const skyFrag = /* glsl */ `
  varying vec2 vUv; uniform vec3 uWarm, uCold;
  ${HASH}
  float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + 7.; a *= .5; } return s; }
  void main(){
    float az = (vUv.x - .5) * 6.28318, el = (vUv.y - .5) * 3.14159;
    vec3 d = vec3(cos(el) * sin(az), sin(el), -cos(el) * cos(az));
    float up = sqrt(d.y * d.y + .0016) - .04; // |height|, rounded at the horizon so it has no crease
    d.y = up;
    float down = smoothstep(0., .55, -el);
    vec3 col = mix(vec3(.0052, .0058, .0082), vec3(.0022, .0024, .0032), smoothstep(0., .7, up));
    float toW = max(dot(normalize(d.xz), normalize(vec2(.918, -.396))), 0.);
    float toC = max(dot(normalize(d.xz), normalize(vec2(-.8, .6))), 0.);
    float band = exp(-up * 9.), tall = exp(-up * 3.2);
    float neb = fbm(d * vec3(3.2, 5.5, 3.2) + 3.);
    col += uWarm * (pow(toW, 14.) * band * .1 + pow(toW, 6.) * tall * .012 * smoothstep(.3, .75, neb) * 2.);
    col += uCold * (pow(toC, 5.) * band * .05 + pow(toC, 3.) * tall * .014 * smoothstep(.35, .8, neb) * 2.);
    col += uCold * .012 * smoothstep(.5, .85, fbm(d * 5. + 11.)) * tall;
    col *= 1. - .85 * down;
    gl_FragColor = vec4(col, 1.);
  }`
export const quadVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`

/** The ledger sheet the chain stands on: hairline grid, light pools, and glossy reflections of every lit block. */
export const floorVert = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
export const floorFrag = /* glsl */ `
  varying vec3 vW; uniform float uFloorY, uAlpha, uRipple, uRippleA; uniform vec3 uAcc; uniform int uN;
  uniform vec4 uL[${MAX + 1}]; uniform vec3 uC[${MAX + 1}];
  ${HASH}
  float grid(vec2 p, float w){ vec2 g = abs(fract(p - .5) - .5) / fwidth(p); return 1. - min(min(g.x, g.y) / w, 1.); }
  void main(){
    vec3 V = vW - cameraPosition; float dist = length(V); vec3 d = V / dist;
    float fres = mix(.1, .85, pow(max(1. - abs(d.y), 0.), 4.));
    // a brushed surface: the reflection breaks up a little instead of being a perfect mirror
    float rough = vnoise(vec3(vW.x * 2.2, vW.z * 2.2, 0.)) - .5;
    vec3 rd = normalize(d + vec3(rough * .035, 0., rough * .035));
    vec3 pool = vec3(0.), refl = vec3(0.);
    for (int i = 0; i < ${MAX + 1}; i++){
      if (i >= uN) break;
      vec4 L = uL[i];
      if (L.w < .003) continue;
      vec2 q = vW.xz - L.xz; float r2 = dot(q, q);
      pool += uC[i] * L.w * exp(-r2 * .55);
      vec3 M = vec3(L.x, 2. * uFloorY - L.y, L.z) - cameraPosition;
      float t = dot(M, rd); float m2 = max(dot(M, M) - t * t, 0.);
      refl += uC[i] * L.w * (exp(-m2 * 7.) * 1.5 + exp(-m2 * 1.1) * .22);
    }
    float fade = exp(-dist * .052) * uAlpha;
    float g = grid(vW.xz / 1.1, 1.1) * .5 + grid(vW.xz / 5.5, 1.3) * .7;
    float rr = length(vW.xz); float ring = exp(-sq((rr - uRipple) * 1.6)) * uRippleA;
    vec3 lum = pool + uAcc * ring * 1.6;
    vec3 col = vec3(.55, .56, .62) * g * .05 + g * lum * .85 + pool * .1 + refl * fres * .8 + uAcc * ring * .16;
    gl_FragColor = vec4(col * fade, 1.);
  }`

/** Hex digits flowing into the genesis block. Small ones are dots, near ones are readable digits. */
export const streamVert = /* glsl */ `
  attribute float aStream, aT0, aSp, aR, aPh, aTw, aSize;
  uniform float uProg, uTime, uSpread, uPx, uTurb, uCalm; uniform vec3 uMouse, uEnd, uA[3], uB[3], uCc[3], uLane[3];
  varying vec3 vC; varying float vA; varying float vG; varying float vD;
  vec3 bez(vec3 a, vec3 b, vec3 c, vec3 d, float t){ float u = 1. - t; return u*u*u*a + 3.*u*u*t*b + 3.*u*t*t*c + t*t*t*d; }
  void main(){
    int s = int(aStream + .5);
    float t = fract(aT0 + uProg * aSp);
    vec3 p = bez(uA[s], uB[s], uCc[s], uEnd, t);
    float k = 1. - t;
    float rad = aR * uSpread * pow(max(k, 0.), .8);
    float a = aPh + t * aTw + uTime * .3;
    p.y += cos(a) * rad; p.z += sin(a) * rad;
    p += vec3(sin(p.y * .35 + uTime * .9 + aPh), cos(p.z * .3 + uTime * .7), sin(p.x * .25 + uTime * .6 + aPh)) * .35 * k * uTurb;
    vec3 dm = p - uMouse; float dl = length(dm);
    p += dm / (dl + 1e-3) * smoothstep(2.6, 0., dl) * .9 * k;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    float px = aSize * uPx * (30. / -mv.z);
    gl_PointSize = clamp(px, 1.2, 22. * uPx);
    vD = smoothstep(5. * uPx, 8. * uPx, gl_PointSize);
    vG = floor(h(aPh * 91.7 + floor(uTime * (1.5 + aSp * 2.) + aPh)) * 16.);
    // digits very close to the camera would cover the page: fade them, and stay quiet behind the headline
    float near = smoothstep(1.5, 5., -mv.z);
    float x = gl_Position.x / gl_Position.w;
    float quiet = mix(1., .22 + .78 * smoothstep(-.75, .12, x), uCalm);
    vA = smoothstep(0., .08, t) * (1. - smoothstep(.9, .985, t)) * near * quiet * mix(1., .62, vD);
    vC = uLane[s] * (.55 + h(aPh * 13.) * .7) * (1. + smoothstep(.75, 1., t) * 1.6);
  }`.replace('void main(){', 'float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }\n  void main(){')
export const streamFrag = /* glsl */ `
  uniform float uAlpha; uniform sampler2D uAtlas; varying vec3 vC; varying float vA, vG, vD;
  void main(){
    float r = length(gl_PointCoord - .5); float dot_ = smoothstep(.5, .1, r);
    vec2 cell = vec2(mod(vG, 4.), floor(vG / 4.));
    float gl = texture2D(uAtlas, (cell + gl_PointCoord) / 4.).r;
    gl_FragColor = vec4(vC, mix(dot_, gl, vD) * vA * uAlpha);
  }`

/** Links: three strands, one per lane, twisted between two blocks, with pulses travelling down the chain. */
export const linkVert = /* glsl */ `
  attribute vec2 aInst; uniform vec3 uP[${MAX}]; uniform float uDraw[${MAX}]; uniform float uTime, uRad; uniform vec3 uLane[3];
  varying float vT, vDraw, vI; varying vec3 vC, vN, vV;
  void main(){
    int i = int(aInst.x + .5); int s = int(aInst.y + .5);
    vec3 A = uP[i], B = uP[i + 1]; float t = position.y + .5;
    vec3 dir = normalize(B - A); vec3 side = normalize(cross(vec3(0., 1., 0.), dir)); vec3 up = cross(dir, side);
    float an = float(s) * 2.0944 + t * 9.4 + uTime * .5; float env = pow(max(sin(3.14159 * clamp((t - .2) / .6, 0., 1.)), 0.), .55);
    vec3 c = mix(A, B, t) + (side * cos(an) + up * sin(an)) * uRad * env;
    vec3 n = side * position.x + up * position.z;
    vec3 w = c + n * .021;
    vT = t; vDraw = uDraw[i]; vI = aInst.x; vC = uLane[s]; vN = normalize(n); vV = normalize(cameraPosition - w);
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
  }`
export const linkFrag = /* glsl */ `
  varying float vT, vDraw, vI; varying vec3 vC, vN, vV; uniform float uTime, uPulse;
  void main(){
    // a link runs from surface to surface, not from centre to centre, so it never crosses a block's label
    float t = (vT - .2) / .6;
    if (t < 0. || t > vDraw) discard;
    float p = fract(t * .5 + vI * .5 - uTime * .22); float pulse = exp(-p * 9.) * uPulse;
    float head = exp(-abs(t - vDraw) * 14.) * step(vDraw, .995);
    float f = .45 + .55 * max(dot(vN, vV), 0.);
    gl_FragColor = vec4(vC * f * (.6 + pulse * 3. + head * 4.), 1.);
  }`

/** The energy inside a block, seen through the seams between its slabs. */
export const coreVert = /* glsl */ `varying vec3 vP, vN, vV; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`
export const coreFrag = /* glsl */ `
  varying vec3 vP, vN, vV; uniform vec3 uCol; uniform float uI, uTime, uOpen;
  ${HASH}
  void main(){
    float n = vnoise(vP * 5. + vec3(0., -uTime * .7, uTime * .3)) * .65 + vnoise(vP * 13. - uTime) * .35;
    vec3 e = abs(vP) / .5; float edge = max(max(min(e.x, e.y), min(e.y, e.z)), min(e.x, e.z));
    float rim = smoothstep(.8, 1., edge);
    float body = mix(1., .3 + n * n * 1.6 + rim * 1.6, uOpen);
    gl_FragColor = vec4(uCol * uI * body + vec3(1., .9, .8) * uI * pow(max(n, 0.), 6.) * uOpen, 1.);
  }`

/** A project's own screenshot, projected above its block and assembled from hash cells. */
export const holoVert = /* glsl */ `varying vec2 vUv; uniform float uBend; void main(){ vUv = uv; vec3 p = position; p.z += (p.x * p.x) * uBend; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`
export const holoFrag = /* glsl */ `
  varying vec2 vUv; uniform sampler2D uMap; uniform float uReveal, uTime, uAspect, uHas; uniform vec3 uTint;
  ${HASH}
  void main(){
    vec2 cells = vec2(floor(30. * min(uAspect, 2.)), 30.); vec2 c = floor(vUv * cells);
    float order = (c.y / cells.y) * .62 + h21(c) * .38;
    float k = uReveal * 1.12 - order;
    if (k < 0. || uHas < .5) discard;
    float fresh = exp(-k * 16.) * step(uReveal, .999);
    vec2 px = vec2(fwidth(vUv.x), fwidth(vUv.y)); vec2 b = min(vUv, 1. - vUv) / px;
    float border = 1. - smoothstep(1., 2.2, min(b.x, b.y));
    vec3 img = texture2D(uMap, vUv, -.7).rgb;
    img = min(img * 1.2, vec3(.96)); // just under the glow threshold: white areas of a screenshot must not bloom
    float sweep = exp(-sq((vUv.y - fract(uTime * .12) * 1.4 + .2) * 22.)) * .025;
    vec3 col = mix(img, uTint * 1.7, clamp(fresh, 0., 1.)) + uTint * (border * .9 + sweep);
    gl_FragColor = vec4(col, smoothstep(0., .02, k));
  }`

/** Light: the projector cone under a hologram and the pillar that marks a mined block. */
export const beamVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
export const coneFrag = /* glsl */ `
  varying vec2 vUv; uniform vec3 uTint; uniform float uA; ${SQ}
  void main(){ float down = clamp(1. - vUv.y, 0., 1.); float w = mix(.16, 1., vUv.y); float x = abs(vUv.x - .5) * 2. / w; float a = (1. - smoothstep(.75, 1., x)) * pow(down, 1.6) * .5 + exp(-sq((x - .97) * 26.)) * down * .5; gl_FragColor = vec4(uTint * a * uA, 1.); }`
export const pillarFrag = /* glsl */ `
  varying vec2 vUv; uniform vec3 uTint; uniform float uA;
  void main(){ float x = abs(vUv.x - .5) * 2.; float a = exp(-x * x * 420.) * 1.6 + exp(-x * x * 26.) * .16; gl_FragColor = vec4(uTint * a * pow(clamp(1. - vUv.y, 0., 1.), 2.2) * smoothstep(0., .03, vUv.y) * uA, 1.); }`
