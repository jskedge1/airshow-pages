"""Cinematic score for the 35-second Pip trailer (80 bpm): a low drone, a heartbeat, a driving pulse under the
information slams, a riser, a big D major chord on "SEE PIP?", then bright bells on the end card.
Made from scratch here, so no licence is needed.  python3 mascot/film/meet-pip-cinematic-35/music.py"""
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
SUN, MEET, HERO, END = 8, 12, 37.5, 41.333
# 0-8: the opening, soft and curious: warm keys over a quiet pad (like the release trailer)
add(pad([62, 65, 69], sec(SUN), a=1.5, r=.6, k=70), 0, .16)
for b, n in [(0, 74), (2, 77), (4, 74), (6, 81)]: add(bell(n, 1.8), sec(b), .05, pan=-.2 if b % 4 else .2)
# 8-12: the sunset, a low drone, D minor strings and a heartbeat
add(pad([D2, A2], sec(MEET - SUN + .2), a=.8, r=.4, k=90), sec(SUN), .5)
add(np.sin(2*np.pi*hz(D1)*tt(sec(4))) * env(tt(sec(4)), sec(4), .8, .4), sec(SUN), .35)
add(pad([D3, F3, A3], sec(4), a=1.0, r=.4), sec(SUN), .45)
for b in [SUN + 1, SUN + 2, SUN + 2.5, SUN + 3, SUN + 3.5]: add(kick(), sec(b), .45)
# 12-37.5: the drive, two beats a chord: Dm, Bb, F, C, round and round
PROG = [([50, 53, 57], 38), ([46, 50, 53], 34), ([45, 48, 53], 41), ([48, 52, 55], 36)]
b0 = MEET; i = 0
while b0 < HERO - 0.01:
    d = min(2, HERO - b0); ch, root = PROG[i % 4]
    add(pad(ch, sec(d) + .05, a=.04, r=.15, k=30), sec(b0), .34)
    add(pad([root, root + 12], sec(d) + .05, a=.01, r=.1, k=60), sec(b0), .34)
    b0 += 2; i += 1
for k in range(int((HERO - MEET) * 4)):
    b = MEET + k * .25; add(tick(62 if k % 4 == 0 else 50), sec(b), .12, pan=-.3 if k % 2 else .3)
for b in np.arange(MEET, HERO, 1): add(kick(), sec(b), .42); add(snare(), sec(b + .5), .15)
for k in range(8): add(snare(), sec(HERO - 1 + k * .125), .08 + k * .03)    # a roll into the hero shot
# the hero: a lift, then the big D major chord under SEE PIP?
add(pad([D3, 54, A3], sec(.8), a=.3, r=.2), sec(HERO), .35)
add(pad([D2, A2, D3, 54, A3, 62], sec(3), a=.02, r=1.2, k=18, det=(-0.15, -0.05, 0.05, 0.15)), sec(HERO + .8), .85)
# the end card, bright and warm
add(pad([62, 66, 69], sec(5.3), a=.5, r=1.6, k=60), sec(END), .25)
for i, n in enumerate([74, 78, 81, 86]): add(bell(n), sec(END + 1.2 + i * .25), .12, pan=-.3 + i * .2)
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
add(riser(sec(1)), sec(HERO - 1), .3)
mix = np.stack([L, R], 1)
fade = np.minimum(1, (DUR - np.arange(N) / SR) / 1.2)[:, None]
mix = np.tanh(mix * 1.3) * fade; mix = mix / np.abs(mix).max() * .85
with wave.open(os.path.join(here, 'music.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('music.wav written,', round(DUR, 1), 's')
