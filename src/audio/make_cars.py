# G63, GT3 RS, RS6 жазбаларынан айналым деңгейлері бойынша үзіліссіз үлгілер жасайды (f90 үшін make.py).
# Қолдану: python make_cars.py <*.opus жатқан папка>   (soundfile, numpy керек)
import sys, json, os
import numpy as np, soundfile as sf
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); SR = 32000; N = 5120; NF = N * 4; W = np.hanning(N); HOP = .01
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
def load(k):
    x, sr = sf.read(os.path.join(src, k + '.opus')); x = x.mean(1) if x.ndim > 1 else x; n = int(len(x) * SR / sr); X = np.fft.rfft(x); return np.fft.irfft(X[:n // 2 + 1], n) * n / len(x)
def band(x, lo, hi=1e9):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 6) / np.sqrt(1 + (f / hi) ** 6), len(x))
# h: екі айналымдық цикл жиілігі (rpm = h * 120); барлық гармоника бойынша Витерби
def track(x, t0, t1, lo, hi, kmax=16):
    lo, hi = lo / 120, hi / 120; ts = np.arange(t0, t1, HOP); H = np.geomspace(lo, hi, int(np.log(hi / lo) / np.log(1.006))); fr = SR / NF; S = []; ks = np.arange(1, kmax + 1)
    for t in ts:
        i = int(t * SR) - N // 2; s = x[max(0, i):i + N]; s = np.pad(s, (0, N - len(s))); A = np.log(np.abs(np.fft.rfft(s * W, NF))[:int(900 / fr)] + 1e-3); c = np.convolve(np.pad(A, 60, 'edge'), np.ones(121) / 121, 'valid'); A = np.clip(A - c, -1, 3)
        f = H[:, None] * ks; g = H[:, None] * (ks - .5); ok = f < 850; at = lambda q: np.where(ok, A[np.minimum((q / fr).round().astype(int), len(A) - 1)], 0); S.append((at(f) - at(g)).sum(1) / np.sqrt(ok.sum(1)))
    S = np.array(S); n = len(H); J = np.abs(np.arange(n)[:, None] - np.arange(n)) * .6; C = S[0].copy(); B = []
    for r in S[1:]: M = C[None] - J; k = M.argmax(1); B.append(k); C = M.max(1) + r
    p = [int(C.argmax())]
    for k in B[::-1]: p.append(int(k[p[-1]]))
    h = H[p[::-1]]; return ts, np.convolve(np.pad(h, 4, 'edge'), np.ones(9) / 9, 'valid')
def warp(x, ts, h, H):
    n = np.arange(int(ts[0] * SR), int(ts[-1] * SR)); ph = np.cumsum(np.interp(n / SR, ts, h)) / SR; m = int(ph[-1] / H * SR); pos = np.interp(np.arange(m) * H / SR, ph, n); return np.interp(pos, np.arange(len(x)), x)
def loop(parts, H, want):
    cf = int(.05 * SR); per = SR / H; parts = [p / rms(p) for p in parts if len(p) > 3.2 * cf]; parts.sort(key=len, reverse=True); parts = parts[:6]; out = parts[0]; i = 1; span = int(max(per * 2, 400))
    def join(a, b):
        best = max(range(0, min(span, len(b) - cf - 1)), key=lambda d: float((a[-cf:] * b[d:d + cf]).sum())); b = b[best:]; r = np.linspace(0, np.pi / 2, cf); return np.concatenate([a[:-cf], a[-cf:] * np.cos(r) ** 2 + b[:cf] * np.sin(r) ** 2, b[cf:]])
    while len(out) < (want + .16) * SR + span: out = join(out, parts[i % len(parts)]); i += 1
    L = int(round(round(want * H) * per)); best = max(range(max(cf, L - span), min(L + span, len(out) - cf)), key=lambda d: float((out[d:d + cf] * out[:cf]).sum())); r = np.linspace(0, np.pi / 2, cf)
    q = out[:best].copy(); q[:cf] = out[best:best + cf] * np.cos(r) ** 2 + out[:cf] * np.sin(r) ** 2; return q / rms(q)
def shape(p, f): X = np.fft.rfft(p); q = np.fft.irfft(X * f(np.fft.rfftfreq(len(p), 1 / SR)), len(p)); return q / rms(q)
CEN = np.geomspace(45, 11000, 22)
def env(p): X = np.abs(np.fft.rfft(p)) ** 2; f = np.fft.rfftfreq(len(p), 1 / SR); return np.array([np.sqrt(X[(f > q / 1.3) & (f < q * 1.3)].mean() / len(p)) for q in CEN])
_y, _ = sf.read(os.path.join(here, 'f90.mp3')); _c = json.load(open(os.path.join(here, 'cue.json'))); REF = {side: {r: env(_y[int(a * SR):int((a + l) * SR)] / rms(_y[int(a * SR):int((a + l) * SR)])) for r, a, l in _c[side]} for side in ('off', 'on')}
def match(p, side, r, k=.7): # үн балансын F90-мен теңестіру: кіші динамикте де естілуі үшін; гармоника өзінікі қалады
    t = REF[side][min(REF[side], key=lambda z: abs(np.log(z / r)))]; g = np.clip((t / (env(p) + 1e-9)) ** k, .25, 9); g = np.convolve(np.pad(g, 1, 'edge'), [.25, .5, .25], 'valid'); return shape(p, lambda f: np.interp(np.log(f + 1), np.log(CEN + 1), g))
def level(p): # айналып тұрғанда дауыс көтеріліп-түспеуі үшін қаттылығын теңестіру
    n = int(.11 * SR); e = np.sqrt(np.convolve(np.concatenate([p[-n:], p, p[:n]]) ** 2, np.hanning(n) / np.hanning(n).sum(), 'same')[n:-n]); q = p / np.maximum(e, e.mean() * .25); return q / rms(q)
def comb(p, H, amt): # мотор нотасын жел мен шудан шығару
    return shape(p, lambda f: .55 + amt * np.exp(-(np.abs(f / H - np.round(f / H)) * H / 4.5) ** 2) * (f > H) * (f < 3200) + .45 * (f > 3200))

CARS = {
  'g63': dict(on=[('g63b', 27.9, 30.1, 1500, 5900), ('g63b', 30.6, 32, 3800, 6400), ('g63b', 35.7, 38.5, 1800, 6400), ('g63b', 130.6, 133, 1700, 6000)], off=[('g63b', 17.8, 19.1, 2200, 6000), ('g63b', 20.95, 22.4, 2200, 5800), ('g63b', 23.75, 25.2, 2000, 5800)], idle=('g63b', .25, 1.45, 620), rpm=[700, 1300, 1900, 2600, 3500, 4600, 5900], pops=[('g63b', 1.6, 26), ('g63b', 146, 168)], cut=30),
  'gt3': dict(on=[('gt3', 25.6, 28, 5200, 8800), ('gt3', 30.5, 32.6, 5200, 8400), ('gt3', 45, 46.4, 4800, 7600), ('gt3', 78.6, 81.2, 4000, 8800), ('gt3', 83.6, 85.5, 4400, 8400), ('gt3', 88.2, 91.5, 4200, 7800), ('gt3', 95.2, 96.5, 5400, 7200), ('gt3', 97, 99.6, 5000, 9000), ('gt1', 125.6, 128.1, 3700, 5000), ('gt1', 128.5, 130, 3000, 5600)], off=[('gt3', 40, 43.6, 4600, 5600), ('gt1', 87.2, 89, 1800, 3300)], idle=('gt1', 29.1, 33.4, 2280), rpm=[900, 1500, 2300, 3300, 4500, 5900, 7200, 8500], pops=[('gt1', 78, 98)], cut=45),
  'rs6': dict(on=[('rs6', 119.9, 121.6, 2200, 3700), ('rs6', 122.6, 123.6, 2700, 6000), ('rs6', 123.9, 125, 4300, 6300), ('rs6', 125.2, 127, 4100, 6500), ('rs6', 132.4, 133.5, 2800, 6400), ('rs6', 135, 136.2, 4200, 6800), ('rs6', 166, 166.9, 3000, 6400), ('rs6', 192, 193.4, 2400, 6400), ('rs6', 193.9, 194.7, 4400, 6600), ('rs6', 194.95, 196.6, 4200, 7000), ('rs6', 371, 373.4, 2300, 6600), ('rs6', 373.7, 376.2, 4200, 6400)], off=[], idle=('rs6', 108, 116, 960), rpm=[900, 1500, 2200, 2900, 3800, 5000, 6400], pops=[('rs6', 12, 29), ('rs6', 119, 137)], cut=38),
}
WAV = {}
def get(k):
    if k not in WAV: WAV[k] = band(load(k), 26)
    return WAV[k]
only = sys.argv[2:] or list(CARS)
for name in only:
    C = CARS[name]; tr = {}
    for side in ('on', 'off'): tr[side] = [(get(k), *track(get(k), a, b, lo, hi)) for k, a, b, lo, hi in C[side]]
    for side in tr: print(name, side, [f'{h[0]*120:.0f}-{h[-1]*120:.0f}' for _, _, h in tr[side]])
    def pool(side, r, wide):
        H = r / 120; out = []
        for x, ts, h in tr[side]:
            ok = np.abs(np.log(h / H)) < wide; k = np.flatnonzero(ok)
            if len(k) > 18: out.append(warp(x, ts[k[0]:k[-1] + 1], h[k[0]:k[-1] + 1], H))
        return out
    k, a, b, ir = C['idle']; x = band(get(k), C['cut']); idle = x[int(a * SR):int(b * SR)]; made = {'on': {}, 'off': {}}; raw = {}
    for r in C['rpm']:
        for side in ('on', 'off'):
            ps = []
            for w in (.1, .16, .24, .34):
                ps = pool(side, r, w)
                if sum(len(p) for p in ps) > .9 * SR: break
            if sum(len(p) for p in ps) > .22 * SR: raw[side, r] = (loop([band(p, C['cut']) for p in ps], r / 120, 1.35), w)
    def steady(r): # бос жүріс жазбасын керек айналымға созу
        k = r / ir; m = int(len(idle) / k); p = np.interp(np.arange(m) * k, np.arange(len(idle)), idle); return loop([p], r / 120, 1.35)
    for r in C['rpm']:
        for side in ('on', 'off'):
            oth = 'off' if side == 'on' else 'on'; src_ = 'own'
            if (side, r) in raw and not (r <= ir * 1.25): q, w = raw[side, r]; src_ += f' {w}'
            elif r <= ir * 1.5: q = steady(r); src_ = 'idle'
            elif (oth, r) in raw: q = raw[oth, r][0]; src_ = oth
            else:
                near = min((z for z in raw), key=lambda z: abs(np.log(z[1] / r)) + (z[0] != side) * .15); p = raw[near][0]; k = r / near[1]; m = int(len(p) / k); q = np.interp(np.arange(m) * k, np.arange(len(p)), p); q = np.tile(q, int(np.ceil(.8 * SR / m))); q /= rms(q); src_ = f'from {near}'
            q = comb(q, r / 120, .6 if r < 1600 else 1.1)
            if side == 'off' and not src_.startswith('own'): q = shape(q, lambda f: 1 / np.sqrt(1 + (f / 900) ** 2) + .12)
            if side == 'on': q = shape(q, lambda f: 1 + .5 * (f > 700) * (f < 3800)); q = np.tanh(q * .7); q /= rms(q)
            q = level(match(q, side, r)); made[side][r] = q; print('  ', side, r, src_, round(len(q) / SR, 2))
    # отстрел: кенет шартылдаулар
    cand = []
    for k, a, b in C['pops']:
        x = get(k)[int(a * SR):int(b * SR)]; h = band(x, 900); e = np.array([rms(h[i:i + 160]) for i in range(0, len(h) - 160, 160)]); med = np.array([np.median(e[max(0, i - 40):i + 40]) for i in range(len(e))]); n0 = 0
        for i in np.argsort(-(e / (med + .15 * e.max() * .1)))[:3000]:
            t = i / 200
            if .1 < t < b - a - .4 and all(q[0] != k or abs(q[1] - t - a) > .25 for q in cand): cand.append((k, t + a, float(e[i] / med[i]))); n0 += 1
            if n0 == 8 // len(C['pops']): break
    print('  pops', [(q[0], round(q[1], 2), round(q[2], 1)) for q in cand]); pops = []
    for k, t, _ in cand:
        i = int((t - .012) * SR); p = band(get(k)[i - 4000:i + 12000], 260)[4000:4000 + int(.2 * SR)]; n = np.arange(len(p)) / SR; p = p * np.minimum(1, n / .003) * np.exp(-n * 17); bb = np.sin(2 * np.pi * (70 * n + 26 * (1 - np.exp(-n * 30)) / 30 * 5)) * np.exp(-n * 30) * np.minimum(1, n / .002); p = p / abs(p).max() + .7 * bb; pops.append(p / abs(p).max())
    out, cue, at = [], {'off': [], 'on': [], 'pop': []}, 0
    def push(p, wrap):
        global at
        m = int(.12 * SR); p2 = np.concatenate([p[-m:], p, p[:m]]) if wrap else np.concatenate([p, np.zeros(m)]); s = at + (m if wrap else 0); out.append(p2); at += len(p2); return [round(s / SR, 5), round(len(p) / SR, 5)]
    for side in ('off', 'on'):
        for r in C['rpm']: cue[side].append([r] + push(made[side][r] * .16, True))
    for p in pops: cue['pop'].append(push(p * .85, False))
    y = np.clip(np.concatenate(out), -1, 1); f = os.path.join(here, name + '.mp3'); sf.write(f, y.astype('float32'), SR, format='MP3', bitrate_mode='CONSTANT', compression_level=.8); json.dump(cue, open(os.path.join(here, name + '.json'), 'w')); np.save(os.path.join(src, name + '.npy'), y); print(name, 'sec', round(len(y) / SR, 1), 'KB', os.path.getsize(f) // 1024)
