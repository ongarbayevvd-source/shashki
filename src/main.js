import * as T from 'three';
import { $, clamp, lerp, hash, dcx, ROUTES, HALF, LANES, STEP, cx, cy, R, scene, cam, dir, skyU, sky, VEH, gate, route, o, place, buildWorld, setRoute, heightAt, sunAt, wetRoad, warm, split, tun, redo, onRiver, sea, inside as dusk } from './world.js';
import { tunnelView } from './city.js';
import * as C from './car.js';
import * as TR from './traffic.js';
import * as snd from './sound.js';
import * as fx from './fx.js';
import { CARS } from './cars.js';
import { tt, scan, setLang, miss } from './i18n.js';
const { car, rig, shell, seated, flyer, beam, inn, inCam } = C;

/* ---------- баптау ---------- */
const coarse = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
const ON = [[1, 'Қосулы'], [0, 'Өшірулі']];
const OPTS = [
  ['lang', 'Тіл', [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']], 'kk'],
  ['Жүргізу'],
  ['gear', 'Беріліс қорабы', [['auto', 'Автомат'], ['man', 'Механика']], 'man'],
  ['gas', 'Авто газ', ON, coarse ? 1 : 0],
  ['pad', 'Телефондағы басқару', [['wheel', 'Руль'], ['btn', 'Батырма'], ['tilt', 'Наклон']], 'wheel'],
  ['tilt', 'Наклон сезімталдығы', [[40, 'Баяу'], [28, 'Қалыпты'], [18, 'Жылдам']], 28],
  ['sens', 'Руль сезімталдығы', [[.75, 'Баяу'], [1, 'Қалыпты'], [1.3, 'Жылдам']], 1],
  ['assist', 'Жолға түзелуге көмек', ON, 1],
  ['cam', 'Камера', [[0, 'Салон'], [1, 'Капот'], [2, 'Сырттан'], [3, 'Үстінен']], 0],
  ['Менің көлігім'],
  ['car', 'Көлік', CARS.map((c, i) => [i, c.name]), 0],
  ['paint', 'Машина түсі', [['#1d9a96', 'Көгілдір'], ['#c23b50', 'Қызыл'], ['#e8dcc4', 'Ақ'], ['#5b3f86', 'Күлгін'], ['#30363f', 'Қара'], ['#2f63a8', 'Көк'], ['#e0a82e', 'Сары']], '#1d9a96'],
  ['vmax', 'Ең жоғары жылдамдық', [[.7, '250'], [1, '360'], [1.25, '450'], [1.6, '570']], 1],
  ['pull', 'Үдеу күші', [[.7, 'Баяу'], [1, 'Қалыпты'], [1.45, 'Жылдам'], [2.2, 'Ракета']], 1],
  ['turbo', 'Турбо күші', [[0, 'Жоқ'], [.6, 'Әлсіз'], [1, 'Қалыпты'], [1.8, 'Күшті']], 1],
  ['stop', 'Тежегіш', [[.7, 'Жұмсақ'], [1, 'Қалыпты'], [1.4, 'Қатты']], 1],
  ['grip', 'Жолға жабысу', [[.7, 'Тайғақ'], [1, 'Қалыпты'], [1.35, 'Мықты']], 1],
  ['beam', 'Фара', [['low', 'Жақын'], ['high', 'Алыс']], 'low'],
  ['Басқа көліктер'],
  ['dens', 'Саны', [[1.6, 'Аз'], [1, 'Қалыпты'], [.72, 'Көп']], 1],
  ['tspd', 'Жылдамдығы', [[.7, 'Баяу'], [1, 'Қалыпты'], [1.35, 'Жылдам']], 1],
  ['mad', 'Құтырыншақтар', [[0, 'Жоқ'], [.2, '20%'], [.4, '40%'], [.7, '70%']], .2],
  ['lc', 'Озу мен жолақ ауыстыру', ON, 1],
  ['cop', 'Полиция', [[1, 'Қосулы'], [0, 'Жоқ']], 1],
  ['two', 'Қарсы ағын', [['own', 'Трассанікі'], [1, 'Бар'], [0, 'Жоқ']], 'own'],
  ['Дос'],
  ['pal', 'Қасымда жарысатын дос', [[1, 'Қосулы'], [0, 'Жоқ']], 0],
  ['weave', 'Достың шашкасы', [[0, 'Жоқ'], [.5, '50%'], [.85, '85%']], .5],
  ['Камера сезімі'],
  ['head', 'Бас қозғалысы', [[0, 'Жоқ'], [.5, 'Жұмсақ'], [1, 'Толық']], .5],
  ['zoom', 'Газ басқанда көрініс', [[1, 'Кеңейеді'], [-1, 'Жақындайды'], [0, 'Өзгермейді']], 1],
  ['Жол'],
  ['mapt', 'Картаның ауысуы', [[60, '1 минут сайын'], [120, '2 минут сайын'], [0, 'Ауыспайды']], 60],
  ['season', 'Мезгіл', [['own', 'Трассанікі'], ['summer', 'Жаз'], ['autumn', 'Күз'], ['winter', 'Қыс']], 'own'],
  ['time', 'Уақыт', [['own', 'Трассанікі'], ['day', 'Күндіз'], ['dusk', 'Кеш'], ['night', 'Түн']], 'own'],
  ['wet', 'Ауа райы', [['own', 'Мезгілге сай'], ['none', 'Ашық'], ['rain', 'Жаңбыр'], ['snow', 'Қар']], 'own'],
  ['dark', 'Түн қараңғылығы', [[2.2, 'Жарықтау'], [1, 'Қараңғы'], [.45, 'Өте қараңғы']], 1],
  ['Соққы'],
  ['god', 'Өлмейтін режим', ON, 0],
  ['fly', '200+ км/сағ соққанда ұшу', ON, 1],
  ['vib', 'Телефон дірілі', ON, 1],
  ['Көрініс'],
  ['mir', 'Айналар', [[2, 'Үшеуі'], [1, 'Тек ортаңғы'], [0, 'Өшірулі']], 2],
  ['lum', 'Экран жарықтығы', [[.72, 'Көзге жұмсақ'], [.9, 'Қалыпты'], [1.1, 'Жарығырақ']], .9],
  ['fps', 'FPS көрсеткіші', ON, 1],
  ['gfx', 'Графика', [['low', 'Төмен'], ['auto', 'Авто'], ['high', 'Жоғары']], 'auto'],
  ['Дыбыс'],
  ['vol', 'Жалпы дыбыс', [[0, 'Жоқ'], [.5, 'Ақырын'], [1, 'Толық дауыс']], 1],
  ['engine', 'Қозғалтқыш', ON, 1],
  ['pops', 'Глушитель отстрелі', [[0, 'Жоқ'], [1, 'Қалыпты'], [1.6, 'Күшті']], 1],
  ['music', 'Әуен', ON, 1]
];
let save = { best: {}, stars: {}, far: {}, fly: 0, set: {}, pts: 0, km: 0, pass: 0, goals: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('shashki-v1') || localStorage.getItem('samgau-v1') || '{}')); } catch {}
const set = {}; for (const q of OPTS) if (q[1]) set[q[0]] = q[2].some(a => a[0] === (save.set || {})[q[0]]) ? save.set[q[0]] : q[3];
const store = () => { save.set = set; try { localStorage.setItem('shashki-v1', JSON.stringify(save)); } catch {} };

/* ---------- күй ---------- */
const TOPS = [0, 16, 30, 46, 64, 84, 112], PULL = [0, 16, 14, 12, 9.5, 7.5, 6], FLY = 200 / 3.6, tp = g => TOPS[g] * set.vmax;
let rub = 0, seen = 0, state = 'menu', ri = 6, endless = false, s = 0, lat = 0, vl = 0, v = 0, st = 0, time = 0, safe = 0, bumps = 0, yaw = 0, acc = 0, latA = 0, gasP = 0, brakeP = 0, zm = 0, chase = 0, skid = false, turbo = 0, t100 = 0, best = 0, gone = 0, clock = 0, shake = 0, two = 0, gear = 1, shiftT = 0, rpm = 900, nod = 0, spin = 0, flew = 0, rest = 0, wet = 'none';
let pts = 0, combo = 0, comboT = 0, fume = 0, calmT = 0, roll = 0, rollT = 0, slo = 0, kx = 0, kz = 0, kvx = 0, kvz = 0; let chain = 0, mi = 6, mapS = '', mapTm = '', mapW = '', mapT = 0, swapped = false, dk = 0, goalLen = 6000, copT = 0, job = null, jobN = 0, hush = 0; const lp = new T.Vector3(), wp = new T.Vector3();
const inp = { l: 0, r: 0, g: 0, b: 0, h: 0, n: 0, o: 0, a: 0 }, tc = new T.Color(), tv = new T.Vector3(), tw = new T.Vector3(), tq = new T.Quaternion(), te = new T.Euler();
const gp = new T.Vector3(), gv = new T.Vector3(), gs = new T.Vector3(), eye = new T.Vector3();
const clear = () => { for (const k in inp) inp[k] = 0; setWheel(0); };
function look() { setRoute(mi, set.season === 'own' && mapS || set.season, set.time === 'own' && mapTm || set.time, set.dark, +(set.two === 'own' ? ROUTES[ri].two : set.two)); R.toneMappingExposure = set.lum; inn.environment = scene.environment; inn.environmentIntensity = route.night ? .5 : .5; C.dim(route.night ? .22 : 1); C.setPaint(set.paint); C.setCar(set.car); snd.voice(CARS[set.car].voice); fx.shade(route.night ? .3 : 1); wet = set.wet !== 'own' ? set.wet : route.season === 'winter' ? 'snow' : mapW || 'none'; wetRoad(wet === 'rain'); const hi = set.beam === 'high'; beam.intensity = route.night ? (hi ? 1500 : 620) : 0; beam.distance = hi ? 330 : 170; beam.angle = hi ? .42 : .5; C.inHemi.color.set(route.night ? '#7f97c4' : route.low); C.inHemi.intensity = route.night ? .45 : 1.9; C.inDir.intensity = route.night ? .14 : 1.5; }
function start(menu) {
  mi = ri; mapS = mapTm = mapW = ''; mapT = 0; swapped = false; tun.a = tun.b = 1e9; dk = 0; dusk(0); copT = 40; chain = 0; jobN = 0; newJob(); look(); goalLen = route.len; two = +(set.two === 'own' ? ROUTES[ri].two : set.two); s = 0; lat = two ? 5.4 : 1.8; vl = st = 0; v = menu ? 40 : 14; time = 0; safe = menu ? 0 : 2; bumps = 0; yaw = acc = latA = gasP = brakeP = zm = chase = 0; skid = false; C.repair(); fx.clearFx(); pts = combo = comboT = roll = rollT = slo = kx = kz = kvx = kvz = 0; rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); gone = flew = rest = spin = nod = shake = 0; gear = menu ? 4 : 1; shiftT = 0; rpm = 2000;
  flyer.g.visible = false; seated.g.visible = true; shell.scale.set(1, 1, 1); shell.rotation.set(0, 0, 0);
  $('say').classList.remove('go'); turbo = t100 = best = 0; TR.reset(two, ri); if (!menu && set.pal) TR.setPal(true, { s, lat, v }); snd.hold(false); rub = 0;
  state = menu ? 'menu' : 'play'; clear(); ui();
}
function say(t) { const e = $('say'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
const buzz = n => { try { if (set.vib && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(n); } catch {} };
function shiftTo(g, auto) {
  if (g < 1 || g > 6 || shiftT > .2 || state !== 'play' && !auto) return; if (g < gear && v / tp(g) > 1.06) { say(tt('Айналым тым жоғары')); return; }
  const up = g > gear; gear = g; shiftT = .45; nod = up ? 1 : -.6; if (state === 'play') { snd.shift(up, gasP, set.pops); buzz(18); const e = $('gr'); e.classList.remove('kick'); void e.offsetWidth; e.classList.add('kick'); }
}
function motor(dt) {
  shiftT = Math.max(0, shiftT - dt); const x = v / tp(gear), open = shiftT > .17;
  rpm += ((open ? 2600 + x * 2600 : Math.max(900 + gasP * 700, Math.min(x, 1.05) * 7000)) - rpm) * Math.min(1, dt * (open ? 9 : 16));
  const pull = open || x > 1.02 ? 0 : (.25 + .75 * Math.sin(Math.min(x, 1) * Math.PI * .85)) * PULL[gear];
  let a = -.00035 * v * v / (set.vmax * set.vmax) + pull * gasP * set.pull * clamp((104 * set.vmax * (1 + .16 * turbo) - v) / 5, 0, 1) + 13 * turbo * set.turbo * (open ? 0 : 1) * clamp((114 * set.vmax - v) / 8, 0, 1) - 2.5 * (1 - gasP) - 27 * set.stop * brakeP - (inp.h ? 11 : 0); if (x > 1.04) a = Math.min(a, -12); v = clamp(v + a * dt, 0, 118 * set.vmax);
  if (set.gear === 'auto' || state === 'menu') { if (x > .93 && gear < 6) shiftTo(gear + 1, 1); else if (gear > 1 && v < tp(gear - 1) * .62) shiftTo(gear - 1, 1); }
}
function hit(c) {
  if (safe > 0 || state !== 'play') return; const V = VEH[c.k], ds = c.s - s, dx = c.x - lat, sd = Math.sign(dx) || 1, side = .88 + V.w / 2 - Math.abs(dx) < V.l / 2 + 2.1 - Math.abs(ds), fast = v >= FLY, die = fast && !set.god;
  const rel = Math.abs(v - (c.on ? -c.v : c.v)), k = clamp(rel / 42, .3, 1.5) * (side && !fast ? .65 : 1);
  if (side) lp.set(sd * .9, .65, clamp(-ds, -1.8, 1.8)); else lp.set(clamp(dx * .5, -.75, .75), .62, ds < 0 ? 2.1 : -2.1); wp.copy(lp).applyQuaternion(car.quaternion).add(car.position);
  /* екі көліктің де сынығы, ұшқыны, түтіні */
  const tint = V.tint[c.c % V.tint.length]; fx.sparks(wp, Math.round(26 + 60 * k), 5 + 8 * k, vl * .5, -v * .9); fx.debris(wp, Math.round(6 + 16 * k), 3 + 5 * k, vl * .4 + sd, -v * .85, set.paint); fx.debris(wp, Math.round(4 + 10 * k), 3 + 5 * k, sd * 3, -v * .9, tint); fx.smoke(wp, Math.round(5 + 9 * k), .5 + .6 * k, .34, .24, vl * .4, -v * .8, 2.2);
  C.dent(lp, clamp(k, .35, 1.25)); shake = clamp(.35 + k * .55, 0, 1); snd.crash(k); buzz(fast ? [180, 40, 120] : Math.round(60 + 90 * k)); bumps++; C.crack(bumps); chain = combo = comboT = calmT = 0;
  kvx += (side ? 0 : ds < 0 ? 1.1 : -1.5) * k; kvz += sd * (side ? 1.6 : .5) * k;
  /* соғылған көлік серпіліп, айналып кетеді */
  c.out = sd; c.vx = sd * (5 + 5 * k); c.rot = 0; c.spin = (side ? sd * (Math.sign(ds) || 1) : -sd) * (1.2 + 2.4 * k) * (V.w > 2.15 ? .35 : 1) * (c.on ? -1 : 1); c.rz = c.hop = c.ft2 = 0; c.flip = k > .95 && V.w < 2.15 && Math.random() < .7 ? -sd * (c.on ? -1 : 1) : 0; c.fume = .1; if (!side) c.v = c.on ? c.v * .25 : ds > 0 ? c.v + (v - c.v) * .55 : c.v * .6;
  if (die) {
    slo = .75; if (!side) shell.scale.z = .91; gone = 0;
    if (set.fly) { // жүргізуші алдыңғы терезеден ұшады
      top = Math.round(v * 3.6); s0 = s; gp.copy(car.position); gp.y += 1.6; gv.set(vl * .4 + (Math.random() - .5) * 5, 8 + v * .07, -v * .55); gs.set(-5 - Math.random() * 4, (Math.random() - .5) * 3, (Math.random() - .5) * 4); flyer.g.visible = true; seated.g.visible = false; spin = -sd * 2.6; v *= .42; state = 'fly'; flew = rest = 0; say(tt('Белдік тақпапты!')); ui(); return;
    }
    state = 'crash'; spin = -sd * 2.2; roll = -sd; rollT = 0; return;
  }
  safe = 1.1; v = side ? v * (fast ? .7 : .82) : ds < 0 ? Math.max(v, Math.min(c.v, v + 4)) : c.on ? v * .35 : Math.max(v * .45, Math.min(v * .8, c.v)); acc = side ? -10 : -30; yaw = clamp(yaw - sd * (side ? .05 : .09), -.3, .3); while (gear > 1 && v < tp(gear - 1) * .7) gear--;
}
/* көліктің соққыдан кейінгі тербелісі, аунауы, түтіні */
function wreck(dt) {
  kvx += (-kx * 130 - kvx * 9) * dt; kvz += (-kz * 130 - kvz * 9) * dt; kx += kvx * dt * 1.2; kz += kvz * dt * 1.2; const rx = clamp(kx, -.16, .16); let rz = clamp(kz, -.3, .3), hop = 0;
  if (roll) { rollT = Math.min(1, rollT + dt / 1.35); rz = roll * Math.PI * 2 * rollT * (2 - rollT); hop = Math.sin(rollT * Math.PI) * 1.1; if (rollT === 1) { roll = 0; kvx -= .9; fx.sparks(wp.copy(car.position), 30, 6, 0, -v * .6); snd.thud(); } }
  C.shade.visible = !roll; rig.rotation.set(rx, 0, rz); rig.position.set(.7 * Math.sin(rz), hop + .7 - .7 * Math.cos(rz) + Math.abs(rx) * .5, 0);
  fume -= dt; if ((bumps > 2 || state === 'crash' || state === 'fly') && state !== 'menu' && fume < 0) { fume = .07; wp.set(0, .95, -1.6).applyQuaternion(car.quaternion).add(car.position); fx.smoke(wp, 1, .35, bumps > 4 ? .05 : .28, inside ? .1 : .24, 0, -v * .55, .6); }
  if (state === 'play' && bumps) { calmT += dt; if (set.god && calmT > 9) { bumps = 0; calmT = 0; C.repair(); toast(tt('Көлік жөнделді')); } }
}
/* ---------- ұпай мен жетістіктер ---------- */
/* комбо: 1 метрден жақын өткен сайын бір ұпай-нүкте, үш нүкте сайын көбейткіш өседі */
const CLOSE = 1, NEED = 3, HOLD = 6;
function passed(c, side) {
  if (state !== 'play') return; snd.pass(); if (side < 1 && (c.on || c.mad)) snd.horn(); if (v < 14) return; const near = side < CLOSE; if (near) { chain++; const m = Math.min(10, 1 + Math.floor(chain / NEED)); if (m > combo && m > 1) { snd.tone(660 + m * 55, 990 + m * 80, .16, .1); $('cb').classList.remove('up'); void $('cb').offsetWidth; $('cb').classList.add('up'); } combo = m; comboT = HOLD; work('near', 1); if (c.on) work('on', 1); }
  pts += Math.round((near ? side < .45 ? 45 : 30 : 10) * (.6 + v / 55) * (c.on ? 1.5 : 1)) * Math.max(1, combo); work('pass', 1); if (combo >= 2) work('mult', combo, true); if (set.god) return; save.pass++; if (combo >= 5) goal('combo'); if (save.pass >= 100) goal('pass');
}
/* ---------- жол үстіндегі тапсырмалар ---------- */
const JOBS = [['near', '{0} рет жақын өт', 6, 4], ['fast', '250 км/сағ-тан асырып {0} секунд жүр', 8, 4], ['mult', 'Комбоны ×{0} қыл', 3, 1], ['pass', '{0} көліктен оз', 25, 10], ['safe', '{0} км соғылмай жүр', 2, 1], ['on', 'Қарсы жақтағы {0} көліктің жанынан өт', 3, 2]];
function newJob() { const pool = JOBS.filter(q => (q[0] !== 'on' || two) && (!job || q[0] !== job.id)), q = jobN ? pool[Math.floor(Math.random() * pool.length)] : JOBS[0]; job = { id: q[0], text: q[1], need: q[2] + Math.min(4, jobN) * q[3], have: 0 }; }
function work(id, n, abs) { if (!job || job.id !== id || state !== 'play') return; job.have = abs ? Math.max(job.have, n) : job.have + n; if (job.have < job.need) return; jobN++; const p = 200 + 100 * Math.min(8, jobN); pts += p; toast(`${tt('Тапсырма орындалды')} +${p}`); snd.tone(520, 1040, .3, .14); newJob(); }
/* ---------- деңгей ---------- */
const RANKS = [[0, 'Жаңадан бастаған'], [5000, 'Жүргізуші'], [20000, 'Жүйрік'], [60000, 'Лихач'], [150000, 'Шашкист'], [400000, 'Трасса аңызы']], rank = () => { const x = save.xp || 0; let i = 0; while (i < RANKS.length - 1 && x >= RANKS[i + 1][0]) i++; return i; };
/* ---------- карта әр минут сайын туннель ішінде ауысады ---------- */
function mapFlow(dt) {
  if (state === 'play') mapT += dt; const far = tun.a > 1e8;
  if (far && set.mapt && state === 'play' && mapT > set.mapt - 800 / Math.max(v, 25) && (endless || goalLen - s > 1500)) { let a = Math.ceil((s + 760) / 8) * 8; while ([0, 40, 80, 120, 160, 200, 240, 272].some(q => onRiver(a + q))) a += 80; tun.a = a; tun.b = a + 264; swapped = false; redo(); }
  else if (!far && !swapped && s > tun.a + 84) {
    const pick = ROUTES.map((q, i) => i).filter(i => i !== mi && (mi === 6 || i === 6 || Math.random() < .75)), q = pick[Math.floor(Math.random() * pick.length)], c = Math.random(); mi = q === undefined ? 6 : q;
    mapTm = Math.random() < .45 ? ['day', 'dusk', 'night'][Math.floor(Math.random() * 3)] : ''; mapS = mi !== 5 && mi !== 7 && mi !== 1 && c < .4 ? ['summer', 'autumn', 'winter'][Math.floor(c * 7.5)] : ''; mapW = Math.random() < .16 ? 'rain' : ''; swapped = true; mapT = 0; if (set.cam === 3) { const f = $('fade'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); } look(); dusk(dk); toast(`${tt('Жаңа карта:')} ${tt(route.name)}`);
  } else if (swapped && s > tun.b + 240) { tun.a = tun.b = 1e9; swapped = false; redo(); }
}
/* ---------- полиция ---------- */
function police(dt) {
  const c = TR.cop; if (!c) { copT -= dt; if (set.cop && copT < 0 && (combo >= 4 || v > 58 && Math.random() < dt * .012) && TR.callCop({ s, lat, v })) toast(tt('Полиция! Алыстап кет немесе жарты минут ұстатпа')); }
}
const caught = () => { TR.endCop(); copT = 70; pts = Math.round(pts / 2); chain = combo = comboT = 0; toast(tt('Полиция ұстады: ұпайдың жартысы кетті')); snd.tone(330, 160, .5, .2); }, escaped = () => { TR.endCop(); copT = 55; const p = 300 * Math.max(1, combo); pts += p; toast(`${tt('Полициядан құтылдың')} +${p}`); snd.tone(520, 1040, .35, .16); };
const GOALS = [['first', 'Алғашқы мәре', 'Кез келген трассаны бітір'], ['clean', 'Мінсіз', 'Бірде-бір рет соғылмай мәреге жет'], ['fast', 'Жылдамдық шегі', '300 км/сағ-қа жет'], ['combo', 'Шашкист', 'Комбоны ×5-ке жеткіз'], ['pass', 'Жүз озу', 'Барлығы 100 көліктен оз', () => [save.pass, 100]], ['all', 'Барлық жол', 'Барлық трассаны бітір', () => [Object.keys(save.best).length, ROUTES.length]], ['mate', 'Достан озық', 'Доспен жарысып, бірінші кел'], ['far', 'Ұзақ сапар', 'Шексіз режимде 10 км жүр'], ['fly', 'Космонавт', 'Соғысқанда 150 метр ұш'], ['km', 'Жүз шақырым', 'Барлығы 100 км жүр', () => [Math.floor(save.km), 100]]];
function goal(id) { if (set.god || save.goals[id]) return; save.goals[id] = 1; store(); toast(`${tt('Жетістік:')} ${tt(GOALS.find(g => g[0] === id)[1])}`); snd.tone(520, 1040, .35, .2); }
let toastT = 0; function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
function flying(dt) {
  gone += dt; v = Math.max(0, v - 26 * dt); const ps = -gp.z, plat = gp.x - cx(ps), gy = (Math.abs(plat) < 13.5 ? cy(ps) : heightAt(ps, clamp(plat, -400, 400))) + .28;
  if (rest <= 0) {
    gv.y -= 19 * dt; gp.addScaledVector(gv, dt); flyer.g.rotation.x += gs.x * dt; flyer.g.rotation.y += gs.y * dt; flyer.g.rotation.z += gs.z * dt;
    const w = clamp(gv.length() / 22, .15, 1), k = clock * 13, f = (l, a, b, c) => { l.up.rotation.set(Math.sin(k + a) * 1.5 * w, 0, b * w); l.lo.rotation.x = c * (1 + Math.sin(k * 1.2 + a)) * .6 * w; };
    f(flyer.aL, 0, -1.3, 1); f(flyer.aR, 2, 1.3, 1); f(flyer.lL, 1, -.4, -1); f(flyer.lR, 3.4, .4, -1);
    if (gp.y < gy) { gp.y = gy; if (gv.y < -3) { snd.thud(); buzz(40); fx.smoke(gp, 4, .5, .4, .25, 0, gv.z * .3); gv.y *= -.42; gv.x *= .75; gv.z *= .72; gs.multiplyScalar(.7); } else { gv.y = 0; const d = Math.max(0, 1 - 2.2 * dt); gv.x *= d; gv.z *= d; gs.multiplyScalar(d); } if (gv.length() < 1.6) rest = .01; }
    flew = Math.max(flew, ps - s0);
  } else { // тұрып, бөркін түзейді
    rest += dt; const k = clamp((rest - .5) / .7, 0, 1), up = k * k * (3 - 2 * k); flyer.g.rotation.x = lerp(flyer.g.rotation.x % 6.283, 0, up); flyer.g.rotation.z = lerp(flyer.g.rotation.z % 6.283, 0, up); flyer.g.rotation.y = lerp(flyer.g.rotation.y % 6.283, Math.PI, up); gp.y = gy + up * .72;
    for (const l of [flyer.lL, flyer.lR]) { l.up.rotation.set(0, 0, 0); l.lo.rotation.x = 0; } flyer.aL.up.rotation.set(0, 0, 0); flyer.aL.lo.rotation.x = 0; const h = clamp((rest - 1.2) * 4, 0, 1); flyer.aR.up.rotation.set(2.5 * h, 0, .1); flyer.aR.lo.rotation.x = (.8 + .25 * Math.sin(clock * 12)) * h; flyer.head.rotation.z = Math.sin(clock * 5) * .12 * h;
    if (rest > 2.8) finish(false);
  }
  flyer.g.position.copy(gp);
}
let s0 = 0;
function update(dt) {
  clock += dt; const auto = state === 'menu', play = state === 'play'; if (play) s0 = s;
  if (state === 'crash') { v = Math.max(0, v - 45 * dt); gone += dt; if (gone > 2.6) { finish(false); return; } }
  if (state === 'done') v = Math.max(20, v - 30 * dt);
  const pv = v, hb = play && inp.h;
  if (play) { time += dt; const b = inp.b ? 1 : 0, q = !b && (set.gas || inp.g) ? 1 : 0; brakeP += clamp(b - brakeP, -dt * 7, dt * 5); gasP += clamp(q - gasP, -dt * 6, dt * 3.5); const tw2 = inp.n && q && set.turbo ? 1 : 0; if (!tw2 && turbo > .75) { snd.puff(); turbo = .5; } turbo += clamp(tw2 - turbo, -dt * 3.5, dt * 2.6); motor(dt); best = Math.max(best, v); if (v * 3.6 >= 300) goal('fast'); if (chain && (comboT -= dt) <= 0) chain = combo = 0; if (v * 3.6 > 250) work('fast', dt); if (bumps !== hush) { hush = bumps; if (job && job.id === 'safe') job.have = 0; } work('safe', v * dt / 1000); police(dt); if (!set.god) { save.km += v * dt / 1000; if (save.km >= 100) goal('km'); if (endless && s >= 10000) goal('far'); } if (!t100 && v * 3.6 >= 100) t100 = time; } else { turbo = 0; gasP *= 1 - Math.min(1, dt * 4); brakeP *= 1 - Math.min(1, dt * 4); }
  let want = play ? clamp(inp.r - inp.l + inp.a, -1, 1) : 0; const self = auto || state === 'done';
  if (self) {
    if (auto) { v = 40; gear = 4; rpm = 4300; } const lanes = TR.byLane(); let best = 3, bs = -1e9;
    for (let i = two ? 3 : 0; i < 6; i++) { let d = 200; for (const c of lanes[i].cars) if (c.s > s - 8) d = Math.min(d, c.s - s); d -= Math.abs(LANES[i] - lat) * 5; if (d > bs) { bs = d; best = i; } }
    want = clamp((LANES[best] - lat) * .12 - yaw * 4, -.5, .5);
  }
  /* руль көліктің бағытын біртіндеп бұрады, көлік тұмсығы қараған жаққа жүреді */
  const grip = (route.season === 'winter' ? .72 : wet === 'rain' ? .85 : 1) * set.grip, turn = play ? set.sens : 1; st += clamp(want - st, -dt * 4.2 * turn, dt * 4.2 * turn);
  if (state !== 'fly' && state !== 'crash') {
    yaw += st * turn * Math.min(v * .05, 19 * grip / Math.max(v, 8)) * (hb ? 1.6 : 1) * dt;
    if (self || set.assist) yaw *= 1 - Math.min(1, dt * 2.8 * (1 - Math.min(1, Math.abs(st) * 1.5)) * Math.min(1, v / 12)); else yaw -= (Math.atan(dcx(s + 1)) - Math.atan(dcx(s))) * v * dt;
    const ym = lerp(.6, .27, clamp(v / 70, 0, 1)) * (hb ? 1.5 : 1); yaw = clamp(yaw, -ym, ym);
  }
  const go2 = v * Math.sin(yaw), ol = vl; vl += (go2 - vl) * Math.min(1, dt * (hb ? 2.2 : 9 * grip)); latA += (clamp((vl - ol) / dt, -30, 30) - latA) * Math.min(1, dt * 7);
  skid = play && v > 8 && (brakeP > .75 && v > 16 || !!hb || Math.abs(go2 - vl) > 5);
  if (state !== 'fly' && state !== 'crash') lat += vl * dt; else { lat += vl * .4 * dt; vl *= 1 - dt; }
  const lim = HALF - 1; if (Math.abs(lat) > lim) { const imp = Math.abs(vl); lat = clamp(lat, -lim, lim); yaw = -Math.sign(lat) * Math.min(.04, imp * .006); if (play) { v = Math.max(0, v - imp * .7 - 6 * dt); if (imp > 3) { shake = Math.max(shake, Math.min(.8, imp / 16)); snd.thud(); buzz(40); tv.copy(car.position); tv.x += Math.sign(lat); fx.debris(tv, 4, 3, 0, -v * .6, set.paint); chain = combo = 0; } if (v > 9) { wp.set(Math.sign(lat) * .95, .45, (Math.random() - .5) * 3.4).applyQuaternion(car.quaternion).add(car.position); fx.sparks(wp, 3, 2.6, -Math.sign(lat) * 1.5, -v * .9); } } vl = 0; }
  acc += (clamp((v - pv) / dt, -34, 20) - acc) * Math.min(1, dt * 7);
  const ps = s; s += v * Math.cos(yaw) * dt; safe = Math.max(0, safe - dt); shake = Math.max(0, shake - dt * 2); nod *= 1 - Math.min(1, dt * 7);

  const from = Math.max(s, state === 'fly' ? -gp.z : 0), gap = 64 * set.dens * (endless ? Math.max(.7, 1 - s / 40000) : 1); mapFlow(dt);
  TR.step(dt, { caught, escaped, s, ps, lat, v: v * Math.cos(yaw), from, gap, set, play: state === 'play', hit, honk: play && inp.o, rub: () => { const p = TR.pal; wp.set((p && p.x < lat ? -1 : 1) * .92, .6, (Math.random() - .5) * 2).applyQuaternion(car.quaternion).add(car.position); fx.sparks(wp, 2, 2.5, 0, -v * .9); if (clock - rub > .5) { rub = clock; snd.thud(); shake = Math.max(shake, .25); } }, fume: c => { if (Math.abs(c.s - s) > 160) return; place(o, c.s, c.x, .9); fx.smoke(o.position, 1, .55, .2, .26, 0, (c.on ? 1 : -1) * c.v * .5, .7); }, pass: passed });
  dk = tunnelView(s, swapped, set.cam === 3 && state !== 'menu'); dusk(dk); TR.render(s, from - s + 600, !!route.night || wet !== 'none' || dk > .3);
  if (state === 'play' && !endless && s >= goalLen) finish(true);

  place(car, s, lat, 0); car.rotation.y -= yaw; if (state === 'fly' || state === 'crash') { shell.rotation.y += spin * dt; spin *= 1 - dt * 1.6; } else { shell.rotation.z = clamp(latA * .004, -.07, .07); shell.rotation.x = clamp(acc, -28, 16) * .0017 + nod * .015; }
  C.drive(dt, v, st); C.brakeFx.visible = brakeP > .1 || !!route.night || dk > .3; C.brakeFx.material.color.set(brakeP > .1 ? '#ff2a40' : '#8c0f1c'); if (snd.info.pops !== seen) { seen = snd.info.pops; C.flare(v * 3.6, snd.info.size); if (v > 46 && !inside) { const n = v > 68 ? 5 : 2; C.pipeAt(wp); fx.sparks(wp, n, 1.6, 0, -v * .82); } } C.burn(dt, turbo, v * 3.6); C.tyres(dt, skid);
  wreck(dt); if (state === 'fly') flying(dt);
  gate.visible = !endless && state !== 'menu'; place(gate, goalLen, 0, 0); fx.moveFx(dt, -v); buildWorld(Math.floor((state === 'fly' ? Math.max(s, -gp.z - 60) : s) / STEP));
}
let fov = 65, inside = false;
const wob = i => Math.sin(clock * (17 + i % 5 * 3.1) + i * 1.9) * .4;
function view(dt) {
  const tall = cam.aspect < 1, live = state === 'play' || state === 'pause' || state === 'done', mode = live ? set.cam : 2; inside = live && mode === 0; const k = set.head, jolt = shake * k, hum = 0, sp = clamp(v / 45, 0, 1) * k;
  zm += (((live ? gasP * 5 + clamp(acc / 14, 0, 1) * 7 - brakeP * Math.min(1, v / 14) * 10 + turbo * 7 : 0) * set.zoom * .5) - zm) * Math.min(1, dt * 2.2); const dive = clamp(acc, -30, 16);
  car.updateMatrixWorld(true); tq.copy(car.quaternion); eye.set(-.36, 1.16, .35).applyQuaternion(tq).add(car.position); shell.visible = !(live && mode < 2);
  let target;
  if (state === 'fly' || (state === 'over' && flyer.g.visible)) {
    const near = rest > .4; tv.copy(gp).add(tw.set(near ? 1.6 : 3.4, near ? 1.1 : 2.4, near ? 4.2 : 8.5)); cam.position.lerp(tv, gone < dt * 1.5 ? .6 : Math.min(1, dt * 7)); const cs = -cam.position.z; cam.position.y = Math.max(cam.position.y, (Math.abs(cam.position.x - cx(cs)) < 13.5 ? cy(cs) : heightAt(cs, cam.position.x - cx(cs))) + 1); cam.lookAt(gp.x, gp.y + (near ? .3 : 0), gp.z); target = near ? 50 : 62;
  } else if (state === 'menu') {
    const a = .55 + Math.sin(clock * .22) * .75, r = tall ? 8.5 : 6.4; tv.set(Math.sin(a) * r, 1.9, Math.cos(a) * r).applyQuaternion(tq).add(car.position); cam.position.copy(tv); tv.set(0, tall ? -.6 : .55, -1).applyQuaternion(tq).add(car.position); cam.lookAt(tv); target = tall ? 70 : 52;
  } else if (mode < 2) {
    const bob = (Math.sin(s * .55) + .6 * Math.sin(s * 1.37 + 1)) * .0008 * sp, sway = clamp(latA, -22, 22);
    te.set((mode ? -.03 : tall ? -.27 : -.13) - nod * .02 * k + dive * (dive < 0 ? .0024 : .0018) * k + bob * .7 + jolt * wob(1) * .08 + hum * wob(2), -st * .11 + jolt * wob(3) * .08, sway * .0024 * k + jolt * wob(4) * .05 + hum * wob(5), 'YXZ');
    inCam.position.set(-.36 - sway * .0026 * k, 1.16 + bob - Math.abs(nod) * .006 * k, .35 + dive * .0036 * k + clamp(nod, -1, 1) * .02 * k); inCam.quaternion.setFromEuler(te);
    if (mode) cam.position.set(0, 1.02 + bob, -1.9); else cam.position.copy(inCam.position); cam.position.applyQuaternion(tq).add(car.position);
    cam.quaternion.copy(tq).multiply(inCam.quaternion); target = (tall ? 76 : 58) + clamp(v - 40, 0, 80) * .04 + zm;
  } else if (mode === 3) { // жоғарыдан
    chase += (yaw * .5 - chase) * Math.min(1, dt * 3); const b3 = tall ? 36 : 25, cs = s - b3, a = s + (tall ? 22 : 34); cam.position.set(cx(cs) + lat * .62 - Math.sin(chase) * 12, Math.max(cy(cs), cy(s) - 2) + (tall ? 21 : 15.5) + zm * .06, -cs); if (jolt) cam.position.y += wob(6) * jolt;
    cam.lookAt(cx(a) + lat * .62, cy(a), -a); target = (tall ? 47 : 42) + zm * .25;
  } else {
    chase += (yaw * .8 - chase) * Math.min(1, dt * 4.5); const back = (tall ? 9.5 : 7.2) + zm * .09, cs = s - back, a = s + 30;
    cam.position.set(cx(cs) + lat * .95 - Math.sin(chase) * back, cy(cs) + (tall ? 4.2 : 2.9) + Math.sin(s * .5) * .012 * sp, -cs); if (jolt) { cam.position.x += wob(7) * jolt; cam.position.y += wob(8) * jolt; }
    cam.lookAt(cx(a) + lat * .85 + Math.sin(chase) * 24, cy(a) + (tall ? 1 : .6) + dive * .03 * k, -a); cam.rotateZ(-clamp(latA, -22, 22) * .0016 * k); target = (tall ? 76 : 58) + clamp(v - 40, 0, 80) * .07 + zm;
  }
  fov += (target - fov) * Math.min(1, dt * 6); cam.fov = fov; cam.updateProjectionMatrix(); inCam.fov = fov; inCam.aspect = cam.aspect; inCam.updateProjectionMatrix();
  sky.position.copy(cam.position); sea.position.x = cam.position.x; sea.position.z = cam.position.z; skyU.t.value = clock; tv.set(0, 0, -38).applyQuaternion(tq).add(state === 'fly' ? gp : car.position); sunAt(tv);
  beam.position.set(0, .9, -2.3).applyQuaternion(tq).add(car.position); beam.target.position.set(0, -.6, -40).applyQuaternion(tq).add(car.position);
  C.weather(dt, wet, state === 'fly' ? 12 : v, cam.position);
  if (inside) C.cabin(dt, { steer: st, shift: shiftT ? 1 - shiftT / .45 : 0, gear, kmh: v * 3.6, rpm, wet: wet !== 'none', vm: set.vmax, turbo, clock, tall, vl });
}
R.autoClear = false; cam.layers.enable(2);
function draw() {
  R.shadowMap.needsUpdate = dir.castShadow; const mf = !mfE.hidden && ['play', 'pause', 'crash'].includes(state); if (inside) C.mirrors(set.mir, set.gfx === 'high'); else if (mf) C.mirrors(1); R.clear(); const gl = R.getContext();
  if (inside) { gl.depthRange(0, .02); R.render(inn, inCam); gl.depthRange(0, 1); } split.on = inside; R.render(scene, cam); split.on = false;
  if (inside) { gl.depthRange(0, .02); inCam.layers.set(1); R.render(inn, inCam); inCam.layers.set(0); gl.depthRange(0, 1); if (set.mir === 2 && cam.aspect < 1) { R.clearDepth(); C.overlay(cam.aspect); } }
  else if (mf) { R.clearDepth(); C.topMirror(mfB || (mfB = mfE.getBoundingClientRect()), innerWidth || 1, innerHeight || 1); }
}
const mfE = $('mf'); let mfB = null;

/* ---------- интерфейс ---------- */
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`, starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n), aim = () => goalLen / 52;
function ui() {
  const b = document.body, m = set.cam && set.cam < 3 && set.mir ? 1 : 0; Object.assign(b.dataset, { s: state, pad: set.pad, gear: set.gear, gas: set.gas, cam: set.cam, mf: m }); $('mf').hidden = !m; mfB = null; $('mate').setAttribute('aria-pressed', !!set.pal); $('mate2').textContent = tt(set.pal ? 'Досты алып тастау' : 'Дос қосу'); $('fps').hidden = !set.fps; $('mode').textContent = tt(endless ? 'Режим: шексіз' : 'Режим: мәреге дейін');
  for (const q of $('lang').children) q.setAttribute('aria-pressed', q.dataset.l === set.lang); $('rk').textContent = `${tt(RANKS[rank()][1])}${save.xp ? ' · ' + (save.xp || 0).toLocaleString('ru-RU') + ' ' + tt('ұпай') : ''}`; $('cn').textContent = tt(CARS[set.car].name); $('ct').textContent = tt(CARS[set.car].note);
  $('list').innerHTML = ROUTES.map((r, i) => `<button data-i="${i}" aria-pressed="${i === ri}" style="--a:${r.top};--b:${r.low};--g:${r.ga}"><i></i><b>${tt(r.name)}</b><span>${tt(r.note)}</span><em>${endless ? ((save.far[i] || 0) / 1000).toFixed(1) + ' ' + tt('км') : starTxt(save.stars[i] || 0) + (save.best[i] ? ' ' + fmt(save.best[i]) : '')}</em></button>`).join('');
}
let sheet = 'set';
function opts() {
  $('sth').textContent = tt(sheet === 'set' ? 'Баптау' : sheet === 'help' ? 'Қалай ойнау' : 'Жетістіктер');
  if (sheet === 'help') {
    const k = (a, b) => `<div class="o"><span>${tt(b)}</span><div>${a.map(x => `<kbd>${x}</kbd>`).join('')}</div></div>`, h = a => `<h3>${tt(a)}</h3>`, p = a => `<p class="txt">${tt(a)}</p>`;
    const pc = h('Компьютер') + k(['↑', '↓', '←', '→'], 'Газ, тежеу, руль') + k(['Shift'], 'Турбо') + k(['E', 'Q'], 'Беріліс ауыстыру (механика)') + k([tt('Бос орын')], 'Қол тежегіші') + k(['H'], 'Сигнал: алдағы көлік жол береді') + k(['C'], 'Камераны ауыстыру') + k(['L'], 'Фараны ауыстыру') + k(['F'], 'Досты қосу, алып тастау') + k(['R'], 'Қайта бастау') + k(['Esc'], 'Кідірту');
    const ph = h('Телефон') + p('Газ, тежеу, турбо, сигнал батырмалары экранның астында. Баптаудан рульдің орнына батырманы не наклонды таңдауға болады.') + p('Наклон: телефонды екі қолмен ұстап, руль сияқты бұр. Түзу ұстасаң, көлік түзу жүреді.');
    $('opts').innerHTML = (coarse ? ph : pc) + h('Ұпай мен комбо') + p('Көліктің жанынан 1 метрден жақын өтсең, бір нүкте жанады. Үш нүкте сайын ұпай көбейткіші бір саты өседі: ×2, ×3, ×10-ға дейін. 6 секунд жақын өтпесең не соғылсаң, комбо басынан басталады.') + p('Әр минут сайын туннельден өтесің, арғы жағында жаңа карта. Комбо ×4-ке жеткенде полиция қууы мүмкін: 130 метр алыстап кетсең немесе жарты минут ұстатпасаң, бонус аласың.') + p('200 км/сағ-тан асқанда соқсаң, ойын бітеді. Баптаудағы «Өлмейтін режим» қосулы болса, бітпейді.') + (coarse ? pc : ph) + h('Джойстик') + p('Сол стик: руль, RT: газ, LT: тежеу, A: турбо, B: қол тежегіші, X: сигнал, Y: камера, LB / RB: беріліс.') + h('Телефонға орнату') + p('Android: Chrome мәзірі → «Басты экранға қосу». iPhone: Safari-де «Бөлісу» → «Басты экранға қосу». Содан кейін интернетсіз де ашылады.'); return;
  }
  if (sheet === 'goals') { $('opts').innerHTML = GOALS.map(([id, a, b, f]) => { const ok = save.goals[id], q = f && f(); return `<div class="g${ok ? ' ok' : ''}"><i>${ok ? '✓' : ''}</i><div><b>${tt(a)}</b><span>${tt(b)}</span></div><em>${ok ? tt('Орындалды') : q ? `${Math.min(q[0], q[1])} / ${q[1]}` : ''}</em></div>`; }).join(''); return; }
  $('opts').innerHTML = OPTS.map(q => q[1] ? `<div class="o"><span>${tt(q[1])}</span><div>${q[2].map((a, i) => `<button data-k="${q[0]}" data-n="${i}" aria-pressed="${set[q[0]] === a[0]}">${q[0] === 'paint' ? `<i style="background:${a[0]}"></i>` : ''}${q[0] === 'lang' || /^\d+%?$/.test(a[1]) ? a[1] : tt(a[1])}</button>`).join('')}</div></div>` : `<h3>${tt(q[0])}</h3>`).join('') + `<p class="src">${tt('Мотор дыбысы')}: BMW M5 F90, FiExhaust; Mercedes-Benz G63, DEXi; Porsche 911 GT3 RS, Automotion Media, NEW CARS 2015 Official; Audi RS6, Hi_5 (YouTube), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, ${tt('өңделген')}. ${tt('Сигнал')}: 15HPanska_Ruttner_Jan, CC0.</p>`;
}
$('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = OPTS.find(x => x[0] === b.dataset.k && x[1]); set[q[0]] = q[2][b.dataset.n][0]; store(); if (q[0] === 'lang') speak(); snd.volume(set.vol); look(); if (q[0] === 'pal' && state === 'pause') TR.setPal(!!set.pal, { s, lat, v }); if (q[0] === 'gfx') gfx(); if (q[0] === 'pad') { clear(); if (set.pad === 'tilt') askTilt(); } const y = $('opts').scrollTop; opts(); $('opts').scrollTop = y; if (state === 'menu' && (q[0] === 'two' || q[0] === 'dens')) start(true); ui(); };
const openSet = (on, what = 'set') => { document.body.classList.toggle('set', on); if (on) { sheet = what; opts(); $('opts').scrollTop = 0; } };
$('helpb').onclick = () => openSet(true, 'help'); $('goalb').onclick = () => openSet(true, 'goals');
function speak() { setLang(set.lang); TR.setTag(tt('Дос')); } $('lang').onclick = e => { const l = e.target.dataset.l; if (l) { set.lang = l; store(); speak(); ui(); } };
const pickCar = d => { set.car = (set.car + d + CARS.length) % CARS.length; store(); look(); ui(); }; $('cl').onclick = () => pickCar(-1); $('cr').onclick = () => pickCar(1);
function finish(win) {
  const thrown = state === 'fly', god = set.god, rows = [], rec = (a, b) => rows.push([tt(a), b]); state = win ? 'done' : 'over'; let h;
  if (thrown) { const m = Math.round(flew); h = tt('{0} метр ұштың', m); if (m >= 150) goal('fly'); rec('Соққан жылдамдық', `${top} ${tt('км/сағ')}`); rec('Ұшу рекорды', (save.fly = Math.max(save.fly || 0, m)) + ' ' + tt('м')); }
  if (endless) { const old = save.far[ri] || 0; if (!thrown) h = tt(s > old ? 'Жаңа рекорд!' : 'Сапар бітті'); save.far[ri] = Math.max(old, Math.round(s)); rec('Қашықтық', (s / 1000).toFixed(2) + ' ' + tt('км')); rec('Үздік жол', (save.far[ri] / 1000).toFixed(2) + ' ' + tt('км')); }
  else if (win) {
    if (god) { h = tt('Мәреге жеттің!'); rec('Уақыт', fmt(time)); }
    else { const n = 1 + (time <= aim()) + (bumps === 0); save.stars[ri] = Math.max(save.stars[ri] || 0, n); save.best[ri] = Math.min(save.best[ri] || 1e9, time); h = starTxt(n); rec('Уақыт', tt('{0} (мақсат {1})', fmt(time), fmt(aim()))); rec('Үздік', fmt(save.best[ri])); goal('first'); if (!bumps) goal('clean'); if (Object.keys(save.best).length >= ROUTES.length) goal('all'); }
    rec('Соғылу', bumps ? tt('{0} рет', bumps) : tt('жоқ, таза өттің')); snd.tone(440, 880, .5, .3);
  } else { h = h || tt('Машина сынды'); rec('Қашықтық', `${(s / 1000).toFixed(1)} / ${(goalLen / 1000).toFixed(1)} ${tt('км')}`); }
  if (win && TR.pal) { const first = TR.pal.s <= s; rec('Доспен жарыс', tt(first ? 'сен бірінші келдің' : 'дос бірінші келді')); if (first) goal('mate'); }
  if (!god) { save.pts = Math.max(save.pts || 0, pts); const was = rank(); save.xp = (save.xp || 0) + pts; if (rank() > was) toast(`${tt('Жаңа деңгей:')} ${tt(RANKS[rank()][1])}`); } rec('Ұпай', pts); if (!god) rec('Үздік ұпай', save.pts); rec('Ең жоғары жылдамдық', `${Math.round(best * 3.6)} ${tt('км/сағ')}`); if (t100) rec('0–100 км/сағ', `${t100.toFixed(1)} ${tt('с')}`); store();
  $('rt').textContent = h; $('rr').innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('') + (god ? `<p class="txt">${tt('Өлмейтін режим: рекорд сақталмайды')}</p>` : ''); $('next').hidden = !(win && ri < ROUTES.length - 1); ui();
}
let top = 0;
function hud() {
  if (state === 'play') top = Math.round(v * 3.6); else return; $('spd').textContent = top; $('tm').textContent = fmt(time); const pl = TR.pal, pd = pl ? Math.round(pl.s - s) : 0; $('pd').hidden = !pl; if (pl) $('pd').textContent = `${tt('Дос')} ${pd > 0 ? '+' : ''}${pd} ${tt('м')}`; $('ds').textContent = endless ? (s / 1000).toFixed(1) + ' ' + tt('км') : `${(s / 1000).toFixed(1)} / ${(goalLen / 1000).toFixed(1)} ${tt('км')}`; $('sc').textContent = `${pts} ${tt('ұпай')}${set.god ? ' ∞' : ''}`; const cb = $('cb'); cb.classList.toggle('on', chain > 0); const mt = Math.max(1, combo); $('cx').textContent = '×' + mt; for (let i = 0; i < 3; i++) cb.children[1].children[i].className = chain && (mt >= 10 || i < chain % NEED || 0) ? 'f' : ''; $('ctm').style.width = (chain ? comboT / HOLD * 100 : 0) + '%'; const cp = TR.cop; $('jb').textContent = cp ? `${tt('Полиция')} ${Math.max(0, Math.round(s - cp.s))} ${tt('м')} · ${Math.ceil(cp.left)} ${tt('с')}` : `${tt(job.text, job.need)} · ${job.id === 'safe' ? job.have.toFixed(1) : Math.floor(job.have)}/${job.need}`; $('jb').className = cp ? 'cop' : '';
  $('pr').style.width = (endless ? 0 : clamp(s / route.len * 100, 0, 100)) + '%'; $('gr').textContent = gear; const x = rpm / 7000; $('rb').style.width = clamp(x * 100, 0, 100) + '%'; $('rb').className = x > .86 ? 'hot' : ''; $('sp').classList.toggle('danger', v >= FLY);
}
const pause = p => { if (p && state === 'play') state = 'pause'; else if (!p && state === 'pause') state = 'play'; else return; clear(); ui(); };
const go = () => { snd.wake(set.vol); if ((save.hint || 0) < 3) { save.hint = (save.hint || 0) + 1; setTimeout(() => state === 'play' && toast(tt('Көліктің қасынан 1 метрден жақын өт: нүкте жанады')), 1500); } if (set.gfx === 'auto' && shown >= 57 && !dir.castShadow) { try { sessionStorage.removeItem('shashki-q'); } catch {} gfx(); } start(false); if (set.pad === 'tilt') { askTilt(); say(tt('Телефонды руль сияқты бұр')); } }, camNext = () => { set.cam = (set.cam + 1) % 4; store(); ui(); };
$('list').onclick = e => { const b = e.target.closest('button'); if (b) { ri = +b.dataset.i; start(true); } };
$('mode').onclick = () => { endless = !endless; ui(); };
$('play').onclick = $('again').onclick = $('re2').onclick = go; $('res').onclick = () => { snd.wake(set.vol); pause(false); };
$('next').onclick = () => { ri++; go(); };
for (const b of document.querySelectorAll('.home')) b.onclick = () => start(true);
for (const b of document.querySelectorAll('.gear')) b.onclick = () => openSet(true); $('setx').onclick = () => openSet(false);
const hb2 = $('horn'); hb2.onpointerdown = e => { e.preventDefault(); try { hb2.setPointerCapture(e.pointerId); } catch {} inp.o = 1; }; hb2.onpointerup = hb2.onpointercancel = hb2.onlostpointercapture = () => { inp.o = 0; };
function mate() { set.pal = set.pal ? 0 : 1; store(); if (state === 'play') { TR.setPal(!!set.pal, { s, lat, v }); say(tt(set.pal ? 'Дос қосылды' : 'Дос кетті')); } ui(); } $('mate').onclick = () => { mate(); $('mate').blur(); }; $('mate2').onclick = mate; $('pause').onclick = () => pause(true); $('cam').onclick = () => { camNext(); $('cam').blur(); };
$('full').onclick = () => { try { const d = document, p = d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch {} };
if (!document.documentElement.requestFullscreen) $('full').hidden = true;
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'g', KeyW: 'g', Space: 'h', ShiftLeft: 'n', ShiftRight: 'n', ArrowDown: 'b', KeyS: 'b', KeyH: 'o' };
addEventListener('keydown', e => {
  if (document.body.classList.contains('set')) { if (e.code === 'Escape') openSet(false); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') pause(state === 'play'); else if (e.code === 'KeyC') camNext(); else if (e.code === 'KeyL' && !e.repeat) { set.beam = set.beam === 'low' ? 'high' : 'low'; store(); look(); } else if (e.code === 'KeyF') { if (!e.repeat) mate(); } else if (e.code === 'KeyR' && state !== 'menu') go();
  else if ((e.code === 'KeyE' || e.code === 'KeyQ') && !e.repeat) shiftTo(gear + (e.code === 'KeyE' ? 1 : -1));
  else if (e.code === 'Enter' && e.target.tagName !== 'BUTTON' && ['menu', 'pause', 'over', 'done'].includes(state)) state === 'pause' ? pause(false) : go();
  else if (KEY[e.code] && state === 'play') { inp[KEY[e.code]] = 1; e.preventDefault(); }
});
addEventListener('keyup', e => { if (KEY[e.code]) inp[KEY[e.code]] = 0; });
for (const b of document.querySelectorAll('.pad[data-k]')) { const k = b.dataset.k, off = () => { inp[k] = 0; b.classList.remove('on'); }; b.onpointerdown = e => { e.preventDefault(); if (k === 'up' || k === 'dn') { shiftTo(gear + (k === 'up' ? 1 : -1)); return; } try { b.setPointerCapture(e.pointerId); } catch {} inp[k] = 1; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; }
/* экрандағы руль */
const wh = $('wheel'); let wa = 0, wl = null;
function setWheel(a) { wa = a; inp.a = clamp(a / 1.3, -1, 1); $('wheel').style.transform = `rotate(${a}rad)`; }
const ang = e => { const r = wh.parentElement.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
wh.onpointerdown = e => { e.preventDefault(); try { wh.setPointerCapture(e.pointerId); } catch {} wl = ang(e); };
wh.onpointermove = e => { if (wl === null) return; const a = ang(e); let d = a - wl; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; wl = a; setWheel(clamp(wa + d, -1.6, 1.6)); };
wh.onpointerup = wh.onpointercancel = wh.onlostpointercapture = () => { wl = null; };
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => pause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
if (coarse) document.body.classList.add('touch');
/* ---------- наклон: телефонды руль сияқты бұру ---------- */
let tiltOn = false, tiltSeen = 0, tiltV = 0;
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return; tiltSeen = 1; if (set.pad !== 'tilt') return; const r = Math.PI / 180, b = e.beta * r, g = e.gamma * r, a = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * r;
  const deg = Math.asin(clamp(Math.cos(b) * Math.sin(g) * Math.cos(a) + Math.sin(b) * Math.sin(a), -1, 1)) / r, d = Math.max(0, Math.abs(deg) - 1.5) / (set.tilt - 1.5); tiltV += (Math.sign(deg) * Math.min(1, d) ** 1.25 - tiltV) * .45; if (state === 'play') inp.a = tiltV;
}
async function askTilt() {
  const D = window.DeviceOrientationEvent, fail = () => { if (set.pad !== 'tilt') return; set.pad = 'wheel'; inp.a = 0; store(); ui(); if (document.body.classList.contains('set')) opts(); toast(tt('Наклон датчигі жауап бермеді, руль қосылды. Ойынды телефон браузерінде не орнатылған қолданбада аш.')); };
  if (coarse && state === 'play') try { const q = document.documentElement; if (q.requestFullscreen && !document.fullscreenElement) q.requestFullscreen().then(() => screen.orientation.lock(screen.orientation.type)).catch(() => {}); } catch {}
  if (!D) return fail(); if (D.requestPermission) { try { if (await D.requestPermission() !== 'granted') return fail(); } catch { return fail(); } }
  if (!tiltOn) { tiltOn = true; addEventListener('deviceorientation', onTilt); } if (!tiltSeen) setTimeout(() => { if (!tiltSeen) fail(); }, 1800);
}
/* ---------- джойстик ---------- */
const jp = {}; let joyOff = false;
function joy() {
  if (joyOff || !navigator.getGamepads) return; let p; try { p = [...navigator.getGamepads()].find(q => q && q.connected); } catch { joyOff = true; return; } if (!p) return;
  const on = i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .3) ? 1 : 0, edge = (i, f) => { const n = on(i); if (n && !jp[i]) f(); jp[i] = n; }; edge(9, () => state === 'play' ? pause(true) : state === 'pause' ? pause(false) : go()); if (state !== 'play') return;
  for (const [k, i] of [['g', 7], ['b', 6], ['n', 0], ['h', 1], ['o', 2]]) { const n = on(i); if (n !== (jp[k] || 0)) inp[k] = jp[k] = n; } edge(3, camNext); edge(4, () => shiftTo(gear - 1)); edge(5, () => shiftTo(gear + 1));
  const x = p.axes[0] || 0, a = Math.abs(x) < .1 ? 0 : Math.sign(x) * ((Math.abs(x) - .1) / .9) ** 1.4; if (a || jp.a) inp.a = jp.a = a;
}

let ratio = 1, last = 0, slow = 0, bad0 = 0;
const tier = () => { try { sessionStorage.setItem('shashki-q', dir.castShadow ? '' : ratio <= 1 ? '2' : '1'); } catch {} }, known = () => { try { return +sessionStorage.getItem('shashki-q') || 0; } catch { return 0; } };
const floor = () => Math.min(devicePixelRatio || 1, 1) * (coarse ? 1 : .9), full = () => clamp(devicePixelRatio || 1, 1, coarse ? 1.75 : 1.5), least = floor;
function gfx() { const d = devicePixelRatio || 1, g = set.gfx; ratio = g === 'low' ? Math.min(d, 1) : g === 'high' ? Math.min(Math.max(d, 1) * 1.5, 2.5) : full(); dir.castShadow = g === 'high' || (g === 'auto' && !known()); if (g === 'auto' && known()) ratio = Math.max(floor(), 1); slow = 0; bad = good = 0; cap = 9; C.lean.v = g === 'low' ? 1 : 0; size(); }
function size() { const w = innerWidth || 1, h = innerHeight || 1; R.setPixelRatio(ratio); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); mfB = null; }
addEventListener('resize', size); scan(document.body); speak(); gfx(); start(true); warm(C.rt);
function tick(dt) { joy(); if (slo > 0) { slo -= dt; dt *= .35; } if (state !== 'pause' && state !== 'over') update(dt); view(state === 'pause' ? .0001 : dt); if (wl === null && wa) setWheel(Math.abs(wa) < .02 ? 0 : wa * (1 - Math.min(1, dt * 9))); const pl = TR.pal; snd.hold(state === 'play' && !!inp.o); snd.run(dt, { play: state === 'play', v, rpm, tone: C.tone(), gas: gasP, cut: shiftT > .17, limit: gear < 6 && v > tp(gear) * 1.015 && gasP > .5, cop: TR.cop && Math.abs(TR.cop.s - s) + 1, tun: dk, music: set.music, engine: set.engine, skid, turbo, pops: set.pops, inside, pal: pl && { d: Math.hypot(pl.s - s, pl.x - lat), x: pl.x - lat, v: pl.v } }); hud(); draw(); }
let smooth = 1 / 60, fn = 0, ft = 0, bad = 0, good = 0, cap = 9, shown = 0;
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t;
  if (raw < .25) { fn++; ft += raw; }
  if (ft >= .5) { // жарты секунд сайын: FPS-ті көрсетіп, керек болса анықтықты аз-аздан реттейді
    const ms = ft / fn * 1000; shown = Math.round(1000 / ms); $('fps').textContent = shown + ' FPS'; fn = ft = 0;
    if (set.gfx === 'auto' && state !== 'pause' && !document.hidden) {
      if (ms > 18.2) { good = 0; if (++bad >= 2) { bad = 0; if (ratio > floor() + .01) { cap = ratio; ratio = Math.max(floor(), ratio * (ms > 24 ? .84 : .92)); size(); } else if (C.lean.v < 1) C.lean.v = 1; else if (dir.castShadow && ms > 21) { dir.castShadow = false; tier(); } } }
      else { bad = 0; if (++good >= 16 && ratio < full() - .01 && ratio * 1.06 < cap) { good = 0; ratio = Math.min(full(), ratio * 1.06); size(); } else if (good > 60) { good = 0; cap = 9; } }
    }
  }
  smooth += (clamp(raw, .002, .04) - smooth) * .18; tick(smooth);
}
requestAnimationFrame(frame);
window.shashki = { shot: (x, y, z, ty = .7, f = 34) => { shell.visible = true; tv.set(x, y, z).applyQuaternion(car.quaternion).add(car.position); cam.position.copy(tv); cam.fov = f; cam.updateProjectionMatrix(); cam.lookAt(car.position.x, car.position.y + ty, car.position.z); R.clear(); R.render(scene, cam); }, miss, onTilt, rig, save, jump: q => { s = q; }, crash: (k = 0, dx = .4, ds = 3, on = false) => { const c = TR.cars.find(q => !q.out && !q.pal); c.k = k; c.on = on; c.x = lat + dx; c.s = s + ds; safe = 0; hit(c); return c; }, cam, inCam, snd, pal: () => TR.pal, fps: () => shown, lean: C.lean, tick, sim: update, inp, set, shiftTo, map: () => ({ mi, mapT, a: tun.a, swapped, dk, job, chain, combo, pts, cop: TR.cop }), setT: q => { mapT = q; }, get: () => ({ state, s, lat, v, time, bumps, turbo, t100, yaw, st, acc, fov, zm, ri, gear, rpm, flew, two }), gfxInfo: () => ({ prog: R.info.programs.map(p => p.name + p.id + ":" + p.usedTimes), ratio, shadow: dir.castShadow, calls: R.info.render.calls, tris: R.info.render.triangles, w: R.domElement.width }), lanes: TR.byLane, cars: () => TR.cars, put: q => { if ('lat' in q) lat = q.lat; if ('safe' in q) safe = q.safe; if ('ri' in q) ri = q.ri; if ('v' in q) v = q.v; if ('gear' in q) gear = q.gear; if ('s' in q) s = q.s; if ('chain' in q) { chain = q.chain; combo = 1 + Math.floor(chain / 3); comboT = 6; } } };
if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]') && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
