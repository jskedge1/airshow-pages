# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "soundfile", "scipy"]
# ///
"""Cut one voice-over take into its lines and place each line at its time in the film.

    uv run shared/tools/place_vo.py <film> <take.mp3|wav>

Reads the times from <film>/docs/voiceover.md ("12.3 | line text" rows), finds the pauses between
lines in the take (the quietest gaps, as many as the script has breaks), and writes
<film>/audio/vo.wav (48 kHz stereo) with every line starting at its time. A line never starts
before the previous one has finished, so the voice is never cut off; any push is printed.
"""
import json, re, subprocess, sys, pathlib
import numpy as np, soundfile as sf

film, take = sys.argv[1], sys.argv[2]
root = pathlib.Path(film)
rows = [l.split('|', 1) for l in (root / 'docs/voiceover.md').read_text().splitlines() if re.match(r'^\s*\d+(\.\d+)?\s*\|', l)]
times = [float(a) for a, _ in rows]
dur = json.loads((root / 'film.json').read_text())['duration']
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', take, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).copy()
# energy envelope in 10 ms windows
win = SR // 100
env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode='same'))
thr = max(env.max() * 0.02, 1e-4)
quiet = env < thr
# runs of silence
runs, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        runs.append((i, j)); i = j
    else: i += 1
speech = np.where(~quiet)[0]
s0, s1 = speech[0], speech[-1]
inner = [r for r in runs if r[0] > s0 and r[1] < s1]
need = len(times) - 1
gaps = sorted(sorted(inner, key=lambda r: r[1] - r[0], reverse=True)[:need])
if len(gaps) < need: sys.exit(f'found {len(gaps)} pauses, need {need}')
print('shortest pause used: %.2f s' % (min(b - a for a, b in gaps) / SR))
cuts = [s0] + [ (a + b) // 2 for a, b in gaps ] + [s1]
out = np.zeros(int(dur * SR) + SR, np.float32)
pad = int(0.05 * SR)
end_prev = 0
for k, t in enumerate(times):
    a, b = cuts[k], cuts[k + 1]
    seg = x[max(0, a - pad if k == 0 else a):b]
    nz = np.where(np.abs(seg) > thr)[0]
    seg = seg[max(0, nz[0] - pad):nz[-1] + pad]
    fade = min(len(seg) // 4, int(0.02 * SR))
    seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    st = int(t * SR)
    if st < end_prev + int(0.25 * SR):
        print(f'line {k + 1} pushed from {t:.2f}s to {(end_prev + 0.25 * SR) / SR:.2f}s'); st = end_prev + int(0.25 * SR)
    out[st:st + len(seg)] += seg[: len(out) - st]
    end_prev = st + len(seg)
    print(f'{k + 1:2d}  {st / SR:6.2f}-{end_prev / SR:6.2f}s  {rows[k][1].strip()[:60]}')
if end_prev / SR > dur: print(f'WARNING: voice runs to {end_prev / SR:.2f}s, past the end ({dur}s)')
out = out[: int(dur * SR)]
sf.write(root / 'audio/vo.wav', np.stack([out, out], 1), SR, subtype='PCM_24')
print('->', root / 'audio/vo.wav')
