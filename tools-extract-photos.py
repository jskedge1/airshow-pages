"""Move the photos embedded in a show page out into image files.

A show page is one file with its photos built in as base64 text, which made Duxford 5.7 MB and made every visitor
download all of it before the page could finish. Each photo is saved once in camping-layout/img/ (named p-<hash>, so
the same photo used twice is one file) and the page points at its address instead. Photos under 4 KB stay inline.
The finished page looks exactly the same; it just arrives much faster. Safe to run again (nothing left to move).

    python3 tools-extract-photos.py camping-layout/duxford.html [more pages]
"""
import sys, re, base64, hashlib, pathlib

BASE = 'https://jskedge1.github.io/airshow-pages/camping-layout/img/'
EXT = {'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/avif': 'avif'}
PAT = re.compile(r'data:(image/[\w.+-]+);base64,([A-Za-z0-9+/=]+)')
MIN = 4000   # characters; smaller pictures cost more as a request than they save

def extract(html, outdir):
    outdir.mkdir(parents=True, exist_ok=True)
    stats = {'moved': 0, 'files': 0, 'bytes': 0}
    seen = {}
    def swap(m):
        mime, b64 = m.group(1), m.group(2)
        if len(m.group(0)) < MIN or mime not in EXT:
            return m.group(0)
        if b64 not in seen:
            raw = base64.b64decode(b64)
            name = 'p-%s.%s' % (hashlib.sha1(raw).hexdigest()[:14], EXT[mime])
            f = outdir / name
            if not f.exists():
                f.write_bytes(raw); stats['files'] += 1; stats['bytes'] += len(raw)
            seen[b64] = BASE + name
        stats['moved'] += 1
        return seen[b64]
    return PAT.sub(swap, html), stats

if __name__ == '__main__':
    here = pathlib.Path(__file__).resolve().parent
    for p in sys.argv[1:]:
        f = pathlib.Path(p)
        h = f.read_text(encoding='utf8')
        out, st = extract(h, here / 'camping-layout' / 'img')
        f.write_text(out, encoding='utf8')
        print(p, '%.2f MB -> %.2f MB' % (len(h.encode()) / 1e6, len(out.encode()) / 1e6), st)
