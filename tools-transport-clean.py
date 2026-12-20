"""Puts the clean transport look (transport-clean.js, 20 Dec 2026) on the transport pages:
the 12 show pages in camping-layout/ (not RIAT, which golive.py builds), Public transport, every train,
bus and road route page, the bus route list, and the Getting there and Getting home guides.
On these pages phones keep the desktop look, so the shared phone script (mobile-look.js) is taken off them.
Safe to run again. tools-transport-back.py and layouts-pt/apply_pt_layout.py call add() too, so rebuilt pages keep it.
Run from the repository folder: python3 tools-transport-clean.py"""
import glob, os

TAG = '<script src="https://jskedge1.github.io/airshow-pages/transport-clean.js" defer></script>\n'
ML = '<script src="https://jskedge1.github.io/airshow-pages/mobile-look.js" defer></script>\n'
SHOWS = ['ayr', 'blackpool', 'clacton', 'cosford', 'duxford', 'eastbourne', 'gransden', 'headcorn',
         'midlands', 'shuttleworth', 'southport', 'wales']


def add(html):
    """The clean transport look once, and no phone script."""
    if 'transport-clean.js' in html:
        return html.replace(ML, '')
    if ML in html:
        return html.replace(ML, TAG, 1).replace(ML, '')
    # at the very end of the file, like the other added scripts (some pages hold "</body>" inside a script)
    return html.rstrip('\n') + '\n' + TAG


def pages(here):
    out = [os.path.join(here, 'camping-layout', s + '.html') for s in SHOWS]
    out += [os.path.join(here, f) for f in ('public-transport.html', 'first-airshow-getting-there.html', 'getting-home.html')]
    for folder in ('train-routes', 'bus-routes', 'road-routes'):
        out += sorted(glob.glob(os.path.join(here, folder, '*.html')))
    return out


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    done = 0
    for f in pages(here):
        s = open(f, encoding='utf-8').read()
        t = add(s)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t)
            done += 1
    print('added to', done, 'pages')
