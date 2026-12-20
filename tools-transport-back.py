"""Adds the Back to Transport tab (transport-back.js) and, since 18 Dec 2026, the shared phone script
(mobile-look.js: fewer boxes on phones) to every bus and train route page, the bus route list and the road route pages.
Safe to run again: pages that already have it are left alone. The two builders
(bus-routes-src/build.py and train-routes-src/build.py) add it too, so rebuilt pages keep it.
Run from the repository folder: python3 tools-transport-back.py"""
import glob, os, re

SRC = 'https://jskedge1.github.io/airshow-pages/transport-back.js'
ML = '<script src="https://jskedge1.github.io/airshow-pages/mobile-look.js" defer></script>\n'


def tag(mode, rid):
    return ('<!-- back-to-transport -->\n'
            f"<script>window.UKAG_ROUTE={{mode:'{mode}',id:'{rid}'}};</script>\n"
            f'<script src="{SRC}" defer></script>\n'
            '<!-- /back-to-transport -->\n')


def _insert(html, block):
    i = html.rfind('</body>')
    if i < 0:
        return html + '\n' + block
    return html[:i] + block + html[i:]


def add_mobile(html):
    """The phone script, once."""
    return html if 'mobile-look.js' in html else _insert(html, ML)


def add(html, mode, rid):
    if 'transport-back.js' not in html:
        html = _insert(html, tag(mode, rid))
    return add_mobile(html)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    done = 0
    for mode, folder in (('bus', 'bus-routes'), ('train', 'train-routes')):
        for f in sorted(glob.glob(os.path.join(here, folder, '*.html'))):
            rid = os.path.basename(f)[:-5]
            s = open(f, encoding='utf-8').read()
            t = add_mobile(s) if rid == 'index' else add(s, mode, rid)
            if t != s:
                open(f, 'w', encoding='utf-8').write(t)
                done += 1
    for f in sorted(glob.glob(os.path.join(here, 'road-routes', '*.html'))):
        s = open(f, encoding='utf-8').read()
        t = add_mobile(s)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t)
            done += 1
    print('added to', done, 'pages')
