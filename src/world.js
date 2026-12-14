import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- трассалар ---------- */
export const ROUTES = [
  { name: 'Жусан жазығы', note: 'Кең дала, сирек көш', len: 4500, two: 0, top: '#5a6fb0', low: '#f3c9b8', sun: '#fff1df', sx: -.25, sy: .2, ga: '#8fa08a', gb: '#b5a6b8', road: '#4b4660', line: '#f7e6dc', hill: 16, deco: ['bush', 'bush', 'rock', 'balbal'] },
  { name: 'Тұзды көл', note: 'Қызғылт су, ақ кристалдар', len: 5200, two: 0, top: '#2f8f9d', low: '#ffe3e6', sun: '#ffffff', sx: .3, sy: .34, ga: '#f0a9b5', gb: '#fff3f0', road: '#3c5a66', line: '#ffffff', hill: 3, deco: ['crystal', 'crystal', 'crystal', 'bush'] },
  { name: 'Алмалы баурай', note: 'Қарсы ағын бар', len: 5800, two: 1, top: '#3f7fc4', low: '#d9f0dc', sun: '#fffbe0', sx: .1, sy: .45, ga: '#4f9a54', gb: '#86b94f', road: '#46505c', line: '#f4fbe9', hill: 30, deco: ['apple', 'apple', 'poplar', 'rock'] },
  { name: 'Тас орман', note: 'Тас мұнаралар, тығыз көш', len: 6400, two: 1, top: '#7a3b5e', low: '#ff9f7a', sun: '#ffe0c2', sx: -.1, sy: .12, ga: '#b4503f', gb: '#7d3550', road: '#3d2b40', line: '#ffd8c4', hill: 58, deco: ['pillar', 'pillar', 'balbal', 'bush'] },
  { name: 'Шұғыла асуы', note: 'Түн, ең жоғары жылдамдық', len: 7200, two: 1, top: '#0a1233', low: '#1f5d6b', sun: '#d8fff2', sx: .2, sy: .5, ga: '#24406b', gb: '#5d7fae', road: '#1b2140', line: '#8ff5dc', hill: 44, deco: ['poplar', 'crystal', 'lamp', 'lamp'], night: 1 },
  { name: 'Аязды жота', note: 'Қыс, жол тайғақ', len: 6000, two: 1, top: '#4f7fb8', low: '#e6eff7', sun: '#ffffff', sx: -.3, sy: .3, ga: '#eef4fa', gb: '#c3d5e6', road: '#58677a', line: '#ffffff', hill: 40, deco: ['poplar', 'poplar', 'rock', 'balbal'], season: 'winter' },
  { name: 'Үлкен қала', note: 'Көшелер, парктер, көпірлер', len: 6200, two: 0, top: '#3f83c6', low: '#f0e2d2', sun: '#fff6dc', sx: .28, sy: .36, ga: '#8f9a88', gb: '#a3a79c', road: '#454a55', line: '#f6f3ea', hill: 0, deco: [], city: 1 },
  { name: 'Теңіз жағасы', note: 'Жартас, толқын, пальмалар', len: 5600, two: 1, top: '#1f7fb8', low: '#ffe9cf', sun: '#fff3d0', sx: -.34, sy: .26, ga: '#c9b184', gb: '#8fa65a', road: '#4a4f5b', line: '#fff7e6', hill: 34, deco: ['palm', 'palm', 'bush', 'rock'], sea: 1 }
];
export const HALF = 11.6, LANES = [-9, -5.4, -1.8, 1.8, 5.4, 9], STEP = 8;
const ROWS = 150, BACK = 24;
export const cx = s => 62 * Math.sin(s / 430) + 11 * Math.sin(s / 170 + 1), dcx = s => 62 / 430 * Math.cos(s / 430) + 11 / 170 * Math.cos(s / 170 + 1);
export const cy = s => 13 * Math.sin(s / 300) + 5 * Math.sin(s / 127), dcy = s => 13 / 300 * Math.cos(s / 300) + 5 / 127 * Math.cos(s / 127);

/* ---------- сахна ---------- */
export const R = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.toneMapping = T.NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(65, 1, .3, 2400);
scene.fog = new T.Fog('#fff', 90, 880);
export const hemi = new T.HemisphereLight('#fff', '#777', 2), dir = new T.DirectionalLight('#fff', 2.2);
scene.add(hemi, dir, dir.target);
dir.castShadow = true; dir.shadow.mapSize.set(2048, 2048); Object.assign(dir.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 320 }); dir.shadow.bias = -.0004; dir.shadow.normalBias = .06; dir.shadow.radius = 3;
const cloudT = (() => { // қайталанатын жұмсақ шу, әр пиксельде есептелмейді
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), v = new Float32Array(n * n); let a = .5;
  for (const p of [8, 16, 32, 64]) { const g = Float32Array.from({ length: p * p }, () => Math.random()), z = n / p, f = q => q * q * (3 - 2 * q); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = Math.floor(i / z), Y = Math.floor(j / z), u = f(i / z - X), w = f(j / z - Y), e = (X + 1) % p, h = (Y + 1) % p; v[j * n + i] += a * ((g[Y * p + X] * (1 - u) + g[Y * p + e] * u) * (1 - w) + (g[h * p + X] * (1 - u) + g[h * p + e] * u) * w); } a *= .5; }
  for (let i = 0; i < n * n; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v[i] * 255; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
})();
export const skyU = { cl: { value: cloudT }, top: { value: new T.Color() }, low: { value: new T.Color() }, sun: { value: new T.Color() }, sd: { value: new T.Vector3() }, t: { value: 0 }, night: { value: 0 } };
export const sky = new T.Mesh(new T.SphereGeometry(2000, 32, 20), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D cl;uniform vec3 top,low,sun,sd;uniform float t,night;varying vec3 d;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*nz(p);p=p*2.03+17.;a*=.5;}return s;}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(low,top,1.-exp(-y*3.));
  float a=acos(clamp(dot(n,normalize(sd)),-1.,1.)),r=mix(.05,.03,night),k=mix(1.,.3,night);
  c+=sun*k*(.16*exp(-a*4.)+.22*exp(-a*15.));c=mix(c,sun,smoothstep(r+.008,r-.004,a)*mix(.9,.75,night));
  if(y>.005){float f=texture2D(cl,(n.xz/(n.y+.2)*1.5+vec2(t*.004,0.))/8.).r;float m=smoothstep(.46,.8,f)*smoothstep(.0,.2,y);c=mix(c,mix(low,vec3(1.),.45)*(1.12-.25*f),m*mix(.6,.06,night));}
  if(night>.5){vec2 g=n.xz/(n.y+.35)*34.,id=floor(g);float q=h(id);if(q>.86){vec2 o=vec2(h(id+3.),h(id+7.))*.5+.25;c+=smoothstep(.09,.0,length(fract(g)-o))*.55*(q-.8)*5.*smoothstep(.05,.25,y);}
   for(int i=0;i<2;i++){float f=float(i);float m=.3+f*.16+.05*sin(n.x*4.+t*.12+f*2.);float b=smoothstep(.0,.07,n.y-m)*smoothstep(.3,.03,n.y-m);c+=b*mix(vec3(.08,.55,.4),vec3(.35,.18,.5),f)*(.13+.07*nz(vec2(n.x*7.+t*.1,f)));}}
  c+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` }));
sky.frustumCulled = false; sky.renderOrder = 10; scene.add(sky);

/* жұмсақ жарық дағы */
const gc = document.createElement('canvas'); gc.width = gc.height = 64; { const x = gc.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 12; i++) { const k = Math.round(255 * (1 - i / 12) ** 2.6); g.addColorStop(i / 12, `rgb(${k},${k},${k})`); } x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
export const glowTex = new T.CanvasTexture(gc);

/* ---------- модельдер ---------- */
const hs={h:0,s:0,l:0},calm=(c,k)=>{c.getHSL(hs);return c.setHSL(hs.h,hs.s*k,hs.l);};
export function merge(parts) {
  const P = [], N = [], C = [], col = new T.Color(), nm = new T.Matrix3(), v = new T.Vector3();
  for (const [src, color, x = 0, y = 0, z = 0, o = {}] of parts) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(...(o.s || [1, 1, 1])));
    const g = src.index ? src.toNonIndexed() : src.clone(); if (src.userData.flat) g.computeVertexNormals(); nm.getNormalMatrix(m);
    const a = g.attributes.position, b = g.attributes.normal; calm(col.set(color),.8); if (o.e) col.multiplyScalar(o.e);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); }
  }
  const g = new T.BufferGeometry(); for (const [k, q] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T.Float32BufferAttribute(q, 3)); return g;
}
/* жұмыр пішіндер */
let Q = 3; // егжей деңгейі: 3 жақын, 1 алыс
export const box = (a, b, c) => { const m = Math.min(a, b, c); return m < .14 || Q < 3 ? new T.BoxGeometry(a, b, c) : new RoundedBoxGeometry(a, b, c, Math.max(a, b, c) < .6 ? 1 : 2, Math.min(.12, m * .28)); };
export const tap = (w, h, l, tw, tl, sh = 0) => { const g = box(w, h, l), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = clamp(p.getY(i) / h + .5, 0, 1); p.setX(i, p.getX(i) * lerp(1, tw, u)); p.setZ(i, p.getZ(i) * lerp(1, tl, u) + sh * u); } const q = g.index ? g.toNonIndexed() : g; if (Math.min(w, h, l) < .14 || Q < 3) q.computeVertexNormals(); return q; };
export const cyl = (a, b, h, n = 18) => { const g = new T.CylinderGeometry(a, b, h, n <= 4 ? n : Q < 3 ? 7 : Math.max(n, 18)); g.userData.flat = n <= 4; return g; };
export const cone = (r, h, n = 16) => { const g = new T.ConeGeometry(r, h, n <= 6 ? n : Q < 3 ? 7 : Math.max(n, 16)); g.userData.flat = n <= 6; return g; };
export const ball = (r, q = 3) => new T.IcosahedronGeometry(r, Q < 3 ? 1 : Math.max(1, q === 0 ? 2 : q));
const bend = (g, f) => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
const blob = (r, amp = .12, sd = 1) => bend(new T.IcosahedronGeometry(r, Q), v => v.multiplyScalar(1 + amp * (Math.sin(v.x * 3.1 / r + sd) + Math.sin(v.y * 3.7 / r + sd * 2) + Math.sin(v.z * 3.3 / r + sd * 3)) / 1.6));
const column = (a, b, h, sd) => bend(new T.CylinderGeometry(a, b, h, Q < 3 ? 9 : 22, Q < 3 ? 4 : 9), v => { const k = 1 + .09 * Math.sin(v.y * 1.7 + sd) + .06 * Math.sin(v.y * 4.1 + sd * 2) + .07 * Math.sin(Math.atan2(v.z, v.x) * 3 + sd); v.x *= k; v.z *= k; });
/* қималар арқылы тегіс кузов: [z, жарты ен, төменгі y, жоғарғы y] */
export function loft(st, tp = 0, n = 20, m = 18, p = 3.6) {
  if (Q < 3) { n = 10; m = 8; }
  const cat = (a, b, c, e, f) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))), P = [], I = [], L = st.length, at = i => st[clamp(i, 0, L - 1)], sp = (x, k) => Math.sign(x) * Math.abs(x) ** k;
  for (let r = 0; r <= m; r++) { const k = r / m * (L - 1), i = Math.min(Math.floor(k), L - 2), f = k - i, [z, hw, y0, y1] = st[0].map((_, c) => cat(at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c], f)); for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, u = sp(Math.sin(a), 2 / p); P.push(hw * sp(Math.cos(a), 2 / p) * (1 - tp * Math.max(0, u)), (y0 + y1) / 2 + (y1 - y0) / 2 * u, z); } }
  for (let r = 0; r < m; r++) for (let j = 0; j < n; j++) { const a = r * n + j, b = r * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, e] of [[0, 0], [m, 1]]) { const q = P.length / 3, b = at(e ? L - 1 : 0); P.push(0, (b[2] + b[3]) / 2, b[0]); for (let j = 0; j < n; j++) { const a = r * n + j, c = r * n + (j + 1) % n; e ? I.push(q, a, c) : I.push(q, c, a); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const bodyOf = (l, up = 0) => loft([[-.5, .7, .4, .66], [-.487, .82, .31, .75 + up * .6], [-.42, .9, .26, .84 + up], [-.2, .92, .24, .92 + up], [0, .92, .24, .95 + up], [.3, .92, .24, .96 + up], [.42, .91, .27, .95 + up], [.487, .85, .33, .9 + up], [.5, .74, .42, .82 + up]].map(a => [a[0] * l, a[1], a[2], a[3]]));
export const mat = new T.MeshLambertMaterial({ vertexColors: true }), carMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .12 });
export const GLOW = '#8dfbe6', FELT = '#f5ead8', RED = '#b8324a';
export const INK = '#1c2a3a', LAY = { rx: Math.PI / 2 };

const decos = () => ({
  bush: merge([[blob(1.1, .14, 1), '#7f8f86', 0, .6], [blob(.8, .14, 2), '#a39cb0', 1, .5, .4], [blob(.6, .14, 3), '#93a58d', -.9, .4, .3]]),
  rock: merge([[blob(1.7, .2, 4), '#8a8593', 0, .6, 0, { s: [1.2, .75, 1] }], [blob(1, .2, 5), '#98929f', 1.7, .35, .5], [blob(.6, .2, 6), '#7d7886', -1.5, .25, .8]]),
  balbal: merge([[box(1.5, 3.4, .9), '#8b8794', 0, 1.7], [blob(.85, .06, 2), '#9c98a6', 0, 4], [box(1.1, .25, 1.1), '#6d6977', 0, 2.3, .1]]),
  crystal: merge([[cone(1, 5, 6), '#f2fbfc', 0, 2.2, 0, { rz: .15 }], [cone(.8, 3.4, 6), '#f6d3da', 1.2, 1.5, .3, { rz: -.4 }], [cone(.6, 2.6, 6), '#d5eef0', -1.1, 1.1, .2, { rz: .5 }]]),
  apple: merge([[cyl(.2, .36, 2.6), '#6b4a3c', 0, 1.3], [blob(1.75, .12, 1), '#3f8048', .1, 3.9], [blob(1.35, .13, 3), '#4b8f50', 1.1, 3.3, .5], [blob(1.3, .13, 5), '#38733f', -1.1, 3.4, -.3], ...[[1.5, 3.2, 1.7], [-1, 3.9, 1.5], [.2, 2.8, 1.5], [-2, 3.1, .5], [2.1, 4, 0]].map(q => [ball(.17, 1), '#cf3b4e', ...q])]),
  poplar: merge([[cyl(.18, .28, 2), '#5c4a4a', 0, 1], [blob(1.5, .1, 2), '#2f7058', 0, 5, 0, { s: [.85, 2.5, .85] }], [blob(1.1, .1, 4), '#3b8468', .1, 7.8, .1, { s: [.8, 2.4, .8] }]]),
  pillar: merge([[column(2.2, 3.6, 9, 1), '#a5503f', 0, 4.5], [column(2.9, 2.2, 3, 2), '#bf6a4e', 0, 10], [column(1.7, 2.8, 4.4, 3), '#94463f', .3, 13], [column(1.3, 2.1, 5, 4), '#b05c48', 4, 2.4, 1]]),
  palm: merge([[column(.2, .34, 7, 1), '#8a6a4c', 0, 3.5], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [loft([[0, .12, -.05, .05], [1.3, .42, .28, .36], [2.6, .34, .05, .12], [3.6, .06, -.75, -.7]], 0, 8, 7, 2), i % 2 ? '#4f8f46' : '#3f7d42', 0, 7, 0, { ry: i * .785 + .2, rx: i % 2 ? -.12 : .12 }]), [ball(.4, 1), '#6b4a2e', 0, 6.9]]),
  tree: merge([[cyl(.13, .2, 2.6), '#5d4838', 0, 1.3], [blob(1.5, .12, 2), '#4a8a4c', 0, 3.9, 0, { s: [1, 1.15, 1] }], [blob(1, .13, 4), '#5c9c56', .7, 3.4, .4], [blob(1, .13, 6), '#417d47', -.6, 3.5, -.4]]),
  lamp: merge([[cyl(.12, .2, 6), INK, 0, 3], [ball(.7), GLOW, 0, 6.5, 0, { e: 2.2 }], [cyl(.85, .5, .25), INK, 0, 5.8]])
});
const GLASS = '#26384a', TYRE = '#17181d', WH = { rz: Math.PI / 2 };
const wheels = (x, zs, r = .33) => zs.flatMap(z => [-x, x].flatMap(q => [[cyl(r + .06, r + .06, .03), '#101318', q + Math.sign(q) * .1, r + .02, z, WH], [cyl(r, r, .24), TYRE, q + Math.sign(q) * .01, r, z, WH], [cyl(r * .62, r * .62, .27), '#b4b8bf', q + Math.sign(q) * .01, r, z, WH], [cyl(r * .2, r * .2, .29), '#4c525a', q + Math.sign(q) * .01, r, z, WH]]));
const lamps = (x, y, l) => [-x, x].flatMap(q => [[box(.36, .14, .08), '#fff1d0', q, y, -l / 2 - .01, { e: 1.1 }], [box(.36, .14, .08), '#a5121e', q, y + .04, l / 2 + .01]]);
const car5 = (l, h, cab, sh) => merge([[bodyOf(l), '#ffffff'], [loft([[-.5, .74, .84, .95], [-.36, .78, .84, 1 + h * .55], [-.2, .79, .84, .98 + h], [.18, .79, .84, 1 + h], [.36, .77, .84, 1 + h * .72], [.5, .72, .84, .98]].map(a => [a[0] * cab + sh, a[1], a[2], a[3]]), .17), GLASS],
  [loft([[-.27, .5, .9 + h, .955 + h], [-.2, .62, .9 + h, 1 + h], [0, .65, .9 + h, 1.025 + h], [.2, .63, .9 + h, 1.01 + h], [.3, .52, .86 + h, .96 + h]].map(a => [a[0] * cab + sh, a[1], a[2], a[3]]), .06, 16, 12), '#ffffff'], ...[-1, 1].map(x => [box(.05, h * .95, .09), '#ffffff', x * .745, .96 + h / 2, sh, { rz: x * .2 }]),
  [box(1, .14, .05), '#20262e', 0, .58, -l / 2 - .0], [box(.46, .12, .05), '#e9e6dc', 0, .5, l / 2 + .02], [box(.46, .12, .05), '#e9e6dc', 0, .44, -l / 2 - .01], ...[-1, 1].map(x => [box(.2, .14, .15), '#2a323c', x * .98, 1.02, sh - cab * .34]), ...wheels(.82, [-l * .31, l * .31]), ...lamps(.6, .72, l)]);
const PAINT = ['#e0574a', '#3f7fb0', '#f2efe6', '#5f9e78', '#8d6bb0', '#39424f', '#d8a23c'];
const vehs = () => [ // w: ені, l: ұзындығы, p: кездесу жиілігі
  { w: 1.9, l: 4.4, p: .28, tint: PAINT, g: car5(4.4, .5, 2.4, .25) },
  { w: 1.9, l: 3.7, p: .16, tint: PAINT, g: car5(3.7, .58, 2.3, .35) },
  { w: 1.95, l: 4.8, p: .13, tint: PAINT, g: car5(4.8, .72, 3.3, .5) },
  { w: 2.2, l: 5.8, p: .11, tint: ['#ffffff', '#cfe0ea', '#f1d9b0'], g: merge([[box(2.1, 1.75, 4.2), '#ffffff', 0, 1.5, .8], [tap(2.06, 1.3, 1.6, .9, .55, .35), '#ffffff', 0, 1.25, -2.05], [tap(1.9, .62, 1.45, .92, .6, .3), GLASS, 0, 1.55, -2.12], [box(2.14, .3, 4.24), '#2d7f86', 0, 1.3, .8], [box(2.12, .2, 5.8), '#33404d', 0, .55], ...wheels(.95, [-1.9, 1.8], .38), ...lamps(.75, .8, 5.8)]) },
  { w: 2.5, l: 10.5, p: .07, tint: ['#f2efe6', '#9fc6c4', '#e7b7a2'], g: merge([[box(2.5, 2.3, 10.5), '#ffffff', 0, 1.75], [box(2.54, .75, 9.2), GLASS, 0, 2.2, .4], [box(2.2, 1.1, .1), GLASS, 0, 2.05, -5.24], [box(2.2, .6, .1), GLASS, 0, 2.3, 5.24], [box(2.56, .22, 10.5), RED, 0, 1.45], [box(2, .2, 6), '#d8d2c4', 0, 3, .6], ...wheels(1.12, [-3.4, 3], .48), ...lamps(.9, .9, 10.5)]) },
  { w: 2.5, l: 12.5, p: .07, tint: ['#ffffff', '#cfdcf2', '#ffd9c4'], g: merge([[box(2.5, 2.7, 8.6), '#ffffff', 0, 2.35, 1.9], [box(2.54, .4, 8.64), '#2d8f8a', 0, 2.9, 1.9], [box(2.54, .4, 8.64), '#d98e4a', 0, 2, 1.9], [tap(2.4, 2.1, 2.3, .95, .85, .1), '#e9e2d4', 0, 1.75, -4.9], [tap(2.2, .8, .3, .95, .6, .15), GLASS, 0, 2.2, -6.02], [box(2.2, .4, 12.4), '#2c333d', 0, .75], ...wheels(1.12, [-5, -2.2, 3.6, 4.8], .5), ...lamps(.95, .85, 12.5)]) },
  { w: 2, l: 4.7, p: .1, tint: PAINT, g: merge([[loft([[-2.35, .8, .5, .9], [-2.28, .92, .42, 1.02], [-1.4, .96, .4, 1.1], [0, .97, .4, 1.12], [1.9, .96, .4, 1.12], [2.28, .9, .44, 1.06], [2.35, .8, .52, .96]], 0, 20, 18, 5), '#ffffff'], [tap(1.72, .62, 3.2, .86, .84, .05), GLASS, 0, 1.4, .5], [tap(1.5, .1, 2.5, .95, .95), '#ffffff', 0, 1.74, .55], ...[-1, 1].flatMap(x => [[box(.05, .6, .1), '#ffffff', x * .8, 1.42, .5, { rz: x * .19 }], [box(.05, .06, 2.4), '#20262e', x * .62, 1.82, .55], [box(.2, .16, .14), '#2a323c', x * 1.02, 1.16, -.55]]), [box(1.2, .24, .06), '#20262e', 0, .78, -2.34], [box(1.96, .1, 3), '#20262e', 0, .46], ...wheels(.86, [-1.45, 1.45], .39), ...lamps(.68, .88, 4.7)]) },
  { w: 2, l: 5.4, p: .07, tint: ['#f2efe6', '#39424f', '#b0493a', '#3f7fb0', '#8f9a86'], g: merge([[loft([[-2.7, .82, .5, .94], [-2.62, .94, .42, 1.06], [-1.7, .97, .42, 1.14], [-.6, .97, .42, 1.14], [.6, .97, .42, 1.12], [2.62, .95, .46, 1.1], [2.7, .88, .52, 1.04]], 0, 20, 18, 5), '#ffffff'], [tap(1.72, .62, 2, .86, .72, .05), GLASS, 0, 1.42, -.15], [tap(1.5, .1, 1.36, .95, .95), '#ffffff', 0, 1.76, -.1], [box(1.6, .06, 1.7), '#20262e', 0, 1.12, 1.75], [box(1.3, .26, .06), '#20262e', 0, .8, -2.69], [box(1.96, .1, 3.6), '#20262e', 0, .48], ...[-1, 1].map(x => [box(.2, .16, .14), '#2a323c', x * 1.02, 1.18, -.9]), ...wheels(.86, [-1.75, 1.65], .4), ...lamps(.7, .88, 5.4)]) }
];
export const DECO = decos(); export const VEH = vehs(); Q = 1; const DECOF = decos(), VEHF = vehs(); Q = 3;
/* айнаға тек артта тұрғандары салынады: даналар s бойынша өсу ретімен жиналады */
export const rears = []; const mark = q => { q.userData.back = q.count; };
export function rearOnly(on) { for (const q of rears) { if (on) { q.userData.full = q.count; q.count = Math.min(q.count, q.userData.back ?? q.count); } else q.count = q.userData.full; } for (const [q, n] of [[land, LATS.length], [road, 2]]) q.geometry.setDrawRange(0, on ? (BACK + 2) * (n - 1) * 6 : Infinity); }
export const inst = (g, n, m = mat) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; scene.add(q); rears.push(q); return q; };
export const decoM = {}, decoF = {}; for (const k in DECO) { decoM[k] = inst(DECO[k], 120); decoF[k] = inst(DECOF[k], 260); }
for (const k in decoM) decoM[k].castShadow = true; VEH.forEach((v, i) => { v.f = inst(VEHF[i].g, 60, carMat); v.m = inst(v.g, 60, carMat); v.m.castShadow = true; });

const postM = inst(merge([[box(.13, 1.05, .13), '#f4f1ea', 0, .52], [box(.15, .2, .15), RED, 0, .82], [box(.09, .09, .17), '#ffb347', 0, .82, 0, { e: 2 }]]), 120);
/* көше шамдары */
const lampM = inst(merge([[cyl(.09, .16, 8.4, 6), '#59626d', 0, 4.2], [box(3.4, .12, .14), '#59626d', -1.6, 8.35], [box(1, .16, .36), '#3b434d', -3.1, 8.3]]), 50);
const bulbM = inst(box(.8, .06, .28), 50, new T.MeshBasicMaterial({ color: '#ffd48a' })), addM = { map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false };
const haloM = inst(new T.PlaneGeometry(4.6, 4.6), 50, new T.MeshBasicMaterial({ ...addM, color: '#c98a3c', side: T.DoubleSide })), poolM = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), 50, new T.MeshBasicMaterial({ ...addM, color: '#7d5a2c' }));
lampM.castShadow = true;
export const gate = new T.Mesh(merge([[box(1.6, 12, 1.6), RED, -14, 6], [box(1.6, 12, 1.6), RED, 14, 6], [box(31, 2.4, 1.8), FELT, 0, 12.5], ...[-12, -8, -4, 0, 4, 8, 12].map(x => [cone(1, 1.8, 4), '#18a5a0', x, 10.5, 0, { rx: Math.PI }])]), mat); gate.rotation.order = 'YXZ'; scene.add(gate);

/* ---------- жер мен жол ---------- */
const LATS = [-480, -330, -230, -165, -120, -88, -64, -46, -32, -22, -13.5, 13.5, 22, 32, 46, 64, 88, 120, 165, 230, 330, 480], RX = [-12.1, 12.1];
export let route = ROUTES[0];
export const tun = { a: 1e9, b: 1e9 }, inTun = s => s > tun.a - 5 && s < tun.b + 5, RIVER = 1536, hooks = []; // туннель аралығы, қаладағы өзен қадамы
export const wet0 = s => ((s % RIVER) + RIVER) % RIVER, onRiver = s => route.city && wet0(s) > 884 && wet0(s) < 956, redo = () => { lastRow = null; }, SEA = -23;
const pave = new T.Color('#8d8a86'), cliff = new T.Color('#7c6552'), ca = new T.Color(), cb = new T.Color(), tc = new T.Color();
const nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), q = f => f * f * (3 - 2 * f), u = q(x - i), v = q(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
function ground(s, l) { const e = Math.abs(l) - 13.5; if (e <= 0) return cy(s) - .25; if (route.city) return cy(s) - .25 - (onRiver(s) ? 8 : 0); if (route.sea && l < 0) { const k = clamp((e - 5) / 34, 0, 1); return lerp(cy(s) - .25, SEA - 5, k * k * (3 - 2 * k)) + (e > 5 ? (nz(s / 21, l / 13) - .5) * 5 * (1 - k * .6) : 0); } const k = Math.min(1, e / 95), f = k * k * (3 - 2 * k); return cy(s) - .25 + route.hill * f * (.15 + .9 * nz(s / 130, l / 80 + 9) + .25 * nz(s / 47, l / 36)) * (1 + Math.min(e, 300) / 420); }
export function heightAt(s, lat) { let i = 0; while (i < LATS.length - 2 && LATS[i + 1] < lat) i++; const t = (lat - LATS[i]) / (LATS[i + 1] - LATS[i]), a = Math.floor(s / STEP) * STEP, u = (s - a) / STEP; return lerp(lerp(ground(a, LATS[i]), ground(a, LATS[i + 1]), t), lerp(ground(a + STEP, LATS[i]), ground(a + STEP, LATS[i + 1]), t), u); }
/* текстуралар: төмен контраст, mipmap және анизотропия, сондықтан алыста жыпылықтамайды */
const tex = (n, sharp) => { const c = document.createElement('canvas'); c.width = c.height = n; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(sharp ? 8 : 4, R.capabilities.getMaxAnisotropy()); return { c, t, x: c.getContext('2d') }; };
const roadT = tex(1024, 1), soil = tex(512);
function grain(q, amp, blurs) { const n = q.c.width, small = document.createElement('canvas'); for (const [z, a] of blurs) { small.width = small.height = z; const sx = small.getContext('2d'), im = sx.createImageData(z, z); for (let i = 0; i < z * z; i++) { const v = Math.random() < .5 ? 0 : 255; im.data.set([v, v, v, Math.random() * 255 * a * amp], i * 4); } sx.putImageData(im, 0, 0); q.x.imageSmoothingEnabled = true; q.x.drawImage(small, 0, 0, n, n); } }
soil.x.fillStyle = '#e6e6e6'; soil.x.fillRect(0, 0, 512, 512); grain(soil, 1, [[24, .09], [90, .08], [256, .05]]);
let roadGrain = null;
function paintRoad() {
  if (!roadGrain) { const c = document.createElement('canvas'); c.width = c.height = 1024; roadGrain = c; grain({ c, x: c.getContext('2d') }, 1, [[40, .035], [512, .035]]); }
  const { x, t } = roadT, n = 1024, m = n / 24.2, X = l => (l + 12.1) * m; x.globalAlpha = 1; x.fillStyle = route.road; x.fillRect(0, 0, n, n); x.drawImage(roadGrain, 0, 0);
  for (const l of LANES) for (const e of [-.8, .8]) { const g = x.createLinearGradient(X(l + e - .5), 0, X(l + e + .5), 0); g.addColorStop(0, '#0000'); g.addColorStop(.5, '#0000001c'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(X(l + e - .5), 0, m, n); }
  x.fillStyle = route.line; x.globalAlpha = .88; for (const l of [-11.45, 11.45]) x.fillRect(X(l) - m * .1, 0, m * .2, n);
  for (let i = 0; i < 5; i++) { const l = (LANES[i] + LANES[i + 1]) / 2; if (i === 2 && route.two) { x.fillRect(X(l - .2) - m * .08, 0, m * .16, n); x.fillRect(X(l + .2) - m * .08, 0, m * .16, n); } else x.fillRect(X(l) - m * .08, n * .3, m * .16, n * .34); }
  x.globalAlpha = 1; t.needsUpdate = true;
}
/* теңіз: камерамен бірге жүретін тегіс бет */
export const sea = new T.Mesh(new T.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1b6f86', roughness: .16, metalness: .25 })); sea.position.y = SEA; sea.visible = false; scene.add(sea);
const landMat = new T.MeshLambertMaterial({ vertexColors: true, map: soil.t }), roadMat = new T.MeshLambertMaterial({ map: roadT.t }), wetMat = new T.MeshStandardMaterial({ roughness: .34, map: roadT.t });
export const warm = rt => { // барлық шейдерді алдын ала дайындау: карта ауысқанда кідіріс болмасын
  const was = []; scene.traverse(q => { if (q.isLight) return; was.push([q, q.visible, q.frustumCulled]); q.visible = true; q.frustumCulled = false; }); const sz = R.getSize(new T.Vector2()), lm = cam.layers.mask; cam.layers.enableAll(); R.setViewport(0, 0, 2, 2);
  for (const m of [wetMat, roadMat]) { road.material = m; R.render(scene, cam); R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); } cam.layers.mask = lm; R.setViewport(0, 0, sz.x, sz.y); for (const [q, v, f] of was) { q.visible = v; q.frustumCulled = f; }
};
export const wetRoad = k => { road.material = k ? wetMat : roadMat; };
const strip = (cols, m) => { const g = new T.BufferGeometry(), n = cols * ROWS, I = []; for (const [k, z] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * z), z)); for (let r = 0; r < ROWS - 1; r++) for (let i = 0; i < cols - 1; i++) { const a = r * cols + i; I.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols); } g.setIndex(I); const q = new T.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; scene.add(q); return q; };
const land = strip(LATS.length, landMat), road = strip(2, roadMat);
export const o = new T.Object3D(); o.rotation.order = 'YXZ';
export function place(ob, s, lat, h) { ob.position.set(cx(s) + lat, cy(s) + h, -s); ob.rotation.set(Math.atan(dcy(s)), -Math.atan(dcx(s)), 0); }
let lastRow = null;
function rows(mesh, X, Y, from, row) { // тек жаңа қатарлар есептеледі
  const g = mesh.geometry.attributes, n = X.length;
  if (from > 0) for (const k in g) { const a = g[k]; a.array.copyWithin(0, (ROWS - from) * n * a.itemSize); }
  for (let r = from; r < ROWS; r++) { const s = (row - BACK + r) * STEP; for (let i = 0; i < n; i++) { const q = r * n + i, l = X[i]; g.position.setXYZ(q, cx(s) + l, Y(s, l), -s); g.uv.setXY(q, n > 2 ? l / 15 : i, n > 2 ? (s % 4800) / 15 : (s % 4800) / 16);
    const nx = -(Y(s, l + 3) - Y(s, l - 3)) / 6, nzz = (Y(s + 3, l) - Y(s - 3, l)) / 6, h = Math.hypot(nx, 1, nzz); g.normal.setXYZ(q, n > 2 ? nx / h : 0, n > 2 ? 1 / h : 1, n > 2 ? nzz / h : 0);
    tc.copy(ca).lerp(cb, clamp(nz(s / 75, l / 55) * .9 + .25 * nz(s / 22, l / 18) - .08, 0, 1)); if (route.city && Math.abs(l) < 23) tc.copy(pave); else if (route.sea && l < -14 && l > -70) tc.lerp(cliff, .75); g.color.setXYZ(q, tc.r, tc.g, tc.b); } }
  for (const k in g) g[k].needsUpdate = true;
}
export function buildWorld(row) {
  if (row === lastRow) return; const dr = lastRow === null ? ROWS : row - lastRow, from = dr > 0 && dr < ROWS && Math.floor(row * STEP / 4800) === Math.floor(lastRow * STEP / 4800) ? ROWS - dr : 0; lastRow = row;
  rows(land, LATS, ground, from, row); rows(road, RX, s => cy(s), from, row); const s0 = (row - BACK) * STEP; let n = 0;
  n = 0; for (let i = Math.floor(s0 / 25); i * 25 < s0 + 700; i++) for (const q of [-1, 1]) if (n < 120 && !inTun(i * 25)) { if (i * 25 < s0 + BACK * STEP + 14) postM.userData.back = n + 1; place(o, i * 25, q * 12.7, -.1); o.scale.setScalar(1); o.updateMatrix(); postM.setMatrixAt(n++, o.matrix); }
  postM.count = n; postM.instanceMatrix.needsUpdate = true;
  n = 0; for (let i = Math.floor(s0 / 48); i * 48 < s0 + 860 && n < 50; i++) { const side = i % 2 ? 1 : -1, at = i * 48; if (inTun(at)) continue; if (at < s0 + BACK * STEP + 14) for (const q of [lampM, bulbM, haloM, poolM]) q.userData.back = n + 1;
    place(o, at, side * 13.4, -.2); if (side < 0) o.rotation.y += Math.PI; o.scale.setScalar(1); o.updateMatrix(); lampM.setMatrixAt(n, o.matrix);
    place(o, at, side * 10.3, 7.98); o.updateMatrix(); bulbM.setMatrixAt(n, o.matrix); haloM.setMatrixAt(n, o.matrix); place(o, at, side * 6.6, .085); o.scale.set(20, 1, 30); o.updateMatrix(); poolM.setMatrixAt(n++, o.matrix); }
  for (const q of [lampM, bulbM, haloM, poolM]) { q.count = n; q.instanceMatrix.needsUpdate = true; } bulbM.visible = haloM.visible = poolM.visible = !!route.night; o.scale.setScalar(1);
  for (const k in decoM) decoM[k].count = decoF[k].count = 0;
  for (const f of hooks) f(s0); let cut = false; if (route.deco.length) for (let i = Math.floor(s0 / 7); i * 7 < s0 + 890; i++) for (const side of [-1, 1]) {
    if (!cut && i * 7 > s0 + BACK * STEP + 14) { cut = true; for (const k in decoM) { mark(decoM[k]); mark(decoF[k]); } }
    const far = i * 7 > s0 + BACK * STEP + 120 || i * 7 < s0 + BACK * STEP - 30, m = (far ? decoF : decoM)[route.deco[Math.floor(hash(i, side + 3) * route.deco.length)]]; if (hash(i, side * 7) < .3 || m.count > (far ? 258 : 118)) continue; if (route.sea && side < 0) continue;
    const s = i * 7, lat = side * (19 + Math.pow(hash(i, side + 9), 2) * 110); o.position.set(cx(s) + lat, heightAt(s, lat) - .3, -s); o.rotation.set(0, hash(i, 5) * 6.3, 0); o.scale.setScalar(.8 + hash(i, 6) * .8); o.updateMatrix(); m.setMatrixAt(m.count++, o.matrix);
  }
  for (const k in decoM) decoM[k].instanceMatrix.needsUpdate = decoF[k].instanceMatrix.needsUpdate = true;
}
const TIMES = {
  day: { top: '#3b86cf', low: '#dcecf2', sun: '#fffdf0', sx: .3, sy: .5, night: 0 },
  dusk: { top: '#584377', low: '#ffb08c', sun: '#fff0d4', sx: -.15, sy: .14, night: 0 },
  night: { top: '#070c26', low: '#1d3954', sun: '#e8f4ff', sx: .25, sy: .48, night: 1 }
};
const SEASONS = { summer: { ga: '#5fa04e', gb: '#9bb852' }, autumn: { ga: '#c98236', gb: '#a5583a' }, winter: { ga: '#eef4fa', gb: '#c3d5e6', line: '#ffffff' } };
let worn = '';
function dress(season) { if (worn === season) return; worn = season; // қыста қар басады, күзде жапырақ сарғаяды
  for (const D of [decoM, decoF]) for (const k in D) {
    const g = D[k].geometry, c = g.attributes.color, n = g.attributes.normal; g.userData.o = g.userData.o || c.array.slice(); const q = g.userData.o;
    for (let i = 0; i < c.count; i++) { let r = q[i * 3], e = q[i * 3 + 1], b = q[i * 3 + 2]; const leaf = e > r * 1.2 && e >= b && r < .9; if (season === 'winter' && k !== 'lamp' && n.getY(i) > .2) r = e = b = .92; else if (season === 'autumn' && leaf) { r = e * 2.6; b = e * .12; e *= 1.05; } c.setXYZ(i, r, e, b); } c.needsUpdate = true;
  }
}
const pm = new T.PMREMGenerator(R), skyS = new T.Scene(); skyS.add(new T.Mesh(sky.geometry, sky.material)); let env = null;
export function setRoute(i, season, time, glow = 1, two) {
  route = Object.assign({ season: 'own' }, ROUTES[i]); if (season && season !== 'own') Object.assign(route, SEASONS[season], { season }); if (time && time !== 'own') Object.assign(route, TIMES[time]); route.two = two; const N = route.night; pave.set(route.season === 'winter' ? '#dfe5ea' : '#8d8a86'); sea.visible = !!route.sea; sea.material.color.set(N ? '#0b2233' : '#1b6f86');
  calm(ca.set(route.ga),.58); calm(cb.set(route.gb),.58); dress(route.season); paintRoad();
  skyU.top.value.set(route.top); skyU.low.value.set(route.low); skyU.sun.value.set(route.sun); skyU.sd.value.set(route.sx, route.sy, -1); skyU.night.value = N ? 1 : 0;
  if (N) { skyU.top.value.multiplyScalar(.4 * glow); skyU.low.value.multiplyScalar(.3 * glow); } scene.fog.color.copy(skyU.low.value);
  hemi.color.set(N ? '#8fb0d8' : '#ffffff').lerp(tc.set(route.low), N ? 0 : .5); hemi.groundColor.set(N ? '#2c3c5c' : route.gb); lit.h = N ? .3 * glow : 1.75; dir.color.set(route.sun); lit.d = N ? .12 * glow : 2.1; lit.e = N ? .6 : .4; inside(lit.k);
  if (env) env.dispose(); env = pm.fromScene(skyS, .02, .1, 3000); scene.environment = env.texture; lastRow = null;
}
/* туннель ішінде күн сөнеді: k 0 … 1 */
const lit = { h: 1, d: 1, e: 1, k: 0 }; export function inside(k) { lit.k = k; hemi.intensity = lerp(lit.h, Math.min(lit.h, .42), k); dir.intensity = lit.d * (1 - .97 * k); scene.environmentIntensity = lit.e * (1 - .55 * k); }
/* салон алдымен салынады: depthRange арқылы оның артындағы әлем боялмайды */
export const split = { on: false }; { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)); const q = new T.Mesh(g, new T.MeshBasicMaterial()); q.frustumCulled = false; q.renderOrder = -10; q.onBeforeRender = () => { if (split.on) R.getContext().depthRange(.02, 1); }; scene.add(q); }
/* көлеңке торы пиксельге байланады, сондықтан дірілдемейді */
const lx = new T.Vector3(), ly = new T.Vector3(), lz = new T.Vector3(), ctr = new T.Vector3();
export function sunAt(p) { lz.set(route.sx * 100 - 45, 90, 32).normalize(); lx.set(0, 1, 0).cross(lz).normalize(); ly.copy(lz).cross(lx); const u = 124 / 2048 * 4, a = Math.round(p.dot(lx) / u) * u, b = Math.round(p.dot(ly) / u) * u; ctr.copy(lx).multiplyScalar(a).addScaledVector(ly, b).addScaledVector(lz, p.dot(lz)); dir.target.position.copy(ctr); dir.position.copy(ctr).addScaledVector(lz, 150); }

