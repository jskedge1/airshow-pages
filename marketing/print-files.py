"""Turns the big print PNGs from render-posters.js into JPGs and print-ready PDFs at the real paper size.
    python3 marketing/print-files.py
  poster-a3.png              -> poster-a3.jpg  + poster-a3.pdf (297 x 420 mm, about 290 dpi)
  flyer-front.png + back.png -> flyer-front.jpg, flyer-back.jpg + flyer-a5-2-sided.pdf (148 x 210 mm, page 1 front, page 2 back)
The PNGs are removed afterwards, as they are 10 to 17 MB each. No bleed is added: ask the printer if they need 3 mm."""
import os
from PIL import Image

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')


def jpg(name):
    png = os.path.join(out, name + '.png')
    if not os.path.exists(png):
        p = os.path.join(out, name + '.jpg')
        return Image.open(p) if os.path.exists(p) else None
    im = Image.open(png).convert('RGB')
    im.save(os.path.join(out, name + '.jpg'), quality=92)
    os.remove(png)
    return im


a3 = jpg('poster-a3')
if a3:
    a3.save(os.path.join(out, 'poster-a3.pdf'), resolution=a3.width / (297 / 25.4), quality=93)
ff, fb = jpg('flyer-front'), jpg('flyer-back')
if ff and fb:
    ff.save(os.path.join(out, 'flyer-a5-2-sided.pdf'), resolution=ff.width / (148 / 25.4), save_all=True, append_images=[fb], quality=93)
print('print files ready in', out)
