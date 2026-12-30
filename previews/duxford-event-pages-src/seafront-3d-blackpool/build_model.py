# Blackpool seafront, just north of North Pier to past Central Pier. Run:
#   Blender --background --factory-startup --python build_model.py -- [out folder] [quick]
# Reads source.json (real layout), makes the model, bakes the shading, writes model.bin, ground0.png, ground1.png and seafront.blend.
# Working axes: X south along the front, Z out to sea (west), Y up, metres. The front edge is cut at a slight slant.
# Started from the Eastbourne seafront script (../seafront-3d/build_model.py).
import bpy, bmesh, json, math, os, sys, zlib, base64, struct, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

HERE = os.path.dirname(os.path.abspath(__file__))
ARG = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = ARG[0] if ARG else HERE
QUICK = 'quick' in ARG
S = json.load(open(os.path.join(HERE, 'source.json')))
random.seed(7); R = random.random
rng = np.random.default_rng(7)

VF = 1.35                      # ground and sea heights are drawn 1.35 times their real height; buildings and the Tower are not
CD = 4.9                       # chart datum is taken as 4.9 m below Ordnance Datum (Liverpool Bay ports)
UC, NC = 125., -80.            # origin of the block in source axes
HX = 605.                      # half length
BACK = -320.                   # inland edge
FA, FB = 258., -.055           # seaward edge: z = FA + FB * x
BASE = -15.                    # underside of the block
Q = 40                         # stored steps per metre
WALL = 8.53                    # foot of the sea wall, chart datum
SW = 10.5                      # width of the stepped sea wall
PW = 15.                       # outer edge of the paved strip along the top of the steps
NSTEP = 9
U, N = S['U'], S['N']
front = lambda x: FA + FB * x
inblock = lambda x, z, m=0: abs(x) < HX - m and BACK + m < z < front(x) - m

for o in list(bpy.data.objects): bpy.data.objects.remove(o)

# ---------------------------------------------------------------- shape of the ground
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rounded(P):
    P = [(u - UC, n - NC) for u, n in P]
    for _ in range(3):         # round the corners off the coast line
        q = [P[0]]
        for a, b in zip(P, P[1:]):
            d = math.hypot(b[0] - a[0], b[1] - a[1]); f = min(.25, 14 / d)
            q += [(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), (b[0] - (b[0] - a[0]) * f, b[1] - (b[1] - a[1]) * f)]
        P = q + [P[-1]]
    return P
class Line:
    def __init__(o, P):
        A = np.array(rounded(P)); o.A = A[:-1]; o.B = A[1:]; o.D = o.B - o.A; o.L = np.hypot(o.D[:, 0], o.D[:, 1]); k = o.L > 1e-6
        o.A, o.B, o.D, o.L = o.A[k], o.B[k], o.D[k], o.L[k]; o.N = np.stack([o.D[:, 1], -o.D[:, 0]], 1) / o.L[:, None]; o.N[o.N[:, 1] > 0] *= -1; o.C = np.concatenate([[0], np.cumsum(o.L)[:-1]])
TRUE = PLAIN = Line(S['line'])
SA, SD, SL, SN, SC = TRUE.A, TRUE.D, TRUE.L, TRUE.N, TRUE.C
def zshore(x): return np.interp(x, np.append(PLAIN.A[:, 0], PLAIN.B[-1, 0]), np.append(PLAIN.A[:, 1], PLAIN.B[-1, 1]))

def coast(x, z, ln=None):
    """signed distance from the sea wall (inland is positive), distance along it, inland normal"""
    ln = ln or TRUE; x = np.asarray(x, float); z = np.asarray(z, float); sh = x.shape
    x = x.ravel(); z = z.ravel(); best = np.full(x.size, 1e18); idx = np.zeros(x.size, int); tt = np.zeros(x.size); reach = 430; lo, hi = x.min() - reach, x.max() + reach
    for i in range(len(ln.L)):
        if max(ln.A[i, 0], ln.B[i, 0]) < lo or min(ln.A[i, 0], ln.B[i, 0]) > hi: continue
        t = np.clip(((x - ln.A[i, 0]) * ln.D[i, 0] + (z - ln.A[i, 1]) * ln.D[i, 1]) / ln.L[i] ** 2, 0, 1)
        d = (x - ln.A[i, 0] - t * ln.D[i, 0]) ** 2 + (z - ln.A[i, 1] - t * ln.D[i, 1]) ** 2
        m = d < best; best[m] = d[m]; idx[m] = i; tt[m] = t[m]
    px = ln.A[idx, 0] + tt * ln.D[idx, 0]; pz = ln.A[idx, 1] + tt * ln.D[idx, 1]; d = np.sqrt(best)
    side = np.sign((x - px) * ln.N[idx, 0] + (z - pz) * ln.N[idx, 1]); side[side == 0] = 1
    nx = np.where(d > .05, (x - px) * side / np.maximum(d, .05), ln.N[idx, 0]); nz = np.where(d > .05, (z - pz) * side / np.maximum(d, .05), ln.N[idx, 1])
    return [v.reshape(sh) for v in (d * side, ln.C[idx] + tt * ln.L[idx], nx, nz)]

def at_coast(s):               # point on the wall and inland normal at distance s along it
    i = int(np.clip(np.searchsorted(SC, s) - 1, 0, len(SL) - 1)); t = (s - SC[i]) / SL[i]
    n = SN[i].copy(); w = 0
    if t > .5 and i + 1 < len(SL): n = SN[i] * (1.5 - t) + SN[i + 1] * (t - .5)
    if t < .5 and i > 0: n = SN[i] * (.5 + t) + SN[i - 1] * (.5 - t)
    n /= np.hypot(*n)
    return SA[i] + SD[i] * t, n

G = S['ground']; OD = np.array(G['od'])
for _ in range(2):             # soften the 10 m survey grid
    p = np.pad(OD, 1, mode='edge'); OD = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
def survey(x, z):
    c = np.clip((x + UC - G['u0']) / G['step'], 0, OD.shape[1] - 1.001); r = np.clip((z + NC - G['n0']) / G['step'], 0, OD.shape[0] - 1.001)
    i = c.astype(int); j = r.astype(int); f = c - i; g = r - j
    return (OD[j, i] * (1 - f) + OD[j, i + 1] * f) * (1 - g) + (OD[j + 1, i] * (1 - f) + OD[j + 1, i + 1] * f) * g + CD

def s_at_x(X):                 # distance along the wall where it crosses a given x
    lo, hi = 0, SC[-1] + SL[-1]
    for _ in range(40):
        m = (lo + hi) / 2
        if at_coast(m)[0][0] < X: lo = m
        else: hi = m
    return lo
_xs = np.linspace(-HX - 30, HX + 30, 220)
_pv = survey(_xs, zshore(_xs) - 34) - .25
for _ in range(6): _pv = np.convolve(np.pad(_pv, 2, mode='edge'), np.ones(5) / 5, 'valid')
def prom(x): return np.interp(np.asarray(x, float), _xs, np.clip(_pv, 12.0, 14.9))        # top of the steps, chart datum
def promf(x): return float(prom(x))
MIDZ = 8.                      # (kept for the building code) nothing below this distance from the wall is built on

def beach(x, z, d, a):         # flat golden sand with low ridges and runnels lying along the shore
    be = WALL - np.minimum(d, 60) * .034 - np.clip(d - 60, 0, 120) * .0245 - np.clip(d - 180, 0, 400) * .0195
    w = np.sin(d / 21. + 1.3 * np.sin(a / 160.) + .5 * np.sin(a / 47.)) * (.6 + .4 * np.sin(a / 95. + d / 60.))
    return be + .24 * w * smooth(14, 60, d) + .07 * np.sin(a * .11 + d * .05) * smooth(4, 20, d)
def ground_cd(x, z):
    x = np.asarray(x, float); z = np.asarray(z, float)
    s, a, nx, nz = coast(x, z); P = prom(x)
    push = np.maximum(0, 34 - s); up = survey(x + nx * push, z + nz * push) - .1
    k = smooth(PW, PW + 16, s); land = P * (1 - k) + np.maximum(up, P - 1.2) * k
    under = WALL - .5 + (P - .35 - WALL + .5) * smooth(8, PW - .6, s)
    land = np.where(s < PW + .12, np.minimum(under, land), land); d = -s
    be = beach(x, z, d, a)
    return np.where(s < 0, np.where(d < .8, np.minimum(be, WALL - .05), be), land)
def ground(x, z): return ground_cd(x, z) * VF
def gy(x, z): return float(ground(np.array([x]), np.array([z]))[0])

# the ground is a net that follows the shore: close together round the steps and upper beach, wide apart out to sea
ROWS = [[1, f] for f in (1, .955, .91, .865, .82, .775, .73, .685, .64, .595, .55, .505, .46, .415, .37, .325, .28, .235, .19, .145, .10, .055, .02)] + [[0, -o] for o in (44, 41, 38, 35, 32, 29, 26.5, 24, 21.5, 19, 17.2, 15.8, 14.4, 12, 9.98, 8, 6, 3, .6)] + [[0, o] for o in [.3, 2, 4, 6] + list(range(9, 77, 3))] + [[2, round((k / 28) ** 1.25, 4)] for k in range(1, 29)]
GW, GH = 433, len(ROWS); CX = np.linspace(-HX, HX, GW); ZB = np.round(zshore(CX) * Q) / Q
def row_z(j, x=None):
    b = ZB if x is None else np.interp(x, CX, ZB); X = CX if x is None else x; k, v = ROWS[j]
    return b + v if k == 0 else b - 44 + (BACK - b + 44) * v if k == 1 else b + 75 + (FA + FB * X - b - 75) * v
gx = np.tile(CX, (GH, 1)); gz = np.stack([row_z(j) for j in range(GH)]); HF = ground(gx, gz)
def step_y(x, q):              # height of the stepped sea wall q metres in from its foot
    n = min(NSTEP - 1, max(0, int(q / SW * NSTEP))); p = promf(x); return (WALL + (p - WALL) * (n + 1) / NSTEP) * VF
def top(x, z):                 # height you would stand at
    q = coast(np.array([x]), np.array([z]))[0][0]
    if 0 <= q < SW: return step_y(x, q)
    if SW <= q < PW + .1: return promf(x) * VF
    return gy(x, z)

# ---------------------------------------------------------------- masks and paint
M = S['mask']
def mask(k):
    a = np.frombuffer(zlib.decompress(base64.b64decode(M[k])), np.uint8).reshape(M['h'], M['w']) / 255.
    p = np.pad(a, 1, mode='edge'); return (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
MK = {k: mask(k) for k in ('road', 'paving', 'lawn', 'tram')}
def msamp(k, x, z):
    a = MK[k]; c = np.clip((x + UC - M['u0']) / M['step'] - .5, 0, M['w'] - 1.001); r = np.clip((z + NC - M['n0']) / M['step'] - .5, 0, M['h'] - 1.001)
    i = c.astype(int); j = r.astype(int); f = c - i; g = r - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
    return (a[j, i] * (1 - f) + a[j, i + 1] * f) * (1 - g) + (a[j + 1, i] * (1 - f) + a[j + 1, i + 1] * f) * g
def is_(k, x, z): return float(msamp(k, np.array([x]), np.array([z]))[0]) > .5
def vn(x, z, sc, seed):        # smooth value noise 0..1
    q = np.random.default_rng(seed).random((257, 257)); a = x / sc + 1000.3 * (seed % 7 + 1); b = z / sc + 713.7 * (seed % 5 + 1)
    i = np.floor(a).astype(int); j = np.floor(b).astype(int); f = a - i; g = b - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); i %= 256; j %= 256
    return (q[j, i] * (1 - f) + q[j, i + 1] * f) * (1 - g) + (q[j + 1, i] * (1 - f) + q[j + 1, i + 1] * f) * g
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

# ---------------------------------------------------------------- mesh collecting
class Mesh:
    def __init__(s): s.f = []            # (points, colour, smooth normals or None)
    def quad(s, a, b, c, d, col, mid=None): s.f.append(([a, b, c, d], col, None, mid))
    def tri(s, a, b, c, col): s.f.append(([a, b, c], col, None))
    def poly(s, pts, col): s.f.append((list(pts), col, None))
    def box(s, c, hx, hy, hz, col, ang=0, bottom=False, topcol=None):
        ca, sa = math.cos(ang), math.sin(ang)
        P = lambda x, y, z: (c[0] + x * ca + z * sa, c[1] + y, c[2] - x * sa + z * ca)
        for q in (((-1, 0, 1), (1, 0, 1), (1, 1, 1), (-1, 1, 1)), ((1, 0, -1), (-1, 0, -1), (-1, 1, -1), (1, 1, -1)),
                  ((1, 0, 1), (1, 0, -1), (1, 1, -1), (1, 1, 1)), ((-1, 0, -1), (-1, 0, 1), (-1, 1, 1), (-1, 1, -1)), ((-1, 1, 1), (1, 1, 1), (1, 1, -1), (-1, 1, -1))):
            s.quad(*[P(x * hx, y * hy, z * hz) for x, y, z in q], topcol if topcol and q[0][1] == 1 else col)
        if bottom: s.quad(*[P(x * hx, 0, z * hz) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], col)
STAT = Mesh()                  # everything that is not repeated
BLD = Mesh()                   # buildings, clipped to the block afterwards

EDGES = [(1, 0, HX), (-1, 0, HX), (0, -1, -BACK), (-FB, 1, FA)]      # a x + c z <= lim
def clip_poly(p, pl):
    o = []; f = lambda q: pl[0] * q[0] + pl[1] * q[2] - pl[2]
    for i in range(len(p)):
        a, b = p[i], p[(i + 1) % len(p)]; da, db = f(a), f(b)
        if da <= 0: o.append(a)
        if da * db < 0: t = da / (da - db); o.append(tuple(a[k] + (b[k] - a[k]) * t for k in range(3)))
    return o
def clipped(faces):
    o = []
    for p, *rest in faces:
        for pl in EDGES:
            p = clip_poly(p, pl)
            if len(p) < 3: break
        if len(p) >= 3: o.append((p, *rest))
    return o

# ---------------------------------------------------------------- repeated parts, bevelled in Blender
PROTO = {}; INST = {}
def proto(name, build, bevel=0, smooth_=False):
    bm = bmesh.new(); lay = bm.loops.layers.float_color.new('Col')
    build(bm, lay)
    if bevel:
        ed = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > .6]
        bmesh.ops.bevel(bm, geom=ed, offset=bevel, segments=1, affect='EDGES', profile=.5)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for f in bm.faces: f.smooth = smooth_ or f.smooth
    bm.normal_update()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); PROTO[name] = me; INST[name] = []
def paint(faces, lay, col):
    c = (*hexc(col), 1) if isinstance(col, str) else (*col, 1)
    for f in faces:
        for l in f.loops: l[lay] = c
def bbox(bm, lay, c, h, col, rot=None):      # Blender axes here: x, y=-z, z=up
    r = bmesh.ops.create_cube(bm, size=1); vs = r['verts']
    for v in vs:
        p = Vector((v.co.x * h[0] * 2, v.co.y * h[1] * 2, v.co.z * h[2] * 2))
        if rot: p.rotate(rot)
        v.co = p + Vector(c)
    paint({f for v in vs for f in v.link_faces}, lay, col)
def cone(bm, lay, z, r1, r2, h, seg, col, c=(0, 0), cap=True, sm=False):
    r = bmesh.ops.create_cone(bm, cap_ends=cap, segments=seg, radius1=r1, radius2=r2, depth=h); fs = {f for v in r['verts'] for f in v.link_faces}
    for v in r['verts']: v.co += Vector((c[0], c[1], z + h / 2))
    paint(fs, lay, col)
    if sm:
        for f in fs: f.smooth = len(f.verts) == 4
def blob(bm, lay, c, r, col, sub=2, squash=1, rough=.16, seed=1, shade=.35):
    q = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); g = np.random.default_rng(seed); ph = g.random((7, 4)) * 6.28; ax = g.normal(size=(7, 3))
    b = hexc(col); fs = set()
    for v in q['verts']:
        d = v.co.normalized(); n = sum(math.sin((3 + i * 1.1) * (d.x * ax[i, 0] + d.y * ax[i, 1] + d.z * ax[i, 2]) * .8 + ph[i, 0]) for i in range(7)) / 7
        v.co = Vector((d.x * r, d.y * r, d.z * r * squash)) * (1 + rough * n * 2.2) + Vector(c); fs |= set(v.link_faces)
    for f in fs:
        f.smooth = True
        for l in f.loops:
            d = (l.vert.co - Vector(c)).normalized(); k = 1 - shade * (.5 - .5 * d.z); l[lay] = (*(b * k), 1)
from mathutils import Euler

def p_window(bm, l):           # 1 wide, 1 tall, origin at the middle of the sill, faces +z (Blender -y)
    bbox(bm, l, (0, .02, .5), (.5, .02, .5), '#33424d'); 
    for x in (-.46, .46): bbox(bm, l, (x, -.03, .5), (.05, .05, .5), '#f3f0e8')
    bbox(bm, l, (0, -.03, .97), (.5, .05, .035), '#f3f0e8'); bbox(bm, l, (0, -.03, .5), (.42, .04, .025), '#f3f0e8')
    bbox(bm, l, (0, -.03, .5), (.022, .035, .46), '#f3f0e8'); bbox(bm, l, (0, -.10, -.03), (.6, .14, .045), '#ddd7ca')
proto('window', p_window)
def p_tall(bm, l):             # window with a small iron balcony
    bbox(bm, l, (0, .02, .5), (.5, .02, .5), '#2f3e49')
    for x in (-.46, .46): bbox(bm, l, (x, -.03, .5), (.05, .05, .5), '#f5f2ea')
    bbox(bm, l, (0, -.05, 1.0), (.62, .10, .045), '#f5f2ea'); bbox(bm, l, (0, -.03, .68), (.42, .04, .022), '#f5f2ea'); bbox(bm, l, (0, -.03, .34), (.022, .035, .34), '#f5f2ea')
    bbox(bm, l, (0, -.36, -.03), (.72, .36, .04), '#e6e1d4')
    bbox(bm, l, (0, -.70, .40), (.72, .02, .02), '#3b444a'); bbox(bm, l, (0, -.70, .06), (.72, .02, .015), '#3b444a')
    for i in range(7): bbox(bm, l, (-.70 + i * .2333, -.70, .22), (.014, .014, .2), '#3b444a')
proto('tall', p_tall)
def p_dormer(bm, l):
    bbox(bm, l, (0, .7, .8), (.8, .9, .8), '#ece7dc'); bbox(bm, l, (0, -.22, .82), (.52, .03, .58), '#33424d'); bbox(bm, l, (0, -.25, .82), (.03, .03, .58), '#f3f0e8'); bbox(bm, l, (0, -.25, .82), (.52, .03, .03), '#f3f0e8')
    bbox(bm, l, (0, .65, 1.68), (.95, 1.05, .09), '#7b8085')
proto('dormer', p_dormer, .03)
def p_chimney(bm, l):
    bbox(bm, l, (0, 0, 1.0), (1.1, .42, 1.5), '#b78f78'); bbox(bm, l, (0, 0, 2.55), (1.22, .54, .12), '#cbb9a4')
    for x in (-.75, -.25, .25, .75): cone(bm, l, 2.65, .17, .13, .7, 7, '#b5714f', (x, 0))
proto('chimney', p_chimney, .035)
def p_rail(bm, l):
    cone(bm, l, 0, .075, .06, 1.2, 6, '#e9efee', cap=False); q = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.12)
    for v in q['verts']: v.co.z += 1.26
    paint({f for v in q['verts'] for f in v.link_faces}, l, '#f4f7f6')
proto('railpost', p_rail)
def p_lamp(bm, l):
    cone(bm, l, 0, .22, .16, .8, 8, '#2f5b63'); cone(bm, l, .8, .09, .06, 4.6, 6, '#2f5b63', cap=False)
    bbox(bm, l, (0, 0, 5.35), (.75, .04, .04), '#2f5b63')
    for x in (-.75, .75):
        q = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.3)
        for v in q['verts']: v.co += Vector((x, 0, 5.72))
        fs = {f for v in q['verts'] for f in v.link_faces}; paint(fs, l, '#fbf7ea')
        for f in fs: f.smooth = True
proto('lamp', p_lamp)
def p_bench(bm, l):
    for i in range(3): bbox(bm, l, (0, -.3 + i * .2, .46), (.95, .08, .03), '#a5794f')
    for i in range(2): bbox(bm, l, (0, .30 + i * .04, .68 + i * .2), (.95, .025, .07), '#a5794f')
    for x in (-.8, .8): bbox(bm, l, (x, 0, .22), (.05, .32, .22), '#4b5357')
proto('bench', p_bench, .012)
def p_deck(bm, l):             # deckchair, canvas takes the instance colour
    for x in (-.32, .32):
        bbox(bm, l, (x, 0, .42), (.03, .62, .03), '#c69c6d', Euler((.62, 0, 0))); bbox(bm, l, (x, .02, .36), (.03, .5, .03), '#c69c6d', Euler((-.7, 0, 0)))
    P = [(-.62, .30), (-.25, .24), (.12, .36), (.42, .66), (.62, .95)]
    for a, b in zip(P, P[1:]):
        v = [bm.verts.new(q) for q in ((-.3, a[0], a[1]), (.3, a[0], a[1]), (.3, b[0], b[1]), (-.3, b[0], b[1]))]; paint([bm.faces.new(v)], l, (1, 1, 1))
        v = [bm.verts.new(q) for q in ((-.3, b[0], b[1] - .02), (.3, b[0], b[1] - .02), (.3, a[0], a[1] - .02), (-.3, a[0], a[1] - .02))]; paint([bm.faces.new(v)], l, (.8, .8, .8))
proto('deck', p_deck)
def p_break(bm, l):            # windbreak
    P = [(-2.4, .5), (-1.2, -.1), (0, .1), (1.2, -.1), (2.4, .5)]
    for k, (a, b) in enumerate(zip(P, P[1:])):
        for m in range(3):
            q = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); A, B = q(m / 3), q((m + 1) / 3); c = (1, 1, 1) if m % 2 == 0 else (.93, .92, .88)
            if m % 2: c = (1.35, 1.35, 1.35)
            paint([bm.faces.new([bm.verts.new(v) for v in ((*A, .08), (*B, .08), (*B, 1.15), (*A, 1.15))])], l, c)
            paint([bm.faces.new([bm.verts.new((v[0], v[1] + .02, v[2])) for v in ((*B, .08), (*A, .08), (*A, 1.15), (*B, 1.15))])], l, c)
    for p in P: bbox(bm, l, (p[0], p[1], .65), (.03, .03, .65), '#b08a5e')
proto('break', p_break)
def p_parasol(bm, l):
    bbox(bm, l, (0, 0, 1.1), (.03, .03, 1.1), '#e8e2d5'); n = 10
    for i in range(n):
        a, b = i / n * 6.2832, (i + 1) / n * 6.2832; q = lambda t, r, z: (math.cos(t) * r, math.sin(t) * r, z); c = (1, 1, 1) if i % 2 else (1.4, 1.4, 1.4)
        paint([bm.faces.new([bm.verts.new(v) for v in (q(a, 1.35, 1.75), q(b, 1.35, 1.75), (0, 0, 2.3))])], l, c)
        paint([bm.faces.new([bm.verts.new(v) for v in (q(b, 1.35, 1.75), q(a, 1.35, 1.75), (0, 0, 2.2))])], l, (.7, .7, .7))
proto('parasol', p_parasol)
def p_person(bm, l):           # plain peg figure, no face
    cone(bm, l, 0, .15, .19, .82, 6, '#4a4f5c', sm=True); cone(bm, l, .8, .24, .17, .66, 7, (1, 1, 1), sm=True)
    q = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.155)
    for v in q['verts']: v.co.z += 1.62
    fs = {f for v in q['verts'] for f in v.link_faces}; paint(fs, l, '#c99f80')
    for f in fs: f.smooth = True
proto('person', p_person)
def p_stall(bm, l):            # 1 unit = 1 m, 3.2 deep, 4.6 long, front faces +z
    bbox(bm, l, (0, .3, 1.2), (2.2, 1.2, 1.2), '#efece4'); bbox(bm, l, (0, -.93, 1.45), (1.95, .06, .62), '#4a4640'); bbox(bm, l, (0, -1.08, .82), (2.1, .28, .06), '#d9cfbd')
    for i in range(8):
        x0, x1 = -2.4 + i * .6, -1.8 + i * .6; c = (1, 1, 1) if i % 2 else (.97, .95, .90)
        f = lambda *v: paint([bm.faces.new([bm.verts.new(q) for q in v])], l, c if i % 2 else '#f4efe4')
        f((x0, -1.9, 2.25), (x1, -1.9, 2.25), (x1, 0, 3.05), (x0, 0, 3.05)); f((x0, 0, 3.05), (x1, 0, 3.05), (x1, 1.65, 2.45), (x0, 1.65, 2.45))
        f((x0, -1.9, 1.98), (x1, -1.9, 1.98), (x1, -1.9, 2.25), (x0, -1.9, 2.25)); f((x0, -1.9, 2.2), (x0, 0, 3.0), (x1, 0, 3.0), (x1, -1.9, 2.2))
    for sx in (-1, 1):
        v = [(sx * 2.4, -1.9, 2.25), (sx * 2.4, 0, 3.05), (sx * 2.4, 1.65, 2.45)]; paint([bm.faces.new([bm.verts.new(q) for q in (v if sx < 0 else v[::-1])][::-1])], l, '#f4efe4')
        bbox(bm, l, (sx * 2.25, -1.75, 1.1), (.05, .05, 1.1), '#dcd6ca')
proto('stall', p_stall)
def p_tree(seed):
    def f(bm, l):
        cone(bm, l, -.4, .34, .2, 4.2, 7, '#6b5846', cap=False, sm=True); g = np.random.default_rng(seed)
        for i, (x, y, z, r) in enumerate([(0, 0, 6.4, 2.7), (1.5, .5, 5.2, 1.9), (-1.4, .8, 5.4, 1.9), (.2, -1.5, 5.3, 1.8), (-.4, .3, 8.0, 1.8)]):
            blob(bm, l, (x + g.normal() * .25, y + g.normal() * .25, z), r, '#5d7f45', 2, .86, .2, seed * 10 + i, .5)
    return f
proto('tree', p_tree(1)); proto('tree2', p_tree(2))
proto('shrub', lambda bm, l: blob(bm, l, (0, 0, .5), 1.25, '#55753f', 2, .72, .22, 5, .5))

def p_arch(bm, l):             # round headed window, 1 wide, 1 tall to the spring of the arch
    n = 8; A = [(math.cos(i / n * math.pi), math.sin(i / n * math.pi)) for i in range(n + 1)]
    P = [(-.42, 0), (.42, 0)] + [(.42 * x, 1 + .42 * y * .42) for x, y in A]
    paint([bm.faces.new([bm.verts.new((x, -.03, y)) for x, y in P])], l, '#35566b')
    F = [(-.52, 0), (-.52, 1)] + [(-.52 * x, 1 + .52 * y * .46) for x, y in A][1:-1] + [(.52, 1), (.52, 0)]; I = [(-.42, 0), (-.42, 1)] + [(-.42 * x, 1 + .42 * y * .42) for x, y in A][1:-1] + [(.42, 1), (.42, 0)]
    for k in range(len(F) - 1): paint([bm.faces.new([bm.verts.new((x, -.09, y)) for x, y in (I[k + 1], I[k], F[k], F[k + 1])][::-1])], l, '#fbf9f2')
    bbox(bm, l, (0, -.06, .5), (.025, .03, .5), '#fbf9f2'); bbox(bm, l, (0, -.06, .66), (.42, .03, .02), '#fbf9f2'); bbox(bm, l, (0, -.10, -.04), (.6, .12, .05), '#dfe6e6')
proto('arch', p_arch)
def p_leg(bm, l):              # iron column, 10 m tall before scaling
    cone(bm, l, 0, .30, .27, 9.4, 8, '#5b6b70', cap=False, sm=True); cone(bm, l, 9.3, .27, .52, .7, 8, '#6a7a7f', cap=False, sm=True)
    for z in (3.2, 6.4): cone(bm, l, z, .36, .36, .16, 8, '#65757a')
proto('leg', p_leg)
def p_brace(bm, l):            # crossed ties between two columns, 6 wide, 10 tall
    a = math.atan2(4.6, 6)
    for z in (0.6, 5.2):
        for sg in (1, -1):
            r_ = Euler((0, -a * sg, 0)); bbox(bm, l, (0, 0, z + 2.3), (3.75, .045, .045), '#55656a', r_)
        bbox(bm, l, (0, 0, z + 4.6), (3, .06, .08), '#55656a')
proto('brace', p_brace)
def p_railing(bm, l):          # 4.2 m of promenade railing, two posts and three rails
    for x in (-2.1, 0): cone(bm, l, 0, .075, .06, 1.2, 6, '#e9efee', c=(x, 0), cap=False); bbox(bm, l, (x, 0, 1.26), (.09, .09, .09), '#f4f7f6')
    for z in (.45, .8, 1.13): bbox(bm, l, (0, 0, z), (2.1, .035, .037), '#eef3f2')
proto('railing', p_railing)
GPROF = [1.0 + k * 2.75 for k in range(27)]
crest = lambda d: 1.35 - (min(d, 38) * .108 + max(0, d - 38) * .058) * VF

# ---------------------------------------------------------------- parts made for Blackpool
proto('shelter', lambda bm, l: (bbox(bm, l, (0, 0, .5), (2.4, .05, .45), '#f3f1ea'), bbox(bm, l, (0, 0, 1.6), (2.4, .03, .62), '#9fc0cc'), bbox(bm, l, (0, 0, 2.35), (2.55, 1.0, .07), '#f7f5ee'), [bbox(bm, l, (x, y, 1.15), (.05, .05, 1.15), '#3f6f66') for x in (-2.35, 0, 2.35) for y in (-.9, .9)], [bbox(bm, l, (0, y, .42), (2.2, .25, .04), '#a5794f') for y in (-.5, .5)]))
proto('flint', lambda bm, l: paint([bm.faces.new([bm.verts.new(v) for v in ((-.8, 0, 0), (.8, 0, .03), (.7, 0, .27), (-.65, 0, .3))])], l, (1, 1, 1)))
def p_donkey(bm, l):           # beach donkey, plain blocks, saddle takes the instance colour
    c = '#8b7d6d'; bbox(bm, l, (0, 0, .92), (.55, .2, .24), c); bbox(bm, l, (.66, 0, 1.22), (.13, .1, .3), c, Euler((0, .5, 0))); bbox(bm, l, (.92, 0, 1.42), (.22, .09, .11), '#a3968a')
    for x in (-.42, .42):
        for y in (-.12, .12): bbox(bm, l, (x, y, .36), (.06, .055, .36), '#75695b')
    for y in (-.07, .07): bbox(bm, l, (.74, y, 1.66), (.03, .03, .14), c)
    bbox(bm, l, (-.02, 0, 1.12), (.24, .23, .09), (1, 1, 1))
proto('donkey', p_donkey)
def p_car(bm, l):              # parked car, body takes the instance colour
    bbox(bm, l, (0, 0, .62), (2.05, .86, .34), (1, 1, 1)); bbox(bm, l, (-.15, 0, 1.18), (1.15, .76, .26), '#3a454d'); bbox(bm, l, (-.15, 0, 1.45), (1.0, .7, .03), (1, 1, 1))
    for x in (-1.25, 1.25): bbox(bm, l, (x, 0, .3), (.32, .88, .3), '#2b2d30')
proto('car', p_car)
def p_tram(bm, l):             # modern five part tram, 32 m, plain white with purple ends
    for k, x in enumerate((-12.9, -6.5, 0, 6.5, 12.9)):
        h = 3.1; e = '#5d4a86' if k in (0, 4) else '#f2f1ee'; bbox(bm, l, (x, 0, .95), (h, 1.32, .55), e); bbox(bm, l, (x, 0, 2.05), (h, 1.29, .56), '#2c3840'); bbox(bm, l, (x, 0, 2.9), (h, 1.32, .3), e if k in (0, 4) else '#f2f1ee'); bbox(bm, l, (x, 0, 3.32), (h * .8, .9, .13), '#c9ccce')
        for t in (-1.9, 0, 1.9): bbox(bm, l, (x + t, 0, 2.05), (.09, 1.31, .56), e if k in (0, 4) else '#f2f1ee')
        bbox(bm, l, (x, 0, .25), (h * .85, 1.1, .22), '#3a3d40')
        if k < 4: bbox(bm, l, (x + 3.22, 0, 1.75), (.2, 1.15, 1.3), '#4a4e52')
    for sx in (-1, 1): bbox(bm, l, (sx * 16.15, 0, 1.0), (.3, 1.05, .5), '#5d4a86'); bbox(bm, l, (sx * 16.05, 0, 2.05), (.2, 1.1, .56), '#2c3840')
proto('tram', p_tram)
def p_balloon(bm, l):          # double deck heritage tram, cream and green
    G, C = '#3f7a55', '#f1e8cd'
    for z, hz, c, hx in ((.35, .2, '#34383a', 5.4), (1.0, .5, G, 6.5), (1.95, .45, '#2f3b40', 6.42), (2.6, .22, C, 6.5), (3.0, .2, G, 6.45), (3.65, .45, '#2f3b40', 6.1), (4.25, .16, C, 6.2), (4.5, .1, '#c9c3ac', 5.2)): bbox(bm, l, (0, 0, z), (hx, 1.17 if c != '#2f3b40' else 1.14, hz), c)
    for i in range(9):
        for z, hz in ((1.95, .45), (3.65, .45)): bbox(bm, l, (-6 + i * 1.5, 0, z), (.1, 1.16, hz), C)
proto('balloon', p_balloon)
def p_mast(bm, l):             # tram pole with an arm each way
    cone(bm, l, 0, .13, .09, 6.6, 6, '#5c6b6e', cap=False); bbox(bm, l, (0, 0, 6.1), (2.7, .05, .05), '#5c6b6e')
proto('mast', p_mast)
def p_bin(bm, l): cone(bm, l, 0, .28, .3, 1.0, 7, '#3b5560')
proto('bin', p_bin)
def p_plant(bm, l):            # roof plant: a metal unit on a kerb, and a pipe
    bbox(bm, l, (0, 0, .15), (1.7, 1.15, .15), '#8f918d'); bbox(bm, l, (0, 0, .95), (1.5, .95, .65), (1, 1, 1)); bbox(bm, l, (0, -.97, .95), (1.2, .02, .45), '#6d7376'); cone(bm, l, 1.6, .5, .5, .25, 8, '#7f8587', (-.6, 0)); cone(bm, l, 1.6, .5, .5, .25, 8, '#7f8587', (.6, 0)); bbox(bm, l, (2.6, .3, .35), (1.1, .14, .14), '#b9bbb8')
proto('plant', p_plant)
def p_glaze(bm, l):            # long roof light, 7 m
    P = [(-1.3, .5), (0, 1.35), (1.3, .5)]
    for sg in (-1, 1):
        for i in range(5): x0, x1 = -3.5 + i * 1.4 + .06, -2.1 + i * 1.4 - .06; v = [(x0, sg * 1.3, .5), (x1, sg * 1.3, .5), (x1, 0, 1.35), (x0, 0, 1.35)]; paint([bm.faces.new([bm.verts.new(q) for q in (v if sg < 0 else v[::-1])])], l, '#8fa6b0')
        v = [(sg * 3.5, -1.3, .5), (sg * 3.5, 1.3, .5), (sg * 3.5, 0, 1.35)]; paint([bm.faces.new([bm.verts.new(q) for q in (v if sg > 0 else v[::-1])])], l, '#dfe1dd')
    bbox(bm, l, (0, 0, .25), (3.6, 1.4, .25), '#dfe1dd'); bbox(bm, l, (0, 0, 1.36), (3.6, .08, .05), '#e9ebe7')
    for i in range(6):
        for sg in (-1, 1): bbox(bm, l, (-3.5 + i * 1.4, sg * .65, .95), (.05, .8, .03), '#e9ebe7', Euler((-sg * .577, 0, 0)))
proto('glaze', p_glaze)

# plain versions of the same parts, swapped in when they are far away
def lo(name, build, **k): proto(name + '~', build, **k)
def flat(bm, l, v, c): paint([bm.faces.new([bm.verts.new(q) for q in v])], l, c)
front_q = lambda bm, l, x0, x1, z0, z1, y, c: flat(bm, l, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], c)
lo('window', lambda bm, l: (front_q(bm, l, -.52, .52, -.06, 1.02, -.04, '#ece8de'), front_q(bm, l, -.41, .41, .05, .93, -.07, '#3b4a55')))
lo('tall', lambda bm, l: (front_q(bm, l, -.52, .52, 0, 1.03, -.04, '#ece8de'), front_q(bm, l, -.41, .41, .03, .95, -.07, '#38464f'), flat(bm, l, [(-.72, -.72, 0), (.72, -.72, 0), (.72, 0, 0), (-.72, 0, 0)], '#e6e1d4'), front_q(bm, l, -.72, .72, -.06, .04, -.72, '#e6e1d4'), front_q(bm, l, -.72, .72, .36, .42, -.72, '#3b444a'), front_q(bm, l, -.72, .72, .2, .23, -.72, '#3b444a')))
lo('arch', lambda bm, l: (front_q(bm, l, -.52, .52, -.08, 1.14, -.05, '#f3f1ea'), front_q(bm, l, -.41, .41, 0, 1.06, -.08, '#3d5c70')))
lo('dormer', lambda bm, l: (bbox(bm, l, (0, .7, .8), (.8, .9, .8), '#e6e1d6'), front_q(bm, l, -.5, .5, .26, 1.38, -.23, '#3b4a55'), bbox(bm, l, (0, .65, 1.68), (.95, 1.05, .09), '#7b8085')))
lo('chimney', lambda bm, l: (bbox(bm, l, (0, 0, 1.0), (1.1, .42, 1.6), '#b78f78'), bbox(bm, l, (0, 0, 2.85), (.9, .16, .28), '#b5714f')))
lo('lamp', lambda bm, l: (cone(bm, l, 0, .13, .06, 5.4, 4, '#2f5b63', cap=False), [cone(bm, l, 5.45, .28, .16, .5, 5, '#fbf7ea', c=(x, 0)) for x in (-.75, .75)], bbox(bm, l, (0, 0, 5.35), (.75, .04, .04), '#2f5b63')))
lo('bench', lambda bm, l: (bbox(bm, l, (0, -.1, .44), (.95, .3, .05), '#a5794f'), bbox(bm, l, (0, .33, .75), (.95, .03, .18), '#a5794f')))
lo('person', lambda bm, l: (cone(bm, l, 0, .16, .19, .82, 4, '#4a4f5c', cap=False), cone(bm, l, .8, .25, .15, .68, 4, (1, 1, 1)), cone(bm, l, 1.47, .15, .12, .29, 4, '#c99f80')))
def lo_tree(seed):
    def f(bm, l):
        cone(bm, l, -.4, .34, .2, 4.2, 4, '#6b5846', cap=False)
        for i, (x, y, z, r_) in enumerate([(0, 0, 6.6, 2.8), (1.2, .4, 5.2, 2.0), (-1.2, -.3, 5.3, 2.0)]): blob(bm, l, (x, y, z), r_, '#5d7f45', 1, .95, .2, seed * 10 + i, .5)
    return f
lo('tree', lo_tree(1)); lo('tree2', lo_tree(2))
lo('shrub', lambda bm, l: blob(bm, l, (0, 0, .5), 1.3, '#55753f', 1 if 0 else 1, .72, .16, 5, .5))
lo('deck', lambda bm, l: [flat(bm, l, v, (1, 1, 1)) for v in ([(-.32, -.62, .3), (.32, -.62, .3), (.32, .15, .36), (-.32, .15, .36)], [(-.32, .15, .36), (.32, .15, .36), (.32, .62, .95), (-.32, .62, .95)])])
lo('parasol', lambda bm, l: (cone(bm, l, 1.75, 1.35, .02, .55, 6, (1.1, 1.1, 1.1), cap=False), bbox(bm, l, (0, 0, .9), (.04, .04, .9), '#e8e2d5')))
lo('stall', lambda bm, l: (bbox(bm, l, (0, .3, 1.2), (2.2, 1.2, 1.2), '#e9e5da'), front_q(bm, l, -1.95, 1.95, .85, 2.0, -.93, '#4a4640'), flat(bm, l, [(-2.4, -1.9, 2.25), (2.4, -1.9, 2.25), (2.4, 0, 3.05), (-2.4, 0, 3.05)], (1, .98, .95)), flat(bm, l, [(-2.4, 0, 3.05), (2.4, 0, 3.05), (2.4, 1.65, 2.45), (-2.4, 1.65, 2.45)], (1, .98, .95)), front_q(bm, l, -2.4, 2.4, 1.98, 2.25, -1.9, (1, .98, .95))))
lo('leg', lambda bm, l: cone(bm, l, 0, .30, .30, 10, 4, '#5b6b70', cap=False, sm=True))
def lo_brace(bm, l):
    for z in (.6, 5.2):
        for sg in (1, -1):
            v = [(-3, 0, z + 2.3 - 2.3 * sg - .06), (3, 0, z + 2.3 + 2.3 * sg - .06), (3, 0, z + 2.3 + 2.3 * sg + .06), (-3, 0, z + 2.3 - 2.3 * sg + .06)]; flat(bm, l, v, '#55656a'); flat(bm, l, v[::-1], '#55656a')
lo('brace', lo_brace)
def lo_railing(bm, l):
    for z in (.5, 1.13):
        for sg in (1, -1): v = [(-2.1, 0, z - .045), (2.1, 0, z - .045), (2.1, 0, z + .045), (-2.1, 0, z + .045)]; flat(bm, l, v[::sg], '#eef3f2')
    for sg in (1, -1): v = [(-2.16, 0, 0), (-2.04, 0, 0), (-2.04, 0, 1.25), (-2.16, 0, 1.25)]; flat(bm, l, v[::sg], '#eef3f2')
lo('railing', lo_railing)

def put(name, x, z, ang=0, s=1., col=(1, 1, 1), y=None, sy=None, sz=None):
    if not inblock(x, z, .6): return
    INST[name].append((x, top(x, z) if y is None else y, z, ang % 6.28319, s, sy if sy else s, sz if sz else s, col))


# ---------------------------------------------------------------- buildings
WALLS = ['#f3eee2', '#efe6d3', '#f6f3ea', '#e9dcc4', '#f1ebdf', '#e6dccb', '#efe9dc']
SLATE, LEAD, TRIM = '#6b6f78', '#a5a8a8', '#faf7ef'
blocks = []                    # footprints and roof heights, for hiding markers
def inside(p, x, z, m=0):
    c = False
    if not (min(q[0] for q in p) - m < x < max(q[0] for q in p) + m and min(q[1] for q in p) - m < z < max(q[1] for q in p) + m): return False
    for a, b in zip(p, p[1:] + p[:1]):
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; t = min(1, max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l))
        if m and math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) < m: return True
    return c
def area(p): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
def offset(p, d):              # p runs anticlockwise seen in x,z with outward normal (dz,-dx)
    o = []
    for i in range(len(p)):
        a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]
        n1 = (b[1] - a[1], a[0] - b[0]); n2 = (c[1] - b[1], b[0] - c[0]); l1 = math.hypot(*n1) or 1; l2 = math.hypot(*n2) or 1
        n1 = (n1[0] / l1, n1[1] / l1); n2 = (n2[0] / l2, n2[1] / l2); k = d / max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); o.append((b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k))
    return o
def fill(p, y, col):
    for t in tessellate_polygon([[Vector((q[0], q[1], 0)) for q in p]]):
        v = [(p[i][0], y, p[i][1]) for i in t]; n = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2])
        BLD.f.append((list(v if n > 0 else v[::-1]), col, None, 'flat'))
def band(p, y0, y1, out, col, close=True):   # a moulding that runs round the building
    a, b = offset(p, 0), offset(p, out)
    for i in range(len(p)):
        j = (i + 1) % len(p)
        BLD.quad((b[j][0], y0, b[j][1]), (b[i][0], y0, b[i][1]), (b[i][0], y1, b[i][1]), (b[j][0], y1, b[j][1]), col)
        BLD.quad((b[j][0], y1, b[j][1]), (b[i][0], y1, b[i][1]), (a[i][0], y1, a[i][1]), (a[j][0], y1, a[j][1]), col)
def wall(a, b, y0, ys, col, base=None):      # outward side is to the right going a to b in x,z
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(ln / 9)); mid = ((a[0] + b[0]) / 2, (y0 + ys[-1]) / 2, (a[1] + b[1]) / 2)
    for i in range(n):
        p = [a[k] + (b[k] - a[k]) * i / n for k in (0, 1)]; q = [a[k] + (b[k] - a[k]) * (i + 1) / n for k in (0, 1)]
        for k, (u, v) in enumerate(zip([y0] + ys, ys)): BLD.quad((q[0], u, q[1]), (p[0], u, p[1]), (p[0], v, p[1]), (q[0], v, q[1]), base if base and k < 2 else col, mid)
def lathe(M, cx, cz, y, prof, cols, seg=16, smooth_=True, a0=0., a1=6.283185):    # turned shape: profile of (radius, height)
    for (r0, y0), (r1, y1), c in zip(prof, prof[1:], cols):
        for i in range(seg):
            a, b = a0 + (a1 - a0) * i / seg, a0 + (a1 - a0) * (i + 1) / seg; q = lambda t, r_, h: (cx + math.cos(t) * r_, y + h, cz + math.sin(t) * r_)
            f = [q(b, r0, y0), q(a, r0, y0), q(a, r1, y1), q(b, r1, y1)] if r1 > .01 and r0 > .01 else [q(b, r0, y0), q(a, r0, y0), q(a, 0, y1)] if r0 > .01 else [q(a, 0, y0), q(a, r1, y1), q(b, r1, y1)]
            M.f.append((f, c[i % len(c)] if isinstance(c, list) else c, (cx, cz) if smooth_ else None))
def dome(M, x, z, y, rad, h, col, seg=16, finial=True, drum=0., drumcol='#f6f3ea'):
    P = [(rad, 0)] if not drum else [(rad * .96, 0), (rad * .96, drum), (rad * 1.06, drum), (rad * 1.06, drum + .25), (rad, drum + .25)]
    C = [] if not drum else [drumcol] * 4; b = P[-1][1]
    for k in range(1, 7): t = k / 6 * math.pi / 2; P.append((rad * math.cos(t) if k < 6 else 0, b + h * math.sin(t))); C.append(col)
    lathe(M, x, z, y, P, C, seg)
    if finial: lathe(M, x, z, y + b + h - .1, [(rad * .10, 0), (rad * .07, rad * .22), (rad * .13, rad * .3), (rad * .04, rad * .42), (0, rad * .8)], ['#f3e6c0'] * 4, 6)
def out_ang(a, b): return math.atan2(b[1] - a[1], -(b[0] - a[0]))    # turn a part that faces +z to face out of this wall

def windows(a, b, y0, floors, fh, kind='window', bay=3.1, w=1.15, first=0, skip=None):
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = int((ln - 1.0) / bay)
    if n < 1: return
    dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; ox, oz = dz, -dx; ang = math.atan2(ox, oz)
    for f in range(first, floors):
        k = kind if f in (1, 2) else 'window'; h = (1.95 if f < floors - 1 else 1.6) if fh > 2.9 else 1.6
        for i in range(n):
            t = (i + .5) * ln / n; x, z = a[0] + dx * t + ox * .03, a[1] + dz * t + oz * .03
            put(k, x, z, ang, w, y=y0 + f * fh + (.75 if k == 'window' else .35), sy=h if k == 'window' else 2.3, sz=1.)

def tidy(p):                   # drop tiny steps in a footprint
    ch = True
    while ch and len(p) > 4:
        ch = False
        for i in range(len(p)):
            a, b, c = p[i - 1], p[i], p[(i + 1) % len(p)]; l = math.hypot(c[0] - b[0], c[1] - b[1]); cr = abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / max(.1, l) / max(.1, math.hypot(b[0] - a[0], b[1] - a[1]))
            if l < 2.4 or cr < .05: p = p[:i] + p[i + 1:]; ch = True; break
    return p
def bay(a, b, t0, g, lo, tp, floors, fh, col, wins=True):      # canted bay standing out from wall a-b
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; ox, oz = dz, -dx; bw = 1.45
    W = [(a[0] + dx * (t0 + u) + ox * v, a[1] + dz * (t0 + u) + oz * v) for u, v in ((-bw - .65, 0), (-bw, 1.0), (bw, 1.0), (bw + .65, 0))]
    for p, q in zip(W, W[1:]): BLD.quad((q[0], lo, q[1]), (p[0], lo, p[1]), (p[0], tp, p[1]), (q[0], tp, q[1]), col)
    BLD.quad((W[3][0], tp, W[3][1]), (W[2][0], tp, W[2][1]), (W[1][0], tp, W[1][1]), (W[0][0], tp, W[0][1]), LEAD)
    for f in range(floors): put('window', a[0] + dx * t0 + ox * 1.03, a[1] + dz * t0 + oz * 1.03, math.atan2(ox, oz), 2.1, y=g + f * fh + .75, sy=1.95, sz=1)
def convexish(p, q): return .2 < abs(area(q)) / abs(area(p)) < .97 and area(p) * area(q) > 0 and all((b[0] - a[0]) * (d[0] - c[0]) + (b[1] - a[1]) * (d[1] - c[1]) > 0 for a, b, c, d in zip(p, p[1:] + p[:1], q, q[1:] + q[:1]))
def poly_building(p, h, col, grand=False, style=0, pal=None, low=False):
    p = tidy(p)
    if area(p) < 0: p = p[::-1]
    ys = [top(min(max(q[0], -HX), HX), max(q[1], BACK)) for q in p]; g = max(ys) if max(ys) - min(ys) < 2.5 else sum(ys) / len(ys) + .5; lo = min(ys) - 1.5
    if h < 7:                  # the low cafe building: glass front, flat overhanging roof
        for a, b in zip(p, p[1:] + p[:1]):
            wall(a, b, lo, [g + .6, g + h - .7], '#e4dccd'); ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = int(ln / 2.4); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
            for i in range(n): put('window', a[0] + dx * (i + .5) * ln / n + dz * .03, a[1] + dz * (i + .5) * ln / n - dx * .03, math.atan2(dz, -dx), 2.0, y=g + .8, sy=h - 2.2, sz=1)
        for a, b in zip(p, p[1:] + p[:1]):     # lower floor on the side that drops to the promenade
            ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = int(ln / 3.4); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
            for i in range(n):
                x, z = a[0] + dx * (i + .5) * ln / n, a[1] + dz * (i + .5) * ln / n
                if top(x + dz * 1.5, z - dx * 1.5) < g - 4.2: put('window', x + dz * .03, z - dx * .03, math.atan2(dz, -dx), 1.9, y=g - 3.1, sy=2.1, sz=1)
        r = offset(p, 1.1)
        for a, b in zip(r, r[1:] + r[:1]): BLD.quad((b[0], g + h - .7, b[1]), (a[0], g + h - .7, a[1]), (a[0], g + h, a[1]), (b[0], g + h, b[1]), '#f6f3ec')
        fill(r, g + h, '#c9cac6'); r2 = offset(p, -2.5); fill(r2, g + h + .25, '#b7bab7')
        for a, b in zip(r2, r2[1:] + r2[:1]): BLD.quad((b[0], g + h, b[1]), (a[0], g + h, a[1]), (a[0], g + h + .25, a[1]), (b[0], g + h + .25, b[1]), '#d8d8d2')
        blocks.append((p, g + h)); return
    q = offset(p, -.5); r = offset(p, -2.3); mans = convexish(p, r) and style != 1; mh = 3.6 if grand else 3.0 if mans else 0.
    wt = g + h - mh; fl = max(2, round((h - mh) / 3.3)); fh = (h - mh) / fl; turrets = []
    for a, b in zip(p, p[1:] + p[:1]):
        ln = math.hypot(b[0] - a[0], b[1] - a[1]); sea = -(b[0] - a[0]) / max(ln, .1) > .55 and (a[1] + b[1]) / 2 > FRONTROW((a[0] + b[0]) / 2) and not grand
        if sea and pal and ln > 7: frontage(a, b, g, lo, h, pal, low); continue
        wall(a, b, lo, [g + .5, g + fh, g + fh * (fl // 2), wt], col, '#e7dfce' if grand else None)
        if ln <= 3: continue
        if sea and style != 1 and ln > 7:              # sea front: bays with balconied windows between
            n = max(1, int(ln / 7.4)); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
            for k in range(n):
                bay(a, b, (k + .5) * ln / n, g, lo, g + fh * (fl - 1) + .4, fl - 1, fh, col)
                put('window', a[0] + dx * (k + .5) * ln / n + dz * .03, a[1] + dz * (k + .5) * ln / n - dx * .03, math.atan2(dz, -dx), 1.9, y=g + fh * (fl - 1) + .95, sy=1.5, sz=1)
                if k:
                    for f in range(fl): put('tall' if f in (1, 2) else 'window', a[0] + dx * k * ln / n + dz * .03, a[1] + dz * k * ln / n - dx * .03, math.atan2(dz, -dx), 1.15, y=g + f * fh + (.35 if f in (1, 2) else .75), sy=2.2 if f in (1, 2) else 1.8, sz=1)
        else: windows(a, b, g, fl, fh, 'tall' if grand or sea else 'window', 3.25 if grand or sea else 3.6)
        if sea and style == 2 and ln > 12: turrets += [a, b]
    band(p, g + fh - .18, g + fh + .12, .22, TRIM); band(p, wt - .45, wt, .5, TRIM); band(p, wt, wt + .9, .06, TRIM)
    if fl > 3: band(p, wt - fh - .1, wt - fh + .12, .16, TRIM)
    for x, z in turrets:
        lathe(BLD, x, z, lo, [(2.3, 0), (2.3, wt - lo + 1.4), (2.6, wt - lo + 1.4), (2.6, wt - lo + 1.8), (0, wt - lo + 5.6)], [col, TRIM, TRIM, SLATE], 8, False)
        for k in range(8): t = (k + .5) / 8 * 6.283; [put('window', x + math.cos(t) * 2.16, z + math.sin(t) * 2.16, math.atan2(math.cos(t), math.sin(t)), .95, y=g + f * fh + .8, sy=1.8, sz=1) for f in range(fl) if math.sin(t) > .3]
    if mans:
        for i in range(len(p)):
            j = (i + 1) % len(p); BLD.quad((q[j][0], wt, q[j][1]), (q[i][0], wt, q[i][1]), (r[i][0], wt + mh, r[i][1]), (r[j][0], wt + mh, r[j][1]), SLATE)
            a, b = p[i], p[j]; ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = int(ln / 6.6)
            if ln > 9:
                dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
                for k in range(n): t = (k + .5) * ln / n; put('dormer', a[0] + dx * t - dz * 1.0, a[1] + dz * t + dx * 1.0, math.atan2(dz, -dx), 1, y=wt + .55)
                m = max(1, int(ln / 17))
                for k in range(m): t = (k + .5) * ln / m; x, z = a[0] + dx * t - dz * 4.2, a[1] + dz * t + dx * 4.2; inside(p, x, z, 1.5) and put('chimney', x, z, math.atan2(dz, -dx), 1.1, y=wt + mh - .6)
        fill(r, wt + mh, LEAD); clutter(r, wt + mh, 0., None, 4.)
    else:                      # flat roof behind a parapet, with a set back top storey where there is room
        t = offset(p, -4.2)
        if convexish(p, t) and h > 9:
            for a, b in zip(t, t[1:] + t[:1]): wall(a, b, wt, [wt + 2.7], '#e4e0d4'); windows(a, b, wt - .3, 1, 2.6, bay=3.4)
            u = offset(t, .5); fill(u, wt + 2.9, LEAD); clutter(u, wt + 2.9, 0., None, 3.5); band(t, wt + 2.5, wt + 2.9, .5, TRIM); mh = 2.9
        c = [sum(v[k] for v in p) / len(p) for k in (0, 1)]
        if inside(p, *c, 3): STAT.box((c[0], wt + mh, c[1]), 1.8, 2.0, 1.4, '#c9c8c2') if inblock(c[0], c[1], 3) else None
    if not mans and mh == 0.: clutter(q, wt + .02, 0., None, 4.5)
    fill(q, wt + .02, LEAD); blocks.append((p, wt + mh))

def road_near(a, b):           # how far the nearest road is from the middle of a wall
    m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); l = math.hypot(b[0] - a[0], b[1] - a[1]); o = ((b[1] - a[1]) / l, -(b[0] - a[0]) / l)
    for k in range(2, 30, 2):
        if is_('road', m[0] + o[0] * k, m[1] + o[1] * k): return k
    return 99
def box_building(P, h, col):
    if abs(area(P)) < 30: h = min(h, 4.4)      # huts and kiosks: the map data has no real height for these
    if area(P) < 0: P = P[::-1]
    a, b, c, d = P; l1 = math.hypot(b[0] - a[0], b[1] - a[1]); l2 = math.hypot(c[0] - b[0], c[1] - b[1])
    terr = max(l1, l2) / min(l1, l2) > 1.5 and min(l1, l2) < 9
    if (l1 > l2) == terr: a, b, c, d = b, c, d, a           # a-b becomes the eaves side
    if road_near(c, d) < road_near(a, b): a, b, c, d = c, d, a, b
    ys = [top(min(max(q[0], -HX), HX), max(q[1], BACK)) for q in (a, b, c, d)]; g = max(ys); lo = min(ys) - 1.5; eh = h * (.76 if h > 6 else .7); wt = g + eh; rt = g + h
    m1 = ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); m2 = ((a[0] + d[0]) / 2, (a[1] + d[1]) / 2)
    for p, q in ((a, b), (b, c), (c, d), (d, a)): wall(p, q, lo, [g + .5, g + eh / 2, wt], col)
    BLD.tri((c[0], wt, c[1]), (b[0], wt, b[1]), (m1[0], rt, m1[1]), col); BLD.tri((a[0], wt, a[1]), (d[0], wt, d[1]), (m2[0], rt, m2[1]), col)
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; ox, oz = dz, -dx; rc = random.choice(['#77675e', '#6b6f78', '#74777d', '#806a5c'])
    e = .35
    for p, q, m, k, s in ((a, b, m2, m1, 1), (c, d, m1, m2, -1)):
        A = (p[0] + ox * e * s, p[1] + oz * e * s); B = (q[0] + ox * e * s, q[1] + oz * e * s)
        BLD.quad((B[0], wt - .12, B[1]), (A[0], wt - .12, A[1]), (m[0], rt + .05, m[1]), (k[0], rt + .05, k[1]), rc)
        BLD.quad((B[0], wt - .42, B[1]), (A[0], wt - .42, A[1]), (A[0], wt - .12, A[1]), (B[0], wt - .12, B[1]), TRIM)
    if h > 5:
        fl = max(2, round(eh / 3.0)); fh = eh / fl
        if terr and ln > 5:    # canted bay on the street side
            t0 = ln * .36; bay(a, b, t0, g, lo, wt - fh * .55, fl - 1, fh, col)
            for f in range(fl - 1):
                put('window', a[0] + dx * ln * .83 + ox * .03, a[1] + dz * ln * .83 + oz * .03, math.atan2(ox, oz), 1.0, y=g + f * fh + .75, sy=1.9, sz=1)
            for t in (.27, .72): put('window', a[0] + dx * ln * t + ox * .03, a[1] + dz * ln * t + oz * .03, math.atan2(ox, oz), 1.05, y=g + (fl - 1) * fh + .7, sy=1.6, sz=1)
        else: windows(a, b, g, fl, fh)
        windows(c, d, g, fl, fh)
        if not terr: windows(b, c, g, fl, fh); windows(d, a, g, fl, fh)
        put('chimney', m1[0] - dx * .55, m1[1] - dz * .55, math.atan2(ox, oz) + math.pi / 2, .95, y=rt - 1.2)
        if terr and R() < .7: put('dormer', (a[0] + b[0]) / 2 - ox * 1.6, (a[1] + b[1]) / 2 - oz * 1.6, math.atan2(ox, oz), 1, y=wt + .35)
    blocks.append(([a, b, c, d], rt))

rel = lambda p: [(u - UC, n - NC) for u, n in p]
mean = lambda P: (sum(q[0] for q in P) / len(P), sum(q[1] for q in P) / len(P))
TX, TZ = mean(rel([(-11.0, -311.5), (24.4, -312.5), (25.3, -281.3), (-10.0, -280.1)]))      # the Tower, middle of its real footprint
FRONTROW = lambda x: np.interp(x + UC, (-480, -400, -380, -310, -260, 0, 300, 430, 520, 600, 740), (-330, -336, -347, -322, -282, -277, -294, -302, -302, -272, -302)) - NC

def frontage(a, b, g, lo, h, pal, low):     # a row of separate fronts along one wall that faces the sea
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; ox, oz = dz, -dx; ang = math.atan2(ox, oz)
    F = lambda t, o, y: (a[0] + dx * t + ox * o, y, a[1] + dz * t + oz * o); n = max(1, round(ln / (11 + 7 * R()))); cut = [0] + sorted((i + (R() - .5) * .5) * ln / n for i in range(1, n)) + [ln]
    for i in range(n):
        t0, t1 = cut[i], cut[i + 1]; w = t1 - t0; col = pal[(int(R() * 97) + i) % len(pal)]; hh = h * (.84 + .3 * R()) if n > 1 else h; pr = .35 + .5 * R(); fl = max(2, round(hh / 3.5)); fh = hh / fl; tp = g + hh + .9; dp = -6.5
        m = F((t0 + t1) / 2, pr, g + hh / 2); Y = [lo, g + .5, g + hh * .5, tp]
        for y0, y1 in zip(Y, Y[1:]):
            k = max(1, round(w / 9))
            for j in range(k): p, q = t0 + w * j / k, t0 + w * (j + 1) / k; BLD.quad(F(q, pr, y0), F(p, pr, y0), F(p, pr, y1), F(q, pr, y1), col, m)
        BLD.quad(F(t0, pr, lo), F(t0, dp, lo), F(t0, dp, tp), F(t0, pr, tp), col); BLD.quad(F(t1, dp, lo), F(t1, pr, lo), F(t1, pr, tp), F(t1, dp, tp), col)
        BLD.quad(F(t1, pr - .3, tp - .7), F(t0, pr - .3, tp - .7), F(t0, dp, tp - .7), F(t1, dp, tp - .7), LEAD); BLD.quad(F(t0, dp, tp), F(t1, dp, tp), F(t1, dp, g + 3), F(t0, dp, g + 3), '#d8d2c4')
        for q0, q1 in ((pr, pr - .3),): BLD.quad(F(t1, q0, tp), F(t0, q0, tp), F(t0, q1, tp), F(t1, q1, tp), TRIM); BLD.quad(F(t0, q1, tp - .7), F(t1, q1, tp - .7), F(t1, q1, tp), F(t0, q1, tp), col)
        for y0, y1, o in ((g + hh - .25, g + hh + .1, .3), (g + fh + .65, g + fh + .9, .14)):
            BLD.quad(F(t1, pr + o, y0), F(t0, pr + o, y0), F(t0, pr + o, y1), F(t1, pr + o, y1), TRIM); BLD.quad(F(t1, pr + o, y1), F(t0, pr + o, y1), F(t0, pr, y1), F(t1, pr, y1), TRIM)
        if low:                # arcade or shop: open dark front, coloured canopy
            k = max(1, round(w / 3.4)); cc = random.choice(['#b9463f', '#3a6e98', '#d9a636', '#3f8a78', '#76528a', '#e6e0d2', '#cf6440'])
            BLD.quad(F(t1 - .4, pr + .03, g + .25), F(t0 + .4, pr + .03, g + .25), F(t0 + .4, pr + .03, g + 3.3), F(t1 - .4, pr + .03, g + 3.3), '#34424b')
            for j in range(k + 1): t = t0 + .4 + (w - .8) * j / k; c = F(t, pr + .05, g); BLD.box(c, .16, 3.3, .1, TRIM, ang)
            o0, o1 = pr + 1.9, pr; y = g + 3.35; fy = 1.0
            BLD.quad(F(t1 - .1, o0, y), F(t0 + .1, o0, y), F(t0 + .1, o0, y + fy), F(t1 - .1, o0, y + fy), cc); BLD.quad(F(t1 - .1, o0, y + fy), F(t0 + .1, o0, y + fy), F(t0 + .1, o1, y + fy + .15), F(t1 - .1, o1, y + fy + .15), '#d9d4c8')
            BLD.quad(F(t0 + .1, o0, y), F(t0 + .1, o1, y), F(t0 + .1, o1, y + fy), F(t0 + .1, o0, y + fy), cc); BLD.quad(F(t1 - .1, o1, y), F(t1 - .1, o0, y), F(t1 - .1, o0, y + fy), F(t1 - .1, o1, y + fy), cc); BLD.quad(F(t0 + .1, o0, y), F(t1 - .1, o0, y), F(t1 - .1, o1, y), F(t0 + .1, o1, y), '#8a867c')
        k = max(1, int((w - 1.2) / 2.9)); bay_ = (not low) and w > 9 and R() < .75
        for f in range(1 if low else 0, fl):
            for j in range(k):
                t = t0 + (j + .5) * w / k; p = F(t, pr + .03, 0); put('tall' if (f in (1, 2) and not low) else 'window', p[0], p[2], ang, 1.25 if not low else 1.55, y=g + f * fh + (.4 if f in (1, 2) and not low else .95), sy=2.2 if f in (1, 2) and not low else min(1.9, fh - 1.4), sz=1)
        r = R()
        if r < .28 and w > 6:  # stepped or pointed gable over the middle
            c0, c1 = (t0 + t1) / 2 - w * .24, (t0 + t1) / 2 + w * .24; mt = (c0 + c1) / 2; gh_ = 2.2 + R() * 1.4
            BLD.poly([F(c1, pr, tp), F(c0, pr, tp), F(mt, pr, tp + gh_)], col); BLD.poly([F(c0, pr - .5, tp), F(c1, pr - .5, tp), F(mt, pr - .5, tp + gh_)], col)
            BLD.quad(F(mt, pr + .1, tp + gh_ + .1), F(c0 - .2, pr + .1, tp), F(c0 - .2, pr - .6, tp), F(mt, pr - .6, tp + gh_ + .1), TRIM); BLD.quad(F(c1 + .2, pr + .1, tp), F(mt, pr + .1, tp + gh_ + .1), F(mt, pr - .6, tp + gh_ + .1), F(c1 + .2, pr - .6, tp), TRIM)
        elif r < .40 and not low: q = F(t0 + 1.6, pr - .6, 0); lathe(BLD, q[0], q[2], g + hh - .5, [(1.9, 0), (1.9, 2.6), (2.2, 2.6), (2.2, 3.0), (0, 6.6)], [col, TRIM, TRIM, SLATE], 8, False)

def clutter(p, y, ang=0., avoid=None, m=6.):      # units and roof lights on the big flat roofs
    b = [f(q[k] for q in p) for k in (0, 1) for f in (min, max)]
    if abs(area(p)) < 420: return
    x = b[0] + 5
    while x < b[1]:
        z = b[2] + 5; row = R()
        while z < b[3]:
            X_, Z_ = x + (R() - .5) * 3, z + (R() - .5) * 2
            if R() < .62 and inside(p, X_, Z_) and not any(inside([a, c, a], X_, Z_, m) for a, c in zip(p, p[1:] + p[:1])) and not (avoid and math.hypot(X_ - avoid[0], Z_ - avoid[1]) < avoid[2]):
                if row < .45: put('glaze', X_, Z_, ang + (math.pi / 2 if row < .2 else 0), 1.1, y=y)
                else: put('plant', X_, Z_, ang + (R() < .3) * math.pi / 2, .9 + .7 * R(), tuple(hexc(random.choice(['#c9ccca', '#b4b8b7', '#d8d6cd']))), y=y)
            z += 9 + 5 * R()
        x += 11 + 4 * R()

def tower_building(p, h):      # the red brick block the Tower stands in: tall round arches between brick piers
    if area(p) < 0: p = p[::-1]
    ys = [top(q[0], q[1]) for q in p]; g = max(ys); lo = min(ys) - 1.5; BR, BR2, ST = '#a85a43', '#97503c', '#ead9bd'; wt = g + h; p = tidy(p)
    for a, b in zip(p, p[1:] + p[:1]):
        wall(a, b, lo, [g + .8, g + 5.2, g + h * .6, wt], BR, '#cbb698'); ln = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; ang = math.atan2(dz, -dx); n = max(1, round(ln / 6.4)); sea = -dx > .5
        for i in range(n + 1):
            t = min(ln - .5, max(.5, i * ln / n)); c = (a[0] + dx * t + dz * .12, g - 1, a[1] + dz * t - dx * .12); BLD.box(c, .55, h + 1.7, .32, BR2, ang, topcol=ST)
            if sea: lathe(BLD, a[0] + dx * t + dz * .12, a[1] + dz * t - dx * .12, wt + .6, [(.62, 0), (.62, 1.3), (.8, 1.3), (0, 3.0)], [ST, ST, '#7d8a86'], 4, False)
        for i in range(n):
            t = (i + .5) * ln / n; x, z = a[0] + dx * t + dz * .04, a[1] + dz * t - dx * .04; w = ln / n
            put('arch', x, z, ang, min(4.2, w * .66), y=g + 6.3, sy=min(5.1, (h - 11.5) * .85), sz=1)
            for o in (-.24, .24): put('window', x + dx * w * o, z + dz * w * o, ang, 1.35, y=g + h - 4.0, sy=1.9, sz=1)
            if sea: BLD.quad(*[(x + dx * u + dz * .02, y, z + dz * u - dx * .02) for u, y in ((w * .38, g + .3), (-w * .38, g + .3), (-w * .38, g + 3.9), (w * .38, g + 3.9))], '#34424b')
            else: put('window', x, z, ang, 1.8, y=g + 1.2, sy=2.2, sz=1)
        if sea:                # canopy over the pavement
            q = lambda t, o, y: (a[0] + dx * t + dz * o, y, a[1] + dz * t - dx * o); BLD.quad(q(ln, 2.6, g + 4.2), q(0, 2.6, g + 4.2), q(0, 2.6, g + 4.9), q(ln, 2.6, g + 4.9), '#b9463f'); BLD.quad(q(ln, 2.6, g + 4.9), q(0, 2.6, g + 4.9), q(0, 0, g + 5.2), q(ln, 0, g + 5.2), '#d9d4c8')
    band(p, g + 5.0, g + 5.5, .34, ST); band(p, g + h - 4.9, g + h - 4.5, .4, ST); band(p, wt - .3, wt + .25, .55, ST); band(p, wt + .25, wt + 1.0, .1, BR); fill(p, wt + .1, '#9a9b96'); clutter(p, wt + .1, 0., (TX, TZ, 23), 4.); blocks.append((p, wt)); return g, wt

def modern(p, h, col, glass='#4c6470', cap='#8e979b', fl=3.6):      # plain modern block with bands of glass
    p = tidy(p); p = p[::-1] if area(p) < 0 else p; ys = [top(q[0], q[1]) for q in p]; g = max(ys); lo = min(ys) - 1.5; k = max(1, round(h / fl)); fh = h / k
    for a, b in zip(p, p[1:] + p[:1]):
        wall(a, b, lo, [g + .4, g + h / 2, g + h], col); ln = math.hypot(b[0] - a[0], b[1] - a[1])
        if ln < 3: continue
        dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln; n = max(1, round(ln / 3.2)); q = lambda t, y, o=.05: (a[0] + dx * t + dz * o, y, a[1] + dz * t - dx * o)
        for f in range(k):
            y0, y1 = g + f * fh + (.4 if not f else 1.0), g + (f + 1) * fh - .55; BLD.quad(q(ln - .7, y0), q(.7, y0), q(.7, y1), q(ln - .7, y1), glass)
            for i in range(1, n): t = .7 + (ln - 1.4) * i / n; BLD.quad(q(t + .09, y0, .1), q(t - .09, y0, .1), q(t - .09, y1, .1), q(t + .09, y1, .1), '#dfe3e2')
    band(p, g + h - .3, g + h + .4, .35, cap); fill(offset(p, .02), g + h + .1, '#b9bab4'); clutter(p, g + h + .1, 0., None, 3.5); blocks.append((p, g + h)); return g

CREAM = ['#f4ecd9', '#efe3c8', '#f7f2e6', '#e8d9bd', '#f1ead9', '#d8b79b', '#f3efe6']
MILE = ['#f4ecda', '#e3c48f', '#c3d6da', '#e8b99c', '#f8f4ea', '#b8694f', '#bcd3c4', '#eadfca', '#dfae86', '#c9ced6', '#e9d3cf']
for b in S['poly']:
    P = rel(b['p']); c = mean(P); u, h = c[0] + UC, b['h']
    if b['f'] & 32 or h == 7.9 or h == 23 or h == 20 and abs(u) < 20: continue           # piers and the Tower block are made below
    if max(q[1] for q in P) < BACK + 1.5: continue
    if h == 17.0: modern(P, 13.5, '#ead6ab', '#5f7d8a', '#d9d5c9', 4.4); continue                                       # the building on the promenade north of the headland
    if h == 15.8: modern(P, 10.5, '#e9e4d8', cap='#4d6b80'); continue                     # lifeboat station: data height looks too tall, so by eye
    lowrise = 48 < u < 512; poly_building(P, h, random.choice(CREAM[:6] if u < 48 else MILE), False, 0, CREAM if u < 48 else MILE if lowrise else CREAM, lowrise or -330 < u < -230)
tb = [rel(b['p']) for b in S['poly'] if b['h'] == 20 and abs(mean(b['p'])[0]) < 20][0]; TG, TR_ = tower_building(tb, 18.)
for b in S['box']:
    P = rel(b['p']); c = mean(P)
    if b['f'] & 32 or max(q[1] for q in P) < BACK + 1.5: continue
    if any(inside(q, c[0], c[1], 0) for q, _ in blocks): continue
    box_building(P, b['h'], random.choice(WALLS) if R() < .6 else random.choice(['#b9785e', '#c48a6d', '#ad6f58']))

# ---------------------------------------------------------------- Blackpool Tower: open lattice, 158 m from the pavement to the tip
RED, RED2, RED3 = '#a8322c', '#93291f', '#bb4238'
def beam(p, q, w, col=RED, w2=None):         # square bar from p to q
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); s = d.cross(Vector((0, 1, 0))); s = s.normalized() if s.length > .05 else Vector((1, 0, 0)); t = d.cross(s).normalized(); w2 = w2 or w
    C = [(s * a * w / 2 + t * b * w / 2, s * a * w2 / 2 + t * b * w2 / 2) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for i in range(4):
        (a0, a1), (b0, b1) = C[i], C[(i + 1) % 4]; f = [tuple(p + a0), tuple(p + b0), tuple(q + b1), tuple(q + a1)]; STAT.f.append((f if (b0 - a0).cross(d).dot(a0 + b0) > 0 else f[::-1], col, None))
half = lambda h: float(np.interp(h, (0, 20, 40, 60, 80, 100, 116), (15.0, 12.7, 10.5, 8.5, 6.8, 5.3, 4.3)))
TA = math.atan2(-1.0, 35.4) * -1       # the footprint sits a touch off the block axes
def tp_(x, h, z): c, s = math.cos(TA), math.sin(TA); return (TX + x * c + z * s, TG + h, TZ - x * s + z * c)
LV = [15.5, 26, 36, 45.5, 54.5, 63, 71, 78.5, 85.5, 92, 98, 103.5, 108.5, 112.5, 116]
SIDES = [((-1, 1), (1, 1)), ((1, 1), (1, -1)), ((1, -1), (-1, -1)), ((-1, -1), (-1, 1))]
for k, (h0, h1) in enumerate(zip(LV, LV[1:])):
    w0, w1 = half(h0), half(h1); f0, f1 = w0 * .24, w1 * .24; th = .95 - .035 * k; ds = .50 - .012 * k
    for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        beam(tp_(sx * w0, h0, sz * w0), tp_(sx * w1, h1, sz * w1), th, RED)                # corner post
        for ax in (0, 1):      # each leg is itself a lattice: a second post along each face, laced to the first
            i0 = (sx * (w0 - f0), sz * w0) if ax == 0 else (sx * w0, sz * (w0 - f0)); i1 = (sx * (w1 - f1), sz * w1) if ax == 0 else (sx * w1, sz * (w1 - f1)); beam(tp_(i0[0], h0, i0[1]), tp_(i1[0], h1, i1[1]), th * .6, RED)
            m = 4 if k < 7 else 3 if k < 10 else 2
            for j in range(m):
                u0, u1 = j / m, (j + 1) / m; A = lambda t, inn: (((i0[0] if inn else sx * w0) * (1 - t) + (i1[0] if inn else sx * w1) * t), h0 + (h1 - h0) * t, ((i0[1] if inn else sz * w0) * (1 - t) + (i1[1] if inn else sz * w1) * t))
                beam(tp_(*A(u0, j % 2)), tp_(*A(u1, 1 - j % 2)), .27, RED2)
    for (ax, az), (bx_, bz) in SIDES:
        P = lambda t, h, w: tp_((ax + (bx_ - ax) * t) * w, h, (az + (bz - az) * t) * w)
        beam(P(.12, h0, w0), P(.88, h1, w1), ds, RED); beam(P(.88, h0, w0), P(.12, h1, w1), ds, RED)       # big crossed ties
        beam(P(0, h1, w1), P(1, h1, w1), .62 - .015 * k, RED)
        if k < 9:              # the girders between the legs are shallow trusses
            dh = 1.5 - .08 * k; wq = half(h1 - dh); beam(P(0, h1 - dh, wq), P(1, h1 - dh, wq), .38, RED); m = 8 if k < 5 else 6
            for j in range(m): beam(P(j / m, h1 - dh * (j % 2), w1), P((j + 1) / m, h1 - dh * (1 - j % 2), w1), .2, RED2)
    for sx, sz in ((-1, 0), (1, 0), (0, 1), (0, -1)): beam(tp_(sx * 1.5, h0, sz * 1.5), tp_(sx * 1.5, h1, sz * 1.5), .3, RED2)       # lift shaft
def tier(h, w, t, col): c = tp_(0, h, 0); STAT.box(c, w, t, w, col, TA, bottom=True)
def tring(h, w, th, col=RED3):
    for (ax, az), (bx_, bz) in SIDES: beam(tp_(ax * w, h, az * w), tp_(bx_ * w, h, bz * w), th, col)
def posts(h0, h1, w0, w1, n, th, col=RED):
    for (ax, az), (bx_, bz) in SIDES:
        for i in range(n): t = i / n; beam(tp_((ax + (bx_ - ax) * t) * w0, h0, (az + (bz - az) * t) * w0), tp_((ax + (bx_ - ax) * t) * w1, h1, (az + (bz - az) * t) * w1), th, col)
posts(112.5, 116, 4.5, 6.6, 4, .3)                                                         # brackets under the first platform
tier(116, 7.0, .8, RED3); tier(116.8, 6.2, 3.6, '#6f8791'); posts(116.8, 120.4, 6.26, 6.26, 6, .28, RED3); tring(118.0, 6.3, .3); tier(120.4, 7.0, .6, RED3); tring(122.1, 6.8, .2); posts(121, 122.1, 6.8, 6.8, 8, .14)
posts(121, 126, 4.6, 4.2, 3, .5); [beam(tp_(ax * 4.6, 121, az * 4.6), tp_(b_ * 4.2, 126, d_ * 4.2), .28, RED2) for (ax, az), (b_, d_) in SIDES]; tier(126, 5.4, .6, RED3); tring(127.8, 5.2, .2); posts(126.6, 127.8, 5.2, 5.2, 6, .14)
posts(126.6, 131, 3.4, 3.1, 2, .45); [beam(tp_(b_ * 3.4, 126.6, d_ * 3.4), tp_(ax * 3.1, 131, az * 3.1), .24, RED2) for (ax, az), (b_, d_) in SIDES]; tier(131, 4.2, .5, RED3); tring(132.5, 4.0, .18); posts(131.5, 132.5, 4.0, 4.0, 5, .12)
OCT = [(math.cos(i / 8 * 6.2832 + .3927), math.sin(i / 8 * 6.2832 + .3927)) for i in range(8)]
def oring(h, r, th, col=RED3):
    for (a, b), (c, d) in zip(OCT, OCT[1:] + OCT[:1]): beam(tp_(a * r, h, b * r), tp_(c * r, h, d * r), th, col)
RIB = [(131.5, 2.7), (137.0, 2.6), (138.0, 3.3), (140.0, 3.5), (142.2, 2.9), (144.2, 1.7), (146.0, .7), (147.6, .45)]     # the crown: open ribs, belly, then the finial
for (h0, r0), (h1, r1) in zip(RIB, RIB[1:]):
    for a, b in OCT: beam(tp_(a * r0, h0, b * r0), tp_(a * r1, h1, b * r1), .34 if h0 < 146 else .3, RED if h0 < 137 else RED3)
for h, r in RIB[1:-1]: oring(h, r, .3)
oring(134.4, 2.65, .22); tier(137.0, 2.9, .4, RED3)
lathe(STAT, TX, TZ, TG + 147.4, [(.75, 0), (.95, .6), (.75, 1.3), (.3, 1.8), (.24, 5.5), (.42, 5.7), (.42, 6.2), (.14, 6.5), (.10, 10.6)], [RED3] * 3 + ['#ded8c8'] * 5, 8)      # ends 158 m up
lathe(STAT, TX, TZ, TR_ - .2, [(17.2, 0), (17.2, 3.2), (16.8, 3.4), (12.9, 4.4), (0, 4.4)], ['#a85a43', '#ead9bd', '#7f8583', '#8d918e'], 4, False, math.pi / 4 - TA, math.pi / 4 - TA + 6.283185)      # raised roof its feet pass through

# ---------------------------------------------------------------- stepped sea wall, promenade strip, railings, slipway
sA, sB = s_at_x(-HX), s_at_x(HX)
def pt(s, d): p, n = at_coast(s); return (p[0] + n[0] * d, p[1] + n[1] * d)
SLAB = Mesh(); CO = Mesh(); ss = list(np.arange(sA - 8, sB + 8, 5.6)); PIERGAP = lambda x: False
xc = lambda s: at_coast(s)[0][0]
TONE = ['#7f8270', '#a29f8c', '#c6bfb0', '#d3ccbe'] + ['#d8d1c3', '#d3cbbd'] * 6
for a, b in zip(ss, ss[1:]):
    pa, pb = [WALL + (promf(xc(q)) - WALL) * 1. for q in (a, b)]; q = lambda s, d, y: (pt(s, d)[0], y, pt(s, d)[1]); Y = lambda P, i: (WALL + (P - WALL) * i / NSTEP) * VF
    for i in range(NSTEP):
        d0, d1 = SW * i / NSTEP, SW * (i + 1) / NSTEP; l0 = lambda P: Y(P, i) if i else (WALL - 1.6) * VF
        CO.quad(q(a, d0, l0(pa)), q(b, d0, l0(pb)), q(b, d0, Y(pb, i + 1)), q(a, d0, Y(pa, i + 1)), tuple(hexc(TONE[i]) * .86)); CO.quad(q(a, d0, Y(pa, i + 1)), q(b, d0, Y(pb, i + 1)), q(b, d1, Y(pb, i + 1)), q(a, d1, Y(pa, i + 1)), TONE[i + 1])
    SLAB.quad(q(a, SW, pa * VF), q(b, SW, pb * VF), q(b, PW, pb * VF), q(a, PW, pa * VF), '#ffffff')
RAILGAP = lambda x: -385 < x + UC < -285 or 515 < x + UC < 575 or abs((x + 30) % 46 - 23) < 5
s = sA + .5
while s < sB - 2.2:            # railings along the top of the steps, with gaps to walk down
    q = s + 2.1; x = xc(q)
    if not RAILGAP(x): p, n = pt(q, SW + .5), at_coast(q)[1]; put('railing', p[0], p[1], math.atan2(n[0], n[1]), 1, y=promf(x) * VF, sy=1, sz=1)
    s += 4.2
STAT.f += clipped(CO.f); SLAB.f = clipped(SLAB.f)

# ---------------------------------------------------------------- the two piers, on their real outlines
Zs = lambda n: n - NC
def plate(P, y, col, up=True):
    for t in tessellate_polygon([[Vector((q[0], q[1], 0)) for q in P]]):
        v = [(P[i][0], y, P[i][1]) for i in t]; n = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]); STAT.tri(*(v if (n > 0) == up else v[::-1]), col)
def pier(PO, DECK, zland, colr, lampgap=17):
    if area(PO) < 0: PO = PO[::-1]
    def spans(z): X_ = sorted(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) for a, b in zip(PO, PO[1:] + PO[:1]) if (a[1] > z) != (b[1] > z)); return (X_[0], X_[-1]) if X_ else None
    plate(PO, DECK, '#b79f80'); plate(PO, DECK - 1.1, '#4a5559', False)
    for a, b in zip(PO, PO[1:] + PO[:1]):
        l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; ox, oz = (b[1] - a[1]) / l, -(b[0] - a[0]) / l
        for (y0, y1, o0, o1, c) in ((DECK - 1.1, DECK - .32, 0, 0, colr), (DECK - .32, DECK - .32, 0, .16, '#c9d2d2'), (DECK - .32, DECK + .04, .16, .16, '#f3f3ec'), (DECK + .04, DECK + .04, .16, -.1, '#e6e4da')):
            STAT.quad((b[0] + ox * o0, y0, b[1] + oz * o0), (a[0] + ox * o0, y0, a[1] + oz * o0), (a[0] + ox * o1, y1, a[1] + oz * o1), (b[0] + ox * o1, y1, b[1] + oz * o1), c)
    z1 = max(q[1] for q in PO); prev = None
    for z in np.arange(zland + 2, z1 - .8, 8.4):   # iron columns in rows, tied together with crossed bracing
        w = spans(z)
        if not w: continue
        x0, x1 = w[0] + .9, w[1] - .9; n = max(2, round((x1 - x0) / 6.2)); cols_ = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; tp = DECK - 1.0; bot = [gy(x, z) - 1.0 for x in cols_]
        if min(tp - b for b in bot) < 1.5: continue
        for x, b in zip(cols_, bot): put('leg', x, z, 0, 1, y=b, sy=(tp - b) / 10, sz=1)
        STAT.box(((x0 + x1) / 2, tp - .25, z), (x1 - x0) / 2 + .6, .6, .2, '#56666b', 0, bottom=True)
        for i in range(n):
            b = max(bot[i], bot[i + 1]) + 1.
            if tp - b > 4 and (n < 6 or i % 2 == 0): put('brace', (cols_[i] + cols_[i + 1]) / 2, z, 0, (cols_[i + 1] - cols_[i]) / 6, y=b, sy=(tp - b) / 10, sz=1)
        if prev:
            for x, xp in ((cols_[0], prev[1][0]), (cols_[-1], prev[1][-1])):
                b = max(gy(x, z), gy(xp, prev[0])); l = math.hypot(x - xp, z - prev[0])
                if tp - b > 4 and l < 14: put('brace', (x + xp) / 2, (z + prev[0]) / 2, math.atan2(-(z - prev[0]), x - xp), l / 6, y=b, sy=(tp - b) / 10, sz=1)
        prev = (z, cols_)
    per = 0.
    for a, b in zip(PO, PO[1:] + PO[:1]):          # railings and lamps round the deck
        l = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(l / 4.2)) if l > 1.2 else 0
        for i in range(n):
            t = (i + .5) / n; x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            if z < zland + 4: continue
            put('railing', x, z, -math.atan2(b[1] - a[1], b[0] - a[0]), l / n / 4.2, y=DECK + .04, sy=1, sz=1); per += l / n
            if per > lampgap: per = 0; d = 1 / l; put('lamp', x - (b[1] - a[1]) * d * .5, z + (b[0] - a[0]) * d * .5, -math.atan2(b[1] - a[1], b[0] - a[0]), 1.05, y=DECK)
    return PO
WHITE = '#f7f5ee'
def pavilion(C, y, h, trim, col=WHITE, roof='#8a9aa1', rh=2.4, win='arch', pitch=3.2, over=.6, lift=True, clear=False):       # pier building on any footprint
    C = tidy(C); C = C if area(C) >= 0 else C[::-1]
    for a, b in zip(C, C[1:] + C[:1]):
        l = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / l, (b[1] - a[1]) / l
        for (p0, p1, c, o) in ((0, .75, trim, .05), (.75, h - .5, col, 0), (h - .5, h, trim, .08)): STAT.quad((b[0] + dz * o, y + p0, b[1] - dx * o), (a[0] + dz * o, y + p0, a[1] - dx * o), (a[0] + dz * o, y + p1, a[1] - dx * o), (b[0] + dz * o, y + p1, b[1] - dx * o), c)
        n = max(1, int(l / pitch)); w = min(1.9, l / n * .62)
        if l < 2: continue
        for i in range(n):
            t = (i + .5) * l / n; X_, Z_ = a[0] + dx * t + dz * .05, a[1] + dz * t - dx * .05
            if h > 7.5: put(win, X_, Z_, math.atan2(dz, -dx), w, y=y + 1., sy=2.1, sz=1); put(win, X_, Z_, math.atan2(dz, -dx), w, y=y + h * .55, sy=2.1, sz=1)
            else: put(win, X_, Z_, math.atan2(dz, -dx), w, y=y + 1., sy=max(1.2, h - 2.7), sz=1)
        for i in range(n + 1): t = min(l - .15, max(.15, i * l / n)); STAT.box((a[0] + dx * t + dz * .04, y + .7, a[1] + dz * t - dx * .04), .16, h - 1.2, .10, '#ffffff', math.atan2(dz, -dx))
    O = offset(C, over); yy = y + h
    for a, b in zip(O, O[1:] + O[:1]): STAT.quad((b[0], yy - .1, b[1]), (a[0], yy - .1, a[1]), (a[0], yy + .16, a[1]), (b[0], yy + .16, b[1]), '#ffffff')
    I = O; k = 0
    for ins in (min(math.sqrt(abs(area(C))) * .3, 6), 3.2, 2.0, 1.2):
        I = offset(O, -ins)
        if convexish(O, I): k = ins; break
    if k:
        for i in range(len(O)): j = (i + 1) % len(O); a, b, c, d = O[i], O[j], I[j], I[i]; STAT.quad((b[0], yy + .16, b[1]), (a[0], yy + .16, a[1]), (d[0], yy + rh, d[1]), (c[0], yy + rh, c[1]), roof)
        plate(I, yy + rh, tuple(hexc(roof) * 1.1)); yy += rh
    else: plate(O, yy + .16, roof)
    blocks.append((C, yy)); return yy
def kiosk(x, z, y, rad, h, trim, dcol, seg=8):     # small round pier kiosk with a dome
    lathe(STAT, x, z, y, [(rad, 0), (rad, .75), (rad, h - .5), (rad * 1.2, h - .5), (rad * 1.2, h)], [trim, WHITE, TRIM, TRIM], seg, False); r = rad * math.cos(math.pi / seg) + .03
    for k in range(seg): t = (k + .5) / seg * 6.2832; put('arch', x + math.cos(t) * r, z + math.sin(t) * r, math.atan2(math.cos(t), math.sin(t)), rad * .5, y=y + 1.1, sy=max(1., h - 2.6), sz=1)
    dome(STAT, x, z, y + h, rad * 1.1, rad * 1.15, dcol, 14); blocks.append(([(x + rad * math.cos(t), z + rad * math.sin(t)) for t in np.linspace(0, 6.2832, 9)[:-1]], y + h + rad))
def boxp(k): return rel([b['p'] for b in S['box'] if b['f'] & 32 and math.hypot(mean(b['p'])[0] - k[0], mean(b['p'])[1] - k[1]) < 2][0])
def polyp(h, u): return rel([b['p'] for b in S['poly'] if b['f'] & 32 and b['h'] == h and abs(mean(b['p'])[0] - u) < 40][0])

# North Pier: entrance hall, long open neck, theatre and bars at the sea end
GRN, DOM = '#3c6f63', '#5f8f86'
NPd = 16.0 * VF; NP = pier(rel(S['npier']), NPd, Zs(-214), '#4d6a66', 19); ent = polyp(3.1, -335)
pier(ent, NPd, Zs(-214), '#4d6a66', 30)
ga = min(gy(-345 - UC, Zs(-243)), 99.); PZ = Zs(-233); R4 = [(-365 - UC, PZ), (-365 - UC, PZ - 9), (-297 - UC, PZ - 9), (-297 - UC, PZ)]      # paved apron joining the pier to the promenade
yb = [min(NPd, max(gy(x, PZ - 9), 5)) for x in (R4[1][0], R4[2][0])]
STAT.quad((R4[3][0], NPd - .02, PZ), (R4[0][0], NPd - .02, PZ), (R4[1][0], yb[0] + .05, PZ - 9), (R4[2][0], yb[1] + .05, PZ - 9), '#cfc6b6')
E0 = lambda u0, u1, n0, n1: rel([(u0, n0), (u0, n1), (u1, n1), (u1, n0)])
pavilion(E0(-356, -345, -229, -196), NPd, 5.2, GRN, rh=2.2); pavilion(E0(-326, -316, -229, -196), NPd, 5.2, GRN, rh=2.2); pavilion(E0(-345, -326, -226, -219), NPd, 4.6, GRN, rh=1.6)
for u, n in ((-350.5, -190.5), (-321, -190.5), (-355.5, -231.5), (-315.5, -231.5)): kiosk(u - UC, Zs(n), NPd, 2.9, 5.0, GRN, DOM)
yt = pavilion(polyp(9.0, -350), NPd, 8.2, GRN, roof='#7f8f93', rh=3.4); yb_ = pavilion(polyp(8.9, -395), NPd, 7.8, GRN, roof='#87969a', rh=2.6); pavilion(polyp(9.9, -357), NPd, 5.6, GRN, roof=DOM, rh=3.2)
for u, n, yk in ((-340.5, 116, yt - 3.4), (-340.5, 143, yt - 3.4), (-406, 110, yb_), (-406, 140, yb_), (-385.5, 95, yb_)): dome(STAT, u - UC, Zs(n), yk + .1, 2.5, 2.9, DOM, 14, drum=2.4)
pavilion(E0(-401, -391, 116, 134), yb_ - .1, 2.6, GRN, roof='#93a3a8', rh=2.2, win='window')
for k in ((-344.5, -155.3), (-369.9, 72.4)):       # wind shelters down the middle, on their real footprints
    c = mean(boxp(k)); q = boxp(k); t = math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0])
    for i in range(-2, 2): put('shelter', c[0] + math.cos(t) * (i + .5) * 5.2, c[1] + math.sin(t) * (i + .5) * 5.2, -t, 1.0, y=NPd)
mid_ = lambda n: float(np.interp(n, (-165, -80, 35, 85), (-343.8, -350.9, -360.8, -364.6)))      # middle of the neck
for n in range(-128, 60, 13): put('shelter', mid_(n) - UC, Zs(n), math.pi / 2, .95, y=NPd)
for u, n in ((-363.6, -96.2), (-343.8, -94.2), (-370.4, 12.8), (-350.2, 14.2)): kiosk(u - UC, Zs(n), NPd, 2.0, 3.6, GRN, DOM)     # on the little bays in the real deck outline

# Central Pier: entrance hall, rides, the Big Wheel, theatre at the end
RDT, BLU = '#b5443d', '#3f6c92'
CPd = 13.6 * VF; CP = pier(rel(S['cpier']), CPd, Zs(-176), '#5b6a72', 17)
ep = polyp(6.0, 555); pp_ = rel([q['p'] for q in S['poly'] if q['h'] == 7.9][0]); gE = max(promf(545 - UC) * VF, CPd)
def ground_hall(p, h):         # entrance hall stands on the promenade and runs out over the steps
    yy = gE + .05; lo = min(gy(q[0], q[1]) for q in p) - 1.; pavilion(p, yy, h, BLU, roof='#8b979d', rh=2.6, win='window', pitch=3.0); p = p if area(p) >= 0 else p[::-1]
    for a, b in zip(p, p[1:] + p[:1]): STAT.quad((b[0], lo, b[1]), (a[0], lo, a[1]), (a[0], yy, a[1]), (b[0], yy, b[1]), '#c9c2b4')
ground_hall(pp_, 6.6)
for u, n in ((532.5, -223), (558.5, -222)): dome(STAT, u - UC, Zs(n), gE + 9.2, 3.0, 3.2, RDT, 14, drum=1.8)
pavilion(boxp((550.7, -141.2)), CPd, 5.2, BLU, win='window', rh=1.8, roof='#9a4f45'); pavilion(boxp((552.6, -106.5)), CPd, 4.4, RDT, win='window', rh=1.2, roof='#7f8f98', over=.5)
pavilion(boxp((538.5, -87.2)), CPd, 5.6, RDT, win='window', rh=2.6, roof='#4f7ea3'); pavilion(boxp((535.3, -60.1)), CPd, 4.6, BLU, win='window', rh=1.6, roof='#b7674f'); pavilion(boxp((576.5, -62.6)), CPd, 4.4, RDT, win='window', rh=1.6, roof='#5d8f86')
pavilion(boxp((550.3, 4.1)), CPd, 5.6, BLU, win='window', rh=2.2, roof='#7f8f98'); pavilion(boxp((566.4, 3.6)), CPd, 4.1, BLU, win='window', rh=1.8, roof='#9a4f45')
yc = pavilion(polyp(11.0, 560), CPd, 8.4, BLU, roof='#7d8b92', rh=3.0)
for n in (54, 94): dome(STAT, 561.6 - UC, Zs(n), yc - .1, 3.0, 3.2, RDT, 14, drum=1.6)
def carousel(x, z, y, r, cols):
    lathe(STAT, x, z, y, [(r, 0), (r, .5), (0, .5)], ['#8a5a45', '#c9b79a'], 14, False); lathe(STAT, x, z, y + 3.4, [(r * 1.05, 0), (r * 1.05, .7), (0, 3.0)], [[cols[0], TRIM], [cols[0], TRIM]], 14, False); lathe(STAT, x, z, y + .5, [(.9, 0), (.9, 3.2)], ['#e8dcc0'], 8)
    for k in range(10): t = k * .62832; q = (x + math.cos(t) * r * .9, z + math.sin(t) * r * .9); STAT.box((q[0], y + .5, q[1]), .07, 3.0, .07, '#e0c070'); STAT.box((x + math.cos(t + .3) * r * .68, y + 1.1, z + math.sin(t + .3) * r * .68), .55, .45, .2, [cols[1], '#f3efe4', cols[0]][k % 3], -t)
    lathe(STAT, x, z, y + 3.5, [(0, 0), (r * 1.05, 0)], ['#b9ab92'], 14, False); blocks.append(([(x + r * math.cos(t), z + r * math.sin(t)) for t in np.linspace(0, 6.2832, 9)[:-1]], y + 6))
carousel(566.5 - UC, Zs(-93), CPd, 5.2, ('#b5443d', '#3f6c92')); carousel(558 - UC, Zs(-24), CPd, 4.2, ('#3f7a8c', '#d2a03f'))
WC = mean(ep); WY = CPd + 19.2; WR = 15.4       # Big Wheel on its real base; it turns in line with the pier
yy_ = pavilion(ep, CPd, 2.8, RDT, win='window', rh=.5, roof='#a9a08e', pitch=4.5)
for sx in (-1, 1):
    X_ = WC[0] + sx * 1.35
    for i in range(40):
        t0, t1 = i / 40 * 6.28319, (i + 1) / 40 * 6.28319; f = lambda t, r: (X_, WY + math.sin(t) * r, WC[1] + math.cos(t) * r); beam(f(t0, WR), f(t1, WR), .42, '#f4f2ea'); beam(f(t0, WR - 1.7), f(t1, WR - 1.7), .24, '#f4f2ea')
        if i % 2 == 0: beam(f(t0, 1.0), f(t0, WR), .22, '#e9e6dc'); beam(f(t0, WR - 1.7), f(t0 + .157, WR), .16, '#f4f2ea'); beam(f(t0 + .157, WR), f(t0 + .314, WR - 1.7), .16, '#f4f2ea')
    for dz in (-8.5, 8.5): beam((WC[0] + sx * 5.2, CPd, WC[1] + dz), (WC[0] + sx * 2.3, WY, WC[1]), .75, '#d9dedd'); beam((WC[0] + sx * 5.2, CPd, WC[1] + dz * .35), (WC[0] + sx * 2.5, WY - 3, WC[1]), .35, '#d9dedd')
beam((WC[0] - 2.9, WY, WC[1]), (WC[0] + 2.9, WY, WC[1]), 1.7, '#b5443d')
CAB = ['#b5443d', '#3f6c92', '#d2a03f', '#4f8a7c', '#7b5a86']
for i in range(20):
    t = i / 20 * 6.28319; c = (WC[0], WY + math.sin(t) * (WR + .2) - 2.0, WC[1] + math.cos(t) * (WR + .2)); STAT.box(c, .95, 1.0, .85, CAB[i % 5], 0, bottom=True); STAT.box((c[0], c[1] + 1.0, c[2]), .8, .8, .72, '#48606c'); STAT.box((c[0], c[1] + 1.8, c[2]), 1.05, .12, .95, '#f4f2ea', 0, bottom=True); beam((c[0] - 1.35, WY + math.sin(t) * WR, WC[1] + math.cos(t) * WR), (c[0] + 1.35, WY + math.sin(t) * WR, WC[1] + math.cos(t) * WR), .2, '#d9dedd')

# war memorial obelisk in the lawn north of North Pier (the lawn is on the map, the stone is by eye)
OX, OZ = -424 - UC, Zs(-226); oy = top(OX, OZ)
for w, y0, h_ in ((7, -1, 1.5), (5.4, .5, .6), (3.4, 1.1, 2.6), (2.7, 3.7, .8)): STAT.box((OX, oy + y0, OZ), w, h_, w, '#e4dfd3')
lathe(STAT, OX, OZ, oy + 4.5, [(2.5, 0), (1.55, 23.5), (0, 26.5)], ['#efebe1', '#f3efe6'], 4, False, math.pi / 4, math.pi / 4 + 6.283185); blocks.append(([(OX - 2, OZ - 2), (OX + 2, OZ - 2), (OX + 2, OZ + 2), (OX - 2, OZ + 2)], oy + 20))

def wang(t):                   # source headings are in east/south axes, turn them into block axes
    vx, vz = math.sin(t), math.cos(t); return math.atan2(vx * U[0] + vz * U[1], vx * N[0] + vz * N[1])
def pagoda(x, z, ang, w, d, col):
    y = top(x, z) - .1; ca, sa = math.cos(ang), math.sin(ang); P = lambda a, b, c: (x + a * ca + c * sa, y + b, z - a * sa + c * ca); hw, hd = w / 2, d / 2
    C = [(-hw, hd), (hw, hd), (hw, -hd), (-hw, -hd)]
    for i in range(4):
        a, b = C[i], C[(i + 1) % 4]; STAT.quad(P(a[0], -1, a[1]), P(b[0], -1, b[1]), P(b[0], 2.5, b[1]), P(a[0], 2.5, a[1]), '#f3f1ea')
        k = [1.08, .5, .18, .03]; h = [2.4, 3.2, 4.2, 5.1]
        for j in range(3): STAT.quad(P(a[0] * k[j], h[j], a[1] * k[j]), P(b[0] * k[j], h[j], b[1] * k[j]), P(b[0] * k[j + 1], h[j + 1], b[1] * k[j + 1]), P(a[0] * k[j + 1], h[j + 1], a[1] * k[j + 1]), col if j == 0 else '#fbfaf5')
        STAT.quad(P(a[0] * 1.08, 2.05, a[1] * 1.08), P(b[0] * 1.08, 2.05, b[1] * 1.08), P(b[0] * 1.08, 2.4, b[1] * 1.08), P(a[0] * 1.08, 2.4, a[1] * 1.08), '#fbfaf5')
# ---------------------------------------------------------------- the tram track, two trams waiting at the North Pier stop, poles
TL = [(-480., -302.5), (-450., -293.5), (-420., -285.)] + [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(S['tramline'][:11], S['tramline'][11:][::-1])] + [(690., -234.), (745., -239.)]
tl = lambda u: float(np.interp(u, [q[0] for q in TL], [q[1] for q in TL]))
def on_track(name, u, off): dn = (tl(u + 6) - tl(u - 6)) / 12; put(name, u - UC, Zs(tl(u) + off), -math.atan(dn), 1, y=top(u - UC, Zs(tl(u) + off)) + .06)
on_track('tram', -418, 1.75); on_track('balloon', -396, -1.75)
for u in range(-470, 726, 36): dn = (tl(u + 6) - tl(u - 6)) / 12; put('mast', u - UC, Zs(tl(u)), math.pi / 2 - math.atan(dn), 1)
for u, n, t in S['car']:
    x, z = u - UC, n - NC
    if z < -250 and is_('road', x, z) and not any(inside(p, x, z, 1.2) for p, _ in blocks): put('car', x, z, wang(t), 1.05, tuple(hexc(random.choice(['#e8e8e6', '#9aa0a5', '#4d5358', '#7f2f2c', '#34506e', '#c9ccce', '#2f3336', '#b8b2a2']))))
STRIPE = ['#d4736a', '#f1ede2', '#5e9fb2', '#e3bd68', '#f1ede2', '#74b09c', '#dc9a7c', '#f1ede2', '#8296bd']
used = []
for u, n, t, w, d, c, *_ in S['tent']: pagoda(u - UC, n - NC, wang(t), min(w, 7), min(d, 6), {'#24507a': '#5f83a3'}.get(c, '#f3f1ea')); used.append((u - UC, n - NC))
for i, (u, n, t, w) in enumerate(S['stall'] + [[*v, 5.6] for v in S['van']]): x, z = u - UC, n - NC; put('stall', x, z, wang(t), w / 4.8, tuple(hexc(STRIPE[(i * 4 + i // 5) % 9])), sy=1, sz=1, y=top(x, z) - .05); used.append((x, z))
def free(x, z, m=1.5): return inblock(x, z, 2) and all(math.hypot(x - a, z - b) > m + 2.4 for a, b in used if abs(x - a) < 6) and not any(inside(p, x, z, m) for p, _ in blocks)
trees = []
def tree(x, z, s):
    if free(x, z, 2) and not is_('road', x, z) and not is_('tram', x, z) and all(math.hypot(x - a, z - b) > 5 for a, b in trees): trees.append((x, z)); g = R(); put('tree' if R() < .5 else 'tree2', x, z, R() * 6.28, s, (.85 + .3 * g, .9 + .2 * g, .85 + .1 * g), y=top(x, z) - .1, sy=s * (.9 + .25 * R()))
for u, n, s in S['tree']:      # map trees, but none on the open promenade
    if n < -262: tree(u - UC, n - NC, .55 + s * .4)
NPo, CPo = rel(S['npier']), rel(S['cpier'])
offpier = lambda x, z, m=2: not any(inside(p, x, z, m) for p in (NPo, CPo, ent, pp_))
s = sA + 9
while s < sB - 6:              # lamp columns and benches on the promenade
    n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]); x, z = pt(s, PW + 1.5)
    if offpier(x, z, 3) and free(x, z, .3):
        put('lamp', x, z, ang, 1.35)
        for o in (-8, 8): x, z = pt(s + o, PW + .6); free(x, z, .3) and put('bench', x, z, ang, 1.2)
        x, z = pt(s + 11, PW + .8); free(x, z, .3) and put('bin', x, z, 0, 1.1)
    u = xc(s) + UC; x, z = xc(s), Zs(tl(u) - 6.5); free(x, z, .3) and top(x, z) and put('lamp', x, z, 0, 1.45)
    s += 27
CLOTH = ['#d9605a', '#3f8fa8', '#e0b04a', '#5aa58f', '#f0ede4', '#4d6d99', '#d98a6a', '#8d6a94', '#33475a', '#e9d7b8']
for k in range(620):           # deckchairs, windbreaks and parasols on the upper sand
    s, d = sA + R() * (sB - sA), 4 + R() ** 1.5 * 46; x, z = pt(s, -d)
    if not offpier(x, z, 2) or not free(x, z, .5): continue
    used.append((x, z)); n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]) + (R() - .5) * .5; c = tuple(hexc(random.choice(CLOTH[:7]))); q = R()
    if q < .55:
        for j in range(1 + int(R() * 3)): x, z = pt(s + j * 1.25, -d); put('deck', x, z, ang, 1.25, c)
    elif q < .82: put('break', x, z, ang, 1.15, c)
    else: put('parasol', x, z, 0, 1.15, c)
for k in range(9): s = s_at_x(-150 - UC + k * 2.6); x, z = pt(s, -(36 + (k % 3) * 1.1)); used.append((x, z)); put('donkey', x, z, R() * .5 - .25, 1.25, tuple(hexc(random.choice(CLOTH[:4]))))
def person(x, z, y=None, s=1.25): put('person', x, z, R() * 6.28, s, tuple(hexc(random.choice(CLOTH)) * (.9 + .2 * R())), y=y, sy=s * (.9 + .16 * R()))
for k in range(1050): s = sA + R() * (sB - sA); x, z = pt(s, -(1.5 + R() ** 2.0 * 75)); offpier(x, z, 1) and person(x, z)
for k in range(260): s = sA + R() * (sB - sA); x, z = pt(s, -(60 + R() * 210)); offpier(x, z, 1) and person(x, z)      # hidden by the page when the sea covers them
crowd = lambda x: .35 + .65 * math.exp(-((x + UC - 40) / 210.) ** 2)
k = j = 0
while j < 950 and k < 9000:    # sitting and standing on the steps
    k += 1; s = sA + R() * (sB - sA); x0 = xc(s)
    if R() > crowd(x0): continue
    i = 2 + int(R() * (NSTEP - 2)); x, z = pt(s, SW * (i + .55) / NSTEP)
    if offpier(x, z, 1): person(x, z, (WALL + (promf(x0) - WALL) * (i + 1) / NSTEP) * VF, 1.15); j += 1
k = j = 0
while j < 1250 and k < 16000:  # along the promenade and round the stalls
    k += 1; s = sA + R() * (sB - sA)
    if R() > crowd(xc(s)): continue
    x, z = pt(s, SW + 1 + R() ** 1.25 * 62)
    if is_('road', x, z) or is_('tram', x, z) or not free(x, z, .1): continue
    person(x, z, promf(x) * VF if coast(np.array([x]), np.array([z]))[0][0] < PW else None); j += 1
k = j = 0
while j < 170 and k < 5000:    # the closed road and the pavements
    k += 1; x, z = (R() * 2 - 1) * (HX - 2), BACK + 2 + R() * 150
    if (is_('road', x, z) or is_('paving', x, z)) and free(x, z, .5): person(x, z); j += 1
def on_deck(PO, y, count):
    b = [min(q[0] for q in PO), max(q[0] for q in PO), min(q[1] for q in PO), max(q[1] for q in PO)]; j = k = 0
    while j < count and k < 9000:
        k += 1; x, z = b[0] + R() * (b[1] - b[0]), b[2] + R() * (b[3] - b[2])
        if inside(PO, x, z) and not any(inside(p, x, z, .6) for p, _ in blocks): person(x, z, y); j += 1
on_deck(NPo, NPd, 190); on_deck(CPo, CPd, 170); on_deck(ent, NPd, 25)

# ---------------------------------------------------------------- cut the buildings at the edge of the block and close the cuts
def bvh_of(faces):
    vs, fs = [], []
    for p, *_ in faces: fs.append(list(range(len(vs), len(vs) + len(p)))); vs += [Vector((q[0], -q[2], q[1])) for q in p]
    return BVHTree.FromPolygons(vs, fs)
RAW = bvh_of(BLD.f)
STAT.f = clipped(STAT.f) + clipped(BLD.f)
def roof(x, z):
    h = RAW.ray_cast(Vector((x, -z, 200)), Vector((0, 0, -1))); return h[0].z if h[0] else None
CUT = '#8d9aa3'
CORN = [(-HX, BACK), (HX, BACK), (HX, front(HX)), (-HX, front(-HX))]                 # the four corners, and the four cut sides between them
def edge(k):
    a, b = CORN[k], CORN[(k + 1) % 4]; l = math.hypot(b[0] - a[0], b[1] - a[1]); d = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); return a, d, l, (d[1], -d[0])
for k in (0, 1, 3):
    a, d, l, o = edge(k); m = int(l / .5); H = []
    for i in range(m + 1): t = i * .5; x, z = a[0] + d[0] * t - o[0] * .02, a[1] + d[1] * t - o[1] * .02; h = roof(x, z); H.append((t, h, top(x, z) if h is not None else 0))
    i = 0
    while i < m:               # join level lengths into one face
        t0, h0, g0 = H[i]; j = i + 1
        if h0 is None or H[j][1] is None: i += 1; continue
        while j < m and H[j + 1][1] is not None and abs(H[j + 1][1] - h0) < .05 and j - i < 24: j += 1
        t1, h1, g1 = H[j]
        if abs(h1 - h0) > 2.5: h1 = h0
        q = [(a[0] + d[0] * t, y, a[1] + d[1] * t) for t, y in ((t0, g0 - .6), (t1, g1 - .6), (t1, h1), (t0, h0))]; STAT.quad(*q[::-1], CUT); i = j

# ---------------------------------------------------------------- the cut sides: sand, soil, boulder clay
def side(k):
    a, d, l, o = edge(k); ts = list(np.linspace(0, l, int(l / 6) + 1))
    if k in (1, 3):
        q = np.linspace(0, l, 4000); X_, Z_ = a[0] + d[0] * q, a[1] + d[1] * q; s = coast(X_, Z_, PLAIN)[0]
        for lv in [SW * j / NSTEP for j in range(NSTEP + 1)] + [PW]: i = int(np.argmin(abs(s - lv - .1))); ts += [float(q[i]) - .05, float(q[i]) + .05]
    ts = sorted(ts); C = []
    for t in ts:
        x, z = a[0] + d[0] * t, a[1] + d[1] * t; s = float(coast(np.array([x]), np.array([z]))[0][0]); y = top(x, z); w = math.sin(t * .05 + k) * .5 + math.sin(t * .13) * .25
        C.append((t, y, y - .01, y - 3.0 - w, 'b') if s < 0 else (t, y, y - 1.6, y - 4.6 - w, 'p') if s < PW else (t, y, y - .85, y - 4.4 - w, 'l'))
    P = lambda t, y, e=0: (a[0] + d[0] * t + o[0] * e, y, a[1] + d[1] * t + o[1] * e)
    col = dict(b=('#cdb283', '#bd9d70'), p=('#c4bdb0', '#b0946c'), l=('#6d5a43', '#ab8a62')); dn = lambda y: tuple(hexc('#cdab88') * (.74 + .26 * min(1, max(0, (y - BASE) / 18))))
    for u, v in zip(C, C[1:]):
        for i, c in ((1, col[u[4]][0]), (2, col[u[4]][1])): STAT.f.append(([P(u[0], u[i]), P(v[0], v[i]), P(v[0], v[i + 1]), P(u[0], u[i + 1])], c, None))
        m0, m1 = (BASE + u[3]) / 2, (BASE + v[3]) / 2
        for y0, y1, y2, y3 in ((m0, m1, BASE, BASE), (u[3], v[3], m1, m0)): STAT.f.append(([P(u[0], y0), P(v[0], y1), P(v[0], y2), P(u[0], y3)], [dn(y0), dn(y1), dn(y2), dn(y3)], None))
    for lv in (3.6, 6.2, 8.8):  # stones in the clay
        t = 3.
        while t < l - 4:
            y = float(np.interp(t, [c[0] for c in C], [c[3] for c in C])) - lv + .25 * math.sin(t * .11); w = .5 + R()
            if y > BASE + .8: p = P(t, y, .06); INST['flint'].append((p[0], y, p[2], math.atan2(o[0], o[1]), w, 1, 1, tuple(hexc(random.choice(['#94785f', '#a88a70', '#86705c'])))))
            t += 6 + R() * 14
for k in range(4): side(k)

# ---------------------------------------------------------------- into Blender
mat = bpy.data.materials.new('painted'); mat.use_nodes = True; nt = mat.node_tree; ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
nt.links.new(ca.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85
def lin(c): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c)
def to_obj(name, faces, link=True):
    vs, fs, cs = [], [], []
    for p, c, *_ in faces:
        fs.append(range(len(vs), len(vs) + len(p))); vs += [(q[0], -q[2], q[1]) for q in p]
        c = [hexc(c) if isinstance(c, str) else c] * len(p) if not isinstance(c, list) else c
        cs += [(*lin(k), 1) for k in c]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [list(f) for f in fs]); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); at.data.foreach_set('color', np.array(cs, np.float32).ravel()); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def hf_obj(name):
    v = np.stack([gx.ravel(), -gz.ravel(), HF.ravel()], 1); i = np.arange(GW * GH).reshape(GH, GW)
    f = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
REACH = 56.                    # the painted map runs from the inland edge to 56 m below the sea wall
def map_v(x, z): return (z - BACK) / (np.interp(x, CX, ZB) + REACH - BACK)
GO = hf_obj('ground'); SO = to_obj('promenade', SLAB.f); ST = to_obj('buildings and walls', STAT.f)
for o in (GO, SO):             # flat map onto the painted ground
    uv = o.data.uv_layers.new(name='map'); co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); li = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', li)
    q = np.stack([(co[li, 0] + HX) / (2 * HX), 1 - map_v(co[li, 0], -co[li, 1])], 1); uv.data.foreach_set('uv', q.ravel())
for name, me in PROTO.items():
    m2 = mat.copy(); m2.name = name; nt = m2.node_tree
    if name not in ('window', 'tall', 'dormer', 'chimney', 'railpost', 'lamp', 'bench', 'railing', 'arch', 'leg', 'brace', 'palm', 'shelter') and name[-1] != '~':
        ob = nt.nodes.new('ShaderNodeObjectInfo'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
        vc = [q for q in nt.nodes if q.type == 'VERTEX_COLOR'][0]; nt.links.new(vc.outputs[0], mx.inputs[6]); nt.links.new(ob.outputs['Color'], mx.inputs[7]); nt.links.new(mx.outputs[2], nt.nodes['Principled BSDF'].inputs['Base Color'])
    at = me.color_attributes['Col']; c = np.empty(len(at.data) * 4, np.float32); at.data.foreach_get('color', c); c = c.reshape(-1, 4); me['srgb'] = 1
    l = c.copy(); l[:, :3] = np.where(c[:, :3] <= .04045, c[:, :3] / 12.92, ((np.maximum(c[:, :3], 0) + .055) / 1.055) ** 2.4); at.data.foreach_set('color', l.ravel()); me.materials.append(m2)
    col = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(col)
    for (x, y, z, a, sx, sy, sz, cc) in INST[name]:
        o = bpy.data.objects.new(name, me); o.location = (x, -z, y); o.rotation_euler = (0, 0, a); o.scale = (sx, sz, sy); o.color = (*lin(cc), 1); col.objects.link(o)
print('INSTANCES', {k: len(v) for k, v in INST.items()}, 'proto tris', {k: len(m.polygons) for k, m in PROTO.items()})

# ---------------------------------------------------------------- soft shading: Cycles for the ground, rays for the corners of everything else
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24 if QUICK else 128
if not sc.world: sc.world = bpy.data.worlds.new('w')
sc.world.light_settings.distance = 22
BW, BH = (824, 200) if QUICK else (2470, 600)
def bake(o):
    im = bpy.data.images.new('ao ' + o.name, BW, BH, float_buffer=True); m = bpy.data.materials.new('bake'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    o.data.materials.clear(); o.data.materials.append(m)
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO', margin=6, use_clear=True)
    a = np.empty(BW * BH * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(BH, BW, 4)[::-1, :, 0]     # rows from the back to the sea
aoG = bake(GO); aoS = bake(SO)
def blur(a, n=1):
    for _ in range(n): p = np.pad(a, 1, mode='edge'); a = (p[1:-1, 1:-1] * 4 + 2 * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) + p[:-2, :-2] + p[:-2, 2:] + p[2:, :-2] + p[2:, 2:]) / 16
    return a

# ---------------------------------------------------------------- paint the ground
TWX, THY = (1680, 368) if QUICK else (6144, 1344)
SAND = '#d6bf94'               # the viewer carries on in this colour past the edge of the painted map
RX = np.linspace(-HX - 5, HX + 5, 600); RZ = np.array([tl(x + UC) - NC for x in RX])
CARP = rel([(-34, -215), (44, -215), (44, -207), (30, -207), (30, -192), (-20, -192), (-20, -207), (-34, -207)])     # the pale paved panel in front of the Tower, from the gap in the map's paving
def paint_ground():
    out = np.zeros((THY, TWX, 3), np.float32); TILE = 256
    for c0 in range(0, TWX, TILE):
        c1 = min(TWX, c0 + TILE); X, V = np.meshgrid((np.arange(c0, c1) + .5) / TWX * 2 * HX - HX, (np.arange(THY) + .5) / THY); Z = BACK + V * (np.interp(X, CX, ZB) + REACH - BACK)
        s, a, *_ = coast(X, Z); d = -s; n1, n2, n3, n4 = vn(X, Z, 37, 1), vn(X, Z, 9, 2), vn(X, Z, 2.3, 3), vn(X, Z, .55, 4); fine = rng.random(X.shape); mix = lambda A, B, t: A * (1 - t[..., None]) + B * t[..., None]
        th = lambda k, w=.16: smooth(.5 - w, .5 + w, msamp(k, X, Z)); T3 = lambda v: v[..., None]
        c = np.broadcast_to(hexc('#bdb5a7'), (*X.shape, 3)) * T3(.88 + .16 * n2 + .08 * n4)
        # pavements and the wide promenade: pale slabs, with long curved bands of warmer paving that follow the sea wall
        jt = 1 - .07 * (abs((a % 2.4) - 1.2) > 1.13) - .07 * (abs((s % 2.4) - 1.2) > 1.13)
        pv = hexc('#d2c9ba') * T3((.91 + .10 * n2 + .07 * n4) * jt); wv = np.sin(s / 7.5 + 1.1 * np.sin(a / 38.)); near = 1 - smooth(52, 60, s)
        pv = mix(pv, hexc('#c4ab8f') * T3((.93 + .1 * n4) * jt), smooth(.55, .72, wv) * near * .8); pv = mix(pv, hexc('#b4b2ab') * T3((.95 + .08 * n4) * jt), smooth(.72, .86, -wv) * near * .7)
        c = mix(c, pv, np.maximum(th('paving'), (s >= 0) & (s < PW + 3)))
        g = mix(hexc('#6f9149'), hexc('#89a55a'), n1 * .6 + n2 * .4); g = mix(g, hexc('#a7ae6d'), smooth(.55, .95, n2 * .5 + n3 * .3 + n1 * .3) * .55); g = g * T3(1 + .10 * (n4 - .5) + .08 * (fine - .5)); c = mix(c, g, th('lawn'))
        # the panel in front of the Tower: pale granite set with small blocks of colour, no words
        bx0, bx1, bz0, bz1 = [f(q[k] for q in CARP) for k in (0, 1) for f in (min, max)]
        if X.max() > bx0 and X.min() < bx1:
            U_, V_ = X - bx0, Z - bz0; m = ((Z > bz0) & (Z < bz1) & (X > bx0) & (X < bx1) & ((Z < bz0 + 8) | ((X > bx0 + 14) & (X < bx1 - 14)))) * 1.
            gr = hexc('#e6e0d2') * T3(.95 + .07 * n4); ci = np.floor(U_ / 2.1).astype(int); cj = np.floor(V_ / 1.25).astype(int); hsh = np.abs(np.sin(ci * 12.98 + cj * 78.23) * 43758.5) % 1; h2 = np.abs(np.sin(ci * 39.3 + cj * 11.1) * 24634.6) % 1
            inb = (U_ % 2.1 > .25) & (U_ % 2.1 < .5 + 1.5 * h2) & (V_ % 1.25 > .3) & (V_ % 1.25 < 1.0) & (hsh < .62)
            for lo_, hi_, k in ((0, .3, '#767b84'), (.3, .44, '#b9776d'), (.44, .62, '#7995a5')): gr = mix(gr, np.broadcast_to(hexc(k), gr.shape), inb * (hsh >= lo_) * (hsh < hi_) * .85)
            ed = np.minimum(np.minimum(U_, bx1 - X), np.minimum(V_, bz1 - Z)); gr = mix(gr, np.broadcast_to(hexc('#8f887c'), gr.shape), (ed < .4) * 1.); c = mix(c, gr, m)
        rd = msamp('road', X, Z); t = hexc('#74797c') * T3(.9 + .12 * n2 + .1 * n3 + .08 * (fine - .5)); c = mix(c, hexc('#dcd6ca'), smooth(.26, .34, rd)); c = mix(c, t, smooth(.44, .52, rd))
        for q in S['road']:    # broken centre line
            for (u0, w0), (u1, w1) in zip(q[1:], q[2:]):
                x0, z0, x1, z1 = u0 - UC, w0 - NC, u1 - UC, w1 - NC; l = math.hypot(x1 - x0, z1 - z0)
                if l < 4 or max(x0, x1) < X.min() - 2 or min(x0, x1) > X.max() + 2: continue
                al = ((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / l; ac = abs((X - x0) * (z1 - z0) - (Z - z0) * (x1 - x0)) / l
                c = mix(c, hexc('#e6e6e0'), (1 - smooth(.08, .26, ac)) * (al > 0) * (al < l) * ((al % 8) < 4.2) * (rd > .6) * .85)
        cp = (rd > .7) & (Z < -262 + 0 * X) & (X + UC > 236) & (X + UC < 400)      # bays in the big car park
        c = mix(c, hexc('#d9dad6'), cp * (abs((X % 2.7) - 1.35) > 1.24) * (abs((Z % 16.) - 8) < 5) * .6)
        # tram track: pale concrete with four rails
        tr = th('tram'); c = mix(c, hexc('#aca79c') * T3((.93 + .1 * n2 + .06 * n4) * (1 - .10 * (abs((X % 4) - 2) > 1.92))), tr); q = Z - np.interp(X, RX, RZ)
        for o in (-1.75, 1.75):
            for r_ in (-.72, .72): c = mix(c, np.broadcast_to(hexc('#5e6163'), c.shape), (1 - smooth(.07, .19, abs(q - o - r_))) * .85)
        # beach: wide golden sand, softer and paler near the steps, ribbed and damper further down
        sa = mix(hexc('#e2cfa6'), hexc(SAND), smooth(4, 45, d)); sa = mix(sa, hexc('#c7ad80'), smooth(.35, .8, n1 * .6 + n2 * .4) * .38 * (1 - smooth(REACH - 16, REACH - 4, d)))
        sa = sa * T3(1 + (.05 * (n3 - .5) + .10 * (n4 - .5) + .07 * (fine - .5)) * (1 - .6 * smooth(REACH - 14, REACH - 3, d)))
        for k, w in ((7.5, 1.1), (12.5, .7), (21, .9)): sa = sa * T3(1 - .10 * np.exp(-((d - k - 3 * (n2 - .5) - 1.5 * np.sin(a * .08)) / w) ** 2))
        c = mix(c, sa, (s < 0) * 1.)
        # shading
        ii = (np.arange(c0, c1) + .5) / TWX * BW - .5; jj = (np.arange(THY) + .5) / THY * BH - .5; i0 = np.clip(np.floor(ii).astype(int), 0, BW - 2); j0 = np.clip(np.floor(jj).astype(int), 0, BH - 2); f = np.clip(ii - i0, 0, 1)[None, :]; h = np.clip(jj - j0, 0, 1)[:, None]
        sm = lambda A: (A[j0][:, i0] * (1 - f) + A[j0][:, i0 + 1] * f) * (1 - h) + (A[j0 + 1][:, i0] * (1 - f) + A[j0 + 1][:, i0 + 1] * f) * h
        ao = np.where((s >= SW - .3) & (s < PW), sm(AS), sm(AG)); ao = np.where((s > 0) & (s < SW), 1, ao); ao = ao + (1 - ao) * smooth(REACH - 14, REACH - 3, d); out[:, c0:c1] = c * T3(.40 + .60 * np.clip(ao, 0, 1) ** 1.15)
    return np.clip(out, 0, 1)
AG, AS = blur(aoG), blur(aoS); PIX = paint_ground()
def save(a, name):
    h, w = a.shape[:2]; o = np.ones((h, w, 4), np.float32); o[..., :3] = a[::-1]; im = bpy.data.images.new(name, w, h); im.colorspace_settings.name = 'sRGB'; im.pixels.foreach_set(o.ravel()); im.filepath_raw = os.path.join(OUT, name); im.file_format = 'PNG'; im.save(); return im
GI = [save(PIX[:, :TWX // 2], 'ground0.png'), save(PIX[:, TWX // 2:], 'ground1.png')]
whole = bpy.data.images.new('ground', TWX, THY); o_ = np.ones((THY, TWX, 4), np.float32); o_[..., :3] = PIX[::-1]; whole.pixels.foreach_set(o_.ravel()); GI = [whole]
gm = bpy.data.materials.new('ground'); gm.use_nodes = True; n = gm.node_tree.nodes.new('ShaderNodeTexImage'); n.image = whole; n.extension = 'EXTEND'; gm.node_tree.links.new(n.outputs[0], gm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95
for o in (GO, SO): o.data.materials.clear(); o.data.materials.append(gm)

# corner shading
vs, fs = [], []
def addmesh(P, F): k = len(vs); vs.extend(P); fs.extend([[i + k for i in f] for f in F])
addmesh([v.co.copy() for v in GO.data.vertices], [list(p.vertices) for p in GO.data.polygons]); addmesh([v.co.copy() for v in SO.data.vertices], [list(p.vertices) for p in SO.data.polygons]); addmesh([v.co.copy() for v in ST.data.vertices], [list(p.vertices) for p in ST.data.polygons])
for k in ('tree~', 'tree2~', 'shrub~', 'stall~', 'chimney~', 'dormer~', 'shelter'):
    P = [v.co.copy() for v in PROTO[k].vertices]; F = [list(p.vertices) for p in PROTO[k].polygons]
    for (x, y, z, a, sx, sy, sz, cc) in INST[k.strip('~')]:
        ca_, sa_ = math.cos(a), math.sin(a); addmesh([Vector((x + p.x * sx * ca_ - p.y * sz * sa_, -z + p.x * sx * sa_ + p.y * sz * ca_, y + p.z * sy)) for p in P], F)
TREE = BVHTree.FromPolygons(vs, fs); NR = 16 if QUICK else 64
DIR = [];
for i in range(NR): u = (i + .5) / NR; ph = i * 2.399963; r = math.sqrt(u); DIR.append((r * math.cos(ph), r * math.sin(ph), math.sqrt(1 - u)))
def ao_at(tree, p, n, dist=22.):
    n = Vector(n); t = n.orthogonal().normalized(); b = n.cross(t); o = p + n * .06; hit = 0.
    for x, y, z in DIR:
        q = tree.ray_cast(o, t * x + b * y + n * z, dist)
        if q[0] is not None: hit += 1 - (q[3] / dist) ** 1.0 * .75
    return 1 - hit / NR
def norm(p):
    n = Vector((0, 0, 0))
    for a, b in zip(p, p[1:] + p[:1]): n += Vector((a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]))
    return n.normalized() if n.length > 1e-9 else None
V = {}; VL = []; IDX = []; cache = {}
for p, c, cen, *mid in STAT.f:
    n = norm(p)
    if n is None: continue
    flat_ = bool(mid) and mid[0] == 'flat'; m = Vector(mid[0]) if mid and mid[0] and not flat_ else Vector([sum(q[k] for q in p) / len(p) for k in range(3)]); cols_ = c if isinstance(c, list) else [hexc(c) if isinstance(c, str) else np.array(c)] * len(p); ids = []
    for q, cc in zip(p, cols_):
        nn = n
        if cen: h = Vector((q[0] - cen[0], 0, q[2] - cen[1])).normalized(); nn = (h * math.hypot(n.x, n.z) + Vector((0, n.y, 0))).normalized()
        w = Vector(q); w = w + (m - w) * min(.12, .5 / max(.5, (m - w).length)); key = (round(w.x, 1), round(w.y, 1), round(w.z, 1), round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if key not in cache: cache[key] = ao_at(TREE, Vector((w.x, -w.z, w.y)), (n.x, -n.z, n.y))
        k = .95 if flat_ else .50 + .50 * cache[key] ** 1.1; r = tuple(int(np.clip(v * k, 0, 1) * 63.75 + .5) * 4 if v * k < 1 else 255 for v in cc); v = (*[int(round(t * Q)) for t in q], *[int(round(t * 127)) for t in nn], *r)
        if v not in V: V[v] = len(VL); VL.append(v)
        ids.append(V[v])
    if len(p) == 4 or len(p) == 3: tr = [(0, 1, 2)] + ([(0, 2, 3)] if len(p) == 4 else [])
    else:
        ax = max(range(3), key=lambda k: abs(n[k])); o2 = [k for k in range(3) if k != ax]; tr = []
        for t in tessellate_polygon([[Vector((q[o2[0]], q[o2[1]], 0)) for q in p]]):
            a_, b_, c_ = [Vector(p[i]) for i in t]; tr.append(t if (b_ - a_).cross(c_ - a_).dot(n) > 0 else t[::-1])
    for t in tr: 
        if len({ids[i] for i in t}) == 3: IDX += [ids[i] for i in t]
print('STATIC', len(VL), 'verts', len(IDX) // 3, 'tris')

# ---------------------------------------------------------------- write model.bin
blob_, head = bytearray(), {}
def arr(name, a):
    while len(blob_) % 4: blob_.append(0)
    a = np.asarray(a); head[name] = [{'int16': 'i2', 'int8': 'i1', 'uint8': 'u1', 'uint16': 'u2', 'uint32': 'u4'}[a.dtype.name], len(blob_), int(a.size)]; blob_.extend(a.tobytes())
VLA = np.array(VL)
arr('sp', VLA[:, :3].astype('<i2')); arr('sn', VLA[:, 3:6].astype('i1')); arr('sc', VLA[:, 6:9].astype('u1')); arr('si', np.array(IDX, '<u2' if len(VL) < 65536 else '<u4')); arr('hf', np.round(HF * 100).astype('<i2').ravel())
arr('zb', np.round(ZB * Q).astype('<i2'))
sv = {}; sl = []; si = []
for p, *_ in SLAB.f:
    ids = []
    for q in p:
        k = tuple(int(round(t * Q)) for t in q)
        if k not in sv: sv[k] = len(sl); sl.append(k)
        ids.append(sv[k])
    for k in range(1, len(ids) - 1): si += [ids[0], ids[k], ids[k + 1]]
arr('pp', np.array(sl).astype('<i2')); arr('pi', np.array(si, '<u2'))
pr = {}
for name, me in PROTO.items():
    base = name.strip('~')
    if not INST[base]: continue
    P = [v.co for v in me.vertices]; own = BVHTree.FromPolygons([*P, *[Vector(q) for q in ((-60, -60, -.05), (60, -60, -.05), (60, 60, -.05), (-60, 60, -.05))]], [list(f.vertices) for f in me.polygons] + [[len(P) + i for i in range(4)]])
    c = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['Col'].data.foreach_get('color', c); c = np.maximum(c.reshape(-1, 4)[:, :3], 0); c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); d = {}; vl = []; ix = []; scl = 300
    flat = name in ('window', 'tall', 'railpost', 'groynepost')
    cn = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)
    for f in me.polygons:
        for li in f.loop_indices:
            q = P[me.loops[li].vertex_index]; n = Vector(cn[li]); w = q + (f.center - q) * .08; dist = 1.2 if base in ('window', 'tall', 'dormer', 'bench', 'deck', 'person') else 4.
            k = 1. if base in ('railpost', 'break', 'parasol', 'flint', 'railing', 'leg', 'brace', 'mast') else .45 + .55 * ao_at(own, w, n, dist) ** 1.1
            r = [int(np.clip(v * k / 1.4, 0, 1) * 255 + .5) for v in c[li]]    # stored at 1/1.4 so white stripes can be brighter than the tint
            v = (int(round(q.x * scl)), int(round(q.z * scl)), int(round(-q.y * scl)), int(round(n.x * 127)), int(round(n.z * 127)), int(round(-n.y * 127)), *r)
            if v not in d: d[v] = len(vl); vl.append(v)
            ix.append(d[v])
    a = np.array(vl); arr(name + '.p', a[:, :3].astype('<i2')); arr(name + '.n', a[:, 3:6].astype('i1')); arr(name + '.c', a[:, 6:9].astype('u1')); arr(name + '.i', np.array(ix, '<u2'))
    pr[name] = scl
    if name != base: continue
    I = INST[name]; arr(name + '.ip', np.round(np.array([q[:3] for q in I]) * Q).astype('<i2')); arr(name + '.ir', np.array([int(q[3] / 6.28319 * 256) % 256 for q in I], 'u1')); arr(name + '.is', np.clip(np.round(np.array([[q[4], q[5], q[6]] for q in I]) * 50), 1, 255).astype('u1')); arr(name + '.ic', np.clip(np.round(np.array([q[7] for q in I]) * 180), 0, 255).astype('u1'))
# coarse map of the tallest thing at each spot, so the page can hide markers behind buildings
OW, OH = 309, 121; oc = np.zeros((OH, OW)); ZF1 = front(HX)
CXs, CZs = np.meshgrid(-HX + (np.arange(OW) + .5) / OW * 2 * HX, BACK + (np.arange(OH) + .5) / OH * (ZF1 - BACK)); oc = ground(CXs, CZs)
for p, h in blocks:
    b0 = [min(q[0] for q in p), max(q[0] for q in p), min(q[1] for q in p), max(q[1] for q in p)]
    for i in range(max(0, int((b0[0] + HX) / 2 / HX * OW)), min(OW, int((b0[1] + HX) / 2 / HX * OW) + 1)):
        for j in range(max(0, int((b0[2] - BACK) / (ZF1 - BACK) * OH)), min(OH, int((b0[3] - BACK) / (ZF1 - BACK) * OH) + 1)):
            if inside(p, CXs[j, i], CZs[j, i]): oc[j, i] = max(oc[j, i], h)
arr('oc', np.round(np.clip(oc, 0, 60) * 4).astype('u1').ravel())
g_ = lambda x, z, up: [round(x, 1), round(top(x, z) + up, 1), round(z, 1)]
def mk(u, n, up, y=None): x, z = u - UC, n - NC; return [round(x, 1), round((top(x, z) if y is None else y) + up, 1), round(z, 1)]
MARKS = dict(north=mk(-268, -228, 7), npier=mk(-356, -8, 9, NPd), centre=mk(6, -178, 8), central=mk(330, -222, 8), cpier=mk(556, 20, 9, CPd), beach=mk(150, -132, 6), south=mk(655, -140, 6))
meta = dict(v=2, vf=VF, hx=HX, back=BACK, fa=FA, fb=FB, base=BASE, q=Q, gw=GW, gh=GH, rows=ROWS, reach=REACH, ow=OW, oh=OH, wall=WALL, U=U, N=N, deck=[round(NPd, 3), round(CPd, 3)], sand=SAND, tower=[round(TX, 1), round(TG, 1), round(TZ, 1)], marks=MARKS, proto=pr, a=head)
# squeeze: store differences, low bytes then high bytes, then deflate. The viewer undoes this.
def squeeze(k, h):
    t, off, cnt = h; w = int(t[1]); raw = np.frombuffer(bytes(blob_[off:off + w * cnt]), {1: 'u1', 2: '<u2', 4: '<u4'}[w]); g = k.split('.')[-1]; st = GW if k == 'hf' else 3 if g in ('sp', 'sn', 'sc', 'pp', 'p', 'n', 'c', 'ip', 'is', 'ic') else 1
    d = raw.copy(); d[st:] = raw[st:] - raw[:-st]; o = b''.join(((d >> (8 * by)) & 255).astype('u1')[q::st].tobytes() for by in range(w) for q in range(st)); a = raw.tobytes()
    return (st, o) if len(zlib.compress(o, 9)) < len(zlib.compress(a, 9)) else (0, a)
body = b''; packed = {}
for k, h in head.items(): st, o = squeeze(k, h); packed[k] = [h[0], len(body), h[2], st]; body += o
meta['a'] = packed; meta['size'] = len(body); co = zlib.compressobj(9, zlib.DEFLATED, -15); body = co.compress(body) + co.flush()
j = json.dumps(meta, separators=(',', ':')).encode()
open(os.path.join(OUT, 'model.bin'), 'wb').write(struct.pack('<4sI', b'SEA2', len(j)) + j + body)
print('BIN', os.path.getsize(os.path.join(OUT, 'model.bin')), {k: v[2] for k, v in head.items() if k in ('sp', 'si')})
if not QUICK:
    for im in list(bpy.data.images):
        if im.name.startswith('ao '): bpy.data.images.remove(im)
    [g.pack() for g in GI]; bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'seafront.blend'), compress=True)
