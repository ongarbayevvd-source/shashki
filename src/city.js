// Қала картасы (ғимараттар, көшелер, парктер, көпірлер) және карта ауысатын туннель.
import * as T from 'three';
import { clamp, hash, cx, cy, dcx, R, scene, route, o, place, inst, merge, box, tap, cyl, ball, loft, mat, rears, decoM, VEH, hooks, tun, inTun, onRiver, wet0, RIVER, glowTex, FELT, RED, skyU } from './world.js';
const P = Math.PI;
/* ---------- қасбет текстуралары: күндізгі және түнгі терезелер ---------- */
function facade(kind) {
  const n = 512, k = 8, z = n / k, mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }, [a, x] = mk(), [b, y] = mk(); x.fillStyle = kind === 2 ? '#7f93a3' : '#ece7df'; x.fillRect(0, 0, n, n); y.fillStyle = '#000'; y.fillRect(0, 0, n, n);
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
    const X = i * z, Y = j * z, r = hash(i + kind * 31, j + 7), lit = r > (kind === 2 ? .62 : .5), warm = hash(j, i + kind) < .75 ? '#ffd79a' : '#cfe6ff';
    let w = kind === 0 ? [14, 14, 36, 38] : kind === 1 ? [5, 12, 54, 36] : [2, 3, 60, 54];
    const g = x.createLinearGradient(0, Y, 0, Y + z); g.addColorStop(0, kind === 2 ? '#5b7f99' : '#566a7c'); g.addColorStop(1, kind === 2 ? '#39566c' : '#2c3a48'); x.fillStyle = g; x.fillRect(X + w[0], Y + w[1], w[2], w[3]); x.fillStyle = '#ffffff22'; x.fillRect(X + w[0], Y + w[1], w[2] * (.3 + r * .5), w[3]);
    if (kind === 0) { x.fillStyle = '#fff'; x.fillRect(X + 31, Y + 14, 3, 38); if (i % 4 === 1) { x.fillStyle = '#cbc3b8'; x.fillRect(X + 4, Y + 40, 56, 18); } } else if (kind === 1) { x.fillStyle = '#d8d2c8'; x.fillRect(X, Y + 54, z, 4); }
    if (lit) { y.globalAlpha = .45 + .55 * hash(i + 3, j + kind); y.fillStyle = warm; y.fillRect(X + w[0], Y + w[1], w[2], w[3]); y.globalAlpha = 1; }
  }
  const tx = (c, s) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (s) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); return t; };
  return new T.MeshLambertMaterial({ map: tx(a, 1), emissiveMap: tx(b, 1), emissive: '#ffffff', emissiveIntensity: 0 });
}
const FAC = [facade(0), facade(1), facade(2)];
/* блоктар: [ені, биіктігі, тереңдігі, x, y, z]; терезе 3.2 м сайын */
function tower(list) {
  const P3 = [], N = [], U = [];
  for (const [w, h, d, x = 0, y = 0, z = 0] of list) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), up = Math.abs(n.getY(i)) > .5 || h < 3; P3.push(px + x, py + h / 2 + y, pz + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); const a = Math.abs(n.getX(i)) > .5 ? pz + d / 2 : px + w / 2, W = Math.abs(n.getX(i)) > .5 ? d : w; U.push(up ? .004 : a / W * Math.max(1, Math.round(W / 3.4)) / 8, up ? .996 : (py + h / 2) / 3.3 / 8); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P3, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
}
/* x: жолға көлденең, z: жол бойымен */
const SETS = [
  { f: 0, r: 0, n: 90, g: tower([[14, 16.5, 22], [14.8, .7, 22.8, 0, 16.5], [3, 2.4, 4, 2, 17, 5], [2, 1.6, 2, -3, 17, -6]]), tint: ['#e9c9a4', '#d9a58b', '#e8dcc6', '#b9c7c4', '#d5b7a6'] },
  { f: 0, r: 0, n: 90, g: tower([[15, 29.7, 20], [15.8, .8, 20.8, 0, 29.7], [4, 3, 5, 0, 30.4, 3], [16.4, 1, 21.4, 0, 3.4]]), tint: ['#f0ece2', '#cfd8dc', '#e3c7b2', '#c8b8a6'] },
  { f: 1, r: 0, n: 90, g: tower([[18, 9.9, 23], [19, .9, 24, 0, 9.9], [5, 1.8, 6, 3, 10.6, 4], [20, .5, 24, -.6, 4]]), tint: ['#f4efe4', '#b8d0d4', '#e6b98c', '#c9cbd4'] },
  { f: 1, r: 1, n: 90, g: tower([[20, 46.2, 24], [21, 1, 25, 0, 46.2], [10, 5, 12, 0, 47], [.4, 9, .4, 2, 52]]), tint: ['#dfe3e6', '#d9c9b4', '#b9c6d2'] },
  { f: 2, r: 1, n: 90, g: tower([[22, 62.7, 22], [16, 16.5, 16, 0, 62.7], [10, 6, 10, 0, 79], [.5, 14, .5, 0, 85]]), tint: ['#cfe4ee', '#b4cfe0', '#d5dbe6', '#a8c8c6'] },
  { f: 2, r: 2, n: 90, g: tower([[26, 89.1, 26], [20, 23.1, 20, 0, 89.1], [12, 13.2, 12, 0, 112], [.6, 20, .6, 0, 125]]), tint: ['#b9d2e2', '#c9d6de', '#a9bfd6', '#d8d2c6'] }
];
for (const S of SETS) { S.m = inst(S.g, S.n, FAC[S.f]); S.m.setColorAt(0, new T.Color()); S.m.castShadow = S.r === 0; }
/* ---------- ұсақ бөлшектер ---------- */
const flat = (w, l, c, x = 0, y = 0, z = 0) => [box(w, .03, l), c, x, y, z], bx = (a, b, c) => new T.BoxGeometry(a, b, c);
const mat2 = mat.clone(); mat2.polygonOffset = true; mat2.polygonOffsetFactor = -2; mat2.polygonOffsetUnits = -2;
const street = inst(merge([flat(150, 12, '#4b4f58', 88), ...[0, 1, 2, 3, 4, 5, 6].map(i => flat(3, .6, '#efece4', 16.5, .03, -4.5 + i * 1.5)), ...[...Array(13)].map((_, i) => flat(4, .18, '#efece4', 26 + i * 10, .03)), flat(150, 2.2, '#a5a19b', 88, .02, 7), flat(150, 2.2, '#a5a19b', 88, .02, -7)]), 24, mat2);
const lawn = inst(merge([flat(46, 104, '#6f9a58', 47), flat(2.6, 104, '#cdbf9f', 42, .03), flat(46, 2.6, '#cdbf9f', 47, .03), [cyl(5, 5.3, .7, 28), '#cfc8bc', 42, .4], [cyl(4.4, 4.4, .74, 28), '#5aa6bd', 42, .42], [cyl(.5, .9, 2.2, 14), '#cfc8bc', 42, 1.3], [cyl(1.7, .5, .35, 18), '#cfc8bc', 42, 2.4], ...[-38, -24, 24, 38].flatMap(z => [[bx(.5, .09, 2), '#8a5f3c', 39.6, .5, z], [bx(.08, .5, 2), '#8a5f3c', 39.3, .75, z]])]), 12, mat2);
const stop = inst(merge([[bx(1.6, .14, 5), '#2d5a66', 0, 2.6], [bx(.08, 2.2, 4.8), '#8fb4c4', .7, 1.35], [bx(.1, 2.6, .1), '#39424f', -.6, 1.3, 2.3], [bx(.1, 2.6, .1), '#39424f', -.6, 1.3, -2.3], [bx(.5, .1, 3), '#a5703f', .35, .55], [bx(.12, 1.7, 1.1), '#f0b64a', 0, 1.3, 2.6, { e: 1.2 }]]), 24);
const parked = [0, 1, 2, 6].map(k => { const m = inst(VEH[k].f.geometry, 40, VEH[k].f.material); m.setColorAt(0, new T.Color()); m.castShadow = false; return { k, m }; });
/* жол үстінен өтетін көпір мен жаяу жүргінші көпірі */
const pier = (x, h) => [[box(1.5, h, 1.5), '#a39d94', x, h / 2], [box(2.6, .7, 6), '#948e86', x, h - .3]];
const toy = (x, z, c, l = 4.4) => [[box(l, .8, 1.8), c, x, 9.95, z], [tap(l * .55, .55, 1.6, .8, .9), '#26384a', x + .2, 10.6, z]];
const over = inst(merge([[bx(190, 1.3, 11), '#b3ada3', 0, 8.75], [bx(190, .06, 9.6), '#454a55', 0, 9.43], [bx(190, .9, .3), '#d8d2c7', 0, 9.8, 5.4], [bx(190, .9, .3), '#d8d2c7', 0, 9.8, -5.4], ...[-64, -40, -15.2, 15.2, 40, 64].flatMap(x => pier(x, 8.2)), ...toy(-22, -2.4, '#c9483b'), ...toy(6, 2.4, '#e9e4d8'), ...toy(34, -2.4, '#3d78a8'), ...toy(-48, 2.4, '#d6a13a', 7), [bx(7.6, 2.3, .16), '#1f6b4f', 5.4, 6.7, 5.8], [bx(7.2, 1.9, .2), '#2a8a66', 5.4, 6.7, 5.82], [bx(4.6, .24, .24), '#ffffff', 4.6, 7.05, 5.84], [bx(3.2, .24, .24), '#ffffff', 3.9, 6.45, 5.84], [bx(.9, .9, .22), '#ffffff', 8, 6.7, 5.84]]), 6);
const walk = inst(merge([[bx(44, .5, 3.4), '#c7c1b6', 0, 7], [bx(44, .25, 3.6), '#b8324a', 0, 10.1], [bx(44, 2.6, .08), '#9cc3cf', 0, 8.5, 1.6], [bx(44, 2.6, .08), '#9cc3cf', 0, 8.5, -1.6], ...[-18, -10, -2, 6, 14, 21].map(x => [bx(.16, 2.9, 3.5), '#f2ede2', x, 8.6]), ...[-18.5, 18.5].flatMap(x => [[box(4.6, 10, 4.6), '#d9d2c6', x, 5], [bx(4.8, 8, .1), '#6d8f9c', x, 5.4, 2.3], [bx(4.8, 8, .1), '#6d8f9c', x, 5.4, -2.3]])]), 6);
/* өзен үстіндегі аспалы көпір */
const cable = (x, y, z, X, Y, Z) => { const a = new T.Vector3(x, y, z), b = new T.Vector3(X, Y, Z), g = new T.CylinderGeometry(.09, .09, a.distanceTo(b), 5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((x + X) / 2, (y + Y) / 2, (z + Z) / 2); return [g, '#f3efe6']; };
const span = inst(merge([...[-1, 1].flatMap(q => [[tap(2, 40, 2.4, .6, .7), '#efe9dd', q * 14.6, 12], [bx(.3, .9, 84), '#d8d2c7', q * 13.1, .5], [bx(.12, .12, 84), '#8fa3ad', q * 13.1, 1.2], ...[...Array(8)].flatMap((_, i) => [-1, 1].map(f => cable(q * 14, 30 - i * 2.2, 0, q * 13.2, .8, f * (39 - i * 4.6))))]), [box(28, 1.6, 1.8), '#efe9dd', 0, 24], [box(27, 1.2, 1.6), '#efe9dd', 0, 30], [bx(28, 2.4, 84), '#9a948a', 0, -1.75]]), 3);
const river = inst(new T.PlaneGeometry(900, 78).rotateX(-P / 2), 3, new T.MeshStandardMaterial({ color: '#2d7d8f', roughness: .14, metalness: .25 }));
const NEW = [street, lawn, stop, over, walk, span, river, ...SETS.map(S => S.m), ...parked.map(q => q.m)];
for (const m of [over, walk, span]) m.castShadow = true;
const col = new T.Color(); let cut = 0;
const put = (m, s, lat, h, ry = 0, level = false) => { if (m.count >= m.instanceMatrix.count) return false; place(o, s, lat, h); if (level) o.rotation.x = 0; o.rotation.y += ry; o.scale.setScalar(1); o.updateMatrix(); if (s < cut) m.userData.back = m.count + 1; m.setMatrixAt(m.count++, o.matrix); return true; };
const BLOCK = 128;
hooks.push(s0 => {
  for (const m of NEW) { m.count = 0; m.userData.back = 0; } for (const m of NEW) m.visible = !!route.city; cut = s0 + 206; if (!route.city) return;
  const glow = route.night ? .95 : route.sy < .2 ? .4 : 0; for (const f of FAC) f.emissiveIntensity = glow;
  const i0 = Math.floor((s0 - 60) / BLOCK), i1 = Math.floor((s0 + 900) / BLOCK);
  for (let i = i0; i <= i1; i++) {
    const a = i * BLOCK, free = (s, w = 14) => !onRiver(s - w) && !onRiver(s + w) && !onRiver(s);
    for (const q of [-1, 1]) if (free(a, 10)) put(street, a, 0, -.24, q > 0 ? 0 : P, true);
    const park = [-1, 1].map(q => hash(i, q + 21) < .24 && free(a + 64, 52));
    for (const q of [-1, 1]) {
      const ry = q > 0 ? 0 : P, side = q > 0 ? 1 : 0;
      if (park[side]) { put(lawn, a + 64, 0, -.24, ry, true); for (let k = 0; k < 18; k++) { const s = a + 16 + hash(i * 3 + k, q + 5) * 96, l = 27 + hash(k, i + q) * 40; if (Math.abs(l - 42) < 7 && Math.abs(s - a - 64) < 8) continue; const m = decoM.tree; if (m.count < 118) { place(o, s, q * l, -.3); o.rotation.x = 0; o.rotation.y = hash(k, i) * 6; o.scale.setScalar(.9 + hash(k + 2, i) * .7); o.updateMatrix(); if (s < cut) m.userData.back = m.count + 1; m.setMatrixAt(m.count++, o.matrix); } } }
      else for (let k = 0; k < 4; k++) { const s = a + 21 + k * 28.6; if (!free(s)) continue; const S = SETS[Math.floor(hash(i * 5 + k, q + 2) * 3)]; if (put(S.m, s, q * (31.5 + hash(k, i + 8) * 2), -.3, ry, true)) S.m.setColorAt(S.m.count - 1, col.set(S.tint[Math.floor(hash(i + k * 3, q + 11) * S.tint.length)])); }
      for (let k = 0; k < 3; k++) { const s = a + 28 + k * 37; if (!free(s)) continue; const S = SETS[3 + Math.floor(hash(i * 7 + k, q + 4) * 2)]; if (hash(k, i * 2 + q) < (park[side] ? .95 : .7) && put(S.m, s, q * (92 + hash(k + 1, i) * 14), -.3, ry, true)) S.m.setColorAt(S.m.count - 1, col.set(S.tint[Math.floor(hash(i + k, q + 13) * S.tint.length)])); }
      { const s = a + 64, S = SETS[5]; if (hash(i, q + 31) < .62 && put(S.m, s, q * (165 + hash(i, q) * 60), -.3, ry, true)) S.m.setColorAt(S.m.count - 1, col.set(S.tint[Math.floor(hash(i, q + 17) * S.tint.length)])); }
      for (let k = 0; k < 8; k++) { const s = a + 14 + k * 14; if (!free(s, 3) || hash(i * 11 + k, q) < .2) continue; const m = decoM.tree; if (s < s0 + 560 && s > s0 + 120 && m.count < 118) { place(o, s, q * 20.6, -.3); o.rotation.x = 0; o.scale.setScalar(.75 + hash(k, i) * .3); o.updateMatrix(); if (s < cut) m.userData.back = m.count + 1; m.setMatrixAt(m.count++, o.matrix); } }
      for (let k = 0; k < 9; k++) { const s = a + 13 + k * 12.4, h = hash(i * 13 + k, q + 3); if (h < .45 || !free(s, 4) || s > s0 + 620 || inTun(s)) continue; const c = parked[Math.floor(h * 40) % 4]; if (put(c.m, s, q * 16.4, -.25, q > 0 ? 0 : P)) c.m.setColorAt(c.m.count - 1, col.set(VEH[c.k].tint[Math.floor(h * 97) % VEH[c.k].tint.length])); }
      if (i % 2 === side && free(a + 20, 5) && !inTun(a + 20)) put(stop, a + 22, q * 18.4, -.2, ry, true);
    }
    const mid = a + 64; if (!inTun(mid - 10) && !inTun(mid + 10) && free(mid, 12)) { if (i % 6 === 2) put(over, mid, 0, 0); else if (i % 6 === 5) put(walk, mid, 0, 0); }
  }
  for (let k = Math.floor(s0 / RIVER); k <= Math.floor((s0 + 900) / RIVER); k++) { const s = k * RIVER + 920; if (s > s0 - 80 && s < s0 + 940) { put(river, s, 0, -5.6, 0, true); put(span, s, 0, 0); } }
  for (const m of NEW) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
});
/* ---------- туннель ---------- */
const L = 8.5, half = 13.8, wall = 4.2, rise = 4.6, arc = [...Array(19)].map((_, i) => { const a = i / 18 * P; return [half * Math.cos(a), wall + rise * Math.sin(a)]; }), prof = [[half, -.4], ...arc, [-half, -.4]];
function shell(d, color, flip) { // қима бойымен созылған қабық
  const p = [], c = [], k = new T.Color(); for (let i = 0; i < prof.length - 1; i++) { const A = prof[i], B = prof[i + 1], sc = (q, w) => { const x = q[0] + Math.sign(q[0]) * d * (Math.abs(q[0]) > 6 ? 1 : .3), y = q[1] + (q[1] > 1 ? d : 0); return [x, y, w]; }; const a = sc(A, -L / 2), b = sc(B, -L / 2), e = sc(B, L / 2), f = sc(A, L / 2); for (const v of flip ? [a, e, b, a, f, e] : [a, b, e, a, e, f]) p.push(...v); k.set(color(i)); for (let j = 0; j < 6; j++) c.push(k.r, k.g, k.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const tm = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .05 }), N = 34;
const tIn = inst(shell(0, i => i === 0 || i === prof.length - 2 ? '#d9d2c4' : '#7d7a78', false), N, tm), tOut = inst(shell(1.1, () => '#8a857d', true), N, tm);
const tLamp = inst(merge([...[-1, 1].map(q => [bx(.5, .12, 4.6), '#ffe2b0', q * 8.2, 7.7, 0, { rz: q * -.55, e: 2.4 }]), ...[-1, 1].map(q => [bx(.06, .16, 8.5), '#ffb347', q * 13.72, 1.5, 0, { e: 1.2 }])]), N, new T.MeshBasicMaterial({ vertexColors: true, fog: false }));
const port = (() => { const s = new T.Shape(); s.moveTo(-34, -6); s.lineTo(-30, 13); s.lineTo(30, 13); s.lineTo(34, -6); s.closePath(); const h = new T.Path(); prof.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: false }); g.deleteAttribute('uv'); const c = merge([[g, '#b9b1a3', 0, 0, -.9], [bx(62, 1.2, 2.6), '#cfc7b8', 0, 13.2], ...[-1, 1].map(q => [bx(.5, 5, 2), RED, q * 17, 8])]); return inst(c, 2); })();
const veil = (() => { const s = new T.Shape(); prof.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, fog: false, side: T.DoubleSide, depthWrite: false })); m.rotation.order = 'YXZ'; m.visible = false; scene.add(m); return m; })();
const TN = [tIn, tOut, tLamp, port];
hooks.push(s0 => {
  for (const m of TN) { m.count = 0; m.userData.back = 0; } cut = s0 + 206; if (tun.a > 1e8) return; for (let s = tun.a + 4; s < tun.b; s += 8) for (const m of [tIn, tOut, tLamp]) put(m, s, 0, 0); put(port, tun.a, 0, 0); put(port, tun.b, 0, 0); for (const m of TN) m.instanceMatrix.needsUpdate = true;
});
/* k: қанша ішінде; veil: шыға берістегі жарық, карта ауысқанша әлемді жасырады */
export function tunnelView(s, swapped, top) {
  for (const m of TN) m.visible = !top; for (const m of [over, walk]) m.visible = !!route.city && !top; const on = tun.a < 1e8 && !top && s < tun.b; veil.visible = false; if (tun.a > 1e8 || s > tun.b + 4) return 0;
  if (on) { const q = swapped ? clamp((tun.b - s - 45) / 70, 0, 1) : clamp((s - tun.a + 130) / 90, 0, 1); veil.visible = q > .01; if (veil.visible) { place(veil, tun.b - 1.5, 0, 0); veil.material.opacity = q; veil.material.color.copy(skyU.low.value).lerp(col.set('#ffffff'), route.night ? .12 : .6); } }
  return clamp((s - tun.a + 4) / 30, 0, 1) * clamp((tun.b - s) / 26, 0, 1);
}
