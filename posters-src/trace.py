"""Turns Jack's aircraft photos into flat graphics for the tip posters.

  python3 posters-src/trace.py            every aircraft
  python3 posters-src/trace.py spitfire   just one

For each photo: cut the aircraft out of the sky (rembg), flatten it to a few colours
(k-means), then trace each colour to smooth vector shapes (potrace). The result is saved
as posters-src/aircraft/<name>.json, which build.js draws straight into the posters.
Needs: pip install rembg onnxruntime opencv-python-headless potracer pillow numpy
"""
import json, os, sys
import numpy as np
import cv2
from PIL import Image
import potrace

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'posters-src', 'aircraft')

# name: photo, number of colours, and how small a separate piece may be (share of the biggest) and still be kept
AIRCRAFT = {
    'thunderbolt': dict(src='find-img/thunderbolt.jpg', k=7),
    'typhoon':     dict(src='home-img/v2/ac-typhoon-pull.jpg', k=7),
    'hurricane':   dict(src='home-img/v2/ac-hurricane.jpg', k=7),
    'spitfire':    dict(src='find-img/spitfire.jpg', k=6),
    'reds':        dict(src='home-img/day-15.webp', k=6, keep=0.3),
    'c17':         dict(src='youtube-img/raf-c17.jpg', k=6),
    'b17':         dict(src='find-img/b17.jpg', k=5),
    'swordfish':   dict(src='find-img/swordfish.jpg', k=7),
    'a400m':       dict(src='youtube-img/a400m-bank.jpg', k=6),
    'blenheim':    dict(src='find-img/blenheim-smoke.jpg', k=7),
    'pair':        dict(src='home-img/day-12.webp', k=7, keep=0.3),
    'f35':         dict(src='home-img/v2/ac-f35.jpg', k=6),
    'tornado':     dict(src='youtube-img/tornado.jpg', k=7),
    'danishf16':   dict(src='home-img/v2/type-military-riat25.jpg', k=7),
    'rafale':      dict(src='find-img/rafale.jpg', k=7),
    'hornet':      dict(src='home-img/v2/riat-hornet.jpg', k=6),
    'chinook':     dict(src='home-img/v2/ac-chinook.jpg', k=6),
    'redarrow':    dict(src='home-img/v2/ac-redarrows.jpg', k=6),
    'biplane':     dict(src='home-img/v2/wall-biplane.jpg', k=7),
    'lancaster':   dict(src='find-img/bbmf.jpg', k=6),
    'extra':       dict(src='photography-hub-img/aero-smoke.jpg', k=7),
    'apache':      dict(src='youtube-img/apache.jpg', k=7),
    'stearman':    dict(src='home-img/v2/type-family.jpg', k=7),
    'f16':         dict(src='photography-hub-img/f16-grey.jpg', k=6),
}
LONG = 1500  # working size of the longest side, in pixels

_session = None
def cutout(im):
    global _session
    from rembg import remove, new_session
    if _session is None:
        _session = new_session('isnet-general-use')
    return np.array(remove(im, session=_session))

def path_d(mask, scale, turd):
    bm = potrace.Bitmap(~mask.astype(bool))   # the library treats False as the shape
    plist = bm.trace(turdsize=turd, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.6)
    f = lambda p: '%g %g' % (round(p.x * scale, 1), round(p.y * scale, 1))
    out = []
    for curve in plist:
        out.append('M' + f(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                out.append('L' + f(seg.c) + 'L' + f(seg.end_point))
            else:
                out.append('C' + f(seg.c1) + ' ' + f(seg.c2) + ' ' + f(seg.end_point))
        out.append('Z')
    return ''.join(out)

def hexcol(bgr):
    return '#%02X%02X%02X' % (int(bgr[2]), int(bgr[1]), int(bgr[0]))

def process(name, src, k=6, keep=None, gamma=0.72):
    im = Image.open(os.path.join(ROOT, src)).convert('RGB')
    rgba = cutout(im)
    alpha = rgba[:, :, 3]
    solid = (alpha > 110).astype(np.uint8)
    # keep the aircraft (and, for a formation, every aircraft), drop stray bits of cloud
    n, lab, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    areas = stats[1:, cv2.CC_STAT_AREA]
    big = areas.max()
    ok = [i + 1 for i, a in enumerate(areas) if a >= big * (keep or 0.999)]
    solid = np.isin(lab, ok).astype(np.uint8)
    ys, xs = np.where(solid)
    pad = 6
    y0, y1 = max(0, ys.min() - pad), min(solid.shape[0], ys.max() + pad)
    x0, x1 = max(0, xs.min() - pad), min(solid.shape[1], xs.max() + pad)
    bgr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)[y0:y1, x0:x1]
    a = (alpha * solid)[y0:y1, x0:x1]
    s = LONG / max(bgr.shape[:2])
    size = (int(round(bgr.shape[1] * s)), int(round(bgr.shape[0] * s)))
    bgr = cv2.resize(bgr, size, interpolation=cv2.INTER_CUBIC)
    a = cv2.resize(a, size, interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(a, (0, 0), 2.2)
    mask = (a > 120).astype(np.uint8)
    # flatten the photo so each colour becomes one clean area
    flat = bgr
    for _ in range(3):
        flat = cv2.bilateralFilter(flat, 11, 55, 11)
    flat = cv2.medianBlur(flat, 9)
    labc = cv2.cvtColor(flat, cv2.COLOR_BGR2LAB).astype(np.float32)
    # lift the shadows and spread the tones, so the underside is not one black shape
    L = labc[:, :, 0]
    lo, hi = np.percentile(L[mask > 0], [1.5, 99])
    L = np.clip((L - lo) / max(1.0, hi - lo), 0, 1) ** gamma
    labc[:, :, 0] = 30 + L * 215
    pts = labc[mask > 0]
    rs = np.random.RandomState(4)
    sample = pts[rs.choice(len(pts), min(len(pts), 120000), replace=False)]
    cv2.setRNGSeed(4)
    _, _, centres = cv2.kmeans(sample, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.3), 6, cv2.KMEANS_PP_CENTERS)
    d = ((labc[:, :, None, :] - centres[None, None, :, :]) ** 2).sum(-1)
    lbl = d.argmin(-1)
    lbl[mask == 0] = -1
    scale = 1000.0 / size[0]
    layers = []
    for c in range(k):
        m = (lbl == c).astype(np.uint8) * 255
        m = cv2.medianBlur(m, 13)
        m = cv2.dilate(m, np.ones((3, 3), np.uint8)) & (mask * 255)   # close hairline gaps between colours
        area = int((m > 0).sum())
        if area < 0.002 * mask.sum():
            continue
        # a slightly punchier colour than the photo, so it reads as a graphic
        col = cv2.cvtColor(np.uint8([[centres[c]]]), cv2.COLOR_LAB2BGR)
        hsv = cv2.cvtColor(col, cv2.COLOR_BGR2HSV).astype(np.float32)[0, 0]
        hsv[1] = min(255, hsv[1] * 1.3)
        col = cv2.cvtColor(np.uint8([[hsv]]), cv2.COLOR_HSV2BGR)[0, 0]
        layers.append(dict(area=area, fill=hexcol(col), lum=round(float(centres[c][0]) / 255, 3), d=path_d(m > 0, scale, 40)))
    layers.sort(key=lambda l: -l['area'])
    # where each separate aircraft sits (for smoke trails): box and centre, in the same units
    n2, _, st2, cen2 = cv2.connectedComponentsWithStats(mask, 8)
    parts = [[round(float(v) * scale, 1) for v in (st2[i][0], st2[i][1], st2[i][0] + st2[i][2], st2[i][1] + st2[i][3], cen2[i][0], cen2[i][1])]
             for i in range(1, n2) if st2[i][4] > 0.05 * mask.sum()]
    data = dict(name=name, src=src, w=1000, h=round(size[1] * scale, 1), parts=parts, sil=path_d(mask > 0, scale, 60),
                layers=[dict(fill=l['fill'], lum=l['lum'], d=l['d']) for l in layers])
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.json'), 'w') as f:
        json.dump(data, f, separators=(',', ':'))
    print(name, size, len(layers), 'colours', round(os.path.getsize(os.path.join(OUT, name + '.json')) / 1024), 'KB')

if __name__ == '__main__':
    want = sys.argv[1:] or list(AIRCRAFT)
    for name in want:
        process(name, **AIRCRAFT[name])
