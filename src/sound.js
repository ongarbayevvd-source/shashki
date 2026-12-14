// Мотор мен сигнал: нақты жазбалардан (audio/README.md). Қалғаны кодпен жасалады.
import { clamp } from './world.js';
import f90 from './audio/f90.mp3';
import f90c from './audio/cue.json';
import g63 from './audio/g63.mp3';
import g63c from './audio/g63.json';
import gt3 from './audio/gt3.mp3';
import gt3c from './audio/gt3.json';
import rs6 from './audio/rs6.mp3';
import rs6c from './audio/rs6.json';
const BANK = { f90: { d: f90, cue: f90c }, g63: { d: g63, cue: g63c }, gt3: { d: gt3, cue: gt3c }, rs6: { d: rs6, cue: rs6c } };
let ac, master, wind, sq, sir, nb, tunG, V = null, want0 = 'f90', buf = null, cue = f90c, bus, cab, shelf, echo, L = null, pal = null, beat = 0, note = 4, step = 0, load = 0, burst = 0, next = 0, was = 0, held = null, hush = 0;
const plucks = {}, SC = [147, 165, 196, 220, 247, 294, 330, 392, 440];
export const info = { ready: false, pops: 0, size: 0, voice: '' };
export function wake(vol) {
  if (ac) { ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .18;
  master = ac.createGain(); master.connect(lim).connect(ac.destination); volume(vol);
  nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(), band = (f, q) => { const a = { f: ac.createBiquadFilter(), g: ac.createGain() }; a.f.type = 'bandpass'; a.f.frequency.value = f; a.f.Q.value = q; a.g.gain.value = 0; n.connect(a.f).connect(a.g).connect(master); return a; }; n.buffer = nb; n.loop = true; wind = band(400, 1); sq = band(1250, 9); n.start();
  { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(); o.type = 'triangle'; o.frequency.value = 900; m.type = 'triangle'; m.frequency.value = .42; mg.gain.value = 320; m.connect(mg).connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 1900; g.gain.value = 0; o.connect(f).connect(g).connect(master); o.start(); m.start(); sir = g; }
  /* мотор жолы: бас → салон сүзгісі → шығыс, отстрелге көше жаңғырығы */
  bus = ac.createGain(); shelf = ac.createBiquadFilter(); shelf.type = 'lowshelf'; shelf.frequency.value = 170; shelf.gain.value = 5; cab = ac.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = 12000; cab.Q.value = .4; bus.connect(shelf).connect(cab).connect(master);
  const ir = ac.createBuffer(2, Math.round(ac.sampleRate * .55), ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let y = 0; for (let i = 0; i < q.length; i++) { const k = i / q.length; y += ((Math.random() * 2 - 1) - y) * .35; q[i] = y * Math.exp(-k * 7) * (i < 500 ? i / 500 : 1); } }
  echo = ac.createConvolver(); echo.buffer = ir; const eg = ac.createGain(); eg.gain.value = .5; echo.connect(eg).connect(cab); tunG = ac.createGain(); tunG.gain.value = 0; bus.connect(tunG).connect(echo); beat = ac.currentTime + .1;
  decode('f90').then(b => { // сигнал мен дос осы жазбадан
    buf = b; const f = ac.createBiquadFilter(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; f.type = 'lowpass'; f.frequency.value = 2200; if (p) f.connect(p).connect(master); else f.connect(master); pal = { p, q: mk(b, f90c.on[4], f) }; info.ready = true;
  }).catch(() => {}); voice(want0);
}
function decode(id) { const q = BANK[id]; return q.p || (q.p = (async () => { const bin = atob(q.d), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); return q.b = await ac.decodeAudioData(u.buffer); })()); }
function mk(b, [r, at, len], to) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = at; s.loopEnd = at + len; g.gain.value = 0; s.connect(g).connect(to); s.start(0, at + Math.random() * len); return { r, s, g }; }
/* әр көліктің өз моторы: жазбасы алғаш керек болғанда ғана ашылады */
export function voice(id) {
  want0 = BANK[id] ? id : 'f90'; if (!ac || info.voice === want0) return; decode(want0).then(b => {
    if (info.voice === want0 || !b) return; const id = want0; if (!BANK[id].b) return; info.voice = id; const c = BANK[id].cue, old = L; L = { off: c.off.map(q => mk(BANK[id].b, q, bus)), on: c.on.map(q => mk(BANK[id].b, q, bus)) }; V = BANK[id];
    if (old) for (const q of [...old.off, ...old.on]) { q.g.gain.cancelScheduledValues(ac.currentTime); q.g.gain.setTargetAtTime(0, ac.currentTime, .04); q.s.stop(ac.currentTime + .3); }
  }).catch(() => {});
}
export const volume = v => { if (master) master.gain.value = v * .85; };
function pluckAt(f, at, vol) {
  if (!plucks[f]) { const N = Math.round(ac.sampleRate / f), n = Math.round(ac.sampleRate * .9), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = i < N ? Math.random() * 2 - 1 : (d[i - N] + (i > N ? d[i - N - 1] : 0)) * .496; plucks[f] = b; }
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = vol; s.buffer = plucks[f]; s.connect(g).connect(master); s.start(at);
}
export function tone(f, f2, d, vol, type = 'sine') { if (!ac) return; const t = ac.currentTime, q = ac.createOscillator(), g = ac.createGain(); q.type = type; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); q.connect(g).connect(master); q.start(); q.stop(t + d); }
function noise(f, f2, d, vol, delay = 0) { if (!ac) return; const t = ac.currentTime + delay, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + d); }
/* отстрел: жазбадан алынған бір шарт */
function pop(vol, at = 0) { if (!V) return; const t = ac.currentTime + at, c = V.cue.pop, [a, len] = c[Math.floor(Math.random() * c.length)], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = V.b; s.playbackRate.value = .72 + Math.random() * .55; g.gain.value = vol; s.connect(g); g.connect(bus); g.connect(echo); s.start(t, a, len); info.pops++; info.size = vol; }
export const shift = (up, gas, pops) => { noise(2600, 1400, .045, .16, .06); noise(1500, 900, .05, .2, .18); if (up && gas > .4 && pops) { pop(1.1 * Math.min(1.3, pops), .05); if (Math.random() < .6) pop(.5 * pops, .12); } };
/* сигнал: басып тұрғанда үзілмейді */
function honk(vol, far, d) {
  if (!buf) return null; const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), [a, len] = cue.horn; s.buffer = buf; s.loop = true; s.loopStart = a; s.loopEnd = a + len; f.type = 'lowpass'; f.frequency.value = far ? 1900 : 9000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .018); s.connect(f).connect(g).connect(master);
  if (far) { const r = .86 + Math.random() * .24; s.playbackRate.setValueAtTime(r * 1.05, t); s.playbackRate.linearRampToValueAtTime(r * .9, t + d); }
  s.start(t, a); const q = { s, g, t }; if (d) drop(q, d); return q;
}
function drop(q, at) { const t = Math.max(ac.currentTime, q.t + at); q.g.gain.setTargetAtTime(0, t, .022); q.s.stop(t + .2); }
export const horn = () => { honk(.22, true, .3 + Math.random() * .35); };
export function hold(on) { if (on && !held && buf) held = honk(1.5); else if (!on && held) { drop(held, .16); held = null; } }
export const puff = () => noise(4200, 900, .3, .22);
export const pass = () => noise(1500, 260, .32, .5);
/* соғысу: ауыр соққы, темірдің жаншылуы, шыны, артынан сүйретілу */
export const crash = k => { // k: 0.3 … 1.6
  tone(105, 28, .28 + .25 * k, .8 * Math.min(1, k + .25), 'triangle'); noise(240, 60, .3 + .2 * k, 1.9 * Math.min(1.2, k + .2));
  for (let i = 0, at = 0; i < 4 + k * 5; i++) { noise(500 + Math.random() * 1500, 180 + Math.random() * 300, .06 + Math.random() * .12, (1.1 - i * .07) * Math.min(1, k + .2), at); at += .018 + Math.random() * .055; }
  if (k > .5) for (let i = 0; i < 7 * k; i++) noise(4200 + Math.random() * 3800, 3000, .03 + Math.random() * .07, .3 * Math.min(1, k), .05 + Math.random() * .5);
  if (k > .9) { noise(1900, 700, 1.1, .42, .22); noise(160, 60, .3, 1.1, .5 + Math.random() * .2); }
};
export const thud = () => { noise(300, 70, .22, 1.1); tone(90, 40, .18, .5); };
/* айналымға сай екі көрші үлгіні араластыру */
function mix(list, rpm, vol, t) {
  let i = 0; while (i < list.length - 2 && rpm > list[i + 1].r) i++; const k = clamp(Math.log(rpm / list[i].r) / Math.log(list[i + 1].r / list[i].r), 0, 1);
  list.forEach((q, j) => { const w = j === i ? Math.cos(k * Math.PI / 2) : j === i + 1 ? Math.sin(k * Math.PI / 2) : 0; q.g.gain.setTargetAtTime(w * vol, t, .025); q.s.playbackRate.setTargetAtTime(clamp(rpm / q.r, .4, 2.5), t, .015); });
}
export function run(dt, q) { // q: play, v, rpm, gas, cut, limit, music, engine, skid, turbo, pops, inside, pal
  if (!ac) return; const t = ac.currentTime, { play, v } = q, rpm = q.rpm * (q.tone || 1) * (1 + .006 * Math.sin(t * 1.7) + .004 * Math.sin(t * 4.3)), live = play && q.engine;
  wind.f.frequency.setTargetAtTime(300 + v * 12, t, .1); wind.g.gain.setTargetAtTime(play ? (.01 + v / 1400) * (q.inside ? .6 : 1) : 0, t, .15);
  sir.gain.setTargetAtTime(play && q.cop ? .11 / (1 + (q.cop / 26) ** 2) : 0, t, .15); tunG.gain.setTargetAtTime(live ? (q.tun || 0) * .75 : 0, t, .12); sq.g.gain.setTargetAtTime(play && q.skid ? .7 : 0, t, .05);
  if (L) {
    let want = q.cut ? .05 : q.gas; if (q.limit && Math.floor(t * 26) % 2) want = 0; load += (want - load) * Math.min(1, dt * 22);
    hush += ((q.rpm > 6000 && !q.limit ? 1 : 0) - hush) * Math.min(1, dt * .45); /* ұзақ жоғары айналымда дауыс жұмсарады */
    const vol = live ? (.75 + 1.15 * load) * (.5 + .6 * rpm / 7000) * (1 - .38 * hush) : 0, a = load * Math.PI / 2; mix(L.on, rpm, vol * Math.sin(a), t); mix(L.off, rpm, vol * Math.cos(a) * .85, t);
    cab.frequency.setTargetAtTime((q.inside ? 2600 + 1500 * load : 12000) * (1 - .6 * hush), t, .08); shelf.gain.setTargetAtTime(q.inside ? 7 : 4 + 2 * load, t, .1);
    /* газды тастағанда және тірекке жеткенде глушитель атады */
    was = Math.max(q.gas, was - dt * 2.5); if (live && q.pops && was > .55 && q.gas < .3 && q.rpm > 3000 && burst <= 0 && !q.cut) { burst = .7 + rpm / 7000 * .9; next = .05; was = 0; } if (q.gas > .5) burst = 0;
    if (live && burst > 0) { burst -= dt; next -= dt; if (next < 0) { const c = Math.random(); pop((.28 + c * c * .95) * q.pops * (.5 + rpm / 11000)); next = (c > .75 ? .12 : .035) + Math.random() * .13 / q.pops; } }
    if (live && q.limit && q.pops && Math.random() < dt * 9) pop(.6 * q.pops);
    if (pal) { const p = q.pal; pal.q.g.gain.setTargetAtTime(live && p ? .8 / (1 + (p.d / 9) ** 2) : 0, t, .08); if (p) { pal.q.s.playbackRate.setTargetAtTime((2300 + (p.v * 3.6 % 60) / 60 * 3600) / pal.q.r, t, .06); if (pal.p) pal.p.pan.setTargetAtTime(clamp(p.x / 7, -.9, .9), t, .08); } }
  }
  if (!play || !q.music || beat < t - .5) { beat = Math.max(beat, t + .1); return; }
  while (beat < t + .15) { const k = step++ % 8; if (k % 2 === 0 || Math.random() < .55) { note = clamp(note + Math.floor(Math.random() * 5) - 2, 0, 8); pluckAt(SC[note], beat, .1); } if (k === 0 || k === 3 || k === 6) pluckAt(k ? 110 : 73, beat, .14); beat += .14; }
}
export const tap = () => { const a = ac.createAnalyser(); a.fftSize = 8192; a.smoothingTimeConstant = 0; master.connect(a); return a; };
