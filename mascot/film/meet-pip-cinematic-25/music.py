"""Cinematic score for the 25-second Pip trailer (80 bpm): a low drone, a heartbeat, a driving pulse under the
information slams, a riser, a big D major chord on "SEE PIP?", then bright bells on the end card.
Made from scratch here, so no licence is needed.  python3 mascot/film/meet-pip-cinematic-25/music.py"""
import json, os, wave
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(here, 'beats.json')))
SR, P, OFF = 44100, G['period'], G['offset']
DUR = json.load(open(os.path.join(here, 'film.json')))['duration']
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
def sec(b): return OFF + b * P
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i]; L[i:i + len(sig)] += sig * g * (1 - max(0, pan)); R[i:i + len(sig)] += sig * g * (1 + min(0, pan))
def lp(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
def env(t, d, a=.01, r=.1): return np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def saw(f, t): return 2 * ((f * t) % 1) - 1
def pad(notes, d, a=.6, r=.8, k=40, det=(-0.12, 0, 0.12)):     # detuned saw strings, softened
    t = tt(d); s = sum(saw(hz(n + c), t) for n in notes for c in det) / (len(notes) * len(det))
    return lp(s, k) * env(t, d, a, r)
def boom(d=2.2):        # a deep cinematic hit
    t = tt(d); f = 30 + 70 * np.exp(-9 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-1.6 * t)
    n = lp(rng.standard_normal(len(t)), 30) * np.exp(-7 * t) * .8
    return np.tanh(1.6 * (s + n))
def kick():
    t = tt(.3); return np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-30 * t)) / SR) * np.exp(-10 * t)
def tick(n):
    t = tt(.16); return lp(saw(hz(n), t), 6) * np.exp(-18 * t)
def snare():
    t = tt(.18); return lp(rng.standard_normal(len(t)), 3) * np.exp(-22 * t) * .7
def riser(d):
    t = tt(d); x = t / d; n = rng.standard_normal(len(t))
    hi = n - lp(n, 12); return (hi * .6 + lp(n, 4) * .4) * x ** 2.2 * np.minimum(1, (d - t) / .03)
def whoosh(d):
    t = tt(d); return lp(rng.standard_normal(len(t)), 16) * np.sin(np.pi * t / d) ** 2
def bell(n, d=2.4):
    t = tt(d); f = hz(n); return (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2.76*f*t)*np.exp(-4*t)) * np.exp(-2.2*t)

D1, D2, A2, D3, F3, A3 = 26, 38, 45, 50, 53, 57
# 0-2.4: a low drone fades in
add(pad([D2, A2], sec(5.6), a=sec(2.4), r=.4, k=90), 0, .55)
add(np.sin(2*np.pi*hz(D1)*tt(sec(5.6))) * env(tt(sec(5.6)), sec(5.6), sec(2), .4), 0, .35)
# 2.4-5.6: the sunset, D minor strings and a heartbeat
add(pad([D3, F3, A3], sec(3.3), a=1.0, r=.4), sec(2.4), .5)
for b in [3, 4, 4.5, 5]: add(kick(), sec(b), .45)
# 5.6-24.2: the drive, two beats a chord: Dm, Bb, F, C, round and round
PROG = [([50, 53, 57], 38), ([46, 50, 53], 34), ([45, 48, 53], 41), ([48, 52, 55], 36)]
b0 = 5.6; i = 0
while b0 < 24.2 - 0.01:
    d = min(2, 24.2 - b0); ch, root = PROG[i % 4]
    add(pad(ch, sec(d) + .05, a=.04, r=.15, k=30), sec(b0), .36)
    add(pad([root, root + 12], sec(d) + .05, a=.01, r=.1, k=60), sec(b0), .36)
    b0 += 2; i += 1
for k in range(int((24.2 - 5.6) * 4)):
    b = 5.6 + k * .25; add(tick(62 if k % 4 == 0 else 50), sec(b), .13, pan=-.3 if k % 2 else .3)
for b in np.arange(5.6, 24.2, 1): add(kick(), sec(b), .45); add(snare(), sec(b + .5), .17)
for k in range(8): add(snare(), sec(23.2 + k * .125), .08 + k * .03)    # a roll into the hero shot
# 24.2-25 lift, 25 the big D major chord, held under SEE PIP?
add(pad([D3, 54, A3], sec(.8), a=.3, r=.2), sec(24.2), .35)
add(pad([D2, A2, D3, 54, A3, 62], sec(3), a=.02, r=1.2, k=18, det=(-0.15, -0.05, 0.05, 0.15)), sec(25), .85)
# 28-33.3: the end card, bright and warm
add(pad([62, 66, 69], sec(5.3), a=.5, r=1.6, k=60), sec(28), .25)
for i, n in enumerate([74, 78, 81, 86]): add(bell(n), sec(29.2 + i * .25), .12, pan=-.3 + i * .2)
# the picture's hits
NOTE = {'D5': 74, 'A5': 81, 'D6': 86}
for h in json.load(open(os.path.join(here, 'hits.json'))):
    beat, _, kind = h[0], h[1], h[2]; o = h[3] if len(h) > 3 else {}
    g = o.get('gain', .2); t = sec(beat)
    if kind == 'boom': add(boom(), t, g * 1.1)
    elif kind == 'braam': add(boom(3.2), t, g * 1.2)
    elif kind == 'riser': d = o.get('len', 1) * P; add(riser(d), t, g * 2.2)
    elif kind == 'whoosh': add(whoosh(o.get('len', 1) * P), t - .1, g * 1.8)
    elif kind == 'bell': add(bell(NOTE.get(o.get('pitch', 'D6'), 86)), t, g * 1.4)
# a riser into the hero shot
add(riser(sec(1)), sec(23.2), .3)
mix = np.stack([L, R], 1)
fade = np.minimum(1, (DUR - np.arange(N) / SR) / 1.2)[:, None]
mix = np.tanh(mix * 1.3) * fade; mix = mix / np.abs(mix).max() * .85
with wave.open(os.path.join(here, 'music.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('music.wav written,', round(DUR, 1), 's')
