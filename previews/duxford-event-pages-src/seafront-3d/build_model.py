# Eastbourne seafront, Western Lawns to past the pier. Run:
#   Blender --background --factory-startup --python build_model.py -- [out folder] [quick]
# Reads source.json (real layout), makes the model, bakes the shading, writes model.bin, ground0.png, ground1.png and seafront.blend.
# Working axes: X along Grand Parade (roughly north east), Z out to sea, Y up, metres. The front edge is cut at a slant.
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

VF = 1.6                       # ground and sea heights are drawn 1.6 times their real height
CD = 3.6                       # chart datum is taken as 3.6 m below Ordnance Datum
UC, NC = 507.5, -150.          # origin of the block in source axes
HX = 617.5                     # half length
BACK = -222.                   # inland edge
FA, FB = 157., .17             # seaward edge: z = FA + FB * x
BASE = -17.                    # underside of the block
Q = 40                         # stored steps per metre
WALL = 8.35                    # foot of the sea wall, chart datum
PROM = 9.35                    # lower promenade
PW = 9.5                       # its width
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
TRUE, PLAIN = Line(S['line']), Line(S['lineB'])     # with and without the Bandstand's bulge
SA, SD, SL, SN, SC = TRUE.A, TRUE.D, TRUE.L, TRUE.N, TRUE.C
def zshore(x): return np.interp(x, np.append(PLAIN.A[:, 0], PLAIN.B[-1, 0]), np.append(PLAIN.A[:, 1], PLAIN.B[-1, 1]))

def coast(x, z, ln=None):
    """signed distance from the sea wall (inland is positive), distance along it, inland normal"""
    ln = ln or TRUE; x = np.asarray(x, float); z = np.asarray(z, float); sh = x.shape
    x = x.ravel(); z = z.ravel(); best = np.full(x.size, 1e18); idx = np.zeros(x.size, int); tt = np.zeros(x.size); reach = 330; lo, hi = x.min() - reach, x.max() + reach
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
GROYNES = [s_at_x(x - UC) for x in (-82, -24, 34, 92, 150, 205, 254, 302, 356, 412, 468, 524, 662, 718, 774, 830, 886, 940, 1040, 1094)]
TOWER = (177.5 - UC, -195.3 - NC)
ARENA = (609. - UC, -236. - NC)     # middle of the Bandstand's horseshoe
MID0, MID1 = PW, 16.5               # the middle promenade, measured in from the straight sea wall
def upper(x): return np.interp(np.asarray(x) + UC, (320, 400, 850, 1000, 1125), (13.3, 12.9, 12.6, 11.7, 11.0))
def middle(x): return PROM + (upper(x) - PROM) * .5
def tiers(x): return smooth(290, 330, np.asarray(x) + UC)

def ground_cd(x, z):
    x = np.asarray(x, float); z = np.asarray(z, float)
    s, a, nx, nz = coast(x, z); sb, ab, bx, bz = coast(x, z, PLAIN)
    push = np.maximum(0, 30 - sb); dem = survey(x, z); up = survey(x + bx * push, z + bz * push)
    r = np.hypot(x - TOWER[0], z - TOWER[1])
    east = smooth(172, 215, x + UC)
    ramp = smooth(PW + .8, PW + 8.5, sb) * (1 - east) + smooth(PW - 1, PW + 26, sb) * east
    west = PROM - .1 + (np.maximum(up, PROM + .5) - PROM + .1) * ramp
    west = west + 3.4 * np.exp(-(np.maximum(0, r - 11) / 17) ** 2) * smooth(PW, PW + 20, sb)
    here = zshore(x); edge = survey(x, here - 32)
    ins = upper(x) + np.clip(.4 * (dem - edge), -1.6, 1.4) * smooth(26, 70, sb)
    gp = np.where(sb < MID0 + .2, PROM - .2, np.where(sb < MID1 + .2, middle(x), ins))
    w = tiers(x); land = west * (1 - w) + gp * w
    under = WALL - .5 + (PROM - .35 - WALL + .5) * smooth(5, PW - .6, s)
    land = np.where(sb < PW + .12, np.minimum(under, land), land)
    d = -s
    gs = np.array([-1e3] + GROYNES + [1e4]); k = np.clip(np.searchsorted(gs, a.ravel()) - 1, 0, len(gs) - 2).reshape(a.shape)
    f = np.clip((a - gs[k]) / np.minimum(gs[k + 1] - gs[k], 60), 0, 1)
    heap = (f - .45) * 1.0 * smooth(0, 10, d) * (1 - smooth(50, 72, d))
    be = WALL - np.minimum(d, 38) * .115 - np.clip(d - 38, 0, 47) * .062 - np.clip(d - 85, 0, 30) * .10 - np.clip(d - 115, 0, 200) * .012
    be = be + heap + .10 * np.sin(a * .21) * smooth(6, 20, d) + .35 * np.exp(-((d - 9) / 3.5) ** 2)
    return np.where(s < 0, np.where(d < .8, np.minimum(be, WALL - .05), be), land)
def ground(x, z): return ground_cd(x, z) * VF
def gy(x, z): return float(ground(np.array([x]), np.array([z]))[0])

# the ground is a net that follows the shore: close together round the promenades and beach, wide apart out to sea
ROWS = [[1, f] for f in (1, .955, .91, .865, .82, .775, .73, .685, .64, .595, .55, .505, .46, .415, .37, .325, .28, .235, .19, .145, .10, .055, .02)] + [[0, -o] for o in (44, 41, 38, 35, 32, 29, 26.5, 24, 21.5, 19, 17.1, 16.55, 13, 9.98, 9.55, 6, 3, .6)] + [[0, o] for o in [.3] + list(range(2, 77, 2))] + [[2, round((k / 13) ** 1.6, 4)] for k in range(1, 14)]
GW, GH = 495, len(ROWS); CX = np.linspace(-HX, HX, GW); ZB = np.round(zshore(CX) * Q) / Q
def row_z(j, x=None):
    b = ZB if x is None else np.interp(x, CX, ZB); X = CX if x is None else x; k, v = ROWS[j]
    return b + v if k == 0 else b - 44 + (BACK - b + 44) * v if k == 1 else b + 76 + (FA + FB * X - b - 76) * v
gx = np.tile(CX, (GH, 1)); gz = np.stack([row_z(j) for j in range(GH)]); HF = ground(gx, gz)
def top(x, z):                 # height you would stand at
    q = coast(np.array([x]), np.array([z]))[0][0]; b = coast(np.array([x]), np.array([z]), PLAIN)[0][0]
    if q > -.1 and b < PW + .1: return PROM * VF
    if q < 0 and q > -.1: return PROM * VF
    return gy(x, z)

# ---------------------------------------------------------------- masks and paint
M = S['mask']
def mask(k):
    a = np.frombuffer(zlib.decompress(base64.b64decode(M[k])), np.uint8).reshape(M['h'], M['w']) / 255.
    p = np.pad(a, 1, mode='edge'); return (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
MK = {k: mask(k) for k in ('road', 'paving', 'lawn', 'path')}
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
def p_groyne(step):
    def f(bm, l):              # one timber groyne running out along Blender -y (seaward)
        D = GPROF[::step] if step == 1 else [GPROF[k] for k in (0, 7, 14, 20, 26)]; W_ = ['#8a7258', '#7e6850', '#947b60']
        for k, (a, b) in enumerate(zip(D, D[1:])):
            wet = float(smooth(18, 46, a)); ya, yb = crest(a), crest(b); w = .16
            q = lambda c: paint([bm.faces.new([bm.verts.new(v) for v in c[0]])], l, tuple(hexc(c[1]) * (1 - .42 * wet)))
            for m in range(3 if step == 1 else 1):
                g = (.56 if m < 2 else 2.4) if step == 1 else 3.2
                for sg in (1, -1): v = [(w * sg, -a, ya - m * .62 - g), (w * sg, -b, yb - m * .62 - g), (w * sg, -b, yb - m * .62), (w * sg, -a, ya - m * .62)]; q((v[::-1] if sg > 0 else v, W_[(k + m) % 3]))
            q(([(-w, -a, ya), (-w, -b, yb), (w, -b, yb), (w, -a, ya)], '#a68d70'))
            if step == 1: bbox(bm, l, (.3, -b, yb - .5), (.17, .17, 1.5), tuple(hexc('#6d5a47') * (1 - .4 * wet)))
        d = GPROF[-1]; bbox(bm, l, (0, -d - .4, crest(d) + .4), (.22, .22, 2.6), '#8a7a52')
    return f
proto('groyne', p_groyne(1))
def p_palm(bm, l):             # cordyline style palm for the gardens
    cone(bm, l, -.2, .16, .11, 2.7, 6, '#7d6a53', cap=False, sm=True); g = np.random.default_rng(4)
    for i in range(16):
        a = i / 16 * 6.283 + g.random() * .2; e = .2 + 1.0 * g.random(); c, s_ = math.cos(a), math.sin(a); R1, R2 = .8, 1.6
        z1 = 2.5 + math.sin(e) * .9; z2 = z1 + math.sin(e) * .5 - .55; w = .11; p = lambda r_, z, k: (c * r_ - s_ * w * k, s_ * r_ + c * w * k, z)
        for f in (([p(.05, 2.5, -1), p(.05, 2.5, 1), p(R1, z1, 1), p(R1, z1, -1)]), ([p(R1, z1, -1), p(R1, z1, 1), p(R2, z2, 0)])):
            for v in (f, f[::-1]): paint([bm.faces.new([bm.verts.new(q) for q in v])], l, '#6f8f4c')
proto('palm', p_palm)
proto('bloom', lambda bm, l: blob(bm, l, (0, 0, .12), .55, '#f4f0ea', 1, .55, .2, 9, .35))
proto('shelter', lambda bm, l: (bbox(bm, l, (0, 0, .5), (2.4, .05, .45), '#f3f1ea'), bbox(bm, l, (0, 0, 1.6), (2.4, .03, .62), '#9fc0cc'), bbox(bm, l, (0, 0, 2.35), (2.55, 1.0, .07), '#f7f5ee'), [bbox(bm, l, (x, y, 1.15), (.05, .05, 1.15), '#4f86a8') for x in (-2.35, 0, 2.35) for y in (-.9, .9)], [bbox(bm, l, (0, y, .42), (2.2, .25, .04), '#a5794f') for y in (-.5, .5)]))
proto('flint', lambda bm, l: paint([bm.faces.new([bm.verts.new(v) for v in ((-.8, 0, 0), (.8, 0, .03), (.7, 0, .27), (-.65, 0, .3))])], l, (1, 1, 1)))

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
lo('groyne', p_groyne(2))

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
        BLD.tri(*(v if n > 0 else v[::-1]), col)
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
def poly_building(p, h, col, grand=False, style=0):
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
        ln = math.hypot(b[0] - a[0], b[1] - a[1]); sea = -(b[0] - a[0]) / max(ln, .1) > .55 and (a[1] + b[1]) / 2 > -152 and not grand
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
        fill(r, wt + mh, LEAD)
    else:                      # flat roof behind a parapet, with a set back top storey where there is room
        t = offset(p, -4.2)
        if convexish(p, t) and h > 9:
            for a, b in zip(t, t[1:] + t[:1]): wall(a, b, wt, [wt + 2.7], '#e4e0d4'); windows(a, b, wt - .3, 1, 2.6, bay=3.4)
            u = offset(t, .5); fill(u, wt + 2.9, LEAD); band(t, wt + 2.5, wt + 2.9, .5, TRIM); mh = 2.9
        c = [sum(v[k] for v in p) / len(p) for k in (0, 1)]
        if inside(p, *c, 3): STAT.box((c[0], wt + mh, c[1]), 1.8, 2.0, 1.4, '#c9c8c2') if inblock(c[0], c[1], 3) else None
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
TW = None; sk = 0
for b in S['poly']:
    P = rel(b['p']); c = mean(P)
    if b['f'] & 32 or b['h'] < 4 or math.hypot(c[0] - ARENA[0], c[1] - ARENA[1]) < 12: continue       # pier, pier entrance and Bandstand are made below
    if b['h'] == 24: poly_building(P, 24., '#f6f3eb', True); continue
    sea = max(q[1] for q in P) > -152 and c[0] > -190; sk += sea
    poly_building(P, b['h'], (['#fffdf7', '#fbf5e6', '#ffffff', '#f8f0dc', '#fdfbf4'][sk % 5] if sea else random.choice(['#eadfca', '#f1ebdf', '#d9b9a0', '#e6dccb'])), False, sk % 3 if sea else 0)
for b in S['box']:
    P = rel(b['p']); c = mean(P)
    if b['f'] & 32 or math.hypot(c[0] - 100.7, c[1] + 73.6) < 4: continue
    if math.hypot(c[0] - TOWER[0], c[1] - TOWER[1]) < 5: TW = c, b['h']; continue
    sb = float(coast(np.array([c[0]]), np.array([c[1]]), PLAIN)[0][0]); h = b['h']
    if tiers(c[0]) > .5 and sb < PW + 3: h = min(h, 3.1)         # shelters on the lower promenade
    if tiers(c[0]) > .5 and sb < PW + 3:
        m = max(P); y = PROM * VF; Q4 = P if area(P) >= 0 else P[::-1]
        for a, e in zip(Q4, Q4[1:] + Q4[:1]): wall(a, e, y - .3, [y + h - .3], '#f1eee4'); windows(a, e, y, 1, h, bay=2.6)
        w = offset(Q4, .6); fill(w, y + h, '#cfd6d6'); band(Q4, y + h - .3, y + h, .6, '#4f86a8'); blocks.append((P, y + h)); continue
    box_building(P, h, random.choice(WALLS) if R() < .82 else random.choice(['#c99a80', '#d2ab90']))

# the Wish Tower: a round Martello tower, about 13.4 m across, walls leaning in, gun platform on top
(tx, tz), th = TW; ty = top(tx, tz); th *= 1.35; seg = 40
TOW = Mesh(); prof = [(7.6, -1.2), (6.75, 0), (6.6, 1.2), (6.25, th * .62), (6.05, th - .9), (6.25, th - .85), (6.25, th - .55), (6.0, th - .5), (5.95, th), (4.7, th + .02), (4.65, th - 1.1), (0, th - 1.1)]
cols = ['#8f887a', '#a49a87', '#bdb19a', '#c6baa2', '#b0a58f', '#d3c9b4', '#d3c9b4', '#c6baa2', '#d8cfbb', '#8b8478', '#a79e8d']
for (r0, y0), (r1, y1), c in zip(prof, prof[1:], cols):
    for i in range(seg):
        a, b = i / seg * 6.28319, (i + 1) / seg * 6.28319; q = lambda t, r, y: (tx + math.cos(t) * r, ty + y, tz + math.sin(t) * r)
        nn = None
        TOW.f.append(([q(b, r0, y0), q(a, r0, y0), q(a, r1, y1), q(b, r1, y1)] if r1 > .01 else [q(b, r0, y0), q(a, r0, y0), q(a, 0, y1)], c, None if r1 < 5 else (tx, tz)))
for ang, y in ((1.2, 3.4), (2.6, 3.4), (4.2, 3.4), (5.6, 3.4)): put('window', tx + math.cos(ang) * 6.42, tz + math.sin(ang) * 6.42, math.atan2(math.cos(ang), math.sin(ang)), .8, y=ty + y, sy=1.3, sz=1)
ox, oz = math.sin(.35), math.cos(.35)
TOW.box((tx + ox * 6.5, ty, tz + oz * 6.5), 1.1, 2.7, .5, '#d3c9b4', .35); TOW.box((tx + ox * 6.9, ty, tz + oz * 6.9), .65, 2.1, .14, '#5a4636', .35)
STAT.f += TOW.f; blocks.append(([(tx + math.cos(a) * 6.3, tz + math.sin(a) * 6.3) for a in np.linspace(0, 6.28, 13)[:-1]], ty + th))

# ---------------------------------------------------------------- lower promenade, sea wall, railings, steps, groynes
sA, sB = s_at_x(-HX), s_at_x(HX)
def pt(s, d): p, n = at_coast(s); return (p[0] + n[0] * d, p[1] + n[1] * d)
SLAB = Mesh(); CO = Mesh(); yp = PROM * VF; yw = (WALL - 1.4) * VF
ss = [sA - 8]
while ss[-1] < sB + 8: ss.append(ss[-1] + (2.6 if 574 - UC < at_coast(ss[-1])[0][0] < 644 - UC else 5.2))
strip = lambda M, a, b, pr, cc: [M.quad(*[(p[0], y, p[1]) for p, y in ((pt(a, d0), y0), (pt(b, d0), y0), (pt(b, d1), y1), (pt(a, d1), y1))], c) for (d0, y0), (d1, y1), c in zip(pr, pr[1:], cc)]
for a, b in zip(ss, ss[1:]):
    x = at_coast((a + b) / 2)[0][0] + UC; bulge = 578 < x < 640
    strip(SLAB, a, b, [(.45, yp), (4.9, yp), (6. if bulge else PW, yp)], ['#ffffff'] * 2)
    strip(CO, a, b, [(0, yw), (0, yp - .22), (-.14, yp - .2), (-.14, yp + .08), (-.06, yp + .16), (.42, yp + .16), (.5, yp - .02)], ['#b9b1a2', '#8f887c', '#ddd6c8', '#e8e2d6', '#ddd6c8', '#cfc8ba'])
    if x < 215: strip(CO, a, b, [(PW, yp - .1), (PW, yp + .55), (PW + .4, yp + .55), (PW + .4, yp - .6)], ['#c9c0af', '#ddd6c8', '#b9b1a2'])
# Grand Parade: walls up to the middle and upper promenades
DECK = 11.9 * VF; PIERX = (977.7 - UC, 997. - UC)
xs = list(np.arange(300, 1130, 6.) - UC)
for x0, x1 in zip(xs, xs[1:]):
    x1 = min(x1, HX); m = (x0 + x1) / 2
    for off, lo_, hi_, skip in ((MID0, lambda x: PROM, middle, ARENA[0] - 31.5 < m < ARENA[0] + 31.5), (MID1, middle, upper, False)):
        if skip or (off == MID1 and PIERX[0] - 1 < m < PIERX[1] + 1): continue
        w0, w1 = float(tiers(x0)), float(tiers(x1))
        if w0 < .3: continue
        y0, y1, h0, h1 = [float(v) * VF for v in (lo_(x0), lo_(x1), hi_(x0), hi_(x1))]; z0, z1 = float(zshore(x0)) - off, float(zshore(x1)) - off
        F = [(0, y0 - .4, y1 - .4), (0, h0 + .05, h1 + .05), (.12, h0 + .05, h1 + .05), (.12, h0 + .22, h1 + .22), (0, h0 + .22, h1 + .22), (0, h0 + 1.0, h1 + 1.0), (-.5, h0 + 1.0, h1 + 1.0), (-.5, h0 - .5, h1 - .5)]
        for (d0, a0, a1), (d1, b0, b1), c in zip(F, F[1:], ['#d3cab9', '#b9b1a2', '#efeadf', '#efeadf', '#e2dccf', '#f1ede3', '#cfc7b8']): CO.quad((x0, a0, z0 + d0), (x1, a1, z1 + d0), (x1, b1, z1 + d1), (x0, b0, z0 + d1), c)
STEPS = [s_at_x(x - UC) for x in (-53, 6, 63, 121, 178, 226, 280, 330, 384, 440, 496, 690, 746, 802, 858, 912, 1015, 1066)]
gap = lambda s: any(abs(s - q) < 2.2 for q in STEPS)
s = sA + .5
while s < sB - 2.2:            # promenade railings in 4.2 m lengths
    cv = 574 - UC < at_coast(s)[0][0] < 644 - UC; l = 2.8 if cv else 4.2; q = s + l / 2
    if any(abs(q - k) < l / 2 + 1.7 for k in STEPS): s += .6; continue
    p, n = pt(q, .2), at_coast(q)[1]; put('railing', p[0], p[1], math.atan2(n[0], n[1]), l / 4.2, y=yp + .12, sy=1, sz=1); s += l
for s in STEPS:                # steps down to the shingle
    p, n = at_coast(s); ang = math.atan2(-n[0], -n[1])
    for i in range(9):
        y = yp + .1 - i * .32; c = (p[0] - n[0] * (.35 + i * .55), y - 2.6, p[1] - n[1] * (.35 + i * .55)); CO.box(c, 1.9, 2.6, .3, '#cdc5b6', ang, topcol='#e0d9cb')
    for sd in (-1, 1):
        t = (n[1], -n[0]); c = lambda d, y: (p[0] - n[0] * d + t[0] * sd * 2.0, y, p[1] - n[1] * d + t[1] * sd * 2.0)
        for d in (.2, 2.6, 5.0): put('railpost', c(d, 0)[0], c(d, 0)[2], ang, 1, y=yp + .1 - d * .58)
        a, b = c(.1, yp + 1.2), c(5.1, yp + 1.2 - 5 * .58); w = [k * .04 for k in t]
        for g in (1, -1): q = [(a[0] + w[0] * g, a[1], a[2] + w[1] * g), (b[0] + w[0] * g, b[1], b[2] + w[1] * g), (b[0] + w[0] * g, b[1] + .08, b[2] + w[1] * g), (a[0] + w[0] * g, a[1] + .08, a[2] + w[1] * g)]; CO.f += [(q, '#eef3f2', None), (q[::-1], '#eef3f2', None)]
    x = p[0]
    if tiers(x) > .9:          # matching flights up between the promenades
        for off, l0, l1 in ((MID0, PROM, float(middle(x))), (MID1, float(middle(x)), float(upper(x)))):
            n_ = max(3, round((l1 - l0) * VF / .32)); z = float(zshore(x)) - off
            for i in range(n_): y = l1 * VF - i * (l1 - l0) * VF / n_; CO.box((x + 9, y - 1.6, z + .3 + i * .42), 1.6, 1.6, .22, '#d6cebf', 0, topcol='#e6e0d3')
for s in GROYNES:              # timber groynes, one shape repeated
    p, n = at_coast(s); e = (p[0] - n[0] * 77, p[1] - n[1] * 77)
    if inblock(*e, 2) and inblock(p[0], p[1], 1): put('groyne', p[0], p[1], math.atan2(-n[0], -n[1]), 1, y=WALL * VF)
STAT.f += clipped(CO.f); SLAB.f = clipped(SLAB.f)

# ---------------------------------------------------------------- the Bandstand: round stage with its blue dome, in a horseshoe of terraces
WHITE, CREAM, BLUE, GOLD = '#f8f5ec', '#efe9da', '#4f86a8', '#d3a94f'
ax, az = ARENA
def hs(phi, rx, rz): return (ax + rx * math.cos(phi), az - rz * math.sin(phi) * (1 if math.sin(phi) > 0 else 1.55))
def ring(rx0, rz0, y0, rx1, rz1, y1, col, a0=-.42, a1=math.pi + .42, n=36):      # band between two curves of the horseshoe
    for i in range(n):
        a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; p, q, r, t = hs(a, rx0, rz0), hs(b, rx0, rz0), hs(b, rx1, rz1), hs(a, rx1, rz1)
        STAT.quad((t[0], y1, t[1]), (r[0], y1, r[1]), (q[0], y0, q[1]), (p[0], y0, p[1]), col)     # faces the stage, or up
def flip(M, k): M.f[k:] = [(f[0][::-1], *f[1:]) for f in M.f[k:]]
fl_ = [hs(i / 48 * 2 * math.pi, 30, 13.4) for i in range(48)]
for i in range(48):            # arena floor
    a, b = fl_[i], fl_[(i + 1) % 48]; STAT.f.append(([(a[0], yp + .06, a[1]), (b[0], yp + .06, b[1]), (ax, yp + .06, az)], '#d9cfbf', None))
for k in range(6):             # seats rising in steps
    rx, rz, y = 16.5 + 1.75 * k, 6.6 + .85 * k, yp + .05 + .5 * k
    ring(rx, rz, y, rx, rz, y + .5, '#cfc6b5'); ring(rx, rz, y + .5, rx + 1.75, rz + .85, y + .5, '#e3dccd')
ytop = float(upper(ax)) * VF
ring(27, 11.7, yp, 27, 11.7, ytop - .6, CREAM)                                    # back wall under the balcony
ring(24.4, 10.4, ytop - .7, 24.4, 10.4, ytop + .05, WHITE); ring(24.4, 10.4, ytop + .05, 30.6, 13.7, ytop + .05, '#ded5c4')
k0 = len(STAT.f); ring(24.4, 10.4, ytop - .7, 30.6, 13.7, ytop - .7, '#d8d2c5'); flip(STAT, k0)
k0 = len(STAT.f); ring(30.6, 13.7, yp - .5, 30.6, 13.7, ytop + 1.05, CREAM); ring(30.75, 13.8, ytop + .8, 30.75, 13.8, ytop + 1.05, WHITE); flip(STAT, k0)
ring(30.1, 13.4, ytop + 1.05, 30.6, 13.7, ytop + 1.05, WHITE); ring(30.1, 13.4, ytop, 30.1, 13.4, ytop + 1.05, CREAM)
for sg in (-.42, math.pi + .42):                                                  # close the two ends
    P = [hs(sg, 24.4, 10.4), hs(sg, 30.6, 13.7)]; f = [(P[0][0], yp - .3, P[0][1]), (P[1][0], yp - .3, P[1][1]), (P[1][0], ytop + 1.05, P[1][1]), (P[0][0], ytop + 1.05, P[0][1])]; STAT.f += [(f, CREAM, None), (f[::-1], CREAM, None)]
for i in range(25):            # columns, balcony rail, arches on the outside
    a = -.40 + (math.pi + .80) * i / 24; p = hs(a, 24.7, 10.6); put('railpost', p[0], p[1], 0, 3.2, y=yp + 2.4, sy=(ytop - yp - 2.9) / 1.2, sz=3.2)
n_ = 20
for i in range(n_):
    a, b = -.42 + (math.pi + .84) * i / n_, -.42 + (math.pi + .84) * (i + 1) / n_; p, q = hs(a, 24.5, 10.5), hs(b, 24.5, 10.5); l = math.hypot(q[0] - p[0], q[1] - p[1])
    put('railing', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -math.atan2(q[1] - p[1], q[0] - p[0]), l / 4.2, y=ytop + .05, sy=1, sz=1)
for i in range(30):            # arches and piers round the outside
    a = -.36 + (math.pi + .72) * i / 29; p = hs(a, 30.75, 13.8); q = hs(a + .01, 30.75, 13.8); an = math.atan2(-(p[1] - q[1]), (p[0] - q[0])) ; land = max(yp, top(p[0] + math.sin(an) * 1.0, p[1] + math.cos(an) * 1.0))
    if ytop - land > 1.9: put('arch', p[0] + math.sin(an) * .05, p[1] + math.cos(an) * .05, an, 1.7, y=land + .35, sy=max(.9, ytop - land - 1.2), sz=1)
sx, sz = 100.7, -73.6          # the stage
k0 = len(STAT.f)
for i in range(26):            # low curved screen either side of the stage, on the sea side
    a, b = math.pi + .42 + (math.pi - .84) * i / 26, math.pi + .42 + (math.pi - .84) * (i + 1) / 26; p, q = hs(a, 29.4, 11.8), hs(b, 29.4, 11.8); m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    if math.hypot(m[0] - sx, m[1] - sz) < 7.2: continue
    for w, sg in ((0, 1), (-.5, -1)):
        c = [hs(a, 29.4 + w, 11.8 + w), hs(b, 29.4 + w, 11.8 + w)]; f = [(c[0][0], yp - .2, c[0][1]), (c[1][0], yp - .2, c[1][1]), (c[1][0], yp + 3.6, c[1][1]), (c[0][0], yp + 3.6, c[0][1])]; STAT.quad(*(f if sg > 0 else f[::-1]), WHITE)
    c = [hs(a, 29.6, 12), hs(b, 29.6, 12), hs(b, 28.7, 11.1), hs(a, 28.7, 11.1)]; f = [(v[0], yp + 3.62, v[1]) for v in c]; STAT.quad(*f, '#e9e4d8'); STAT.quad(*f[::-1], '#e9e4d8')
    put('arch', m[0], m[1], math.atan2(m[0] - ax, m[1] - az), 1.5, y=yp + .9, sy=1.6, sz=1)
lathe(STAT, sx, sz, yp, [(7.6, 0), (7.6, .5), (7.0, .5), (7.0, 1.1), (0, 1.1)], ['#d9d1c1', '#e6dfd1', '#d9d1c1', '#b98f68'], 28, False)
lathe(STAT, sx, sz, yp, [(6.35, 1.1), (6.35, 6.4)], [WHITE], 18, True, -.25, math.pi + .25)                  # half round back wall to the sea
k0 = len(STAT.f); lathe(STAT, sx, sz, yp, [(6.0, 1.1), (6.0, 6.4)], ['#c9dbe2'], 18, False, -.25, math.pi + .25); flip(STAT, k0)
for i in range(7): t = math.pi * (i + .5) / 7; put('arch', sx + math.cos(t) * 6.4, sz + math.sin(t) * 6.4, math.atan2(math.cos(t), math.sin(t)), 1.5, y=yp + 2.0, sy=2.6, sz=1)
for i in range(10): t = i / 10 * 6.2832 + .1; put('railpost', sx + math.cos(t) * 6.6, sz + math.sin(t) * 6.6, 0, 3.6, y=yp + 1.0, sy=4.6, sz=3.6)
k0 = len(STAT.f); lathe(STAT, sx, sz, yp, [(0, 6.35), (7.3, 6.35)], ['#dfe6e6'], 28, False)
lathe(STAT, sx, sz, yp, [(7.0, 6.2), (7.3, 6.3), (7.3, 7.1), (7.7, 7.15), (7.7, 7.55), (7.1, 7.6), (7.1, 8.1)], [WHITE, WHITE, TRIM, TRIM, TRIM, '#dfe6e6'], 28)
DB = ['#2f78a6', '#3b87b5']; P = [(7.0, 8.1)] + [(7.0 * math.cos(t), 8.1 + 5.0 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 9)[1:-1]] + [(.55, 13.05)]
lathe(STAT, sx, sz, yp, P, [DB] * (len(P) - 1), 28)
lathe(STAT, sx, sz, yp, [(.75, 12.9), (.75, 13.6), (.95, 13.7), (.5, 14.3), (.12, 14.5), (.1, 16.2), (0, 16.3)], [WHITE, WHITE, DB[0], DB[0], WHITE, WHITE], 10)
for row in range(5):           # deckchairs in front of the stage and on the steps
    for i in range(17): put('deck', ax + (i - 8) * 1.35, az - 4.6 + row * 1.75, 0, 1.1, tuple(hexc('#3f7fb0' if (i + row) % 5 else '#f0ede4')), y=yp + .06)
SEATS = []
for k in range(1, 6):
    rx, rz = 16.5 + 1.75 * k - .9, 6.6 + .85 * k - .45
    for i in range(26): a = .12 + (math.pi - .24) * (i + .5) / 26; p = hs(a, rx, rz); SEATS.append((p[0], p[1], yp + .05 + .5 * k)); 
blocks.append(([(ax + 31 * math.cos(t), az + 13.7 * math.sin(t) * (1.4 if math.sin(t) > 0 else 1)) for t in np.linspace(0, 6.2832, 25)[:-1]], yp + 2))
blocks.append(([(sx + 7 * math.cos(t), sz + 7 * math.sin(t)) for t in np.linspace(0, 6.2832, 13)[:-1]], yp + 13))

# ---------------------------------------------------------------- Eastbourne Pier, on its real outline
PO = rel(S['pier']); PX = 982. - UC; Zs = lambda n: n - NC
if area(PO) < 0: PO = PO[::-1]
def width(z):                  # deck edges at a given distance out
    X_ = sorted(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) for a, b in zip(PO, PO[1:] + PO[:1]) if (a[1] > z) != (b[1] > z)); return (X_[0], X_[-1]) if X_ else None
def deck_edge(a, b, y=DECK):
    for (y0, y1, o0, o1, c) in ((y - 1.1, y - .32, 0, 0, '#5f7076'), (y - .32, y - .32, 0, .16, '#c9d2d2'), (y - .32, y + .04, .16, .16, '#f3f3ec'), (y + .04, y + .04, .16, -.1, '#e6e4da')):
        l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; ox, oz = (b[1] - a[1]) / l, -(b[0] - a[0]) / l
        STAT.quad((b[0] + ox * o0, y0, b[1] + oz * o0), (a[0] + ox * o0, y0, a[1] + oz * o0), (a[0] + ox * o1, y1, a[1] + oz * o1), (b[0] + ox * o1, y1, b[1] + oz * o1), c)
def plate(P, y, col, up=True):
    for t in tessellate_polygon([[Vector((q[0], q[1], 0)) for q in P]]):
        v = [(P[i][0], y, P[i][1]) for i in t]; n = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]); STAT.tri(*(v if (n > 0) == up else v[::-1]), col)
plate(PO, DECK, '#b79f80'); plate(PO, DECK - 1.1, '#4a5559', False)
for a, b in zip(PO, PO[1:] + PO[:1]):
    if (a[1] + b[1]) / 2 > Zs(-243.5): deck_edge(a, b)
zr = float(zshore(PX)) - MID1 - .8; R4 = [(PIERX[0], Zs(-243)), (PIERX[0], zr), (PIERX[1], zr), (PIERX[1], Zs(-243))]; plate(R4, DECK - .02, '#cfc6b6'); plate(R4, DECK - .6, '#8f897d', False)     # approach from the upper promenade
for a, b in ((R4[1], R4[0]), (R4[3], R4[2])): STAT.f += [(f, '#e6e0d3', None) for f in ([(a[0], DECK - .7, a[1]), (b[0], DECK - .7, b[1]), (b[0], DECK + 1., b[1]), (a[0], DECK + 1., a[1])], [(a[0], DECK + 1., a[1]), (b[0], DECK + 1., b[1]), (b[0], DECK - .7, b[1]), (a[0], DECK - .7, a[1])])]
bents = list(np.arange(Zs(-228), Zs(39), 8.6)); prev = None
for z in bents:                # iron columns in rows, tied together with crossed bracing
    w = width(z)
    if not w: continue
    x0, x1 = w[0] + .9, w[1] - .9; n = max(2, round((x1 - x0) / 6.2)); cols_ = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; tp = DECK - 1.0; bot = [gy(x, z) - 1.2 for x in cols_]
    for x, b in zip(cols_, bot): put('leg', x, z, 0, 1, y=b, sy=(tp - b) / 10, sz=1)
    STAT.box(((x0 + x1) / 2, tp - .25, z), (x1 - x0) / 2 + .6, .6, .2, '#56666b', 0, bottom=True)
    for i in range(n):
        b = max(bot[i], bot[i + 1]) + 1.2
        if tp - b > 4: put('brace', (cols_[i] + cols_[i + 1]) / 2, z, 0, (cols_[i + 1] - cols_[i]) / 6, y=b, sy=(tp - b) / 10, sz=1)
    if prev:
        for x, xp in ((cols_[0], prev[1][0]), (cols_[-1], prev[1][-1])) + (((cols_[n // 2], prev[1][len(prev[1]) // 2]),) if n > 2 else ()):
            b = max(gy(x, z), gy(xp, prev[0])); l = math.hypot(x - xp, z - prev[0])
            if tp - b > 4 and l < 14: put('brace', (x + xp) / 2, (z + prev[0]) / 2, math.atan2(-(z - prev[0]), x - xp), l / 6, y=b, sy=(tp - b) / 10, sz=1)
    prev = (z, cols_)
per = 0.
for a, b in zip(PO, PO[1:] + PO[:1]):      # railings and lamps round the deck
    l = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(l / 4.2)) if l > 1.2 else 0
    for i in range(n):
        t = (i + .5) / n; x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
        if z < Zs(-218): continue
        put('railing', x, z, -math.atan2(b[1] - a[1], b[0] - a[0]), l / n / 4.2, y=DECK + .04, sy=1, sz=1); per += l / n
        if per > 16: per = 0; d = 1 / l; put('lamp', x - (b[1] - a[1]) * d * .5, z + (b[0] - a[0]) * d * .5, -math.atan2(b[1] - a[1], b[0] - a[0]), 1.05, y=DECK)
def hall(n0, n1, u0, u1, h, roof, col=WHITE, trim=BLUE, over=.55, win='arch', wy=1.0, wh=None, pitch=3.0, ridge=None, y=DECK):     # white pier building with a hipped roof
    x0, x1, z0, z1 = u0 - UC, u1 - UC, Zs(n0), Zs(n1); C = [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]; C = C if area(C) >= 0 else C[::-1]
    for a, b in zip(C, C[1:] + C[:1]):
        l = math.hypot(b[0] - a[0], b[1] - a[1]); dx, dz = (b[0] - a[0]) / l, (b[1] - a[1]) / l; mid = ((a[0] + b[0]) / 2, y + h / 2, (a[1] + b[1]) / 2)
        for (p0, p1, c, o) in ((0, .75, trim, .05), (.75, h - .5, col, 0), (h - .5, h, trim, .08)): STAT.quad((b[0] + dz * o, y + p0, b[1] - dx * o), (a[0] + dz * o, y + p0, a[1] - dx * o), (a[0] + dz * o, y + p1, a[1] - dx * o), (b[0] + dz * o, y + p1, b[1] - dx * o), c)
        n = max(1, int(l / pitch)); w = min(1.9, l / n * .62)
        for i in range(n): t = (i + .5) * l / n; put(win, a[0] + dx * t + dz * .05, a[1] + dz * t - dx * .05, math.atan2(dz, -dx), w, y=y + wy, sy=(wh or h - 2.7), sz=1)
        for i in range(n + 1): t = min(l - .15, max(.15, i * l / n)); STAT.box((a[0] + dx * t + dz * .04, y + .7, a[1] + dz * t - dx * .04), .16, (h - 1.1) / 2, .10, '#ffffff', math.atan2(dz, -dx))
    O = offset(C, over); hw = min(x1 - x0, z1 - z0) / 2 + over; rh = roof; yy = y + h
    for a, b in zip(O, O[1:] + O[:1]): STAT.quad((b[0], yy - .1, b[1]), (a[0], yy - .1, a[1]), (a[0], yy + .16, a[1]), (b[0], yy + .16, b[1]), '#ffffff')
    fr = .72; I = offset(O, -hw * fr)                 # hipped sides up to a flat lead top
    for i in range(4): a, b, c, d = O[i], O[(i + 1) % 4], I[(i + 1) % 4], I[i]; STAT.quad((b[0], yy + .16, b[1]), (a[0], yy + .16, a[1]), (d[0], yy + rh, d[1]), (c[0], yy + rh, c[1]), '#7f95a1')
    plate(I, yy + rh, '#93a5ae'); blocks.append((C, yy + rh)); return yy + rh
def turret(u, n, rad, h, dcol=GOLD, y=DECK, seg=8, dh=None):       # small round tower with a dome
    lathe(STAT, u - UC, Zs(n), y, [(rad, 0), (rad, .75), (rad, h - .5), (rad * 1.18, h - .5), (rad * 1.18, h)], [BLUE, WHITE, TRIM, TRIM], seg, False)
    for k in range(seg): t = (k + .5) / seg * 6.2832; put('arch', u - UC + math.cos(t) * rad * (math.cos(math.pi / seg) + .012), Zs(n) + math.sin(t) * rad * (math.cos(math.pi / seg) + .012), math.atan2(math.cos(t), math.sin(t)), rad * .5, y=y + 1.1, sy=max(1., h - 3.0), sz=1)
    dome(STAT, u - UC, Zs(n), y + h, rad * 1.08, dh or rad * 1.15, dcol, 16)
    blocks.append(([(u - UC + rad * math.cos(t), Zs(n) + rad * math.sin(t)) for t in np.linspace(0, 6.2832, 9)[:-1]], y + h + rad))
# entrance, on its real footprint: a pavilion each side of the way in, with corner domes
hall(-241, -223, 978.6, 984.6, 4.2, 1.5, wh=1.9); hall(-241, -223, 990.6, 996.4, 4.2, 1.5, wh=1.9)
for u in (979.6, 995.4): turret(u, -242.2, 2.3, 5.6); turret(u, -222.4, 1.8, 5.0)
STAT.box((987.6 - UC, DECK + 4.6, Zs(-241.5)), 4.2, .75, .35, BLUE, 0, bottom=True); STAT.box((987.6 - UC, DECK + 6.1, Zs(-241.5)), 4.5, .14, .5, '#ffffff', 0, bottom=True)
# the rows of buildings on the neck
hall(-127.6, -119.8, 980.6, 986.2, 4.4, 1.6, wh=2.0); turret(983.4, -123.6, 1.2, 1.2, y=DECK + 5.6)
hall(-119.2, -96.6, 975.0, 981.4, 4.4, 1.7, wh=2.0)
t = hall(-92.4, -69.1, 976.2, 987.2, 6.4, 2.4, wh=3.4); lathe(STAT, 981.7 - UC, Zs(-80.7), t - .2, [(2.9, 0), (2.9, 1.9), (3.2, 1.9), (3.2, 2.2)], [WHITE, TRIM, TRIM], 12, False); dome(STAT, 981.7 - UC, Zs(-80.7), t + 2.0, 3.0, 2.7, GOLD, 18)
for n in (-92.2, -69.3):
    for u in (976.6, 986.8): turret(u, n, 1.25, 7.2)
turret(981.3, -54.4, 5.3, 5.6, seg=12, dh=4.6)                                   # the round kiosk with its big dome
for n, u in ((-115, 990.6), (-109, 990.5), (-103, 990.4), (-98.2, 990.3), (-45, 983.4), (-38.5, 983.3), (-64.8, 990.4)): put('shelter', u - UC, Zs(n), math.pi / 2, 1.05, y=DECK)
# the pavilion at the sea end
t = hall(-19.5, 27.5, 967.2, 991.6, 7.6, 3.6, wh=4.4, pitch=3.4, over=.8); BIG = (979.4, 1.5)
hall(-26.6, -19.4, 974., 986.4, 5.6, 1.6, wh=2.8)
lathe(STAT, BIG[0] - UC, Zs(BIG[1]), t - .3, [(7.0, 0), (7.0, 2.6), (7.5, 2.6), (7.5, 3.1)], [WHITE, TRIM, TRIM], 20, False)
for k in range(20): a = (k + .5) / 20 * 6.2832; put('arch', BIG[0] - UC + math.cos(a) * 6.95, Zs(BIG[1]) + math.sin(a) * 6.95, math.atan2(math.cos(a), math.sin(a)), 1.2, y=t + .25, sy=1.4, sz=1)
dome(STAT, BIG[0] - UC, Zs(BIG[1]), t + 2.8, 7.1, 6.0, GOLD, 28)
lathe(STAT, BIG[0] - UC, Zs(BIG[1]), t + 8.5, [(1.3, 0), (1.3, 1.6), (1.6, 1.6), (1.2, 2.2), (0, 3.6)], [WHITE, TRIM, GOLD, GOLD], 10)
for u, n in ((968., -18.6), (990.8, -18.6), (968., 26.7), (990.8, 26.7)): turret(u, n, 2.1, 9.4)
turret(979.4, 28.4, 3.3, 10.6, seg=10, dh=3.4)                                   # camera obscura tower at the end
for u, n, h in ((979.4, 28.4, 17.5), (968., -18.6, 13.2), (990.8, -18.6, 13.2)): STAT.box((u - UC, DECK + h - 3, Zs(n)), .06, 2.8, .06, '#ffffff'); STAT.f += [(f, '#d9605a', None) for f in ([(u - UC, DECK + h + 1.3, Zs(n)), (u - UC + 2.0, DECK + h + 1.2, Zs(n) + .3), (u - UC + 2.0, DECK + h + 2.3, Zs(n) + .3), (u - UC, DECK + h + 2.4, Zs(n))],)] + [(f, '#d9605a', None) for f in ([(u - UC, DECK + h + 2.4, Zs(n)), (u - UC + 2.0, DECK + h + 2.3, Zs(n) + .3), (u - UC + 2.0, DECK + h + 1.2, Zs(n) + .3), (u - UC, DECK + h + 1.3, Zs(n))],)]
for n in np.arange(-206, -128, 9.):       # benches down the open deck
    for u in (984.4, 987.4): put('bench', u - UC, Zs(n), math.pi / 2 * (1 if u < 985 else -1), 1.15, y=DECK)
PIERPEOPLE = []
for k in range(4000):
    if len(PIERPEOPLE) > 210: break
    z = Zs(-243 + R() * 284); w = width(z)
    if not w: continue
    x = w[0] + .8 + R() * (w[1] - w[0] - 1.6)
    if not any(h > DECK + 1 and inside(p, x, z, .5) for p, h in blocks[-60:]): PIERPEOPLE.append((x, z))
DECKPOLY = PO

# ---------------------------------------------------------------- show dressing at the places on the organiser's map
def wang(t):                   # source headings are in east/south axes, turn them into block axes
    vx, vz = math.sin(t), math.cos(t); return math.atan2(vx * U[0] + vz * U[1], vx * N[0] + vz * N[1])
def marquee(x, z, ang, w, d):
    y = top(x, z) - .1; ca, sa = math.cos(ang), math.sin(ang); hw, hd = w / 2, d / 2; P = lambda a, b, c: (x + a * ca + c * sa, y + b, z - a * sa + c * ca); n = max(1, round(w / 5.2)); e, r = 2.9, 2.9 + d * .24
    for i in range(n):
        a, b = -hw + w * i / n, -hw + w * (i + 1) / n
        for sg in (1, -1):
            q = [P(a, -1, hd * sg), P(b, -1, hd * sg), P(b, e, hd * sg), P(a, e, hd * sg)]; STAT.quad(*(q if sg > 0 else q[::-1]), '#eeece4')
            m = (a + b) / 2; g = (b - a) * .33; q = [P(m - g, .5, (hd + .03) * sg), P(m + g, .5, (hd + .03) * sg), P(m + g, 2.3, (hd + .03) * sg), P(m - g, 2.3, (hd + .03) * sg)]; STAT.quad(*(q if sg > 0 else q[::-1]), '#9fb0b8')
            q = [P(a, e - .1, (hd + .3) * sg), P(b, e - .1, (hd + .3) * sg), P(b, (e + r) / 2 - .12, hd * .5 * sg), P(a, (e + r) / 2 - .12, hd * .5 * sg)]; STAT.quad(*(q if sg > 0 else q[::-1]), '#fbfaf5' if i % 2 else '#f3f2ec')
            q = [P(a, (e + r) / 2 - .12, hd * .5 * sg), P(b, (e + r) / 2 - .12, hd * .5 * sg), P(b, r, 0), P(a, r, 0)]; STAT.quad(*(q if sg > 0 else q[::-1]), '#fbfaf5' if i % 2 else '#f3f2ec')
    for sg in (1, -1):
        q = [P(hw * sg, -1, hd), P(hw * sg, -1, -hd), P(hw * sg, e, -hd), P(hw * sg, (e + r) / 2 - .12, -hd * .5), P(hw * sg, r, 0), P(hw * sg, (e + r) / 2 - .12, hd * .5), P(hw * sg, e, hd)]; STAT.poly(q if sg > 0 else q[::-1], '#eeece4')
    blocks.append(([P(-hw, 0, -hd)[::2], P(hw, 0, -hd)[::2], P(hw, 0, hd)[::2], P(-hw, 0, hd)[::2]], y + r))
def pagoda(x, z, ang, w, d, col):
    y = top(x, z) - .1; ca, sa = math.cos(ang), math.sin(ang); P = lambda a, b, c: (x + a * ca + c * sa, y + b, z - a * sa + c * ca); hw, hd = w / 2, d / 2
    C = [(-hw, hd), (hw, hd), (hw, -hd), (-hw, -hd)]
    for i in range(4):
        a, b = C[i], C[(i + 1) % 4]; STAT.quad(P(a[0], -1, a[1]), P(b[0], -1, b[1]), P(b[0], 2.5, b[1]), P(a[0], 2.5, a[1]), '#f3f1ea')
        k = [1.08, .5, .18, .03]; h = [2.4, 3.2, 4.2, 5.1]
        for j in range(3): STAT.quad(P(a[0] * k[j], h[j], a[1] * k[j]), P(b[0] * k[j], h[j], b[1] * k[j]), P(b[0] * k[j + 1], h[j + 1], b[1] * k[j + 1]), P(a[0] * k[j + 1], h[j + 1], a[1] * k[j + 1]), col if j == 0 else '#fbfaf5')
        STAT.quad(P(a[0] * 1.08, 2.05, a[1] * 1.08), P(b[0] * 1.08, 2.05, b[1] * 1.08), P(b[0] * 1.08, 2.4, b[1] * 1.08), P(a[0] * 1.08, 2.4, a[1] * 1.08), '#fbfaf5')
for u, n, t, w, d, c in S['tent']:
    if w > 15:
        if abs(u - UC) < HX - 14: marquee(u - UC, n - NC, wang(t), w, d)
    else: pagoda(u - UC, n - NC, wang(t), min(w, 6), min(d, 5), {'#32B4AF': '#7cc5c0', '#24507a': '#5f83a3'}.get(c, '#f3f1ea'))
STRIPE = ['#d9605a', '#3f8fa8', '#e0b04a', '#5aa58f', '#d98a6a', '#6b83b5']
used = []
for i, (u, n, t, w) in enumerate(S['stall']): x, z = u - UC, n - NC; put('stall', x, z, wang(t), w / 4.8, tuple(hexc(STRIPE[i % 6])), sy=1, sz=1, y=top(x, z) - .1); used.append((x, z))
def free(x, z, m=1.5): return inblock(x, z, 2) and all(math.hypot(x - a, z - b) > m + 2.4 for a, b in used if abs(x - a) < 6) and not any(inside(p, x, z, m) for p, _ in blocks)
# trees from the map data, then planting in the garden square and along the bank as set dressing
trees = []
def tree(x, z, s):
    if free(x, z, 2) and all(math.hypot(x - a, z - b) > 5 for a, b in trees): trees.append((x, z)); g = R(); put('tree' if R() < .5 else 'tree2', x, z, R() * 6.28, s, (.85 + .3 * g, .9 + .2 * g, .85 + .1 * g), y=top(x, z) - .1, sy=s * (.9 + .25 * R()))
for u, n, k, s in S['tree']: tree(u - UC, n - NC, .75 + s * .5)
k = 0; n0 = len(trees)
while k < 900 and len(trees) < n0 + 24:
    k += 1; x, z = 162 - UC + R() * 78, BACK + 2 + R() * 90
    if is_('lawn', x, z) and not is_('path', x, z) and not is_('road', x, z): tree(x, z, .75 + R() * .45)
s = sA + 4
while s < s_at_x(137 - UC):    # tamarisk and shrubs on the bank below the lawns
    for d in (PW + 2.6, PW + 4.8, PW + 6.8):
        if R() < .74:
            x, z = pt(s + R() * 2, d + (R() - .5) * 1.4); g = R()
            if free(x, z, .5) and not is_('path', x, z) and not is_('road', x, z): put('shrub', x, z, R() * 6.28, .75 + R() * .7, (.85 + .45 * g, .95 + .2 * g, .8 + .25 * g), sy=.7 + R() * .5)
    s += 2.9
# Grand Parade: flower borders on the upper wall, and the beds and palms of the Carpet Gardens by the pier
FLOWER = ['#d8483f', '#f0c23c', '#c65a9a', '#f4f1ea', '#8a62a8', '#ef8a3c']
x = 648.
while x < 1120:
    zz = float(zshore(x - UC)) - MID1 - 1.3
    if not (968 < x < 1006) and free(x - UC, zz, .2) and not is_('road', x - UC, zz): put('shrub' if R() < .22 else 'bloom', x - UC, zz + (R() - .5) * .5, R() * 6.28, .55 if R() < .3 else 1.15, tuple(hexc(FLOWER[int(x / 7) % 6])) if R() < .85 else (.4, .6, .3), sy=.6)
    x += 1.25
BEDS = [856. + 13.2 * k for k in range(9)]; BEDZ = MID1 + 5.2
for k, bx_ in enumerate(BEDS):
    cx_, cz_ = bx_ - UC, float(zshore(bx_ - UC)) - BEDZ
    if not is_('lawn', cx_, cz_): continue
    if k % 2: put('palm', cx_, cz_, R() * 6, 1.35)
    for j in range(15): a = j / 15 * 6.283; put('bloom', cx_ + math.cos(a) * 2.0, cz_ + math.sin(a) * 1.7, a, .8, tuple(hexc(FLOWER[k % 6])), sy=.7)
    for j in range(8): a = j / 8 * 6.283; put('bloom', cx_ + math.cos(a) * 1.0, cz_ + math.sin(a) * .85, a, .8, tuple(hexc(FLOWER[(k + 3) % 6])), sy=.8)
    for sg in (-1, 1):
        for j in range(7): put('bloom', cx_ + 6.6 * .5 * sg * 1.35 + (j % 2 - .5) * .7, cz_ - 2 + j * .65, j, .7, tuple(hexc(FLOWER[(k + 1) % 6])), sy=.6)
s = sA + 9
while s < sB - 6:              # lamp posts and benches
    n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]); X_ = at_coast(s)[0][0] + UC; x, z = pt(s, PW - 1.0)
    if not 572 < X_ < 646 and not 974 < X_ < 1000 and free(x, z, .3):
        put('lamp', x, z, ang, 1.1)
        for o in (-9, 9): x, z = pt(s + o, PW - .9); free(x, z, .3) and put('bench', x, z, ang, 1.15)
    if X_ < 130:
        x, z = pt(s + 14, PW + 10.5)
        if free(x, z): put('lamp', x, z, ang, 1.1)
        for o in (5, 23): x, z = pt(s + o, PW + 11); free(x, z) and put('bench', x, z, ang, 1.15)
    elif X_ > 330 and not 970 < X_ < 1004:
        x = X_ - UC + 14; z = float(zshore(x)) - MID1 - 2.2; free(x, z, .3) and put('lamp', x, z, 0, 1.15)
        for o in (-6, 6): z = float(zshore(x + o)) - MID1 - 2.4; free(x + o, z, .3) and put('bench', x + o, z, 0, 1.15)
    s += 28
CLOTH = ['#d9605a', '#3f8fa8', '#e0b04a', '#5aa58f', '#f0ede4', '#4d6d99', '#d98a6a', '#8d6a94', '#33475a', '#e9d7b8']
near = lambda s, m=3: any(abs(s - q) < m for q in GROYNES + STEPS)
for k in range(430):           # beach things, all above the high tide line
    s, d = sA + R() * (sB - sA), 2.5 + R() * 8.5
    if near(s): continue
    x, z = pt(s, -d)
    if inside(DECKPOLY, x, z, 2) or not free(x, z, .5): continue
    used.append((x, z)); n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]) + (R() - .5) * .5; c = tuple(hexc(random.choice(CLOTH[:7]))); q = R()
    if q < .55:
        for j in range(1 + int(R() * 3)): x, z = pt(s + j * 1.25, -d); put('deck', x, z, ang, 1.25, c)
    elif q < .8: put('break', x, z, ang, 1.15, c)
    else: put('parasol', x, z, 0, 1.15, c)
def person(x, z, y=None, s=1.25): put('person', x, z, R() * 6.28, s, tuple(hexc(random.choice(CLOTH)) * (.9 + .2 * R())), y=y, sy=s * (.9 + .16 * R()))
for k in range(620): s = sA + R() * (sB - sA); x, z = pt(s, -(1.5 + R() ** 1.4 * 14)); near(s, 1.5) or person(x, z)
for k in range(430):
    s = sA + R() * (sB - sA); x, z = pt(s, 1.2 + R() * 6.6)
    if not inside(blocks[0][0], x, z) and free(x, z, .1): person(x, z)
for k in range(330): s = sA + R() * (sB - sA); x, z = pt(s, -(15 + R() * 52)); near(s, 1.5) or person(x, z)      # hidden by the page when the sea covers them
j = k = 0
while j < 330 and k < 9000:
    k += 1; x, z = -615 + R() * 390, -118 + R() * 115
    if (is_('lawn', x, z) or is_('path', x, z)) and not is_('road', x, z) and free(x, z, .3) and float(coast(np.array([x]), np.array([z]))[0][0]) > PW + 9:
        if math.hypot(x - TOWER[0], z - TOWER[1]) < 9: continue
        g = 1 if R() < .5 else 2 + int(R() * 2)
        for i in range(g): person(x + R() * 1.6 * (i > 0), z + R() * 1.6 * (i > 0)); j += 1
j = k = 0
while j < 330 and k < 5000:    # Grand Parade's middle and upper promenades
    k += 1; x = 322 - UC + R() * 800; z = float(zshore(x)) - 10.4 - R() * 13
    if abs(z - float(zshore(x)) + MID1) > .9 and free(x, z, .1): person(x, z); j += 1
j = 0
for k in range(900):
    x, z = (R() * 2 - 1) * (HX - 2), BACK + 2 + R() * 135
    if j < 130 and is_('road', x, z) and z > -150 and free(x, z, .5): person(x, z); j += 1
for x, z in PIERPEOPLE: person(x, z, DECK)
for x, z, y in SEATS:
    if R() < .62: person(x, z, y, 1.05)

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

# ---------------------------------------------------------------- the cut sides: soil, shingle, chalk
def side(k):
    a, d, l, o = edge(k); ts = list(np.linspace(0, l, int(l / 6) + 1))
    if k in (1, 3):
        q = np.linspace(0, l, 4000); X_, Z_ = a[0] + d[0] * q, a[1] + d[1] * q; s = coast(X_, Z_, PLAIN)[0]
        for lv in (0, PW, MID1) if k == 1 else (0, PW): i = int(np.argmin(abs(s - lv - .1))); ts += [float(q[i]) - .05, float(q[i]) + .05]
    ts = sorted(ts); C = []
    for t in ts:
        x, z = a[0] + d[0] * t, a[1] + d[1] * t; s = float(coast(np.array([x]), np.array([z]))[0][0]); y = top(x, z); w = math.sin(t * .05 + k) * .5 + math.sin(t * .13) * .25
        C.append((t, y, y - .01, y - 3.0 - w, 'b') if s < 0 else (t, y, y - 1.6, y - 4.6 - w, 'p') if s < PW else (t, y, y - .85, y - 4.4 - w, 'l'))
    P = lambda t, y, e=0: (a[0] + d[0] * t + o[0] * e, y, a[1] + d[1] * t + o[1] * e)
    col = dict(b=('#b79a72', '#b0946e'), p=('#c4bdb0', '#a98f6c'), l=('#6d5a43', '#a98c64')); dn = lambda y: tuple(hexc('#ece7d9') * (.74 + .26 * min(1, max(0, (y - BASE) / 18))))
    for u, v in zip(C, C[1:]):
        for i, c in ((1, col[u[4]][0]), (2, col[u[4]][1])): STAT.f.append(([P(u[0], u[i]), P(v[0], v[i]), P(v[0], v[i + 1]), P(u[0], u[i + 1])], c, None))
        m0, m1 = (BASE + u[3]) / 2, (BASE + v[3]) / 2
        for y0, y1, y2, y3 in ((m0, m1, BASE, BASE), (u[3], v[3], m1, m0)): STAT.f.append(([P(u[0], y0), P(v[0], y1), P(v[0], y2), P(u[0], y3)], [dn(y0), dn(y1), dn(y2), dn(y3)], None))
    for lv in (3.6, 6.2, 8.8):  # flint bands in the chalk
        t = 3.
        while t < l - 4:
            y = float(np.interp(t, [c[0] for c in C], [c[3] for c in C])) - lv + .25 * math.sin(t * .11); w = .5 + R()
            if y > BASE + .8: p = P(t, y, .06); INST['flint'].append((p[0], y, p[2], math.atan2(o[0], o[1]), w, 1, 1, tuple(hexc(random.choice(['#7d7a74', '#8f8b82', '#6f6d69'])))))
            t += 2.6 + R() * 7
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
REACH = 80.                    # the painted map runs from the inland edge to 80 m below the sea wall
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
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24 if QUICK else 160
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
def paint_ground():
    out = np.zeros((THY, TWX, 3), np.float32); TILE = 256
    for c0 in range(0, TWX, TILE):
        c1 = min(TWX, c0 + TILE); X, V = np.meshgrid((np.arange(c0, c1) + .5) / TWX * 2 * HX - HX, (np.arange(THY) + .5) / THY); Z = BACK + V * (np.interp(X, CX, ZB) + REACH - BACK)
        s, a, *_ = coast(X, Z); sb = coast(X, Z, PLAIN)[0]; d = -s; n1, n2, n3, n4 = vn(X, Z, 37, 1), vn(X, Z, 9, 2), vn(X, Z, 2.3, 3), vn(X, Z, .55, 4); fine = rng.random(X.shape); mix = lambda A, B, t: A * (1 - t[..., None]) + B * t[..., None]
        th = lambda k, w=.16: smooth(.5 - w, .5 + w, msamp(k, X, Z)); gp = tiers(X)
        c = np.broadcast_to(hexc('#beb7a9'), (*X.shape, 3)) * (.88 + .16 * n2 + .08 * n4)[..., None]
        g = mix(hexc('#6f9149'), hexc('#89a55a'), n1 * .6 + n2 * .4); g = mix(g, hexc('#a7ae6d'), smooth(.55, .95, n2 * .5 + n3 * .3 + n1 * .3) * .55)
        st = np.sign(np.sin((Z - X * .3 * (1 - gp)) * 2 * math.pi / 9)); g = g * (1 + .035 * st + .10 * (n4 - .5) + .08 * (fine - .5))[..., None]
        c = mix(c, g, th('lawn'))
        pv = hexc('#cfc7b8') * (.9 + .14 * n2 + .08 * n4)[..., None]; c = mix(c, pv, th('paving')); c = mix(c, hexc('#d9cbae') * (.9 + .12 * n3 + .1 * n4)[..., None], th('path', .22))
        rd = msamp('road', X, Z); t = hexc('#74797c') * (.9 + .12 * n2 + .1 * n3 + .08 * (fine - .5))[..., None]; c = mix(c, hexc('#dcd6ca'), smooth(.26, .34, rd)); c = mix(c, t, smooth(.44, .52, rd))
        for q in S['road']:    # broken centre line
            for (u0, w0), (u1, w1) in zip(q[1:], q[2:]):
                x0, z0, x1, z1 = u0 - UC, w0 - NC, u1 - UC, w1 - NC; l = math.hypot(x1 - x0, z1 - z0)
                if l < 4 or max(x0, x1) < X.min() - 2 or min(x0, x1) > X.max() + 2: continue
                al = ((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / l; ac = abs((X - x0) * (z1 - z0) - (Z - z0) * (x1 - x0)) / l
                c = mix(c, hexc('#e6e6e0'), (1 - smooth(.08, .26, ac)) * (al > 0) * (al < l) * ((al % 8) < 4.2) * (rd > .6) * .85)
        west = 1 - smooth(172, 215, X + UC); bank = smooth(PW, PW + .5, s) * (1 - smooth(PW + 8, PW + 9.5, s)) * west * (1 - th('path')) * (1 - smooth(.3, .5, rd)); c = mix(c, hexc('#5f7a43') * (.8 + .3 * n3 + .2 * n4)[..., None], bank)
        # middle promenade, and the edge of the upper one
        slab = lambda col, w: (hexc(col) * (.93 + .08 * n2 + .06 * n4)[..., None]) * (1 - .09 * (abs((X % w) - w / 2) > w / 2 - .07) - .09 * (abs((sb % 1.75) - .875) > .80))[..., None]
        c = mix(c, slab('#d3cabb', 2.4), ((sb >= PW) & (sb < MID1 + .3) & (gp > .5)) * 1.); c = mix(c, hexc('#7d8f4e') * (.8 + .4 * n4)[..., None], ((sb >= MID1 + .5) & (sb < MID1 + 2.1) & (X + UC > 646)) * (rd < .3) * .9); up_ = (sb >= MID1 + .3) & (sb < MID1 + 4.4) & (gp > .5) & (X + UC < 646) & (rd < .4); c = mix(c, slab('#d6cebf', 3.), up_ * 1.)
        for k, b0 in enumerate(BEDS):          # flower beds
            m = abs(X + UC - b0) < 7
            if not m.any(): continue
            q = np.hypot((X + UC - b0) / 1.15, sb - BEDZ); lw = th('lawn'); c = mix(c, hexc('#6b5038') * (.85 + .3 * n4)[..., None], (1 - smooth(2.2, 2.35, q)) * lw); c = mix(c, hexc(FLOWER[k % 6]) * (.75 + .5 * n4)[..., None], smooth(1.35, 1.45, q) * (1 - smooth(1.95, 2.05, q)) * lw * .9); c = mix(c, hexc(FLOWER[(k + 3) % 6]) * (.75 + .5 * n4)[..., None], (1 - smooth(1.05, 1.15, q)) * lw * .9)
            q2 = np.maximum(abs(abs(X + UC - b0) - 4.45) - .75, abs(sb - BEDZ) - 2.4); c = mix(c, hexc(FLOWER[(k + 1) % 6]) * (.7 + .5 * n4)[..., None], (1 - smooth(-.1, .05, q2)) * lw * .85)
        # beach: shingle at the top, sand showing lower down
        sh = mix(hexc('#c6b295'), hexc('#ab967a'), n2 * .6 + n1 * .4); sh = sh * (.78 + .22 * n3 + .30 * n4 + .34 * (fine - .5))[..., None]; sh = mix(sh, hexc('#e2d8c4'), smooth(.80, .97, fine) * .6); sh = mix(sh, hexc('#77695a'), smooth(.88, 1, 1 - fine) * .55)
        for k, w in ((13.5, .8), (17.5, .6), (27, .9)): sh = sh * (1 - .16 * np.exp(-((d - k - 2.2 * (n2 - .5) - 1.2 * np.sin(a * .21)) / w) ** 2))[..., None]
        sa = mix(hexc('#d3c09c'), hexc('#c0aa85'), n1 * .5 + n2 * .5) * (.94 + .06 * np.sin(d * 2.1 + 5 * n2 + a * .05) + .05 * (fine - .5))[..., None]
        b = mix(sh, sa, smooth(36, 50, d + 16 * (n1 - .5) + 9 * (n2 - .5))); b = mix(b, hexc('#8c8a72') * (.8 + .3 * n3)[..., None], smooth(66, 79, d) * .75); c = mix(c, b, (s < 0) * 1.)
        # lower promenade
        pm = hexc('#d8cdbb') * (.93 + .08 * n2 + .06 * n4)[..., None]; j = np.minimum(abs((a % 3) - 1.5) * 1., 1.5); pm = pm * (1 - .10 * (j > 1.42) - .10 * (abs((s % 1.9) - .95) > .87))[..., None]; pm = mix(pm, hexc('#c08d74') * (.95 + .08 * n4)[..., None], ((s > 6.9) & (s < 7.7)) * .8)
        low = (s >= 0) & (s < PW) & (sb < PW); c = mix(c, pm, low * 1.)
        # shading
        ii = (np.arange(c0, c1) + .5) / TWX * BW - .5; jj = (np.arange(THY) + .5) / THY * BH - .5; i0 = np.clip(np.floor(ii).astype(int), 0, BW - 2); j0 = np.clip(np.floor(jj).astype(int), 0, BH - 2); f = np.clip(ii - i0, 0, 1)[None, :]; h = np.clip(jj - j0, 0, 1)[:, None]
        sm = lambda A: (A[j0][:, i0] * (1 - f) + A[j0][:, i0 + 1] * f) * (1 - h) + (A[j0 + 1][:, i0] * (1 - f) + A[j0 + 1][:, i0 + 1] * f) * h
        ao = np.where(low, sm(AS), sm(AG)); out[:, c0:c1] = c * (.40 + .60 * np.clip(ao, 0, 1) ** 1.15)[..., None]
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
    m = Vector(mid[0]) if mid and mid[0] else Vector([sum(q[k] for q in p) / len(p) for k in range(3)]); cols_ = c if isinstance(c, list) else [hexc(c) if isinstance(c, str) else np.array(c)] * len(p); ids = []
    for q, cc in zip(p, cols_):
        nn = n
        if cen: h = Vector((q[0] - cen[0], 0, q[2] - cen[1])).normalized(); nn = (h * math.hypot(n.x, n.z) + Vector((0, n.y, 0))).normalized()
        w = Vector(q); w = w + (m - w) * min(.12, .5 / max(.5, (m - w).length)); key = (round(w.x, 1), round(w.y, 1), round(w.z, 1), round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if key not in cache: cache[key] = ao_at(TREE, Vector((w.x, -w.z, w.y)), (n.x, -n.z, n.y))
        k = .50 + .50 * cache[key] ** 1.1; r = tuple(int(np.clip(v * k, 0, 1) * 63.75 + .5) * 4 if v * k < 1 else 255 for v in cc); v = (*[int(round(t * Q)) for t in q], *[int(round(t * 127)) for t in nn], *r)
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
            k = 1. if base in ('railpost', 'break', 'parasol', 'flint', 'railing', 'palm', 'leg', 'brace', 'groyne') else .45 + .55 * ao_at(own, w, n, dist) ** 1.1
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
MARKS = dict(lawns=g_(-455.5, -93.3, 5), beach=g_(-522.7, -26.4, 4), wish=g_(-293.4, -49.6, 5), prom=[-37.5, round(PROM * VF + 5, 1), round(float(zshore(-37.5)) - 1, 1)], stand=[100.7, round(yp + 17, 1), -73.6], pier=[474.5, round(DECK + 13, 1), 49.], east=g_(545., float(zshore(545.)) + 14, 4))
meta = dict(v=2, vf=VF, hx=HX, back=BACK, fa=FA, fb=FB, base=BASE, q=Q, gw=GW, gh=GH, rows=ROWS, reach=REACH, ow=OW, oh=OH, prom=PROM, wall=WALL, U=U, N=N, deck=DECK, marks=MARKS, proto=pr, a=head)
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
