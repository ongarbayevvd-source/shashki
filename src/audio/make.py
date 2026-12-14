# F90 жазбасынан айналым деңгейлері бойынша үзіліссіз үлгілер, отстрел және сигнал жасайды.
# Қолдану: python make.py <f90.opus, horn.wav жатқан папка>   (soundfile, numpy керек)
import sys, json, os
import numpy as np, soundfile as sf
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); SR = 32000; rng = np.random.default_rng(4)
def load(f):
    x, sr = sf.read(os.path.join(src, f)); x = x.mean(1) if x.ndim > 1 else x
    n = int(len(x) * SR / sr); X = np.fft.rfft(x); Y = X[:n // 2 + 1]; return np.fft.irfft(Y, n) * n / len(x)
def band(x, lo, hi=1e9):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 6) / np.sqrt(1 + (f / hi) ** 6), len(x))
rms = lambda x: float(np.sqrt((x ** 2).mean()))
x = band(load('f90.opus'), 28)

# 1. от алу жиілігін қадағалау (V8: айналымына 4 от алу, rpm = f * 15)
N, hop = 4096, 160; W = np.hanning(N); fr = SR / (N * 4)
def track(a, b, guess, wide):
    ts = np.arange(a, b, hop / SR); g = np.geomspace(1 - wide, 1 + wide, 41); S = []
    for t in ts:
        i = int(t * SR) - N // 2; A = np.log(np.abs(np.fft.rfft(x[i:i + N] * W, N * 4)) + 1e-4); f = guess(t) * g
        S.append(sum(w * A[np.round(f * h / fr).astype(int)] for h, w in ((1, 1), (2, .8), (.5, .4), (.75, .4), (1.5, .3), (3, .3))))
    S = np.array(S); S -= S.mean(1, keepdims=True); C = S[0].copy(); B = []; J = np.abs(np.arange(41)[:, None] - np.arange(41)) * .35
    for r in S[1:]: M = C[None] - J; k = M.argmax(1); B.append(k); C = M.max(1) + r
    p = [int(C.argmax())]
    for k in B[::-1]: p.append(int(k[p[-1]]))
    f = np.array([guess(t) * g[q] for t, q in zip(ts, p[::-1])]); return ts, np.convolve(np.pad(f, 4, 'edge'), np.ones(9) / 9, 'valid')
e = np.array([rms(x[i:i + 640]) for i in range(0, 73 * SR, 640)]); on = []
for i in range(int(11 * 50), len(e) - 130):
    if e[i:i + 8].mean() > 1.6 * e[i - 10:i].mean() and (not on or i / 50 - on[-1] > 1.8): on.append(i / 50)
TT, TF = [0, .15, .3, .42, .5, 1.1, 1.5, 2.1, 2.5], [64, 130, 215, 280, 275, 205, 155, 95, 70]
revs = [track(t + .04, t + 2.42, lambda q, t=t: np.interp(q - t, TT, TF), .2) for t in on if t + 2.5 < 73]
print('revs', len(revs), [round(o, 2) for o in on])

# 2. тұрақты айналымға созу
def warp(ts, f, F):
    n = np.arange(int(ts[0] * SR), int(ts[-1] * SR)); ph = np.cumsum(np.interp(n / SR, ts, f)) / SR; m = int(ph[-1] / F * SR); pos = np.interp(np.arange(m) * F / SR, ph, n); return np.interp(pos, np.arange(len(x)), x)
def loop(parts, F, want=1.7):
    cf = int(.05 * SR); per = SR / F; parts = [p / rms(p) for p in parts if len(p) > 3.2 * cf]; out = parts[0]; i = 1
    def join(a, b):
        best = max(range(0, int(per * 4)), key=lambda d: float((a[-cf:] * b[d:d + cf]).sum())); b = b[best:]; r = np.linspace(0, np.pi / 2, cf); return np.concatenate([a[:-cf], a[-cf:] * np.cos(r) ** 2 + b[:cf] * np.sin(r) ** 2, b[cf:]])
    while len(out) < (want + .1) * SR: out = join(out, parts[i % len(parts)]); i += 1
    L = int(round(want * F)) * per; best = max(range(int(L - per * 4), int(L + per * 4)), key=lambda d: float((out[d:d + cf] * out[:cf]).sum())); r = np.linspace(0, np.pi / 2, cf)
    q = out[:best].copy(); q[:cf] = out[best:best + cf] * np.cos(r) ** 2 + out[:cf] * np.sin(r) ** 2; return q / rms(q)
def crack(p): h = band(p, 1500); k = np.array([rms(h[i:i + 320]) for i in range(0, len(h) - 320, 320)]); return k.max() / (np.median(k) + 1e-9)
def seg(F, down, wide=.13):
    out = []
    for ts, f in revs:
        pk = int(f[:120].argmax()); sl = slice(pk + 6, None) if down else slice(0, pk); t, g = ts[sl], f[sl]; ok = np.abs(g / F - 1) < wide
        if ok.sum() > (14 if down else 4): k = np.flatnonzero(ok); out.append((t[k[0]:k[-1] + 1], g[k[0]:k[-1] + 1]))
    return out
def env(p): # орташа спектр пішіні
    A = np.mean([np.abs(np.fft.rfft(p[i:i + 2048] * np.hanning(2048))) ** 2 for i in range(0, max(1, len(p) - 2048), 512)], 0); f = np.fft.rfftfreq(2048, 1 / SR); c = np.geomspace(50, 14000, 26); return c, np.array([np.sqrt(A[(f > q / 1.25) & (f < q * 1.25)].mean()) for q in c])
def eq(p, c, g): X = np.fft.rfft(np.tile(p, 1)); f = np.fft.rfftfreq(len(p), 1 / SR); q = np.fft.irfft(X * np.interp(np.log(f + 1), np.log(c + 1), g), len(p)); return q / rms(q)
def psola(p, F, k): # жиілікті көтереді, глушитель тембрі сақталады
    per = SR / F; n = int(round(len(p) / per)); per = len(p) / n; w = int(per * 1.9); M = int(round(n / k)) ; L = len(p); out = np.zeros(L); m = int(round(n * k)); h = np.hanning(w)
    for j in range(m):
        c = j * L / m; a = round(c / per) * per; i = np.arange(w) - w // 2; out[(int(c) + i) % L] += p[(int(a) + i) % L] * h
    return out / rms(out)
idle = [(np.arange(a, a + .6, .005), np.full(120, 1.)) for a in (9.6, 10.1, 10.6)]
ti, fi = track(9.3, 11.2, lambda q: 46.5, .1); print('idle rpm', np.median(fi) * 15)
off, load_ = {}, {}
off[700] = loop([warp(ti[a:a + 130], fi[a:a + 130], 700 / 15) for a in (20, 140, 240)], 700 / 15)
for r in (1200, 1650, 2200, 2900, 3800):
    F = r / 15; ps = sorted([warp(*q, F) for q in seg(F, True, .24 if r < 1500 else .16)], key=crack); print(r, len(ps), [round(len(p) / SR, 2) for p in ps[:5]]); off[r] = loop(ps[:7], F)
c, e0 = env(off[3800])
for r, a, b in ((5000, 1.12, 1.175), (6600, 1.25, 1.39)): # 4200-ден жоғары: жартылай созу, жартылай PSOLA
    p = psola(off[3800], 3800 / 15, b); q = np.interp(np.arange(int(len(p) / a)) * a, np.arange(len(p)), p); off[r] = eq(q, c, (c / 700) ** (.12 if r < 6000 else .22))
for r in off: # газ басулы: көтерілу кезіндегі нақты спектрге теңестіру
    F = min(max(r, 1400), 3600) / 15; u = [warp(*q, F) for q in seg(F, False, .2)]; u = [q for q in u if len(q) > 2300]; d = off[min(off, key=lambda k: abs(k - F * 15))]
    g = np.clip(np.mean([env(q / rms(q))[1] for q in u], 0) / env(d)[1], .4, 3.2); g = np.convolve(np.pad(g, 1, 'edge'), [.25, .5, .25], 'valid'); q = eq(off[r], c, g); load_[r] = q; load_[r] = np.tanh(q * .75) / rms(np.tanh(q * .75)); print('load', r, len(u), np.round(g[::4], 2))

def note(p, r, amt): # мотордың өз нотасын шудан шығару, бөгде ысқырықты басу
    X = np.fft.rfft(p); f = np.fft.rfftfreq(len(p), 1 / SR); F = r / 15; d = np.abs(f / (F / 2) - np.round(f / (F / 2))) * F / 2; g = 1 + amt * np.exp(-(d / 5) ** 2) * (f > F * .4) * (f < 2600) * np.where(np.round(f / (F / 2)) % 2 == 0, 1, .35)
    if r < 1000: g *= 1 - .94 * np.exp(-((f - 1580) / 330) ** 2)
    q = np.fft.irfft(X * g, len(p)); return q / rms(q)
for D, k in ((off, 1.), (load_, 1.5)):
    for r in D: D[r] = note(D[r], r, k * np.interp(r, [1000, 2500, 4000, 6600], [0, .6, 1.5, 2.2]))

# 3. отстрел: айналым түскендегі нақты шартылдаулар
h = band(x, 900); k = np.array([rms(h[i:i + 160]) for i in range(0, 73 * SR, 160)]); med = np.array([np.median(k[max(0, i - 40):i + 40]) for i in range(len(k))]); cand = []
for i in np.argsort(-(k / (med + 1e-4)))[:4000]:
    t = i * 160 / SR; into = [t - o for o in on if 0 < t - o < 2.5]
    if into and .5 < into[0] < 2.2 and all(abs(t - q) > .25 for q in cand): cand.append(t)
    if len(cand) == 8: break
print('pops', [(round(t, 2), round(float(k[int(t * 200)] / med[int(t * 200)]), 1)) for t in cand])
pops = []
for t in cand:
    i = int((t - .012) * SR); p = band(x[i - 4000:i + 12000], 260)[4000:4000 + int(.2 * SR)]; n = np.arange(len(p)) / SR; p = p * np.minimum(1, n / .003) * np.exp(-n * 17); b = np.sin(2 * np.pi * (70 * n + 26 * (1 - np.exp(-n * 30)) / 30 * 5)) * np.exp(-n * 30) * np.minimum(1, n / .002); p = p / abs(p).max() + .75 * b; pops.append(p / abs(p).max())

# 4. сигнал
z = band(load('horn.wav'), 150); a = int(1.86 * SR); z = z[a:a + int(.36 * SR)]; z /= abs(z).max(); k = np.array([rms(z[i:i + 160]) for i in range(0, len(z) - 160, 160)]); s = np.flatnonzero(k > .5 * k.max()); i0, i1 = s[0] * 160 + 900, s[-1] * 160 - 300; mid = z[i0:i1]; print('horn mid', len(mid) / SR)
cf = int(.025 * SR); ls = range(len(mid) // 2, len(mid) - cf); L = max(ls, key=lambda d: float((mid[d:d + cf] * mid[:cf]).sum()) / (rms(mid[d:d + cf]) + 1e-9)); r = np.linspace(0, np.pi / 2, cf); hl = mid[:L].copy(); hl[:cf] = mid[L:L + cf] * np.cos(r) ** 2 + mid[:cf] * np.sin(r) ** 2; hl /= rms(hl); hl = np.tile(hl, int(np.ceil(.8 * SR / L)))

# 5. бір файлға жинау; үлгінің екі жағына қайталанған шет қосылады, сондықтан mp3 кідірісі байқалмайды
out, cue, at = [], {'off': [], 'on': [], 'pop': []}, 0
def push(p, wrap):
    global at
    m = int(.12 * SR)
    if wrap: p2 = np.concatenate([p[-m:], p, p[:m]]); s = at + m
    else: p2 = np.concatenate([p, np.zeros(m)]); s = at
    out.append(p2); at += len(p2); return [round(s / SR, 5), round(len(p) / SR, 5)]
for name, D in (('off', off), ('on', load_)):
    for r in sorted(D): cue[name].append([r] + push(D[r] * .16, True))
for p in pops: cue['pop'].append(push(p * .85, False))
cue['horn'] = push(hl * .2, True)
y = np.clip(np.concatenate(out), -1, 1); f = os.path.join(here, 'f90.mp3'); sf.write(f, y.astype('float32'), SR, format='MP3', bitrate_mode='CONSTANT', compression_level=.72); json.dump(cue, open(os.path.join(here, 'cue.json'), 'w')); np.save(os.path.join(src, 'off.npy'), y); print('sec', len(y) / SR, 'bytes', os.path.getsize(f), cue)
