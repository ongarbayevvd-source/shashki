// Ойыншының машинасы, салоны, жүргізушісі және ауа райы.
import * as T from 'three';
import { tt } from './i18n.js';
import { CARS, build, dent as bend, mend, paint, wheelOf } from './cars.js';
import { $, clamp, lerp, merge, box, tap, cyl, ball, loft, mat, scene, R, rearOnly, glowTex, FELT, RED, INK } from './world.js';

const P = Math.PI;
export const setPaint = c => paint.color.set(c);
const PLUM = '#6d2f52', SKIN = '#d9a07a', TEAL = '#24606a';

/* ---------- жүргізуші ---------- */
export function makeGuy() {
  const g = new T.Group(), add = (parent, parts, x = 0, y = 0, z = 0) => { const q = new T.Group(); q.position.set(x, y, z); q.add(new T.Mesh(merge(parts), mat)); parent.add(q); return q; };
  add(g, [[tap(.46, .62, .28, 1.1, 1), PLUM, 0, .32], [box(.08, .6, .3), FELT, 0, .32, 0], [box(.48, .08, .3), '#d8a23c', 0, .1], [cyl(.1, .13, .1, 8), RED, 0, .66]]);
  const head = add(g, [[ball(.17), SKIN, 0, .14], [tap(.3, .12, .3, .9, .9), INK, 0, .25, .03], [cyl(.165, .175, .11, 10), RED, 0, .31], [cyl(.178, .178, .035, 10), FELT, 0, .28], [box(.035, .04, .02), INK, .065, .16, -.16], [box(.035, .04, .02), INK, -.065, .16, -.16], [box(.05, .05, .05), SKIN, 0, .11, -.18], [box(.11, .02, .02), '#7a3b34', 0, .045, -.155]], 0, .7);
  const limb = (x, y, a, b, r, c1, c2, end) => { const up = add(g, [[cyl(r, r * .85, a, 7), c1, 0, -a / 2]], x, y), lo = add(up, [[cyl(r * .85, r * .7, b, 7), c2, 0, -b / 2], end], 0, -a); return { up, lo }; };
  const hand = [ball(.06), SKIN, 0, -.3], boot = [box(.12, .1, .26), INK, 0, -.42, -.06];
  return { g, head, aL: limb(-.29, .57, .29, .27, .075, PLUM, PLUM, hand), aR: limb(.29, .57, .29, .27, .075, PLUM, PLUM, hand), lL: limb(-.12, .02, .42, .4, .09, TEAL, TEAL, boot), lR: limb(.12, .02, .42, .4, .09, TEAL, TEAL, boot) };
}

/* ---------- сырты ---------- */
export const car = new T.Group(); car.rotation.order = 'YXZ'; scene.add(car);
export const rig = new T.Group(), shell = new T.Group(); rig.rotation.order = 'YXZ'; car.add(rig); rig.add(shell); let spec = CARS[0], body = null, hoods = [], wr = .34;
const rims = [], calG = merge([[box(.06, .16, .08), '#fff', 0, .02, .155]]), calM = new T.MeshLambertMaterial({ color: '#c9202c' });
const wheels = [[-.82, -1.35], [.82, -1.35], [-.82, 1.35], [.82, 1.35]].map(([x, z]) => { const a = new T.Group(), m = new T.Mesh(calG, mat), k = new T.Mesh(calG, calM); a.position.set(x, .34, z); k.position.x = x > 0 ? .1 : -.1; a.add(m, k); rig.add(a); return { a, m }; });
export const shade = new T.Mesh(new T.PlaneGeometry(2.1, 4.7), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); shade.rotation.x = -P / 2; shade.position.y = .07; car.add(shade);
export const brakeFx = new T.Mesh(box(1.56, .15, .06), new T.MeshBasicMaterial({ color: '#ff2a40' })); const brake2 = new T.Mesh(brakeFx.geometry, brakeFx.material); brakeFx.add(brake2); shell.add(brakeFx);
/* глушитель оты: жылдамдыққа қарай түсі, ұзындығы, саны бөлек */
const coneG = new T.ConeGeometry(.085, 1, 12, 1, true).rotateX(P / 2).translate(0, 0, .5), fm = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
export const flames = [-.5, .5].map(() => { const g = new T.Group(), o = new T.Mesh(coneG, fm('#ff8a2a', .75)), i = new T.Mesh(coneG, fm('#fff2c8', .9)), h = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff9a4a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); g.add(o, i, h); shell.add(g); return { g, o, i, h, t: 0, d: .1, len: 1, w: 1, a: '', b: '' }; });
const KINDS = [ // [км/сағ, ұзындығы, ені, ұзақтығы, сырты, іші, екі жақтан қатар шығу ықтималы]
  [0, .3, .8, .06, '#3f6dff', '#a9c4ff', .1], [80, .55, 1, .08, '#ff7a22', '#ffd68a', .3], [140, .85, 1.1, .1, '#ff5a14', '#ffe7a8', .5], [200, 1.25, 1.25, .12, '#ff8a1c', '#fff6d8', .75], [260, 1.7, 1.2, .15, '#8a5bff', '#ffd9a0', .9], [310, 2.1, 1.15, .17, '#4a7dff', '#f2f6ff', 1]];
let sideN = 0; export function flare(kmh, vol) {
  let k = 0; while (k < KINDS.length - 1 && kmh >= KINDS[k + 1][0]) k++; if (k && Math.random() < .22) k--; else if (k < 5 && Math.random() < .12) k++; const q = KINDS[k], two = Math.random() < q[6], s = sideN++ % 2, z = clamp(.55 + (vol || .5) * .6, .55, 1.35);
  flames.forEach((f, j) => { if (!two && j !== s) return; f.d = f.t = q[3] * (.7 + Math.random() * .7); f.len = q[1] * z * (.6 + Math.random() * .8); f.w = q[2] * (.75 + Math.random() * .55); f.a = q[4]; f.b = q[5]; });
}
export function burn(dt, turbo, kmh) {
  for (const f of flames) { f.t -= dt; const on = f.t > 0, k = on ? Math.sin(Math.min(1, f.t / f.d) * P * .5) : turbo, n = .8 + Math.random() * .4, len = on ? f.len * k * n : turbo * (.35 + kmh / 420) * n, w = on ? f.w * (.6 + .4 * k) : .6 + .25 * turbo; f.g.visible = on || turbo > .15; if (!f.g.visible) continue; f.o.scale.set(w, w, len); f.i.scale.set(w * .55, w * .55, len * .55); f.o.material.color.set(on ? f.a : kmh > 240 ? '#7a6bff' : '#4f8dff'); f.i.material.color.set(on ? f.b : '#d6ecff'); f.h.material.color.set(on ? f.a : '#4f8dff').multiplyScalar(on ? .8 * k : .35 * turbo); f.h.position.z = len * .18; f.h.scale.setScalar(.3 + len * .42); }
}
export const pipeAt = v => flames[sideN % 2].g.getWorldPosition(v);
export function setCar(i) { // сыртын, салон түсін, капотын ауыстырады; жүрісі өзгермейді
  i = CARS[i] ? i : 0; spec = CARS[i]; if (body) shell.remove(body); body = build(i); shell.add(body); wr = spec.r;
  if (!rims[i]) rims[i] = wheelOf(spec.rim); calM.color.set(spec.cal); wheels.forEach((w, j) => { w.m.geometry = rims[i]; w.a.position.set(j % 2 ? .82 : -.82, wr, spec.wz[j < 2 ? 0 : 1]); w.a.scale.set(1, wr / .34, wr / .34); });
  const [w, h, y, z, gap] = spec.tail; brakeFx.scale.set(gap ? w : w / 1.56, h / .15, 1); brakeFx.position.set(gap ? -gap : 0, y, z); brake2.visible = !!gap; if (gap) { brakeFx.scale.x = w / 1.56; brake2.position.x = gap * 2 / brakeFx.scale.x; }
  const ex = spec.ex[0]; flames.forEach((f, j) => { const side = spec.ex[2] < 1.5; f.g.position.set(ex[j ? ex.length - 1 : 0] + (side ? (j ? .04 : -.04) : 0), spec.ex[1], spec.ex[2] + .16); f.g.rotation.y = side ? (j ? .45 : -.45) : 0; }); seated.g.position.set(-.36, spec.seat[0], spec.seat[1]); seated.g.scale.setScalar(spec.low ? .68 : .75);
  hoods.forEach((q, j) => { q.visible = j === i; }); inMat.color.set(spec.tint); return spec;
}
export const dent = (p, k) => bend(body, p, k), repair = () => { mend(); crack(0); };
export const tone = () => spec.tone;
export const seated = makeGuy(); seated.g.scale.setScalar(.75); seated.g.position.set(-.36, .5, .42); shell.add(seated.g);
for (const l of [seated.lL, seated.lR]) { l.up.rotation.x = 1.35; l.lo.rotation.x = -.9; } for (const a of [seated.aL, seated.aR]) { a.up.rotation.x = .75; a.lo.rotation.x = .6; }
export const flyer = makeGuy(); flyer.g.scale.setScalar(1.15); flyer.g.visible = false; scene.add(flyer.g);
export const beam = new T.SpotLight('#fff0cf', 0, 170, .5, .7, 1); scene.add(beam, beam.target);

/* ---------- салон: бөлек сахна, әлемнің үстіне салынады ---------- */
export const inn = new T.Scene(), inCam = new T.PerspectiveCamera(68, 1, .02, 12);
export const inHemi = new T.HemisphereLight('#fff', '#555', 1.8), inDir = new T.DirectionalLight('#fff', 1.4); inDir.position.set(-1, 2, -1.5); inn.add(inHemi, inDir);
const D = '#4d4560', D2 = '#635a74', inMat = mat.clone();
hoods = CARS.map(c => { const g = new T.Group(), part = q => c.hood.filter(a => !!(a[5] && a[5].p) === q); for (const [l, m] of [[part(true), paint], [part(false), mat]]) if (l.length) g.add(new T.Mesh(merge(l), m)); g.visible = false; inn.add(g); return g; });
inn.add(new T.Mesh(merge([[loft([[-2.42, .55, .55, .68], [-2.3, .68, .55, .77], [-1.7, .76, .55, .86], [-.85, .77, .55, .9]]), '#fff'], [box(.07, .78, .09), '#fff', -.735, 1.17, -.6, { rx: .78 }], [box(.07, .78, .09), '#fff', .735, 1.17, -.6, { rx: .78 }], [box(.27, .17, .09), '#fff', -.98, 1.0, -.66, { ry: .28 }], [box(.12, .05, .06), '#fff', -.84, .94, -.66], [box(.27, .17, .09), '#fff', .7, 1.03, -1.12, { ry: -.42 }], [box(.05, .16, .05), '#fff', .7, .92, -1.14]]), paint));
inn.add(new T.Mesh(merge([
  [box(1.6, .5, .42), D, 0, .67, -.66], [tap(.52, .13, .3, .9, .7, -.03), D2, -.36, .95, -.56], [box(1.5, .035, .02), FELT, .0, .83, -.445], ...[-.02, .1, .22, .34, .46, .58].map(x => [cyl(.03, .03, .02, 4), RED, x, .83, -.435, { rx: P / 2 }]),
  [box(.34, .16, .03), INK, .12, .72, -.44], ...[.02, .12, .22].map(x => [cyl(.022, .022, .03, 8), FELT, x, .68, -.42, { rx: P / 2 }]),
  [box(.22, .36, 1.2), D2, -.02, .48, .12], [box(1.7, .06, 2), '#221f2a', 0, .28, .2], [box(.06, .66, 1.8), D, -.8, .62, .25], [box(.06, .66, 1.8), D, .8, .62, .25], [box(.09, .05, 1.8), PLUM, -.78, .95, .25], [box(.09, .05, 1.8), PLUM, .78, .95, .25],
  [box(1.5, .05, 1.3), '#cfc5b4', 0, 1.465, .33], [box(1.46, .06, .08), D, 0, 1.43, -.32],
  [cyl(.085, .075, .5, 8), TEAL, -.47, .56, .2, { rx: P / 2 - .1 }], [cyl(.085, .075, .5, 8), TEAL, -.25, .56, .2, { rx: P / 2 - .1 }], [box(.5, .6, .12), PLUM, .38, .75, .6]
]), inMat));
const col = new T.Group(), wheel = new T.Group(); col.position.set(-.36, .785, -.22); col.rotation.x = -.35; col.add(wheel); inn.add(col);
wheel.add(new T.Mesh(merge([[new T.TorusGeometry(.18, .017, 7, 26), '#241f2b'], [box(.33, .03, .02), '#b9a98f'], [box(.03, .17, .02), '#b9a98f', 0, -.085], [cyl(.05, .05, .03, 8), RED, 0, 0, .005, { rx: P / 2 }], [cyl(.025, .025, .04, 4), FELT, 0, 0, .008, { rx: P / 2 }]]), mat));
const stick = new T.Group(); stick.position.set(-.02, .66, -.24); stick.add(new T.Mesh(merge([[cyl(.012, .016, .2, 6), '#b9b4aa', 0, .1], [ball(.034), '#d8a23c', 0, .21]]), mat)); inn.add(stick);
const sleeve = new T.MeshLambertMaterial({ color: PLUM }), skin = new T.MeshLambertMaterial({ color: SKIN }), felt = new T.MeshLambertMaterial({ color: FELT });
const arm = x => { const a = { e: new T.Vector3(x, .62, .2), h: new T.Vector3(), up: new T.Mesh(cyl(.042, .065, 1, 8), sleeve), cuff: new T.Mesh(cyl(.046, .046, .04, 8), felt), hand: new T.Mesh(ball(.043), skin) }; inn.add(a.up, a.cuff, a.hand); return a; };
const aL = arm(-.66), aR = arm(-.1), Y = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3();
function pose(a, to) { a.h.copy(to); v1.subVectors(to, a.e); const n = v1.length(); v1.normalize(); a.up.position.copy(a.e).addScaledVector(v1, n / 2); a.up.scale.y = n; a.up.quaternion.setFromUnitVectors(Y, v1); a.cuff.position.copy(a.e).addScaledVector(v1, n - .05); a.cuff.quaternion.copy(a.up.quaternion); a.hand.position.copy(to); }
/* аспаптар */
const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const cc = cv.getContext('2d', { willReadFrequently: true }), gTex = new T.CanvasTexture(cv); gTex.colorSpace = T.SRGBColorSpace; gTex.generateMipmaps = false; gTex.minFilter = T.LinearFilter; cc.scale(2, 2);
const dash = new T.Mesh(new T.PlaneGeometry(.4, .156), new T.MeshBasicMaterial({ map: gTex })); dash.position.set(-.36, .965, -.395); dash.rotation.x = -.2; inn.add(dash);
function gauges(kmh, rpm, gear, vm, tb) {
  cc.fillStyle = '#10262b'; cc.fillRect(0, 0, 512, 200); cc.textAlign = 'center'; cc.textBaseline = 'middle';
  const dial = (x, f, n, label, red) => { const a = k => P * (.8 + 1.4 * k); cc.lineCap = 'round'; cc.lineWidth = 12; cc.strokeStyle = '#2f5a60'; cc.beginPath(); cc.arc(x, 112, 78, a(0), a(1)); cc.stroke(); cc.strokeStyle = f > red ? '#ff5468' : '#8dfbe6'; cc.beginPath(); cc.arc(x, 112, 78, a(0), a(clamp(f, .01, 1))); cc.stroke(); cc.fillStyle = '#f7ecdb'; cc.font = '800 46px Segoe UI,Roboto,sans-serif'; cc.fillText(n, x, 108); cc.font = '600 20px Segoe UI,Roboto,sans-serif'; cc.fillText(label, x, 150); };
  dial(105, rpm / 7600, (rpm / 1000).toFixed(1), tt('айн ×1000'), .86); dial(407, kmh / (420 * vm), Math.round(kmh), tt('км/сағ'), 2); cc.fillStyle = '#ffc94d'; cc.font = '900 76px Segoe UI,Roboto,sans-serif'; cc.fillText(gear, 256, 62); cc.fillStyle = '#2f5a60'; cc.fillRect(216, 112, 80, 12); cc.fillStyle = '#ff9a3c'; cc.fillRect(216, 112, 80 * tb, 12); cc.fillStyle = '#f7ecdb'; cc.font = '600 18px Segoe UI,Roboto,sans-serif'; cc.fillText(tt('турбо'), 256, 142); gTex.needsUpdate = true;
}
/* айна */
export const rt = new T.WebGLRenderTarget(640, 192, { samples: 2, type: T.HalfFloatType }), rear = new T.PerspectiveCamera(17, 320 / 96, .5, 2400); rt.texture.wrapS = T.RepeatWrapping; rt.texture.repeat.x = -1;
const mir = new T.Group(); mir.position.set(.02, 1.335, -.4); mir.rotation.y = -.35; inn.add(mir); mir.add(new T.Mesh(box(.27, .09, .02), new T.MeshLambertMaterial({ color: '#241f2b' })));
const glass = new T.Mesh(new T.PlaneGeometry(.25, .074), new T.MeshBasicMaterial({ map: rt.texture })); glass.position.z = .012; mir.add(glass);
const wipers = [-.5, .1].map(x => { const q = new T.Group(); q.position.set(x, .945, -.84); q.rotation.order = 'XYZ'; q.rotation.x = .72; q.add(new T.Mesh(box(.5, .014, .012), new T.MeshBasicMaterial({ color: '#15151b' }))); q.children[0].position.x = .25; inn.add(q); return q; });
const cracks = [[-.12, 1.24], [.3, 1.18], [-.5, 1.3]].map(([x, y], n) => { // соққыдан шыны жарылады
  const p = [], rnd = i => { const q = Math.sin(i * 91.7 + n * 37) * 4375.5; return q - Math.floor(q); };
  for (let i = 0; i < 11; i++) { let a = i / 11 * P * 2 + rnd(i) * .4, r = 0, X = 0, Z = 0; for (let k = 0; k < 4; k++) { r += .015 + rnd(i * 9 + k) * .045; a += (rnd(i * 5 + k) - .5) * .35; const nx = Math.cos(a) * r, nz = Math.sin(a) * r; p.push(X, Z, 0, nx, nz, 0); X = nx; Z = nz; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f3fbff', transparent: true, opacity: .75 })); m.layers.set(1); m.position.set(x, y, -.6 + (y - 1.17)); m.rotation.x = .78; m.visible = false; inn.add(m); return m;
});
export const dim = k => { smoke.material.color.set('#e8e8ec').multiplyScalar(k); fall.material.userData.k = k; };
export const crack = n => cracks.forEach((m, i) => m.visible = i < n);
/* дөңгелек түтіні */
const SM = 36, smoke = new T.InstancedMesh(ball(.5), new T.MeshBasicMaterial({ color: '#e8e8ec', transparent: true, opacity: .22, depthWrite: false }), SM), puffs = Array.from({ length: SM }, () => ({ t: 0, p: new T.Vector3() })), so = new T.Object3D(); smoke.frustumCulled = false; scene.add(smoke); let si = 0;
export function tyres(dt, on) { if (on) for (const x of [-.82, .82]) { const q = puffs[si++ % SM]; q.t = .7; q.p.set(x + (Math.random() - .5) * .2, .2, 1.4).applyQuaternion(car.quaternion).add(car.position); } puffs.forEach((q, i) => { q.t -= dt; q.p.y += dt * .9; so.position.copy(q.p); so.scale.setScalar(q.t > 0 ? (.75 - q.t) * 3.4 + .2 : 0); so.updateMatrix(); smoke.setMatrixAt(i, so.matrix); }); smoke.instanceMatrix.needsUpdate = true; }
let odd = 0; const GATE = [0, [-1, -1], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 1]], kn = [0, 0];
const sideRT = [-1, 1].map(() => { const r = new T.WebGLRenderTarget(400, 250, { samples: 2, type: T.HalfFloatType }); r.texture.wrapS = T.RepeatWrapping; r.texture.repeat.x = -1; return r; }), sideCam = new T.PerspectiveCamera(27, 1.6, .5, 2400);
const sideG = [[-.98, 1.0, -.66, .28], [.7, 1.03, -1.12, -.42]].map(([x, y, z, r], i) => { const q = new T.Mesh(new T.PlaneGeometry(.235, .14), new T.MeshBasicMaterial({ map: sideRT[i].texture })); q.position.set(x + Math.sin(r) * .05, y, z + Math.cos(r) * .05); q.rotation.y = r; inn.add(q); return q; });
const over = new T.Scene(), oCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2), oq = [-1, 1].map((x, i) => { const g = new T.Group(); g.add(new T.Mesh(new T.PlaneGeometry(.5, .31), new T.MeshBasicMaterial({ color: '#15242a' }))); const m = new T.Mesh(new T.PlaneGeometry(.47, .28), new T.MeshBasicMaterial({ map: sideRT[i].texture })); m.position.z = .1; g.add(m); over.add(g); return g; });
export function overlay(aspect) { oCam.left = -aspect; oCam.right = aspect; oCam.position.z = 1; oCam.updateProjectionMatrix(); const k = aspect * 1.12; oq.forEach((g, i) => { g.scale.setScalar(k); g.position.set((i ? 1 : -1) * (aspect - .27 * k), .3, 0); }); R.render(over, oCam); }
/* сырттан қарағанда экранның жоғарғы айнасы: орнын #mf элементі береді */
const topS = new T.Scene(), topQ = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: rt.texture })); topS.add(topQ);
export function topMirror(b, w, h) { const a = w / h; oCam.left = -a; oCam.right = a; oCam.position.z = 1; oCam.updateProjectionMatrix(); topQ.scale.set((b.width - 4) / h * 2, (b.height - 4) / h * 2, 1); topQ.position.set((b.left + b.width / 2) / h * 2 - a, 1 - (b.top + b.height / 2) / h * 2, 0); R.render(topS, oCam); }
shell.traverse(q => { if (q.isMesh && !q.material.transparent) q.castShadow = true; }); for (const w of wheels) w.m.castShadow = true; flyer.g.traverse(q => { q.castShadow = true; });
let gn = 0, odd2 = 0; export const lean = { v: 0 };
export function mirrors(n, all) { // 0: өшірулі, 1: ортаңғы, 2: үшеуі; кадр сайын біреуі ғана жаңарады
  glass.material.color.set(n ? '#fff' : '#4a6470'); for (const q of sideG) q.material.color.set(n === 2 ? '#fff' : '#4a6470'); if (!n || (lean.v && !all && odd2++ % 2)) return; const vis = car.visible; car.visible = false; rearOnly(true); for (const w of n === 1 ? [0] : all ? [0, 1, 2] : [[0, 1, 0, 2][odd++ % 4]]) {
  let cm = rear;
  if (w) { cm = sideCam; cm.position.set(w === 1 ? -1.05 : 1.05, 1.1, .2); tq.setFromEuler(te.set(-.02, P + (w === 1 ? -.13 : .13), 0)); } else { cm.position.set(0, 1.5, 2.4); tq.copy(flip); }
  cm.position.applyQuaternion(car.quaternion).add(car.position); cm.quaternion.copy(car.quaternion).multiply(tq); R.setRenderTarget(w ? sideRT[w - 1] : rt); R.clear(); R.render(scene, cm); } R.setRenderTarget(null); rearOnly(false); car.visible = vis;
}
const tq = new T.Quaternion(), te = new T.Euler();
const flip = new T.Quaternion().setFromEuler(new T.Euler(.0, P, 0));
export function cabin(dt, q) { // q: steer, shift(0..1), gear, kmh, rpm, wet, clock, tall, vl
  wheel.rotation.z = -q.steer * 1.1; col.updateMatrixWorld(true);
  const g = GATE[q.gear] || [0, 0], mid = q.shift > .3 && q.shift < .45 ? 0 : 1; if (q.shift === 0 || q.shift > .3) { kn[0] = lerp(kn[0], g[0], Math.min(1, dt * 16)); kn[1] = lerp(kn[1], g[1] * mid, Math.min(1, dt * 22)); }
  stick.rotation.set(kn[1] * .24, 0, -kn[0] * .2); stick.updateMatrixWorld(true);
  pose(aL, v2.set(-.178, .03, .02).applyMatrix4(wheel.matrixWorld)); const reach = q.shift ? Math.sin(Math.min(1, q.shift) * P) ** .5 : 0;
  const rim = new T.Vector3(.178, .03, .02).applyMatrix4(wheel.matrixWorld); v2.set(0, .235, .01).applyMatrix4(stick.matrixWorld); pose(aR, rim.lerp(v2, clamp(reach * 1.15, 0, 1)));
  mir.position.x = q.tall ? -.3 : -.04; mir.position.y = q.tall ? 1.3 : 1.335; mir.rotation.y = q.tall ? -.15 : -.35;
  const w = q.wet ? .5 - .5 * Math.cos(q.clock * 5) : 0; wipers.forEach(a => a.rotation.z = w * 1.9);
  (gn++ % 3 || gauges(q.kmh, q.rpm, q.gear, q.vm, q.turbo));
}
export function drive(dt, v, steer) { for (const [i, w] of wheels.entries()) { w.m.rotation.x -= v * dt / wr; if (i < 2) w.a.rotation.y = -steer * .35; } }

/* ---------- қар мен жаңбыр ---------- */
const N = 700, fp = new Float32Array(N * 6), seeds = Array.from({ length: N }, () => [Math.random() * 50 - 25, Math.random() * 22 - 8, Math.random() * -70]);
const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const fall = new T.LineSegments(fg, new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .7 })); fall.frustumCulled = false; scene.add(fall);
export function weather(dt, kind, v, at) {
  fall.visible = kind !== 'none'; if (!fall.visible) return; const snow = kind === 'snow', f = snow ? 5 : 24, k = snow ? .009 : .016; fall.material.color.set(snow ? '#ffffff' : '#b9d6ea').multiplyScalar(fall.material.userData.k || 1); fall.material.opacity = snow ? .85 : .5; fall.position.copy(at);
  seeds.forEach((p, i) => { p[1] -= f * dt; p[2] += v * dt; if (p[1] < -8) p[1] += 22; if (p[2] > 2) { p[2] -= 72; p[0] = Math.random() * 50 - 25; } const j = i * 6; fp[j] = p[0]; fp[j + 1] = p[1]; fp[j + 2] = p[2]; fp[j + 3] = p[0] + (snow ? .05 : 0); fp[j + 4] = p[1] + f * k + .04; fp[j + 5] = p[2] - v * k - .03; });
  fg.attributes.position.needsUpdate = true;
}
