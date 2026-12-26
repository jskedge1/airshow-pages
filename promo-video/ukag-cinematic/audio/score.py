# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Cinematic trailer score for the UK Airshow Guide advert.

96 BPM, 4/4, 48 beats = 30.0 s (+ ring-out), D minor.
  b0-12   dawn: low drone, high fifths shimmer, heartbeat sub on 0/4/8, riser into 12
  b12     BRAAM (brass stack + impact) on the Red Arrows
  b12-36  montage: taiko eighths, string ostinato in 16ths, i-VI-III-VII (Dm Bb F C)
  b24     adds frame drums + hats; b32-36 drum roll and riser
  b36     second BRAAM, anthem chords Bb C Dm for the "One Easy Guide" title
  b40     end card: hit, sustained Dmaj9-ish pad, bell on the logo, ring-out

    MOTION_REEL_SKILL=<skill> uv run <film>/audio/score.py
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal


def _skill_dir():
    if os.environ.get("MOTION_REEL_SKILL"):
        return Path(os.environ["MOTION_REEL_SKILL"])
    return Path.home() / ".claude/skills/motion-reel"


sys.path.insert(0, str(_skill_dir() / "scripts"))
from dsp import *  # noqa: E402,F403
import dsp  # noqa: E402

HERE = Path(__file__).resolve().parent
FILM = HERE.parent
BPM = 96
BEAT = 60 / BPM
NB = 48
DUR = NB * BEAT          # 30.0 s
N = int((DUR + 0.0) * SR)
T = lambda b: b * BEAT

seed(1940)


# ---------------------------------------------------------------- instruments

def taiko(f0=62, length=1.2, bright=0.5):
    n = int(length * SR)
    t = tvec(n)
    f = f0 * (1 + 0.9 * np.exp(-t / 0.03))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    skin = filt(dsp.rng.standard_normal(n), "bandpass", (180, 1800)) * np.exp(-t / 0.025) * bright
    x = np.tanh(1.4 * (body + skin))
    return x * (1 - np.exp(-t / 0.0015))


def frame_drum(length=0.4):
    n = int(length * SR)
    t = tvec(n)
    x = filt(dsp.rng.standard_normal(n), "bandpass", (300, 3500)) * np.exp(-t / 0.06)
    x += np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.08) * 0.6
    return x


def braam(notes, length, cutoff=(180, 2400)):
    """Detuned brass-ish saw stack with a filter that blooms then closes."""
    n = int(length * SR)
    L, R = np.zeros(n), np.zeros(n)
    for i, nt in enumerate(notes):
        f = hz(nt)
        for v in range(4):
            d = (v - 1.5) * 0.11
            x = saw(f * 2 ** (d / 12), n, phase0=dsp.rng.uniform())
            p = 0.5 + 0.3 * (1 if (v + i) % 2 else -1)
            L += x * np.sqrt(1 - p)
            R += x * np.sqrt(p)
    t = tvec(n)
    bloom = cutoff[0] + (cutoff[1] - cutoff[0]) * (1 - np.exp(-t / 0.08)) * np.exp(-t / (length * 0.45))
    L, R = sweep_filter(L, bloom, "lowpass", 1.1), sweep_filter(R, bloom, "lowpass", 1.1)
    env = (1 - np.exp(-t / 0.012)) * np.clip((length - t) / (length * 0.35), 0, 1)
    out = np.tanh(1.8 * np.stack([L, R]) / (len(notes) * 4) ** 0.5) * env
    return out


def string_ost(note, length):
    """Short bowed-string stab for the ostinato (saw through a resonant band)."""
    n = int(length * SR)
    t = tvec(n)
    f = hz(note)
    x = saw(f, n, phase0=dsp.rng.uniform()) + saw(f * 1.004, n, phase0=dsp.rng.uniform())
    x = sweep_filter(x, 700 + 2600 * np.exp(-t / 0.05), "lowpass", 1.3)
    return x * adsr(n, 0.006, 0.08, 0.5, 0.04) * 0.5


def shimmer(notes, length):
    n = int(length * SR)
    t = tvec(n)
    x = np.zeros(n)
    for i, nt in enumerate(notes):
        f = hz(nt)
        x += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 5.2 * t + i)) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.13 + 0.05 * i) * t))
    return x / len(notes) * adsr(n, 1.2, 0.5, 0.9, 1.0)


def bell(note, length=3.0):
    n = int(length * SR)
    t = tvec(n)
    f = hz(note)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in
            ((1, 1, 1.4), (2.76, 0.4, 0.6), (5.4, 0.25, 0.3), (8.9, 0.12, 0.15)))
    return x * (1 - np.exp(-t / 0.002)) * 0.5


# ---------------------------------------------------------------- arrangement

def main():
    drums = Bus(DUR, BPM); music = Bus(DUR, BPM); bass = Bus(DUR, BPM); fx = Bus(DUR, BPM)

    CH = [(["D3", "F3", "A3"], "D2"), (["D3", "F3", "Bb3"], "Bb1"), (["C3", "F3", "A3"], "F1"), (["C3", "E3", "G3"], "C2")]

    # dawn: drone + shimmer + heartbeat
    music.add(pad_chord(["D2", "A2", "D3"], T(12.4), (220, 900), attack=1.5, release=0.6, voices=5), 0, 0.55)
    music.add(np.stack([shimmer(["A4", "D5", "E5"], T(12.5))] * 2), 0, 0.12)
    for b in (0, 4, 8):
        drums.add(taiko(48, 1.4, 0.15), b, 0.75)
        drums.add(taiko(44, 1.2, 0.1), b + 0.5, 0.45)
    for b in (10, 10.5, 11, 11.25, 11.5, 11.75):
        drums.add(taiko(58, 0.6, 0.4), b, 0.25 + 0.06 * (b - 10))
    fx.add(riser(T(4)), 8, 0.35)

    # BRAAM 1
    music.add(braam(["D1", "D2", "A2", "D3", "F3"], T(6)), 12, 0.95)
    drums.add(taiko(40, 2.0, 0.6), 12, 1.0)
    for b in (12.5, 13):                 # the title stamps: EVERY / UK / AIRSHOW
        drums.add(taiko(46, 1.4, 0.7), b, 0.85)
        drums.add(frame_drum(0.5), b, 0.9)
        drums.add(clap(), b, 0.5)
    fx.add(np.stack([sub_drop(2.0, 70, 28)] * 2), 12, 0.7)
    fx.add(np.stack([crash(2.4)] * 2), 12, 0.25)

    # montage b14-36: taiko eighths + string ostinato, chord every 4 beats from 12
    for b2 in range(28, 72):          # eighths from beat 14
        b = b2 / 2
        if b >= 35.5:
            break
        strong = b2 % 4 == 0
        drums.add(taiko(60 if strong else 74, 0.8, 0.95 if strong else 0.5), b, 0.85 if strong else 0.42, pan=0.0 if strong else (0.25 if b2 % 4 == 2 else -0.25))
    for b4 in range(14 * 4, 36 * 4):  # sixteenths
        b = b4 / 4
        ci = int((b - 12) // 4) % 4
        tones, root = CH[ci]
        pat = [tones[0], tones[2], tones[1], tones[2]]
        nt = pat[b4 % 4]
        nt = nt[:-1] + str(int(nt[-1]) + 1)
        music.add(string_ost(nt, BEAT / 4 * 0.9), b, 0.24, pan=0.3 if b4 % 2 else -0.3)
    for bb in range(16, 36, 4):
        tones, root = CH[int((bb - 12) // 4) % 4]
        bass.add(bass_note(root, T(3.9), 500), bb, 0.8)
        music.add(pad_chord([t[:-1] + str(int(t[-1]) + 0) for t in tones], T(4), 1400, attack=0.25, release=0.3), bb, 0.32)
    # b24 up: frame drums on backbeats + hats
    for b in range(24, 36):
        if b % 2 == 1:
            drums.add(frame_drum(), b, 0.45)
        for h in (0.0, 0.5):
            drums.add(hat(), b + h, 0.07, pan=0.4)
    # mini braams marking the sections inside the montage
    for b, nts in ((20, ["Bb0", "Bb1", "F2", "D3"]), (28, ["Bb0", "Bb1", "F2", "D3"])):
        music.add(braam(nts, T(3.2), (160, 1600)), b, 0.45)
    # b32-36 roll + riser
    for i in range(32):
        b = 32 + i * (4 / 32)
        drums.add(taiko(70, 0.4, 0.6), b, 0.15 + 0.45 * (i / 31) ** 1.5, pan=0.2 if i % 2 else -0.2)
    fx.add(riser(T(4)), 32, 0.5)

    # BRAAM 2 + anthem b36-40
    music.add(braam(["D1", "D2", "A2", "D3", "F3", "A3"], T(4.2), (220, 3200)), 36, 1.0)
    drums.add(taiko(40, 2.0, 0.7), 36, 1.0)
    drums.add(taiko(46, 1.4, 0.7), 36.5, 0.85)   # ONE / EASY / GUIDE
    for b in (36.5, 37):
        drums.add(frame_drum(0.5), b, 0.9)
        drums.add(clap(), b, 0.5)
    fx.add(np.stack([crash(2.0)] * 2), 36, 0.3)
    for bb, (tones, root) in ((36, (["D4", "F4", "A4"], "D2")), (38, (["D4", "F4", "Bb4"], "Bb1")), (39, (["E4", "G4", "C5"], "C2"))):
        music.add(pad_chord(tones, T(2 if bb == 36 else 1), 3200, attack=0.05, release=0.2, voices=5), bb, 0.42)
        bass.add(bass_note(root, T(1.9 if bb == 36 else 0.95), 700), bb, 0.7)
    for b in (37, 37.5, 38, 38.5, 39, 39.25, 39.5, 39.75):
        drums.add(taiko(56, 0.9, 0.6), b, 0.55)

    # end card b40: final hit then a ringing D major-ish pad (hope), bell on the logo
    music.add(braam(["D1", "D2", "A2"], T(3), (200, 1400)), 40, 0.7)
    drums.add(taiko(38, 2.5, 0.5), 40, 0.95)
    fx.add(np.stack([sub_drop(2.4, 64, 26)] * 2), 40, 0.6)
    music.add(pad_chord(["D3", "A3", "E4", "F#4", "A4"], T(10), (900, 3000), attack=0.4, release=1.5, voices=5), 40, 0.6)
    music.add(np.stack([shimmer(["A5", "D6", "F#5"], T(10))] * 2), 40.5, 0.1)
    for nt, b in (("D6", 41), ("A5", 41.5), ("F#6", 44)):
        music.add(bell(nt), b, 0.22, pan=0.2)

    # ---- mix
    ir = reverb_ir(2.6, 0.9, seed_=5)
    wet_src = music.x * 0.5 + drums.x * 0.18 + fx.x * 0.2
    wet = np.stack([signal.fftconvolve(wet_src[c], ir[c])[: wet_src.shape[1]] for c in range(2)])
    bed = drums.x * 0.9 + bass.x * 0.8 + music.x * 0.8 + fx.x * 0.8 + wet * 0.55
    bed = np.stack([filt(ch, "highpass", 25) for ch in bed])
    tail = int(1.2 * SR)
    bed = bed[:, : N]
    bed /= np.abs(bed).max() + 1e-9
    bed *= 0.55
    fade = int(1.6 * SR)
    bed[:, -fade:] *= np.linspace(1, 0, fade) ** 1.5
    sf.write(HERE / "music.wav", bed.T, SR, subtype="PCM_24")

    # the grid: everything above is placed on an exact 96 BPM Bus grid, so measure it on a click
    # track of that grid (the intro is too sparse for a tracker to lock onto by itself)
    click = Bus(DUR, BPM)
    for b in range(NB):
        click.add(kick(), b, 1.0)
    src = click.x[:, :N].mean(axis=0)
    grid = measure_beats(src, SR, BPM, n_beats=NB + 1)
    grid.update({"designed_bpm": BPM, "downbeats": grid["beats"][::4],
                 "sections": {"dawn": [0, 12], "drop": [12, 14], "montage": [14, 24], "guide": [24, 36],
                              "anthem": [36, 40], "end": [40, 48]},
                 "energy": [0.2, 0.25, 0.35, 0.9, 0.7, 0.75, 0.8, 0.85, 0.95, 1.0, 0.6, 0.4],
                 "source": "ukag-cinematic/audio/score.py, exact Bus grid measured on its click"})
    (FILM / "beats.json").write_text(json.dumps(grid, indent=1))
    print(f"beats: {grid['bpm']} bpm, offset {grid['offset'] * 1000:.1f} ms, fit rms {grid['fit_residual_ms']} ms")
    print(f"music.wav {bed.shape[1] / SR:.2f}s")


if __name__ == "__main__":
    main()
