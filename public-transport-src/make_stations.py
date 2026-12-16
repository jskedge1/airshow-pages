"""Build stations-all.js: every National Rail station in Great Britain, for the
door-to-show planner on the Public Transport page (journey-planner.js, data-all="1").

Sources
  Station list, CRS codes and positions: github.com/davwheat/uk-railway-stations
  (stations.json), licence ODbL 1.0.
  Station names: DfT NaPTAN rail access nodes (ATCO area 910, StopType RLY), Open
  Government Licence. A NaPTAN name (minus " Rail Station") is used when a NaPTAN
  station lies within about 400 m and its name clearly matches; otherwise the
  davwheat name is kept. The 252 stations already in journey-planner.js (STA) keep
  their own names there, so the planner reads those first.
Licence of the output: ODbL 1.0, contains data from davwheat/uk-railway-stations
and DfT NaPTAN (OGL).

Run from the repo root:
  python3 -I public-transport-src/make_stations.py STATIONS_JSON NAPTAN_RAIL_CSV
Writes stations-all.js at the repo root.
"""
import csv, difflib, json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def miles(a, b, c, d):
    r = math.pi / 180
    x, y = (c - a) * r, (d - b) * r
    h = math.sin(x / 2) ** 2 + math.cos(a * r) * math.cos(c * r) * math.sin(y / 2) ** 2
    return 2 * 3958.8 * math.asin(math.sqrt(h))


def norm(s):
    s = s.lower().replace('&', ' and ').replace("'", '').replace('’', '')
    s = re.sub(r'\brail station\b', '', s)
    s = re.sub(r'\bst\.?\b', 'saint', s)
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', s).split())


def same(a, b):
    x, y = norm(a), norm(b)
    if not x or not y: return False
    if x == y or x in y or y in x: return True
    return difflib.SequenceMatcher(None, x, y).ratio() >= 0.8


def clean(s):
    return ' '.join(s.replace('|', ' ').replace(';', ' ').split())


def main(sj, nc):
    dav = json.load(open(sj, encoding='utf8'))
    nap = []
    for r in csv.DictReader(open(nc, encoding='utf-8-sig')):
        if r['StopType'] != 'RLY' or r['Status'] != 'active': continue
        try: la, lo = float(r['Latitude']), float(r['Longitude'])
        except ValueError: continue
        nm = re.sub(r'\s+Rail Station$', '', r['CommonName'].strip())
        nap.append((nm, la, lo))
    out, renamed, seen = [], 0, set()
    for s in sorted(dav, key=lambda s: s['crsCode']):
        crs = (s.get('crsCode') or '').strip().upper()
        if not re.match(r'^[A-Z]{3}$', crs) or crs in seen: continue
        seen.add(crs)
        la, lo, name = float(s['lat']), float(s['long']), s['stationName'].strip()
        best = None
        for nm, a, b in nap:
            if abs(a - la) > 0.01 or abs(b - lo) > 0.015: continue
            d = miles(la, lo, a, b) * 1609.34
            if d <= 400 and same(name, nm) and (best is None or d < best[0]): best = (d, nm)
        if best and best[1] != name: name = best[1]; renamed += 1
        out.append('%s|%s|%.4f|%.4f' % (crs, clean(name), la, lo))
    body = ';'.join(out)
    js = ('/* Every National Rail station in Great Britain, for the door-to-show planner on the\n'
          '   Public Transport page. Built by public-transport-src/make_stations.py, do not edit by hand.\n'
          '   Licence ODbL 1.0, contains data from davwheat/uk-railway-stations and DfT NaPTAN (OGL).\n'
          '   Format: CRS|name|lat|lon, separated by ; */\n'
          'window.UKAG_STA_ALL=' + json.dumps(body, ensure_ascii=False) + ';\n')
    p = os.path.join(ROOT, 'stations-all.js')
    open(p, 'w', encoding='utf8').write(js)
    print('stations', len(out), 'NaPTAN names used', renamed, 'bytes', len(js.encode('utf8')))


if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
