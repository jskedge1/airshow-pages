"""Makes the poster pictures smaller. Run by build.js after it writes the PNGs.

Each PNG is saved again with a 256 colour palette (the posters are flat colour, so nothing visible is lost and
the file is about a quarter of the size). Each show poster, photo poster and planning sheet also gets a small picture for the gallery page, in
a thumb folder beside it. Needs: pip install pillow
"""
import os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'posters')

def shrink(path):
    im = Image.open(path)
    if im.mode == 'P':
        return False
    im.convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(path, optimize=True)
    return True

def thumb(path, out):
    im = Image.open(path).convert('RGB')
    w = 620
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(out, quality=84, optimize=True, progressive=True)

if __name__ == '__main__':
    n = 0
    for folder in (ROOT, os.path.join(ROOT, 'shows')):
        if not os.path.isdir(folder):
            continue
        for f in sorted(os.listdir(folder)):
            if f.endswith('.png'):
                n += shrink(os.path.join(folder, f))
    for name in ('shows', 'photo', 'planning', 'guides'):
        folder = os.path.join(ROOT, name)
        if not os.path.isdir(folder):
            continue
        os.makedirs(os.path.join(folder, 'thumb'), exist_ok=True)
        for f in sorted(os.listdir(folder)):
            if f.endswith(('.png', '.jpg')):
                out = os.path.join(folder, 'thumb', f[:-4] + '.jpg')
                if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(os.path.join(folder, f)):
                    thumb(os.path.join(folder, f), out)
    print('shrunk', n, 'pictures')
