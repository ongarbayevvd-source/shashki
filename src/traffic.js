// Жолдағы басқа көліктер: ара қашықтық сақтайды, тежейді, бұрылыс шамын қосып озады.
import * as T from 'three';
import { clamp, hash, LANES, VEH, place, scene, cam, glowTex, rears } from './world.js';
export let cars = [];
let lanes = [], two = 0, behind = 0, t = 0, own = 63, wall = 0; const wave = { next: 0, open: 1 }, FLOW = 29.5; export const GRAZE = -.07; // бүйірден 7 см-ге дейін сырғып өту соққы емес
const LX = [[.62, .72], [.62, .72], [.62, .72], [.75, .8], [.9, .9], [.95, .85], [.74, .95], [.78, .85]];
const inst = (g, n, m) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; q.setColorAt(0, new T.Color()); scene.add(q); rears.push(q); return q; };
const add = { map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false };
const bulbs = inst(new T.BoxGeometry(1, 1, 1), 320, new T.MeshBasicMaterial()), halos = inst(new T.PlaneGeometry(1, 1), 520, new T.MeshBasicMaterial(add));
const pools = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), 70, new T.MeshBasicMaterial(add));
const o = new T.Object3D(), q = new T.Object3D(), m4 = new T.Matrix4(), col = new T.Color(); o.rotation.order = 'YXZ';
const C = { head: new T.Color('#ffe9bd'), tail: new T.Color('#a00c1c'), stop: new T.Color('#ff1f33'), turn: new T.Color('#ff9a1f'), pool: new T.Color('#6b5c3e'), red: new T.Color('#ff2438'), blue: new T.Color('#2f6bff') };

function make(i, s, set, mad) {
  const L = lanes[i]; let r = Math.random(), k = 0; while (k < VEH.length - 1 && (r -= VEH[k].p) > 0) k++; if (mad) k = Math.random() < .5 ? 0 : 1; const V = VEH[k];
  const vd = (mad ? 43 + Math.random() * 16 : Math.max(17, L.v + Math.random() * 3 - 1.5 - (V.w > 2.3 ? 2 : 0))) * set.tspd;
  return { s, x: L.x, lane: i, tl: i, on: L.on, k, c: Math.floor(Math.random() * 9), mad, vd, v: vd * (mad ? .8 : 1), vx: 0, blink: 0, wait: 0, cool: 1 + Math.random() * 5, stop: 0, out: 0, flash: 0, deaf: mad && Math.random() < Math.min(1, .1 / set.mad), yt: 0, re: 0, hurry: 0, ease: 0 };
}
export function reset(isTwo, ri) {
  two = isTwo; cars = []; pal = cop = null; behind = 4; own = two ? 56 : 63; wave.next = 110; wave.open = two ? 1 : 3; lanes = LANES.map((x, i) => { const on = two && i < 3; return { x, on: !!on, v: on ? 24 + i * 2 : two ? 32 - (i - 3) * 2.5 : 33 - i * 1.5, next: 130 + hash(i, ri + 1) * 120 }; });
}
/* ---------- дос: қасымда жарысып жүреді ---------- */
export let pal = null;
export function setPal(on, p) { // қосу немесе алып тастау
  if (!on) { cars = cars.filter(c => !c.pal || c.cop); pal = null; return; } if (pal) return;
  const ok = lanes.map((L, i) => i).filter(i => !lanes[i].on && Math.abs(LANES[i] - p.lat) > 2.8).sort((a, b) => Math.abs(LANES[a] - p.lat) - Math.abs(LANES[b] - p.lat)); let i = ok[0], s = p.s - (p.s > 30 ? 14 : 0);
  for (const k of ok) if (!cars.some(c => Math.abs(c.x - LANES[k]) < 2.6 && Math.abs(c.s - s) < 12)) { i = k; break; }
  pal = { pal: true, s, x: LANES[i], lane: i, tl: i, on: false, k: 0, c: 0, v: p.v, vd: p.v, vx: 0, blink: 0, stop: 0, out: 0, flash: 0, mt: 2, solo: false, off: 0, think: 0, fav: i, ft: 0, hurry: 0 }; cars.push(pal);
}
function drive(c, dt, p) {
  const V = VEH[0], own = lanes.map((L, i) => i).filter(i => !lanes[i].on), near = x => own.reduce((a, b) => Math.abs(LANES[b] - x) < Math.abs(LANES[a] - x) ? b : a, own[0]), mine = near(p.lat), all = cars.filter(b => b !== c && !b.on && !b.out).map(b => ({ s: b.s, x: b.x, tx: LANES[b.tl], v: b.v, l: VEH[b.k].l / 2 })); all.push({ s: p.s, x: p.lat, tx: p.lat, v: p.v, l: 2.2, me: 1 });
  /* уақыттың жартысында менің жолағыммен, жартысында басқа жолақтармен шашка */
  c.mt -= dt; if (c.mt < 0) { c.mt = 3.5 + Math.random() * 3.5; c.solo = Math.random() < p.set.weave; c.off = c.solo ? Math.random() * 22 - 9 : Math.random() < .5 ? 15 : -13; } c.ft -= dt; if (c.ft < 0) { c.ft = .9 + Math.random() * 1.3; c.fav = own[Math.floor(Math.random() * own.length)]; }
  const ahead = x => { let g = 220; for (const b of all) if ((Math.abs(b.x - x) < 2.3 || Math.abs(b.tx - x) < 1.5) && b.s > c.s - 1) g = Math.min(g, b.s - c.s - b.l - V.l / 2); return g; };
  const hard = p.s - c.s > 20 ? .55 : 1, clear = (a, b) => { const lo = Math.min(a, b) - 2.1, hi = Math.max(a, b) + 2.1; return !all.some(q => { if (q.x < lo || q.x > hi || Math.abs(q.x - c.x) < 1 && q.s > c.s) return false; const g = q.s - c.s, n = q.l + V.l / 2; return g >= 0 ? g < n + 2.5 + Math.max(0, c.v - q.v) * .8 * hard : -g < n + 2 + Math.max(0, q.v - c.v) * .9; }); };
  c.think -= dt; if (c.think < 0) {
    c.think = .12; let best = c.tl, bs = -1e9;
    for (const i of own) { const x = LANES[i]; if (i !== c.tl && !clear(c.x, x)) continue; let k = Math.min(ahead(x), 130) * (hard < 1 ? 1.5 : 1) - Math.abs(x - c.x) * 2.2 + (i === c.tl ? 14 : 0); if (c.solo) k += (i === mine ? -70 : 0) + (i === c.fav ? 38 : 0); else k += i === mine ? (Math.abs(c.s - p.s) > 8.5 ? 75 : -120) : 0; if (k > bs) { bs = k; best = i; } } c.tl = best;
  }
  /* жылдамдығы менікіне байланған: озып та кетпейді, қалып та қоймайды */
  const e = p.s + c.off + 3 * Math.sin(t * .6) - c.s; let vt = Math.max(0, p.v + clamp(e * .9, -17, e > 18 ? 36 : 20)); if (c.cop) vt = Math.min(vt, 63); let a = clamp((vt - c.v) * 3, -24, e > 18 ? 30 : 22);
  for (const b of all) { const g = b.s - c.s - b.l - V.l / 2; if (b.s > c.s && g < 130 && (Math.abs(b.x - c.x) < 2 || Math.abs(b.tx - c.x) < 1.4 || Math.abs(b.x - LANES[c.tl]) < 1.9 && Math.abs(c.vx) > .5)) { const dv = Math.max(0, c.v - b.v), s = 2 + c.v * .12; if (g < s + dv * 1.4) a = Math.min(a, -(dv * dv) / (2 * Math.max(.8, g - 1.5)) + (g < s ? (g - s) * 2 : 0)); } }
  a = clamp(a, -34, 30); c.v = Math.max(0, c.v + a * dt); c.stop = a < -4 ? .25 : c.stop - dt;
  const ex = LANES[c.tl] - c.x, vm = Math.min(7.5, c.v * .3); c.vx += (clamp(ex * 3, -vm, vm) - c.vx) * Math.min(1, dt * 7); c.blink = Math.abs(ex) > 1 ? Math.sign(ex) : 0; let nx = c.x + c.vx * dt; const ns = c.s + c.v * dt;
  for (const b of all) if (!b.me && Math.abs(b.s - ns) < b.l + V.l / 2 + .3) { if (Math.abs(b.x - nx) < 2 && Math.abs(b.x - c.x) >= Math.abs(b.x - nx)) { nx = c.x; c.vx = 0; c.think = 0; } if (Math.abs(b.x - c.x) < 1.8 && b.s > c.s) { c.v = Math.min(c.v, b.v); } }
  c.x = clamp(nx, -10.5, 10.5); c.s += c.v * dt; c.lane = near(c.x); if (Math.abs(ex) < .1) c.lane = c.tl;
  const ds = c.s - p.s, dx = c.x - p.lat; if (p.play && Math.abs(ds) < 4.3 && Math.abs(dx) < 1.8) { c.x = clamp(p.lat + (dx < 0 ? -1.82 : 1.82), -10.5, 10.5); c.vx = 0; if (Math.abs(c.x - p.lat) < 1.75) c.s = p.s + (ds < 0 ? -4.4 : 4.4); p.rub(); }
  for (const b of all) { const n = b.l + V.l / 2 + .1; if (!b.me && Math.abs(b.x - c.x) < 1.75 && Math.abs(b.s - c.s) < n) { if (c.s <= b.s) { c.s = b.s - n; c.v = Math.min(c.v, b.v); } else c.s = b.s + n; } }
  if (ds < -75 && !c.cop) { const i = own.find(i => !all.some(b => Math.abs(b.x - LANES[i]) < 2.6 && Math.abs(b.s - (p.s - 48)) < 13)); if (i !== undefined) { c.s = p.s - 48; c.x = LANES[i]; c.lane = c.tl = i; c.vx = 0; c.v = p.v + 8; } }
}
export const byLane = () => lanes.map((L, i) => ({ on: L.on, cars: cars.filter(c => c.lane === i || c.tl === i) }));

/* жақын жерде сол тұсты түгел жауып тастамай ма: ойыншыға әрқашан бір бос жолақ қалады */
const span = (b, s, w) => Math.abs(b.s - s) < w + VEH[b.k].l / 2;
function shuts(c, i) { let m = 1 << i; for (const b of cars) if (b !== c && !b.on && !b.out && span(b, c.s, 13)) m |= 1 << b.lane | 1 << b.tl; return (m & own) === own; }
/* бос па: жолаққа ауысуға бола ма */
function free(c, i, p, rush) {
  const d = c.on ? -1 : 1, x = LANES[i], l = VEH[c.k].l / 2, room = rush ? .45 : c.mad ? .55 : 1; if (!c.on && !rush && c.s > p.s - 20 && shuts(c, i)) return false;
  for (const b of cars) {
    if (b === c || b.out || b.on !== c.on || (Math.abs(b.x - x) > 2.6 && b.tl !== i)) continue; const g = (b.s - c.s) * d, n = l + VEH[b.k].l / 2;
    if (g >= 0 ? g < n + 6 + Math.max(0, c.v - b.v) * 1.6 * room + c.v * .3 * room : -g < n + 5 + Math.max(0, b.v - c.v) * 2.4 * room) return false;
  }
  if (Math.abs(p.lat - x) < 2.8) { const g = (p.s - c.s) * d; if (c.on ? g > -8 && g < (p.v + c.v) * 2.4 : g >= 0 ? g < l + 10 + Math.max(0, c.v - p.v) * 1.5 : -g < l + 12 + Math.max(0, p.v - c.v) * (c.mad ? 2 : 3.2)) return false; }
  return true;
}
/* өз бағытымдағы көліктер «шахмат» тәртібімен қойылады: әр қатарда бос жолақ бар, келесі қатардың бос жолағы көрші жолақта */
function spawn(p) {
  const ids = [0, 1, 2, 3, 4, 5].filter(i => own >> i & 1), n = ids.length, set = p.set;
  while (wave.next < p.from + 620) {
    const S = wave.next; wave.open = clamp(wave.open + Math.floor(Math.random() * 3) - 1, 0, n - 1); const wide = n > 3 && Math.random() < .55 ? clamp(wave.open + (Math.random() < .5 ? 1 : -1), 0, n - 1) : -1;
    if (S > p.s + 70) for (let j = 0; j < n; j++) if (j !== wave.open && j !== wide && Math.random() < (n > 3 ? .62 : .72)) { const i = ids[j], at = S + (Math.random() - .5) * 12 * Math.min(1.4, set.dens); if (!cars.some(c => !c.on && (c.lane === i || c.tl === i) && Math.abs(c.s - at) < 17)) cars.push(make(i, at, set, Math.random() < set.mad * .6)); }
    wave.next += p.gap * (n > 3 ? .72 : .62) * (.75 + Math.random() * .6);
  }
  for (const [i, L] of lanes.entries()) if (L.on) { L.next -= L.v * p.dt; while (L.next < p.from + 620) { if (L.next > p.s + 70 && !cars.some(c => (c.lane === i || c.tl === i) && Math.abs(c.s - L.next) < 22)) cars.push(make(i, L.next, set, false)); L.next += p.gap * 1.35 * (.7 + Math.random() * 1.6); } }
}
/* «қабырға» пайда болса, ең алдыңғысы жылдамдап, саңылау ашады */
function breakWalls(p) {
  const q = cars.filter(c => !c.on && !c.out && !c.pal && c.s > p.s + 20 && c.s < p.s + 360).sort((a, b) => a.s - b.s);
  for (let i = 0; i < q.length; i++) { let m = 0, j = i; for (; j < q.length && q[j].s - q[i].s < 24; j++) { m |= 1 << q[j].lane | 1 << q[j].tl; if ((m & own) === own) { q[j].hurry = Math.max(q[j].hurry, .9); if (q[i].s > p.s + 150) q[i].ease = .9; break; } } }
}
export function step(dt, p) { // p: s, lat, v, from, gap, set, play, safe, hit(), pass()
  t += dt; const set = p.set; p.dt = dt; wave.next += FLOW * set.tspd * dt; spawn(p); wall -= dt; if (wall < 0) { wall = .2; breakWalls(p); }
  behind -= dt; if (behind < 0) { const lazy = p.v < 27 * set.tspd; behind = lazy ? 1.2 + Math.random() * 1.6 : 3 + Math.random() * 5; if (lazy || Math.random() < set.mad * 2 && p.v < 46 * set.tspd) { const i = (two ? 3 : 0) + Math.floor(Math.random() * (two ? 3 : 6)), at = p.s - 230; if (!cars.some(c => c.lane === i && Math.abs(c.s - at) < 34)) cars.push(make(i, at, set, !lazy || Math.random() < set.mad)); } }
  for (const c of cars) {
    if (c.pal) { drive(c, dt, p); continue; } const V = VEH[c.k], d = c.on ? -1 : 1, before = c.s - p.ps;
    if (c.out) { // соғылған көлік айналып, жол шетіне шығып тоқтайды
      const off = Math.abs(c.x) > 13.2; c.v *= 1 - Math.min(1, dt * (off ? 2.6 : .8)); if (off) c.vx *= 1 - Math.min(1, dt * 4); else if (Math.abs(c.vx) < 8) c.vx += c.out * 14 * dt; c.x += c.vx * dt; c.s += d * c.v * dt; c.stop = .3; c.rot += c.spin * dt; c.spin *= 1 - Math.min(1, dt * (off ? 3 : .9));
      if (c.flip) { const k = Math.min(1, (c.ft2 += dt) / 1.25); c.rz = c.flip * Math.PI * 2 * k * (2 - k); c.hop = Math.sin(k * Math.PI) * 1.5; if (k === 1) { c.flip = c.rz = c.hop = 0; } }
      c.fume -= dt; if (c.fume < 0 && p.fume) { c.fume = .09; p.fume(c); } continue;
    }
    /* алдындағы көлік */
    let gap = 999, lv = 99; const look = (s, x, v, l, w) => { const g = (s - c.s) * d; if (g > 0 && (Math.abs(x - c.x) < w || (c.vx && Math.abs(x - LANES[c.tl]) < w))) { const n = g - V.l / 2 - l; if (n < gap) { gap = n; lv = v; } } };
    for (const b of cars) if (b !== c && b.on === c.on && Math.abs(b.s - c.s) < 130 && !(b.out && (b.s - c.s) * d > 55)) look(b.s, b.x, b.v, VEH[b.k].l / 2, 2);
    const ease = c.ease > 0 ? (c.ease -= dt, 4) : 0; c.hurry = Math.max(0, c.hurry - dt); const safe = c.mad ? 3 + c.v * .35 : 4 + c.v * .55; let a = clamp((c.vd + (c.hurry ? 11 : 0) - ease - c.v) * .8, -2.2, c.mad || c.hurry ? 6.5 : 2.6);
    if (gap < safe + Math.max(0, c.v - lv) * 2.2) { const dv = Math.max(0, c.v - lv); a = Math.min(a, -(dv * dv) / (2 * Math.max(1, gap - 2)) + (gap < safe ? (gap - safe) * .3 : 0)); }
    /* ойыншы алдына түссе: ол баяуырақ болғанда ғана тежейді, озып кеткен ойыншыға тежемейді */
    if (!c.on && p.s > c.s && Math.abs(p.lat - c.x) < V.w / 2 + .8 && p.v < c.v - .3) { const g = p.s - c.s - V.l / 2 - 2.2, dv = c.v - p.v; if (g < 4 + dv * 2) a = Math.min(a, -(dv * dv) / (2 * Math.max(.7, g - .5)) - .5); }
    a = Math.max(a, -26); c.v = Math.max(0, c.v + a * dt); if (a < -2.6) c.stop = .3; else c.stop -= dt;
    /* артынан сигнал берсе, жол босатады */
    const way = !c.on && c.s > p.s && c.s - p.s < 100 && Math.abs(LANES[c.tl] - p.lat) < 2.3; if (p.honk && way && !c.deaf && !c.yt) { c.yt = 5; c.re = .12 + Math.random() * .4; }
    if (c.yt > 0) { c.yt = Math.max(0, c.yt - dt); c.re -= dt; if (!way && c.tl === c.lane) c.yt = 0; else if (way && c.re < 0 && !(c.blink && c.rush)) { const opt = [c.lane + 1, c.lane - 1].filter(i => lanes[i] && lanes[i].on === c.on && free(c, i, p, true)); if (opt.length) { c.tl = opt[0]; c.blink = Math.sign(LANES[c.tl] - c.x); c.wait = .2; c.rush = 1; } else { c.re = .1; c.hurry = .5; } } }
    /* озу: алдымен бұрылыс шамы, содан кейін ғана ауысу */
    c.cool -= dt;
    if (!c.blink && set.lc && c.cool < 0) {
      const stuck = gap < c.v * 1.4 + 10 && lv < c.vd - 1.5, bored = Math.random() < dt * (c.mad ? .2 : .02);
      if (stuck || bored) { const opt = [c.lane - 1, c.lane + 1].filter(i => lanes[i] && lanes[i].on === c.on && free(c, i, p)); if (opt.length) { c.tl = opt[Math.floor(Math.random() * opt.length)]; c.blink = Math.sign(LANES[c.tl] - c.x); c.wait = c.mad ? .5 : 1.3; c.rush = 0; } else c.cool = .35; }
    }
    if (c.blink) {
      if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0 && !free(c, c.tl, p, c.rush)) { c.tl = c.lane; c.blink = 0; c.cool = .8; } }
      else { const e = LANES[c.tl] - c.x, vm = c.rush ? 4.6 : c.mad ? 5 : 2.5; if (c.tl !== c.lane && Math.abs(e) > 2 && !free(c, c.tl, p, c.rush)) c.tl = c.lane; c.vx += (clamp(e * 1.6, -vm, vm) - c.vx) * Math.min(1, dt * 5); c.x += c.vx * dt; if (Math.abs(e) < .12) { c.x = LANES[c.tl]; c.lane = c.tl; c.vx = 0; c.blink = 0; c.cool = c.rush ? 7 : c.mad ? .6 + Math.random() * 1.5 : 4 + Math.random() * 8; c.yt = 0; } }
    }
    c.s += d * c.v * dt; let now = c.s - p.s; const side = Math.abs(c.x - p.lat) - V.w / 2 - .88, reach = V.l / 2 + 2.1;
    /* арттан соқпайды: бұрын да артта тұрған, дәл менің ізімдегі көлік қана шектеледі */
    if (!c.on && before < -reach + .05 && now > -reach - .1 && side < GRAZE + .1 && p.v < c.v + 1) { c.s = p.s - reach - .1; c.v = Math.min(c.v, p.v); now = c.s - p.s; }
    c.flash = c.mad && !c.on && now < 0 && now > -32 && side < .5 ? 1 : 0;
    if (p.play && !c.out) { if (Math.abs(now) < reach && side < GRAZE) p.hit(c); else if (before * now <= 0 && before !== 0 && side < 1.8) p.pass(c, Math.max(0, side)); }
  }
  for (const c of cars) if (c.pal && c.cop) chase(c, dt, p);
  cars = cars.filter(c => c.pal || c.s > p.s - 250 && c.s < p.from + 800 && Math.abs(c.x) < 40);
}
/* ---------- полиция: комбо үлкейгенде қуады, 230-дан асып кетсең қалып қояды ---------- */
export let cop = null;
export function callCop(p) { if (cop) return false; const ok = lanes.map((L, i) => i).filter(i => !lanes[i].on && !cars.some(c => Math.abs(c.x - LANES[i]) < 2.6 && Math.abs(c.s - (p.s - 60)) < 14)); if (!ok.length || p.s < 80) return false; const i = ok[Math.floor(Math.random() * ok.length)]; cop = { pal: true, cop: true, s: p.s - 60, x: LANES[i], lane: i, tl: i, on: false, k: 0, c: 0, v: Math.min(62, p.v + 6), vd: p.v, vx: 0, blink: 0, stop: 0, out: 0, flash: 1, mt: 99, solo: false, off: -11, think: 0, fav: i, ft: 9, left: 32, hold: 0, hurry: 0 }; cars.push(cop); return true; }
export function endCop() { cars = cars.filter(c => !c.cop); cop = null; }
function chase(c, dt, p) { c.mt = 99; c.left -= dt; const d = p.s - c.s; c.hold = p.play && p.v < 20 && Math.abs(d) < 34 ? c.hold + dt : Math.max(0, c.hold - dt); if (c.hold > 2) p.caught(); else if (d > 130 || c.left < 0) p.escaped(d > 130); }
function put(mesh, x, y, z, sx, sy, sz, ry, color, k) { if (mesh.count >= mesh.instanceMatrix.count) return; q.position.set(x, y, z); q.rotation.set(0, ry, 0); q.scale.set(sx, sy, sz); q.updateMatrix(); mesh.setMatrixAt(mesh.count, m4.multiplyMatrices(o.matrix, q.matrix)); mesh.setColorAt(mesh.count++, col.copy(color).multiplyScalar(k)); }
/* достың үстіндегі белгі */
const tagC = document.createElement('canvas'); tagC.width = 192; tagC.height = 64;
export function setTag(s) { const x = tagC.getContext('2d'); x.clearRect(0, 0, 192, 64); x.fillStyle = '#12363ce0'; x.beginPath(); x.roundRect ? x.roundRect(20, 4, 152, 42, 12) : x.rect(20, 4, 152, 42); x.fill(); x.beginPath(); x.moveTo(84, 45); x.lineTo(108, 45); x.lineTo(96, 60); x.fill(); x.fillStyle = '#ffc247'; x.font = '700 28px Segoe UI,Roboto,sans-serif'; x.textAlign = 'center'; x.fillText(s, 96, 35); tagT.needsUpdate = true; }
const tagT = new T.CanvasTexture(tagC); tagT.colorSpace = T.SRGBColorSpace; const tag = new T.Sprite(new T.SpriteMaterial({ map: tagT, depthWrite: false, fog: false })); tag.visible = false; tag.layers.set(2); scene.add(tag);
export function render(s, far, lights) {
  tag.visible = !!pal; if (pal) { place(tag, pal.s, pal.x, 2.5); tag.rotation.set(0, 0, 0); const d = tag.position.distanceTo(cam.position), k = d < 13 ? Math.max(.1, d / 13) : 1 + Math.min(60, d - 13) * .035; tag.scale.set(2.25 * k, .75 * k, 1); }
  for (const V of VEH) V.m.count = V.f.count = 0; bulbs.count = halos.count = pools.count = 0; const beat = t % .7 < .38, group = [bulbs, halos, pools, ...VEH.flatMap(V => [V.m, V.f])]; for (const m of group) m.userData.back = undefined; let cut = false; cars.sort((a, b) => a.s - b.s);
  for (const c of cars) {
    const V = VEH[c.k], dist = Math.abs(c.s - s), M = dist < 55 ? V.m : V.f; if (!cut && c.s > s + 5) { cut = true; for (const m of group) m.userData.back = m.count; } if (M.count >= 60 || c.s > s + far) continue;
    place(o, c.s, c.x, 0); if (c.on) { o.rotation.y += Math.PI; o.rotation.x *= -1; } o.rotation.y -= (c.on ? -1 : 1) * c.vx / Math.max(c.v, 12) * 1.2; if (c.out) { o.rotation.y += c.rot; o.rotation.z = c.rz; o.position.y += c.hop + .7 - .7 * Math.cos(c.rz); } o.rotation.x -= c.stop > 0 ? .012 : 0; o.scale.set(1, 1, c.out ? .93 : 1); o.updateMatrix();
    M.setMatrixAt(M.count, o.matrix); M.setColorAt(M.count++, col.set(c.cop ? '#f4f6f8' : c.pal ? '#e8a21c' : V.tint[c.c % V.tint.length]));
    const [x, y] = LX[c.k], z = V.l / 2, big = 1 + Math.min(dist, 400) * .009, stop = c.stop > 0;
    for (const e of [-x, x]) {
      if (stop) { put(bulbs, e, y + .05, z + .05, .42, .17, .05, 0, C.stop, 1.6); put(halos, e, y + .05, z + .12, 1.2 * big, .9 * big, 1, 0, C.stop, lights ? .9 : .45); }
      else if (lights) put(halos, e, y + .04, z + .12, .75 * big, .6 * big, 1, 0, C.tail, 1);
      if (lights) { const f = c.flash && t % .3 < .15 ? 2.2 : 1; put(bulbs, e, y, -z - .05, .36, .15, .05, 0, C.head, 1.5); put(halos, e, y, -z - .12, 1.5 * big * f, 1.2 * big * f, 1, Math.PI, C.head, .95); }
    }
    if (c.cop) for (const e of [-1, 1]) { const on = (t * 3.4 + (e > 0 ? .5 : 0)) % 1 < .5, L = e > 0 ? C.red : C.blue; put(bulbs, e * .3, 1.56, .2, .5, .12, .2, 0, L, on ? 2.4 : .35); if (on) { put(halos, e * .3, 1.62, .34, 2.6 * big, 2 * big, 1, 0, L, 1); put(halos, e * .3, 1.62, -.1, 2.6 * big, 2 * big, 1, Math.PI, L, 1); } }
    if ((c.blink || c.out) && beat) { for (const sg of c.out ? [-1, 1] : [c.on ? -c.blink : c.blink]) { const e = sg * (x + .22); for (const [zz, r] of [[z + .07, 0], [-z - .07, Math.PI]]) { put(bulbs, e, y + .02, zz, .2, .17, .06, 0, C.turn, 1.7); put(halos, e, y, zz + (r ? -.08 : .08), .9 * big, .7 * big, 1, r, C.turn, .9); } } }
    if (lights && dist < 260) put(pools, 0, .1, -z - 7.5, 4.6, 1, 15, 0, C.pool, 1);
  }
  for (const m of [bulbs, halos, pools, ...VEH.flatMap(V => [V.m, V.f])]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
