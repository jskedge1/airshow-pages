"""python3 stay-map/make_map.py <show> [osm file]: works out the Where to stay map for one show and writes stay-map/<show>.json.

It reads the towns from show_<show>.py (STAY_BASES) and the positions from stay-map/places.json, which holds each show's middle point, how far the
map reaches, which roads to draw, and where every place is. Distances are squeezed (the square root), so the places close in are not on top of
each other. Names, road numbers and ring labels are moved about until nothing covers anything else at phone size, then checked at desktop size."""
import collections, importlib, json, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.dont_write_bytecode = True
NAME = sys.argv[1]; OSM = sys.argv[2] if len(sys.argv) > 2 else None
S = importlib.import_module('show' if NAME == 'duxford' else 'show_' + NAME)
ALL = json.load(open(HERE + '/places.json')); P = ALL[NAME]
LA, LO = P['at']; K = math.cos(math.radians(LA)); BOX = 330.


WAY = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west']
def flat(la, lo): return (lo - LO) * K * 69.17, -(la - LA) * 69.1
def miles(la, lo):
    r = math.pi / 180
    return 3958.8 * 2 * math.asin(math.sqrt(math.sin((la - LA) * r / 2) ** 2 + math.cos(LA * r) * math.cos(la * r) * math.sin((lo - LO) * r / 2) ** 2))


# ---- the towns
used, bases = set(), []
for name, good, places in S.STAY_BASES:
    pts, rows = [], []
    for p in places:
        q = P['places'].get(p)
        if q is None: raise SystemExit('%s: no position for %s' % (NAME, p))
        if q == 'on site': rows.append([p, 0])
        else: pts.append(q); rows.append([p, max(.1, round(miles(*q), 1)), WAY[round(math.atan2(flat(*q)[0], -flat(*q)[1]) / math.pi * 4) % 8]])
        if p in used: raise SystemExit('%s: %s is in two towns' % (NAME, p))
        used.add(p)
    if pts and len(pts) != len(places): raise SystemExit('%s: %s mixes on site and off site' % (NAME, name))
    x, y = (0, 0) if not pts else tuple(sum(v) / len(pts) for v in zip(*(flat(*q) for q in pts)))
    bases.append(dict(n=name, x=x, y=y, r=math.hypot(x, y), on=not pts, p=sorted(rows, key=lambda q: q[1])))
left = [p for p in P['places'] if p not in used]
if left: raise SystemExit('%s: these have a position but no town: %s' % (NAME, left))
far = max(b['r'] for b in bases); SC = 272 / math.sqrt(far); DISC = min(322, SC * math.sqrt(P['reach']))
def warp(x, y):
    r = math.hypot(x, y); f = SC / math.sqrt(r) if r > 1e-6 else 0
    return x * f, y * f


# ---- roads, railway and the sea
def rdp(Q, e):
    out, stack = {0, len(Q) - 1}, [(0, len(Q) - 1)]
    while stack:
        i, j = stack.pop(); a, b = Q[i], Q[j]; L = math.hypot(b[0] - a[0], b[1] - a[1]); m, k = 0, None
        for n in range(i + 1, j):
            p = Q[n]; d = abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L if L > 1e-6 else math.hypot(p[0] - a[0], p[1] - a[1])
            if d > m: m, k = d, n
        if m > e: out.add(k); stack += [(i, k), (k, j)]
    return [Q[i] for i in sorted(out)]
def join(ways):
    start, W, done = collections.defaultdict(list), [w for w in ways if len(w) > 1], set()
    ends = {w[-1] for w in W}
    for i, w in enumerate(W): start[w[0]].append(i)
    out = []
    for first in (True, False):
        for i, w in enumerate(W):
            if i in done or (first and w[0] in ends): continue
            c = list(w); done.add(i)
            while True:
                n = next((j for j in start[c[-1]] if j not in done), None)
                if n is None: break
                done.add(n); c += W[n][1:]
            out.append(c)
    return out
def near(p, Q, d=5.):
    for a, b in zip(Q, Q[1:]):
        L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 or 1; t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L))
        if math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])) < d: return True
    return False
def inside(p): return math.hypot(*p) <= DISC
def runs(Q):   # the parts of a line inside the map
    cur = []
    for a, b in zip(Q, Q[1:]):
        if inside(a): cur.append(a)
        if inside(a) != inside(b):
            lo, hi = (a, b) if inside(a) else (b, a)
            for _ in range(24):
                m = ((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2); lo, hi = (m, hi) if inside(m) else (lo, m)
            f = DISC / (math.hypot(*lo) or 1); lo = lo[0] * f, lo[1] * f
            cur.append(lo)
            if inside(a): yield cur; cur = []
    if Q and inside(Q[-1]): cur.append(Q[-1])
    if len(cur) > 1: yield cur
def line(ways, least=16):
    L = []
    for w in join(ways):
        for q in runs([warp(*flat(*p)) for p in w]):
            q = rdp(q, 1.2)
            if sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(q, q[1:])) > least: L.append(q)
    L.sort(key=lambda q: -sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(q, q[1:]))); keep = []
    for q in L:   # one carriageway is enough
        if not any(sum(near(p, k) for p in q) >= .85 * len(q) for k in keep): keep.append(q)
    return keep
D = json.load(open(OSM or HERE + '/osm-%s.json' % NAME))['elements']
geo = lambda e: [(round(g['lat'], 5), round(g['lon'], 5)) for g in e['geometry']]
roads = {}
for r in P['roads']: roads[r] = line([geo(e) for e in D if e['tags'].get('ref', '').replace('(M)', '') == r.replace('(M)', '')])
allr = [q for v in roads.values() for q in v]
rail = [q for q in line([geo(e) for e in D if e['tags'].get('railway') == 'rail'], 26)]
sea = []
coast = [c for c in join([geo(e) for e in D if e['tags'].get('natural') == 'coastline'])]
if coast:
    cut, loops = [], []
    for c in coast:
        w = [warp(*flat(*p)) for p in c]
        if c[0] == c[-1]:
            if all(map(inside, w)): loops.append(w); continue
            k = next(i for i, p in enumerate(w) if not inside(p)); w = w[k:] + w[1:k + 1]
        cut += list(runs(w))
    cut = [q for q in cut if math.hypot(*q[0]) > DISC - .5 and math.hypot(*q[-1]) > DISC - .5]
    ang = lambda p: math.atan2(p[1], p[0]) % (2 * math.pi)
    todo = list(range(len(cut)))
    while todo:   # land is on the left of a coastline, so follow it and then the edge of the map clockwise as seen on the page
        i = j = todo[0]; ring = []
        while True:
            todo.remove(j); ring += cut[j]; a = ang(cut[j][-1]); o = [n for n in set(todo) | {i}]
            n = min(o, key=lambda n: (ang(cut[n][0]) - a) % (2 * math.pi) or 9); d = (ang(cut[n][0]) - a) % (2 * math.pi)
            ring += [(DISC * math.cos(a + d * t / 24), DISC * math.sin(a + d * t / 24)) for t in range(1, 24)]
            if n == i: break
            j = n
        sea.append(rdp(ring, .9))
    sea += [rdp(q, .9) for q in loops if len(q) > 3 and max(math.hypot(p[0] - q[0][0], p[1] - q[0][1]) for p in q) > 9]
path = lambda L, z='': ''.join('M' + 'L'.join('%.0f %.0f' % p for p in q) + z for q in L)

# ---- pins and names. Phone size is the tight one: a 358 px map, so one px is 660 / 358 units
random.seed(5); PH = 660 / 358.; SHORT = getattr(S, 'STAY_SHORT', {})
for b in bases: b['X'], b['Y'] = warp(b['x'], b['y'])
centre = next((b for b in bases if b['on']), None)
fixed = {'X': 0., 'Y': 0., 'R': 20 * PH}
gap = 31 * PH
for _ in range(400):   # push apart any two pins a finger could not tell apart
    for i, a in enumerate(bases):
        for b in bases[i + 1:] + ([fixed] if not centre else []):
            dx, dy = b['X'] - a['X'], b['Y'] - a['Y']; d = math.hypot(dx, dy) or .01; g = gap * (1.12 if a is centre or b is centre or b is fixed else 1)
            if d < g:
                m = (g - d) / 2 + .1; ux, uy = (dx / d, dy / d) if d > .02 else (1, 0)
                if a is not centre: a['X'] -= ux * m * (2 if b is centre or b is fixed else 1); a['Y'] -= uy * m * (2 if b is centre or b is fixed else 1)
                if b is not centre and b is not fixed: b['X'] += ux * m * (2 if a is centre else 1); b['Y'] += uy * m * (2 if a is centre else 1)
WID = lambda t, px: sum({'i': .27, 'l': .27, 't': .36, 'r': .38, 'f': .35, 'j': .28, ' ': .25, 'm': .85, 'w': .78, 'M': .85, 'W': .92}.get(c, .67 if c.isupper() else .56) for c in t) * px
SIZES = ((PH, 14, 14), (1.02, 17, 16))   # units for one px, how big the pin is (radius), how big the words are
def boxes(b, pos, k, rad, px):
    w, h = WID(SHORT.get(b['n'], b['n']), px) * k + 4 * k, (px + 3) * k; x, y = b['X'], b['Y']; g = (rad + 3) * k; e = 12 * k
    return {'rt': (x + g, y - h / 2, x + g + w, y + h / 2), 'lf': (x - g - w, y - h / 2, x - g, y + h / 2), 'up': (x - w / 2, y - g - h, x + w / 2, y - g), 'dn': (x - w / 2, y + g, x + w / 2, y + g + h),
            'ur': (x - e, y - g - h, x - e + w, y - g), 'dr': (x - e, y + g, x - e + w, y + g + h), 'ul': (x + e - w, y - g - h, x + e, y - g), 'dl': (x + e - w, y + g, x + e, y + g + h)}[pos]
over = lambda a, b: max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
POS = ('rt', 'lf', 'dn', 'up', 'ur', 'dr', 'ul', 'dl')
def cost(i, pos, state):
    c = 0; b = bases[i]
    for k, rad, px in SIZES:
        q = boxes(b, pos, k, rad, px); area = (q[2] - q[0]) * (q[3] - q[1])
        c += 40 * (area - over(q, (-BOX + 4, -BOX + 4, BOX - 4, BOX - 4))) / area
        for j, o in enumerate(bases + ([] if centre else [dict(X=0, Y=0, mid=1)])):
            if j == i: continue
            r = (18 if o.get('on') or o.get('mid') else rad) * k; c += 30 * over(q, (o['X'] - r, o['Y'] - r, o['X'] + r, o['Y'] + r)) / area
            if j in state and not o.get('mid'): c += 30 * over(q, boxes(o, state[j], k, rad, px)) / area
    return c + POS.index(pos) * .02
best = None
for _ in range(60):
    st = {}; order = list(range(len(bases))); random.shuffle(order)
    for _ in range(6):
        for i in order: st[i] = min(POS, key=lambda p: cost(i, p, st))
    c = sum(cost(i, st[i], st) for i in st)
    if best is None or c < best[0]: best = c, dict(st)
c, st = best
# still something covered: move the pins a little, a few units at a time, keeping them near their true place
for b in bases: b['X0'], b['Y0'] = b['X'], b['Y']
def wet(x, y):   # in the sea?
    n = 0
    for q in sea:
        for a, b in zip(q, q[1:] + q[:1]):
            if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: n += 1
    return n % 2
def spare(i):   # what it costs for this pin to be where it is
    a = bases[i]; c = .006 * math.hypot(a['X'] - a['X0'], a['Y'] - a['Y0'])
    for j, o in enumerate(bases + ([] if centre else [dict(X=0, Y=0, mid=1)])):
        if j == i: continue
        g = gap * (1.1 if o.get('on') or o.get('mid') else 1); d = math.hypot(a['X'] - o['X'], a['Y'] - o['Y'])
        if d < g: c += (g - d) * .4
    if math.hypot(a['X'], a['Y']) > BOX - 20: c += 5
    if wet(a['X'], a['Y']): c += 8
    c += .5 * sum(wet(a['X'] + dx, a['Y'] + dy) for dx, dy in ((14, 0), (-14, 0), (0, 14), (0, -14)))
    return c
def total(near_i=None):
    return sum(cost(i, st[i], st) + spare(i) for i in range(len(bases)))
cur = total(); keep = cur, [(b['X'], b['Y']) for b in bases], dict(st); T = 1.5
for step in range(2600 if cur - len(bases) * .08 > .3 or sea else 0):
    i = random.randrange(len(bases)); b = bases[i]; old = b['X'], b['Y'], st[i]
    if random.random() < .45: st[i] = random.choice(POS)
    elif not b['on']:
        b['X'] += random.gauss(0, 11); b['Y'] += random.gauss(0, 11)
        if math.hypot(b['X'] - b['X0'], b['Y'] - b['Y0']) > 46: b['X'], b['Y'] = old[:2]; continue
    new = total(); T = max(.02, T * .9982)
    if new < cur or random.random() < math.exp((cur - new) / T):
        cur = new
        if cur < keep[0]: keep = cur, [(q['X'], q['Y']) for q in bases], dict(st)
    else: b['X'], b['Y'], st[i] = old
for b, (x, y) in zip(bases, keep[1]): b['X'], b['Y'] = x, y
st = keep[2]
for i, b in enumerate(bases): b['c'] = st[i]
taken = [boxes(b, b['c'], *SIZES[0]) for b in bases] + [(b['X'] - 26, b['Y'] - 26, b['X'] + 26, b['Y'] + 26) for b in bases] + [(-34, -34, 34, 34)]
def free(x, y, w, h):   # how far a label is from everything already there
    q = (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
    if max(abs(q[0]), abs(q[1]), abs(q[2]), abs(q[3])) > BOX - 6: return -99
    return min((max(o[0] - q[2], q[0] - o[2], o[1] - q[3], q[1] - o[3]) for o in taken), default=99)
rd = []
for r, L in roads.items():
    pts = [((a[0] + (b[0] - a[0]) * t), (a[1] + (b[1] - a[1]) * t)) for q in L for a, b in zip(q, q[1:]) for t in (.25, .5, .75)]
    if not pts: print('  no %s inside the map' % r); continue
    w = WID(r, 20) + 8; m = max(pts, key=lambda p: min(free(p[0], p[1], w, 26), 14) - math.hypot(*p) * .012)
    if free(m[0], m[1], w, 26) > 1: rd.append([round(m[0]), round(m[1] + 7), r]); taken.append((m[0] - w / 2, m[1] - 13, m[0] + w / 2, m[1] + 13))
rings = [m for m in (.5, 1, 2, 5, 10, 20) if .12 * far < m <= far * 1.12][-4:]
rl = []
for m in rings:
    R = SC * math.sqrt(m); t = 'Half a mile' if m == .5 else '1 mile' if m == 1 else '%d miles' % m; w = WID(t, 19) + 6
    a = max((i * math.pi / 36 for i in range(72)), key=lambda a: min(free(R * math.cos(a), R * math.sin(a), w, 24), 12) - .3 * abs(math.sin(a - 1.1)))
    ok = free(R * math.cos(a), R * math.sin(a), w, 24) > 0
    rl.append([round(R), t if ok else '', round(R * math.cos(a)), round(R * math.sin(a) + 6)])
    if ok: taken.append((R * math.cos(a) - w / 2, R * math.sin(a) - 12, R * math.cos(a) + w / 2, R * math.sin(a) + 12))
bad = []
for k, rad, px in SIZES:
    B = [boxes(b, b['c'], k, rad, px) for b in bases]
    for i, b in enumerate(bases):
        if min(B[i][0], B[i][1]) < -BOX or max(B[i][2], B[i][3]) > BOX: bad.append('off the edge: ' + b['n'])
        for j, o in enumerate(bases):
            if j > i and over(B[i], B[j]) > 12: bad.append('names touch: %s, %s' % (b['n'], o['n']))
            if j != i and over(B[i], (o['X'] - rad * k, o['Y'] - rad * k, o['X'] + rad * k, o['Y'] + rad * k)) > 30: bad.append('name on a pin: %s, %s' % (b['n'], o['n']))
out = dict(disc=round(DISC), sea=path(sea, 'Z'), rail=path(rail), roads=path(allr), names=rd, rings=rl, centre=bool(centre),
           bases=[dict(n=b['n'], x=round((b['X'] + BOX) / 6.6, 2), y=round((b['Y'] + BOX) / 6.6, 2), c=b['c'], on=b['on'], w='' if b['on'] else WAY[round(math.atan2(b['x'], -b['y']) / math.pi * 4) % 8], p=b['p']) for b in bases])
json.dump(out, open(HERE + '/%s.json' % NAME, 'w'), ensure_ascii=False)
bad += ['in the sea: ' + b['n'] for b in bases if wet(b['X'], b['Y'])]
print('%s: %d towns, %d places, to %.1f miles, %d KB%s' % (NAME, len(bases), len(used), far, os.path.getsize(HERE + '/%s.json' % NAME) // 1024, ', LOOK AT ' + '; '.join(sorted(set(bad))) if bad else ''))
