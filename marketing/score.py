"""Music and sound for the "Pip in LOOK UP!" promo film (2 Dec 2026). Plain numpy, no samples, so it is ours to use anywhere.

    python3 marketing/score.py        writes marketing/out/score.wav (23 s, 48 kHz stereo, about -14 LUFS)

Timed to video.html: soft pad under the opening sky, a rising whoosh as Pip flies in (3-6 s) and a hit when Pip
arrives (6 s), a bright plucky groove at 120 bpm in D major under the four cards (with a blip as each card lands at
7, 9, 11 and 13 s), a build while Pip loops away (15-16 s), a big hit as LOOK UP! lands (16 s), and a last chord for
the end card (19 s) that rings out to the end.
"""
import os
import subprocess
import wave

import numpy as np

SR = 48000
DUR = 23.0
N = int(SR * DUR)
rng = np.random.default_rng(2027)
L = np.zeros(N)
R = np.zeros(N)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(sig, t0, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= N:
        return
    sig = sig[: N - i0]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i0:i0 + len(sig)] += sig * gain * l * 1.414
    R[i0:i0 + len(sig)] += sig * gain * r * 1.414


def tt(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, cut):
    """one-pole lowpass; cut may be a number or an array (sweeps)"""
    cut = np.broadcast_to(np.asarray(cut, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def pluck(m, d=0.55, bright=1.0):
    t = tt(d)
    f = hz(m)
    s = np.zeros_like(t)
    for k in range(1, 9):
        if f * k > 12000:
            break
        s += (1 / k ** (1.3 / bright)) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + k * 1.8))
    att = np.minimum(1, t / 0.003)
    return s * att * 0.32


def pad(notes, d, attack=1.2, release=1.5):
    t = tt(d)
    s = np.zeros_like(t)
    for m in notes:
        for det in (-0.09, 0, 0.11):
            f = hz(m + det)
            for k in range(1, 9):
                s += (1 / k) * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28)) * (0.6 ** (k - 1))
    env = np.minimum(1, t / attack) * np.minimum(1, (d - t) / release)
    return s * env * 0.035


def bass(m, d=0.45):
    t = tt(d)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    s = np.tanh(s * 1.6)
    return s * np.exp(-t * 3.5) * np.minimum(1, t / 0.005) * 0.32


def kick(big=1.0):
    t = tt(0.45)
    f = 48 + 110 * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * 0.9 * big


def snare():
    t = tt(0.25)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 1500)
    return (n * 0.5 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 20) * 0.45


def hat(open_=False):
    t = tt(0.12 if not open_ else 0.3)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 7000)
    return n * np.exp(-t * (55 if not open_ else 14)) * 0.16


def crash(d=2.6):
    t = tt(d)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 4000)
    return n * np.exp(-t * 1.9) * 0.3


def boom(d=1.6):
    t = tt(d)
    f = 32 + 60 * np.exp(-t * 9)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4) * 0.8


def whoosh(d, up=True):
    t = tt(d)
    n = rng.standard_normal(len(t))
    x = t / d if up else 1 - t / d
    cut = 300 + 5000 * x ** 2
    s = lowpass(n, cut)
    env = (x ** 1.6) if up else (1 - t / d) ** 2
    return s * env * 0.55


def blip(m=88):
    t = tt(0.25)
    return (np.sin(2 * np.pi * hz(m) * t) + 0.4 * np.sin(2 * np.pi * hz(m + 12) * t)) * np.exp(-t * 16) * 0.16


# chords: (pad notes, pluck notes, bass root)
D = ([50, 57, 62, 66], [62, 66, 69], 50)
A = ([45, 57, 61, 64], [61, 64, 69], 45)
Bm = ([47, 54, 62, 66], [62, 66, 71], 47)
G = ([43, 55, 62, 67], [62, 67, 71], 43)
BEAT = 0.5

# 0-3 s: a soft Dmaj7 pad under the sky, with a little shimmer
add(pad([50, 57, 61, 66, 69], 4.2, attack=2.2, release=1.4), 0.0, 0.4)
for i, m in enumerate([81, 85, 88, 93]):
    add(pluck(m, 1.2, 0.7) * 0.5, 1.2 + i * 0.35, 0.6, pan=-0.5 + i * 0.33)

# 3-6 s: Pip flies in
add(whoosh(3.0), 3.0, 0.9, pan=-0.3)
add(pad(D[0], 3.4, attack=2.4, release=0.4), 3.0, 0.8)
for i in range(8):  # rising plucks, quicker as Pip gets closer
    add(pluck(62 + [0, 4, 7, 12, 16, 19, 24, 28][i], 0.5), 3.0 + 3.0 * (1 - (1 - i / 8) ** 1.6), 0.55, pan=(i % 2) * 0.6 - 0.3)

# arrival hit at 6 s
add(kick(1.2), 6.0)
add(crash(2.4), 6.0, 0.8)
add(boom(1.4), 6.0, 0.6)

# groove: 6-15 s and 16-19 s, one chord per bar of 4 beats (2 s)
prog = [(6.0, A), (7.0, Bm), (9.0, G), (11.0, D), (13.0, A), (16.0, D), (17.0, G), (18.0, A)]


def chord_at(t):
    c = prog[0][1]
    for t0, ch in prog:
        if t >= t0 - 1e-6:
            c = ch
    return c


def groove(a, b):
    n = int(round((b - a) / (BEAT / 2)))
    for i in range(n):
        t = a + i * BEAT / 2
        ch = chord_at(t)
        beat = i // 2
        # plucked arpeggio on every eighth
        tones = ch[1] + [ch[1][0] + 12]
        pat = [0, 2, 1, 3, 2, 1, 3, 2]
        add(pluck(tones[pat[i % 8]], 0.5), t, 0.75, pan=[-0.35, 0.35][i % 2])
        if i % 2 == 0:
            add(kick() if beat % 2 == 0 else snare(), t, 0.95 if beat % 2 == 0 else 0.8)
            add(bass(ch[2], 0.42), t, 1.0)
        else:
            add(hat(open_=(i % 8 == 7)), t, 1.0, pan=0.25)
    # a pad underneath
    for t0, ch in prog:
        if a <= t0 < b:
            nxt = min([p[0] for p in prog if p[0] > t0] + [b])
            add(pad(ch[0], nxt - t0 + 0.3, attack=0.25, release=0.3), t0, 0.55)


groove(6.0, 15.0)

# card blips
for i, t in enumerate([7.0, 9.0, 11.0, 13.0]):
    add(blip(86 + [0, 2, 4, 7][i]), t + 0.05, 1.0, pan=0.4)

# 15-16 s: build while Pip loops away
add(whoosh(1.0), 15.0, 0.9, pan=0.3)
for i in range(16):
    add(snare(), 15.0 + i / 16, 0.25 + 0.6 * i / 16)
add(pad(A[0], 1.1, attack=0.9, release=0.1), 15.0, 0.7)

# 16 s: LOOK UP! lands
add(kick(1.4), 16.0)
add(boom(1.8), 16.0, 0.9)
add(crash(3.0), 16.0, 1.0)
groove(16.0, 19.0)

# 19 s: end card chord, rings out
add(kick(1.2), 19.0)
add(crash(3.5), 19.0, 0.8)
add(pad([38, 50, 57, 62, 66, 69, 76], 4.0, attack=0.05, release=3.0), 19.0, 1.4)
for i, m in enumerate([62, 66, 69, 74, 78, 81, 86]):
    add(pluck(m, 2.0, 0.8), 19.0 + i * 0.07, 0.7, pan=-0.6 + i * 0.2)
add(bass(38, 2.5), 19.0, 1.2)
add(whoosh(1.2, up=False), 19.4, 0.4, pan=0.5)  # Pip flying back in

# a little room around it all
ir_t = tt(1.1)
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.28)
ir[0] = 0
ir /= np.sqrt(np.sum(ir ** 2))
nfft = 1 << int(np.ceil(np.log2(N + len(ir))))
for ch in (L, R):
    wet = np.fft.irfft(np.fft.rfft(ch, nfft) * np.fft.rfft(ir, nfft), nfft)[:N]
    ch += wet * 0.22

mix = np.stack([L, R], axis=1)
fade = np.ones(N)
fade[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR)) ** 2
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) * 1.05

here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(here, 'out'), exist_ok=True)
raw = os.path.join(here, 'out', 'score-raw.wav')
with wave.open(raw, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
# -14 LUFS, peaks below -1 dB: the level the social apps play at
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.2:LRA=9',
                '-ar', str(SR), os.path.join(here, 'out', 'score.wav')], check=True)
os.remove(raw)
print('saved', os.path.join(here, 'out', 'score.wav'))
