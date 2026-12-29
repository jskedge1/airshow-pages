# Eastbourne seafront block. Run:
#   Blender --background --factory-startup --python build_model.py -- [out folder] [quick]
# Reads source.json (real layout), makes the model, bakes the shading, writes model.bin, ground.png and seafront.blend.
# Working axes: X along the shore (roughly east north east), Z out to sea, Y up, metres, centre of the block at 0,0.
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
UC, NC = 15., -200.            # block centre in source axes
HX, HZ = 210., 140.            # half sizes
BASE = -15.                    # underside of the block
WALL = 8.35                    # foot of the sea wall, chart datum
PROM = 9.35                    # lower promenade
PW = 9.5                       # its width
U, N = S['U'], S['N']

for o in list(bpy.data.objects): bpy.data.objects.remove(o)

# ---------------------------------------------------------------- shape of the ground
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
L = [(u - UC, n - NC) for u, n in S['line']]
for _ in range(3):             # round the corners off the coast line
    q = [L[0]]
    for a, b in zip(L, L[1:]):
        d = math.hypot(b[0] - a[0], b[1] - a[1]); f = min(.25, 14 / d)
        q += [(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), (b[0] - (b[0] - a[0]) * f, b[1] - (b[1] - a[1]) * f)]
    L = q + [L[-1]]
if L[0][0] > L[-1][0]: L = L[::-1]
LA = np.array(L); SA = LA[:-1]; SB = LA[1:]; SD = SB - SA; SL = np.hypot(SD[:, 0], SD[:, 1])
keep = SL > 1e-6; SA, SB, SD, SL = SA[keep], SB[keep], SD[keep], SL[keep]
SN = np.stack([SD[:, 1], -SD[:, 0]], 1) / SL[:, None]      # points inland (z less)
SN[SN[:, 1] > 0] *= -1
SC = np.concatenate([[0], np.cumsum(SL)[:-1]])

def coast(x, z):
    """signed distance from the sea wall (inland is positive), distance along it, inland normal"""
    x = np.asarray(x, float); z = np.asarray(z, float); sh = x.shape
    x = x.ravel(); z = z.ravel(); best = np.full(x.size, 1e18); idx = np.zeros(x.size, int); tt = np.zeros(x.size)
    for i in range(len(SL)):
        t = np.clip(((x - SA[i, 0]) * SD[i, 0] + (z - SA[i, 1]) * SD[i, 1]) / SL[i] ** 2, 0, 1)
        d = (x - SA[i, 0] - t * SD[i, 0]) ** 2 + (z - SA[i, 1] - t * SD[i, 1]) ** 2
        m = d < best; best[m] = d[m]; idx[m] = i; tt[m] = t[m]
    px = SA[idx, 0] + tt * SD[idx, 0]; pz = SA[idx, 1] + tt * SD[idx, 1]; d = np.sqrt(best)
    side = np.sign((x - px) * SN[idx, 0] + (z - pz) * SN[idx, 1]); side[side == 0] = 1
    nx = np.where(d > .05, (x - px) * side / np.maximum(d, .05), SN[idx, 0]); nz = np.where(d > .05, (z - pz) * side / np.maximum(d, .05), SN[idx, 1])
    return [v.reshape(sh) for v in (d * side, SC[idx] + tt * SL[idx], nx, nz)]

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
GROYNES = [s_at_x(x) for x in (-176, -118, -60, -2, 56, 112, 158, 194)]
TOWER = (108.5 - UC, -240.6 - NC)

def ground_cd(x, z):
    x = np.asarray(x, float); z = np.asarray(z, float)
    s, a, nx, nz = coast(x, z)
    push = np.maximum(0, 30 - s)
    up = survey(x + nx * push, z + nz * push)
    r = np.hypot(x - TOWER[0], z - TOWER[1])
    east = smooth(100, 135, x)
    ramp = smooth(PW + .8, PW + 8.5, s) * (1 - east) + smooth(PW - 1, PW + 26, s) * east
    land = PROM - .1 + (np.maximum(up, PROM + .5) - PROM + .1) * ramp
    land = land + 3.4 * np.exp(-(np.maximum(0, r - 11) / 17) ** 2) * smooth(PW, PW + 20, s)
    under = WALL - .5 + (PROM - .35 - WALL + .5) * smooth(5, PW - .6, s)
    land = np.where(s < PW + .3, np.minimum(under, land), land)
    d = -s
    gs = np.array([-1e3] + GROYNES + [1e4]); k = np.clip(np.searchsorted(gs, a.ravel()) - 1, 0, len(gs) - 2).reshape(a.shape)
    f = np.clip((a - gs[k]) / np.minimum(gs[k + 1] - gs[k], 60), 0, 1)
    heap = (f - .45) * 1.0 * smooth(0, 10, d) * (1 - smooth(50, 72, d))
    be = WALL - np.minimum(d, 38) * .115 - np.clip(d - 38, 0, 47) * .062 - np.clip(d - 85, 0, 60) * .11
    be = be + heap + .10 * np.sin(a * .21) * smooth(6, 20, d) + .35 * np.exp(-((d - 9) / 3.5) ** 2)
    be = np.maximum(be, -2.2)
    return np.where(s < 0, np.where(d < .8, np.minimum(be, WALL - .05), be), land)
def ground(x, z): return ground_cd(x, z) * VF
def gy(x, z): return float(ground(np.array([x]), np.array([z]))[0])

STEP = 2.; GW = int(2 * HX / STEP) + 1; GH = int(2 * HZ / STEP) + 1
gx, gz = np.meshgrid(np.linspace(-HX, HX, GW), np.linspace(-HZ, HZ, GH))
HF = ground(gx, gz)
def top(x, z):                 # height you would stand at
    s = float(coast(np.array([x]), np.array([z]))[0][0])
    if -.1 < s < PW + .3: return PROM * VF
    c = min(max((x + HX) / STEP, 0), GW - 1.001); r = min(max((z + HZ) / STEP, 0), GH - 1.001); i, j = int(c), int(r); f, g = c - i, r - j
    return float((HF[j, i] * (1 - f) + HF[j, i + 1] * f) * (1 - g) + (HF[j + 1, i] * (1 - f) + HF[j + 1, i + 1] * f) * g)

# ---------------------------------------------------------------- masks and paint
M = S['mask']
def mask(k):
    a = np.frombuffer(zlib.decompress(base64.b64decode(M[k])), np.uint8).reshape(M['h'], M['w']) / 255.
    p = np.pad(a, 1, mode='edge'); return (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
MK = {k: mask(k) for k in ('road', 'paving', 'shingle', 'lawn', 'path')}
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
    def quad(s, a, b, c, d, col): s.f.append(([a, b, c, d], col, None))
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

def clip_poly(p, ax, lim, sg):
    o = []
    for i in range(len(p)):
        a, b = p[i], p[(i + 1) % len(p)]; da, db = sg * a[ax] - lim, sg * b[ax] - lim
        if da <= 0: o.append(a)
        if da * db < 0: t = da / (da - db); o.append(tuple(a[k] + (b[k] - a[k]) * t for k in range(3)))
    return o

def clipped(faces):
    o = []
    for p, c, n in faces:
        for ax, sg, lim in ((0, 1, HX), (0, -1, HX), (2, -1, HZ), (2, 1, HZ)):
            p = clip_poly(p, ax, lim, sg)
            if len(p) < 3: break
        if len(p) >= 3: o.append((p, c, n))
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
proto('groynepost', lambda bm, l: bbox(bm, l, (0, 0, .2), (.17, .17, 1.9), '#6d5a47'), .05)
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

def put(name, x, z, ang=0, s=1., col=(1, 1, 1), y=None, sy=None, sz=None):
    if abs(x) > HX - .6 or abs(z) > HZ - .6: return
    INST[name].append((x, top(x, z) if y is None else y, z, ang % 6.28319, s, sy if sy else s, sz if sz else s, col))

# ---------------------------------------------------------------- buildings
WALLS = ['#f3eee2', '#efe6d3', '#f6f3ea', '#e9dcc4', '#f1ebdf', '#e6dccb', '#efe9dc']
SLATE, LEAD, TRIM = '#6b6f78', '#a5a8a8', '#faf7ef'
blocks = []                    # footprints and roof heights, for hiding markers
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
    ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(ln / 7))
    for i in range(n):
        p = [a[k] + (b[k] - a[k]) * i / n for k in (0, 1)]; q = [a[k] + (b[k] - a[k]) * (i + 1) / n for k in (0, 1)]
        for k, (u, v) in enumerate(zip([y0] + ys, ys)): BLD.quad((q[0], u, q[1]), (p[0], u, p[1]), (p[0], v, p[1]), (q[0], v, q[1]), base if base and k < 2 else col)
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

def poly_building(p, h, col, grand=False):
    if area(p) < 0: p = p[::-1]
    ys = [top(min(max(q[0], -HX), HX), min(max(q[1], -HZ), HZ)) for q in p]; g = max(ys) if max(ys) - min(ys) < 2.5 else sum(ys) / len(ys) + .5; lo = min(ys) - 1.5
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
    mh = 3.6 if grand else 3.0; wt = g + h - mh; fl = max(2, round((h - mh) / 3.3)); fh = (h - mh) / fl
    for a, b in zip(p, p[1:] + p[:1]):
        wall(a, b, lo, [g + .5, g + fh, g + fh * (fl // 2), wt], col, '#e7dfce' if grand else None)
        if math.hypot(b[0] - a[0], b[1] - a[1]) > 3: windows(a, b, g, fl, fh, 'tall' if grand else 'window', 3.25 if grand else 3.4)
    band(p, g + fh - .18, g + fh + .12, .22, TRIM); band(p, wt - fh - .1, wt - fh + .12, .16, TRIM); band(p, wt - .45, wt, .5, TRIM); band(p, wt, wt + .7, .06, TRIM)
    q = offset(p, -.5); r = offset(p, -2.3)
    for i in range(len(p)):
        j = (i + 1) % len(p); BLD.quad((q[j][0], wt, q[j][1]), (q[i][0], wt, q[i][1]), (r[i][0], wt + mh, r[i][1]), (r[j][0], wt + mh, r[j][1]), SLATE)
        a, b = p[i], p[j]; ln = math.hypot(b[0] - a[0], b[1] - a[1]); n = int(ln / 6.6)
        if ln > 9:
            dx, dz = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
            for k in range(n): t = (k + .5) * ln / n; put('dormer', a[0] + dx * t - dz * 1.0, a[1] + dz * t + dx * 1.0, math.atan2(dz, -dx), 1, y=wt + .55)
            for k in range(max(1, int(ln / 17))): t = (k + .5) * ln / max(1, int(ln / 17)); put('chimney', a[0] + dx * t - dz * 4.2, a[1] + dz * t + dx * 4.2, math.atan2(dz, -dx), 1.1, y=wt + mh - .6)
    fill(q, wt + .02, LEAD); fill(r, wt + mh, LEAD); blocks.append((p, wt + mh))

def box_building(P, h, col, centre):
    if abs(area(P)) < 30: h = min(h, 4.4)      # huts and kiosks: the map data has no real height for these
    if area(P) < 0: P = P[::-1]
    a, b, c, d = P; l1 = math.hypot(b[0] - a[0], b[1] - a[1]); l2 = math.hypot(c[0] - b[0], c[1] - b[1])
    terr = max(l1, l2) / min(l1, l2) > 1.5 and min(l1, l2) < 9
    if (l1 > l2) == terr: a, b, c, d = b, c, d, a           # a-b becomes the eaves side
    if math.hypot((a[0] + b[0]) / 2 - centre[0], (a[1] + b[1]) / 2 - centre[1]) < math.hypot((c[0] + d[0]) / 2 - centre[0], (c[1] + d[1]) / 2 - centre[1]): a, b, c, d = c, d, a, b
    ys = [top(min(max(q[0], -HX), HX), min(max(q[1], -HZ), HZ)) for q in (a, b, c, d)]; g = max(ys); lo = min(ys) - 1.5; eh = h * (.76 if h > 6 else .7); wt = g + eh; rt = g + h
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
            bw, t0 = 1.45, ln * .36; q = [(-bw - .65, 0), (-bw, 1.0), (bw, 1.0), (bw + .65, 0)]
            W = [(a[0] + dx * (t0 + u) + ox * v, a[1] + dz * (t0 + u) + oz * v) for u, v in q]; tp = wt - fh * .55
            for p, r in zip(W, W[1:]):
                BLD.quad((r[0], lo, r[1]), (p[0], lo, p[1]), (p[0], tp, p[1]), (r[0], tp, r[1]), col)
            BLD.quad((W[3][0], tp, W[3][1]), (W[2][0], tp, W[2][1]), (W[1][0], tp, W[1][1]), (W[0][0], tp, W[0][1]), LEAD)
            for f in range(fl - 1):
                put('window', a[0] + dx * t0 + ox * 1.03, a[1] + dz * t0 + oz * 1.03, math.atan2(ox, oz), 2.1, y=g + f * fh + .75, sy=1.9, sz=1)
                put('window', a[0] + dx * ln * .83 + ox * .03, a[1] + dz * ln * .83 + oz * .03, math.atan2(ox, oz), 1.0, y=g + f * fh + .75, sy=1.9, sz=1)
            for t in (.27, .72): put('window', a[0] + dx * ln * t + ox * .03, a[1] + dz * ln * t + oz * .03, math.atan2(ox, oz), 1.05, y=g + (fl - 1) * fh + .7, sy=1.6, sz=1)
        else: windows(a, b, g, fl, fh)
        windows(c, d, g, fl, fh)
        if not terr: windows(b, c, g, fl, fh); windows(d, a, g, fl, fh)
        put('chimney', m1[0] - dx * .55, m1[1] - dz * .55, math.atan2(ox, oz) + math.pi / 2, .95, y=rt - 1.2)
        if terr and R() < .7: put('dormer', (a[0] + b[0]) / 2 - ox * 1.6, (a[1] + b[1]) / 2 - oz * 1.6, math.atan2(ox, oz), 1, y=wt + .35)
    blocks.append(([a, b, c, d], rt))

rel = lambda p: [(u - UC, n - NC) for u, n in p]
for k, b in enumerate(S['poly']): poly_building(rel(b['p']), b['h'], '#f6f3eb' if k == 1 else '#eadfca', k == 1)
TW = None
for b in S['box']:
    P = rel(b['p']); c = (sum(q[0] for q in P) / 4, sum(q[1] for q in P) / 4)
    if math.hypot(c[0] - TOWER[0], c[1] - TOWER[1]) < 5: TW = c, b['h']; continue
    box_building(P, b['h'], random.choice(WALLS) if R() < .82 else random.choice(['#c99a80', '#d2ab90']), (10 - UC, -335 - NC) if -60 < c[0] + UC < 60 else (c[0], c[1] - 40))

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
SLAB = Mesh(); CO = Mesh(); ss = np.linspace(sA - 14, sB + 14, int((sB - sA + 28) / 4) + 1); yp = PROM * VF; yw = (WALL - 1.4) * VF
for a, b in zip(ss, ss[1:]):
    for d0, d1 in ((.45, 3.3), (3.3, 6.4), (6.4, PW)):
        p, q, r, t = pt(a, d0), pt(b, d0), pt(b, d1), pt(a, d1); SLAB.quad((p[0], yp, p[1]), (q[0], yp, q[1]), (r[0], yp, r[1]), (t[0], yp, t[1]), '#ffffff')
    pr = [(0.0, yw), (.0, yp - .22), (-.14, yp - .2), (-.14, yp + .08), (-.06, yp + .16), (.42, yp + .16), (.5, yp - .02)]; cc = ['#b9b1a2', '#8f887c', '#ddd6c8', '#e8e2d6', '#ddd6c8', '#cfc8ba']
    for (d0, y0), (d1, y1), c in zip(pr, pr[1:], cc): p, q, r, t = pt(a, d0), pt(b, d0), pt(b, d1), pt(a, d1); CO.quad((p[0], y0, p[1]), (q[0], y0, q[1]), (r[0], y1, r[1]), (t[0], y1, t[1]), c)
    pr = [(PW, yp - .1), (PW, yp + .55), (PW + .4, yp + .55), (PW + .4, yp - .6)]
    if at_coast(a)[0][0] < 150:
        for (d0, y0), (d1, y1), c in zip(pr, pr[1:], ['#c9c0af', '#ddd6c8', '#b9b1a2']): p, q, r, t = pt(a, d0), pt(b, d0), pt(b, d1), pt(a, d1); CO.quad((p[0], y0, p[1]), (q[0], y0, q[1]), (r[0], y1, r[1]), (t[0], y1, t[1]), c)
STEPS = [s_at_x(x) for x in (-147, -88, -31, 27, 84, 134, 177)]
gap = lambda s: any(abs(s - q) < 2.2 for q in STEPS)
s = sA - 2
while s < sB + 2:
    if not gap(s): p, n = pt(s, .2), at_coast(s)[1]; put('railpost', p[0], p[1], math.atan2(n[0], n[1]), 1, y=yp + .12)
    s += 2.1
for a, b in zip(ss, ss[1:]):
    for k in range(2):
        u, v = a + (b - a) * k / 2, a + (b - a) * (k + 1) / 2
        if gap((u + v) / 2): continue
        for h in (.45, .8, 1.13):
            p, q = pt(u, .2), pt(v, .2); n = at_coast(u)[1] * .035
            CO.quad((p[0] - n[0], yp + h, p[1] - n[1]), (q[0] - n[0], yp + h, q[1] - n[1]), (q[0] - n[0], yp + h + .075, q[1] - n[1]), (p[0] - n[0], yp + h + .075, p[1] - n[1]), '#eef3f2')
            CO.quad((q[0] + n[0], yp + h, q[1] + n[1]), (p[0] + n[0], yp + h, p[1] + n[1]), (p[0] + n[0], yp + h + .075, p[1] + n[1]), (q[0] + n[0], yp + h + .075, q[1] + n[1]), '#eef3f2')
            CO.quad((p[0] - n[0], yp + h + .075, p[1] - n[1]), (q[0] - n[0], yp + h + .075, q[1] - n[1]), (q[0] + n[0], yp + h + .075, q[1] + n[1]), (p[0] + n[0], yp + h + .075, p[1] + n[1]), '#ffffff')
for s in STEPS:                # steps down to the shingle
    p, n = at_coast(s); ang = math.atan2(-n[0], -n[1])
    for i in range(9):
        y = yp + .1 - i * .32; c = (p[0] - n[0] * (.35 + i * .55), y - 2.6, p[1] - n[1] * (.35 + i * .55)); CO.box(c, 1.9, 2.6, .3, '#cdc5b6', ang, topcol='#e0d9cb')
    for sd in (-1, 1):
        t = (n[1], -n[0]); c = lambda d, y: (p[0] - n[0] * d + t[0] * sd * 2.0, y, p[1] - n[1] * d + t[1] * sd * 2.0)
        for d in (.2, 2.6, 5.0): put('railpost', c(d, 0)[0], c(d, 0)[2], ang, 1, y=yp + .1 - d * .58)
        a, b = c(.1, yp + 1.2), c(5.1, yp + 1.2 - 5 * .58); w = [k * .04 for k in t]
        for g in (1, -1): q = [(a[0] + w[0] * g, a[1], a[2] + w[1] * g), (b[0] + w[0] * g, b[1], b[2] + w[1] * g), (b[0] + w[0] * g, b[1] + .08, b[2] + w[1] * g), (a[0] + w[0] * g, a[1] + .08, a[2] + w[1] * g)]; CO.f += [(q, '#eef3f2', None), (q[::-1], '#eef3f2', None)]
WOOD = ['#8a7258', '#7e6850', '#947b60']
for s in GROYNES:              # timber groynes
    p, n = at_coast(s); t = (-n[1], n[0]); prev = None
    for k in range(27):
        d = 1.0 + k * 2.75; x, z = p[0] - n[0] * d, p[1] - n[1] * d
        if abs(x) > HX - 1 or z > HZ - 1: break
        y = float(WALL * VF + 1.35 - (min(d, 38) * .108 + max(0, d - 38) * .058) * VF); wet = smooth(18, 46, d)
        if prev:
            (x0, y0, z0, d0) = prev; w = .16
            for m in range(3):
                a0, a1 = y0 - m * .62, y - m * .62; c = hexc(WOOD[(k + m) % 3]) * (1 - .42 * wet) * np.array([1, 1 + .05 * wet, 1]); g = .56 if m < 2 else 2.4
                for sg in (1, -1):
                    q = [(x0 + t[0] * w * sg, a0 - g, z0 + t[1] * w * sg), (x + t[0] * w * sg, a1 - g, z + t[1] * w * sg), (x + t[0] * w * sg, a1, z + t[1] * w * sg), (x0 + t[0] * w * sg, a0, z0 + t[1] * w * sg)]; STAT.quad(*(q if sg < 0 else q[::-1]), tuple(c))
            STAT.quad((x0 - t[0] * w, y0, z0 - t[1] * w), (x - t[0] * w, y, z - t[1] * w), (x + t[0] * w, y, z + t[1] * w), (x0 + t[0] * w, y0, z0 + t[1] * w), tuple(hexc('#a68d70') * (1 - .4 * wet)))
        put('groynepost', x + t[0] * .3, z + t[1] * .3, math.atan2(t[0], t[1]), 1, tuple(np.array([1, 1, 1]) * (1.08 - .4 * wet)), y=y - 1.5); prev = (x, y, z, d)
    q = (p[0] - n[0] * (1 + 26 * 2.75), p[1] - n[1] * (1 + 26 * 2.75))
    if abs(q[0]) < HX - 2 and q[1] < HZ - 2: INST['groynepost'].append((q[0], y - 1, q[1], 0, 1.3, 1.7, 1.3, (.8, .72, .55)))
STAT.f += clipped(CO.f); SLAB.f = clipped(SLAB.f)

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
        if abs(u - UC) < HX - 12: marquee(u - UC, n - NC, wang(t), w, d)
    else: pagoda(u - UC, n - NC, wang(t), min(w, 6), min(d, 5), {'#32B4AF': '#7cc5c0', '#24507a': '#5f83a3'}.get(c, '#f3f1ea'))
STRIPE = ['#d9605a', '#3f8fa8', '#e0b04a', '#5aa58f', '#d98a6a', '#6b83b5']
used = []
for i, (u, n, t, w) in enumerate(S['stall']): x, z = u - UC, n - NC; put('stall', x, z, wang(t), w / 4.8, tuple(hexc(STRIPE[i % 6])), sy=1, sz=1, y=top(x, z) - .1); used.append((x, z))

free = lambda x, z, m=1.5: abs(x) < HX - 2 and abs(z) < HZ - 2 and all(math.hypot(x - a, z - b) > m + 2.4 for a, b in used) and not any(inside(p, x, z, m) for p, _ in blocks)
def inside(p, x, z, m=0):
    c = False
    if not (min(q[0] for q in p) - m < x < max(q[0] for q in p) + m and min(q[1] for q in p) - m < z < max(q[1] for q in p) + m): return False
    for a, b in zip(p, p[1:] + p[:1]):
        if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; t = min(1, max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l))
        if m and math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) < m: return True
    return c
# trees: the four in the map data, then planting in the Wilmington Square garden and along the bank as set dressing
trees = []
def tree(x, z, s):
    if free(x, z, 2) and all(math.hypot(x - a, z - b) > 5 for a, b in trees): trees.append((x, z)); g = R(); put('tree' if R() < .5 else 'tree2', x, z, R() * 6.28, s, (.85 + .3 * g, .9 + .2 * g, .85 + .1 * g), y=top(x, z) - .1, sy=s * (.9 + .25 * R()))
for u, n, k, s in S['tree']: tree(u - UC, n - NC, .75 + s * .5)
k = 0
while k < 500 and len(trees) < 24:
    k += 1; x, z = 48 - UC + R() * 48, -338 - NC + R() * 44
    if is_('lawn', x, z) and not is_('path', x, z) and not is_('road', x, z): tree(x, z, .75 + R() * .45)
s = sA + 4
while s < s_at_x(66):          # tamarisk and shrubs on the bank below the lawns
    for d in (PW + 2.6, PW + 4.8, PW + 6.8):
        if R() < .74:
            x, z = pt(s + R() * 2, d + (R() - .5) * 1.4); g = R()
            if free(x, z, .5) and not is_('path', x, z) and not is_('road', x, z): put('shrub', x, z, R() * 6.28, .75 + R() * .7, (.85 + .45 * g, .95 + .2 * g, .8 + .25 * g), sy=.7 + R() * .5)
    s += 2.9
s = sA + 9
while s < sB - 6:              # lamp posts and benches
    n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]); x, z = pt(s, PW - 1.0); put('lamp', x, z, ang, 1.1); 
    for o in (-9, 9): x, z = pt(s + o, PW - .9); put('bench', x, z, ang, 1.15)
    if s < s_at_x(60):
        x, z = pt(s + 14, PW + 10.5)
        if free(x, z): put('lamp', x, z, ang, 1.1)
        for o in (5, 23): x, z = pt(s + o, PW + 11); free(x, z) and put('bench', x, z, ang, 1.15)
    s += 28
CLOTH = ['#d9605a', '#3f8fa8', '#e0b04a', '#5aa58f', '#f0ede4', '#4d6d99', '#d98a6a', '#8d6a94', '#33475a', '#e9d7b8']
near = lambda s, m=3: any(abs(s - q) < m for q in GROYNES + STEPS)
for k in range(150):           # beach things, all above the high tide line
    s, d = sA + R() * (sB - sA), 2.5 + R() * 8.5
    if near(s): continue
    x, z = pt(s, -d); 
    if not free(x, z, .5): continue
    used.append((x, z)); n = at_coast(s)[1]; ang = math.atan2(-n[0], -n[1]) + (R() - .5) * .5; c = tuple(hexc(random.choice(CLOTH[:7]))); q = R()
    if q < .55:
        for j in range(1 + int(R() * 3)): x, z = pt(s + j * 1.25, -d); put('deck', x, z, ang, 1.25, c)
    elif q < .8: put('break', x, z, ang, 1.15, c)
    else: put('parasol', x, z, 0, 1.15, c)
def person(x, z, y=None, s=1.25): put('person', x, z, R() * 6.28, s, tuple(hexc(random.choice(CLOTH)) * (.9 + .2 * R())), y=y, sy=s * (.9 + .16 * R()))
for k in range(230): s = sA + R() * (sB - sA); x, z = pt(s, -(1.5 + R() ** 1.4 * 14)); near(s, 1.5) or (abs(x) < HX - 1 and person(x, z))
for k in range(150): s = sA + R() * (sB - sA); x, z = pt(s, 1.2 + R() * 6.6); abs(x) < HX - 1 and person(x, z)
for k in range(130): s = sA + R() * (sB - sA); x, z = pt(s, -(15 + R() * 52)); near(s, 1.5) or (abs(x) < HX - 1 and abs(z) < HZ - 2 and person(x, z))   # hidden by the page when the sea covers them
k = 0; j = 0
while j < 330 and k < 6000:
    k += 1; x, z = (R() * 2 - 1) * (HX - 2), -55 + R() * 85
    if (is_('lawn', x, z) or is_('path', x, z)) and not is_('road', x, z) and free(x, z, .3) and float(coast(np.array([x]), np.array([z]))[0][0]) > PW + 9:
        if math.hypot(x - TOWER[0], z - TOWER[1]) < 9: continue
        g = 1 if R() < .5 else 2 + int(R() * 2)
        for i in range(g): person(x + R() * 1.6 * (i > 0), z + R() * 1.6 * (i > 0)); j += 1
for k in range(60):
    x, z = (R() * 2 - 1) * (HX - 2), -110 + R() * 130
    if is_('road', x, z) and free(x, z, .5): person(x, z)

# ---------------------------------------------------------------- cut the buildings at the edge of the block and close the cuts
def bvh_of(faces):
    vs, fs = [], []
    for p, *_ in faces: fs.append(list(range(len(vs), len(vs) + len(p)))); vs += [Vector((q[0], -q[2], q[1])) for q in p]
    return BVHTree.FromPolygons(vs, fs)
RAW = bvh_of(BLD.f)
STAT.f += clipped(BLD.f)
def roof(x, z):
    h = RAW.ray_cast(Vector((x, -z, 200)), Vector((0, 0, -1))); return h[0].z if h[0] else None
CUT = '#8d9aa3'
for ax, sg in ((2, -1), (0, -1), (0, 1)):
    ln = HX if ax == 2 else HZ; m = int(ln * 2 / .5); run = None; H = []
    for i in range(m + 1):
        t = -ln + i * .5; x, z = (t, sg * (HZ - .02)) if ax == 2 else (sg * (HX - .02), t); H.append((t, roof(x, z), top(x, z)))
    for (t0, a, g0), (t1, b, g1) in zip(H, H[1:]):
        if a is None or b is None: continue
        if abs(a - b) > 2.5: b = a
        P = [(t0, g0 - .3), (t1, g1 - .3), (t1, b), (t0, a)]; q = [(u, y, sg * HZ) if ax == 2 else (sg * HX, y, u) for u, y in P]; STAT.quad(*(q if (ax == 2) == (sg > 0) else q[::-1]), CUT)

# ---------------------------------------------------------------- the cut sides: soil, shingle, chalk
def side(ax, sg):
    ln = HX if ax == 2 else HZ; ts = sorted(set([round(-ln + i * 3.5, 2) for i in range(int(ln * 2 / 3.5) + 1)] + [ln])); base = []
    if ax == 0:
        q = np.linspace(-ln, ln, 4000); s = coast(np.full(4000, sg * HX), q)[0]
        for lv in (0, PW): i = np.argmin(abs(s - lv)); ts += [float(q[i]) - .02, float(q[i]) + .02]
        ts = sorted(ts)
    C = []
    for t in ts:
        x, z = (t, sg * HZ) if ax == 2 else (sg * HX, t); s = float(coast(np.array([x]), np.array([z]))[0][0]); y = top(x, z); w = math.sin(t * .05 + ax) * .5 + math.sin(t * .13) * .25
        if s < 0: C.append((t, y, y - .01, y - 3.0 - w, 'b'))
        elif s < PW: C.append((t, y, y - 1.6, y - 4.6 - w, 'p'))
        else: C.append((t, y, y - .85, y - 4.4 - w, 'l'))
    P = lambda t, y, o=0: (t, y, sg * (HZ + o)) if ax == 2 else (sg * (HX + o), y, t); fl = (ax == 2) == (sg > 0)
    col = dict(b=('#b79a72', '#b0946e'), p=('#c4bdb0', '#a98f6c'), l=('#6d5a43', '#a98c64'))
    for a, b in zip(C, C[1:]):
        k = a[4]; dn = lambda y: (lambda f: tuple(hexc('#ece7d9') * (.74 + .26 * f)))(min(1, max(0, (y - BASE) / 18)))
        for i, c in ((1, col[k][0]), (2, col[k][1])):
            q = [P(a[0], a[i + 1]), P(b[0], b[i + 1]), P(b[0], b[i]), P(a[0], a[i])]; STAT.quad(*(q if fl else q[::-1]), c)
        lo, hi = a[3], b[3]; mid0, mid1 = (BASE + lo) / 2, (BASE + hi) / 2
        for y0, y1, y2, y3 in ((BASE, BASE, mid1, mid0), (mid0, mid1, hi, lo)):
            q = [P(a[0], y0), P(b[0], y1), P(b[0], y2), P(a[0], y3)]; cs = [dn(y0), dn(y1), dn(y2), dn(y3)]
            STAT.f.append((q if fl else q[::-1], cs if fl else cs[::-1], None))
    for lv in (5.2, 8.6, 12.0):   # flint bands in the chalk
        t = -ln + 3
        while t < ln - 4:
            w = .7 + R() * 2.4; y = float(np.interp(t, [c[0] for c in C], [c[3] for c in C])) - lv * .55 - .6 + .25 * math.sin(t * .11)
            if y > BASE + .8: q = [P(t, y, .03), P(t + w, y + .03, .03), P(t + w * .9, y + .26, .03), P(t + w * .1, y + .3, .03)]; STAT.quad(*(q if fl else q[::-1]), random.choice(['#7d7a74', '#8f8b82', '#6f6d69']))
            t += w + 1.2 + R() * 4.5
for a in ((2, 1), (2, -1), (0, 1), (0, -1)): side(*a)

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
GO = hf_obj('ground'); SO = to_obj('promenade', SLAB.f); ST = to_obj('buildings and walls', STAT.f)
for o in (GO, SO):             # flat map onto the painted ground
    uv = o.data.uv_layers.new(name='map'); co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); li = np.empty(len(o.data.loops), int); o.data.loops.foreach_get('vertex_index', li)
    q = np.stack([(co[li, 0] + HX) / (2 * HX), (co[li, 1] + HZ) / (2 * HZ)], 1); uv.data.foreach_set('uv', q.ravel())
for name, me in PROTO.items():
    m2 = mat.copy(); m2.name = name; nt = m2.node_tree
    if name not in ('window', 'tall', 'dormer', 'chimney', 'railpost', 'lamp', 'bench'):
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
BW, BH = (420, 280) if QUICK else (1260, 840)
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
TWX = 840 if QUICK else 2048; THY = round(TWX * HZ / HX)
def paint_ground():
    out = np.zeros((THY, TWX, 3), np.float32)
    for r0 in range(0, THY, 128):
        r1 = min(THY, r0 + 128); X, Z = np.meshgrid((np.arange(TWX) + .5) / TWX * 2 * HX - HX, (np.arange(r0, r1) + .5) / THY * 2 * HZ - HZ)
        s, a, *_ = coast(X, Z); d = -s; n1, n2, n3, n4 = vn(X, Z, 37, 1), vn(X, Z, 9, 2), vn(X, Z, 2.3, 3), vn(X, Z, .55, 4); fine = rng.random(X.shape); mix = lambda A, B, t: A * (1 - t[..., None]) + B * t[..., None]
        th = lambda k, w=.16: smooth(.5 - w, .5 + w, msamp(k, X, Z))
        c = np.broadcast_to(hexc('#beb7a9'), (*X.shape, 3)) * (.88 + .16 * n2 + .08 * n4)[..., None]
        g = mix(hexc('#6f9149'), hexc('#89a55a'), n1 * .6 + n2 * .4); g = mix(g, hexc('#a7ae6d'), smooth(.55, .95, n2 * .5 + n3 * .3 + n1 * .3) * .55)
        st = np.sign(np.sin((Z + X * .08) * 2 * math.pi / 9)); g = g * (1 + .035 * st + .10 * (n4 - .5) + .08 * (fine - .5))[..., None]
        c = mix(c, g, th('lawn'))
        pv = hexc('#cfc7b8') * (.9 + .14 * n2 + .08 * n4)[..., None]; c = mix(c, pv, th('paving') * (1 - .0)); c = mix(c, hexc('#d9cbae') * (.9 + .12 * n3 + .1 * n4)[..., None], th('path', .22))
        rd = msamp('road', X, Z); t = hexc('#74797c') * (.9 + .12 * n2 + .1 * n3 + .08 * (fine - .5))[..., None]; c = mix(c, hexc('#dcd6ca'), smooth(.26, .34, rd)); c = mix(c, t, smooth(.44, .52, rd))
        for q in S['road']:    # broken centre line
            for (u0, w0), (u1, w1) in zip(q[1:], q[2:]):
                x0, z0, x1, z1 = u0 - UC, w0 - NC, u1 - UC, w1 - NC; l = math.hypot(x1 - x0, z1 - z0)
                if l < 4: continue
                al = ((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / l; ac = abs((X - x0) * (z1 - z0) - (Z - z0) * (x1 - x0)) / l
                c = mix(c, hexc('#e6e6e0'), (1 - smooth(.08, .26, ac)) * (al > 0) * (al < l) * ((al % 8) < 4.2) * (rd > .6) * .85)
        west = 1 - smooth(100, 135, X); bank = smooth(PW, PW + .5, s) * (1 - smooth(PW + 8, PW + 9.5, s)) * west * (1 - th('path')) * (1 - smooth(.3, .5, rd)); c = mix(c, hexc('#5f7a43') * (.8 + .3 * n3 + .2 * n4)[..., None], bank)
        # beach: shingle at the top, sand showing lower down
        sh = mix(hexc('#c6b295'), hexc('#ab967a'), n2 * .6 + n1 * .4); sh = sh * (.78 + .22 * n3 + .30 * n4 + .34 * (fine - .5))[..., None]; sh = mix(sh, hexc('#e2d8c4'), smooth(.80, .97, fine) * .6); sh = mix(sh, hexc('#77695a'), smooth(.88, 1, 1 - fine) * .55)
        for k, w in ((13.5, .8), (17.5, .6), (27, .9)): sh = sh * (1 - .16 * np.exp(-((d - k - 2.2 * (n2 - .5) - 1.2 * np.sin(a * .21)) / w) ** 2))[..., None]
        sa = mix(hexc('#d3c09c'), hexc('#c0aa85'), n1 * .5 + n2 * .5) * (.94 + .06 * np.sin(d * 2.1 + 5 * n2 + a * .05) + .05 * (fine - .5))[..., None]
        b = mix(sh, sa, smooth(36, 50, d + 16 * (n1 - .5) + 9 * (n2 - .5))); b = mix(b, hexc('#8c8a72') * (.8 + .3 * n3)[..., None], smooth(70, 100, d) * .7); c = mix(c, b, (s < 0) * 1.)
        # lower promenade
        pm = hexc('#d8cdbb') * (.93 + .08 * n2 + .06 * n4)[..., None]; j = np.minimum(abs((a % 3) - 1.5) * 1., 1.5); pm = pm * (1 - .10 * (j > 1.42) - .10 * (abs((s % 1.9) - .95) > .87))[..., None]; pm = mix(pm, hexc('#c08d74') * (.95 + .08 * n4)[..., None], ((s > 6.9) & (s < 7.7)) * .8)
        c = mix(c, pm, ((s >= 0) & (s < PW)) * 1.)
        # shading
        ii = (np.arange(TWX) + .5) / TWX * BW - .5; jj = (np.arange(r0, r1) + .5) / THY * BH - .5; i0 = np.clip(np.floor(ii).astype(int), 0, BW - 2); j0 = np.clip(np.floor(jj).astype(int), 0, BH - 2); f = np.clip(ii - i0, 0, 1)[None, :]; h = np.clip(jj - j0, 0, 1)[:, None]
        sm = lambda A: (A[j0][:, i0] * (1 - f) + A[j0][:, i0 + 1] * f) * (1 - h) + (A[j0 + 1][:, i0] * (1 - f) + A[j0 + 1][:, i0 + 1] * f) * h
        ao = np.where((s >= 0) & (s < PW), sm(AS), sm(AG)); out[r0:r1] = c * (.40 + .60 * np.clip(ao, 0, 1) ** 1.15)[..., None]
    return np.clip(out, 0, 1)
AG, AS = blur(aoG), blur(aoS); PIX = paint_ground()
def save(a, name):
    h, w = a.shape[:2]; o = np.ones((h, w, 4), np.float32); o[..., :3] = a[::-1]; im = bpy.data.images.new(name, w, h); im.colorspace_settings.name = 'sRGB'; im.pixels.foreach_set(o.ravel()); im.filepath_raw = os.path.join(OUT, name); im.file_format = 'PNG'; im.save(); return im
gimg = save(PIX, 'ground.png')
gm = bpy.data.materials.new('ground'); gm.use_nodes = True; n = gm.node_tree.nodes.new('ShaderNodeTexImage'); n.image = gimg; gm.node_tree.links.new(n.outputs[0], gm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95
for o in (GO, SO): o.data.materials.clear(); o.data.materials.append(gm)

# corner shading
vs, fs = [], []
def addmesh(P, F): k = len(vs); vs.extend(P); fs.extend([[i + k for i in f] for f in F])
addmesh([v.co.copy() for v in GO.data.vertices], [list(p.vertices) for p in GO.data.polygons]); addmesh([v.co.copy() for v in SO.data.vertices], [list(p.vertices) for p in SO.data.polygons]); addmesh([v.co.copy() for v in ST.data.vertices], [list(p.vertices) for p in ST.data.polygons])
for k in ('tree', 'tree2', 'shrub', 'stall', 'chimney', 'dormer'):
    P = [v.co.copy() for v in PROTO[k].vertices]; F = [list(p.vertices) for p in PROTO[k].polygons]
    for (x, y, z, a, sx, sy, sz, cc) in INST[k]:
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
for p, c, cen in STAT.f:
    n = norm(p)
    if n is None: continue
    m = Vector([sum(q[k] for q in p) / len(p) for k in range(3)]); cols_ = c if isinstance(c, list) else [hexc(c) if isinstance(c, str) else np.array(c)] * len(p); ids = []
    for q, cc in zip(p, cols_):
        nn = n
        if cen: h = Vector((q[0] - cen[0], 0, q[2] - cen[1])).normalized(); nn = (h * math.hypot(n.x, n.z) + Vector((0, n.y, 0))).normalized()
        w = Vector(q); w = w + (m - w) * min(.12, .5 / max(.5, (m - w).length)); key = (round(w.x, 1), round(w.y, 1), round(w.z, 1), round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if key not in cache: cache[key] = ao_at(TREE, Vector((w.x, -w.z, w.y)), (n.x, -n.z, n.y))
        k = .42 + .58 * cache[key] ** 1.1; r = tuple(int(np.clip(v * k, 0, 1) * 255 + .5) for v in cc); v = (*[int(round(t * 100)) for t in q], *[int(round(t * 127)) for t in nn], *r)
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
sv = {}; sl = []; si = []
for p, *_ in SLAB.f:
    ids = []
    for q in p:
        k = tuple(int(round(t * 100)) for t in q)
        if k not in sv: sv[k] = len(sl); sl.append(k)
        ids.append(sv[k])
    for k in range(1, len(ids) - 1): si += [ids[0], ids[k], ids[k + 1]]
sl = np.array(sl); sl[:, 0] = np.clip(sl[:, 0], -HX * 100, HX * 100); arr('pp', sl.astype('<i2')); arr('pi', np.array(si, '<u2'))
pr = {}
for name, me in PROTO.items():
    if not INST[name]: continue
    P = [v.co for v in me.vertices]; own = BVHTree.FromPolygons([*P, *[Vector(q) for q in ((-60, -60, -.05), (60, -60, -.05), (60, 60, -.05), (-60, 60, -.05))]], [list(f.vertices) for f in me.polygons] + [[len(P) + i for i in range(4)]])
    c = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['Col'].data.foreach_get('color', c); c = np.maximum(c.reshape(-1, 4)[:, :3], 0); c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); d = {}; vl = []; ix = []; scl = 300 if name not in ('lamp', 'tree', 'tree2') else 200
    flat = name in ('window', 'tall', 'railpost', 'groynepost')
    cn = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)
    for f in me.polygons:
        for li in f.loop_indices:
            q = P[me.loops[li].vertex_index]; n = Vector(cn[li]); w = q + (f.center - q) * .08; dist = 1.2 if name in ('window', 'tall', 'dormer', 'bench', 'deck', 'person') else 4.
            k = 1. if name in ('railpost', 'break', 'parasol') else .45 + .55 * ao_at(own, w, n, dist) ** 1.1
            r = [int(np.clip(v * k / 1.4, 0, 1) * 255 + .5) for v in c[li]]    # stored at 1/1.4 so white stripes can be brighter than the tint
            v = (int(round(q.x * scl)), int(round(q.z * scl)), int(round(-q.y * scl)), int(round(n.x * 127)), int(round(n.z * 127)), int(round(-n.y * 127)), *r)
            if v not in d: d[v] = len(vl); vl.append(v)
            ix.append(d[v])
    a = np.array(vl); arr(name + '.p', a[:, :3].astype('<i2')); arr(name + '.n', a[:, 3:6].astype('i1')); arr(name + '.c', a[:, 6:9].astype('u1')); arr(name + '.i', np.array(ix, '<u2'))
    I = INST[name]; arr(name + '.ip', np.round(np.array([q[:3] for q in I]) * 100).astype('<i2')); arr(name + '.ir', np.array([int(q[3] / 6.28319 * 256) % 256 for q in I], 'u1')); arr(name + '.is', np.clip(np.round(np.array([[q[4], q[5], q[6]] for q in I]) * 50), 1, 255).astype('u1')); arr(name + '.ic', np.clip(np.round(np.array([q[7] for q in I]) * 180), 0, 255).astype('u1')); pr[name] = scl
# coarse map of the tallest thing at each spot, so the page can hide markers behind buildings
OW, OH = 140, 94; oc = np.zeros((OH, OW)); 
for j in range(OH):
    for i in range(OW):
        x, z = -HX + (i + .5) * 3, -HZ + (j + .5) * 2 * HZ / OH; oc[j, i] = max([top(x, z)] + [h for p, h in blocks if inside(p, x, z)])
arr('oc', np.round(np.clip(oc, 0, 60) * 4).astype('u1').ravel())
coast_ = [[round(float(v), 1) for v in pt(s, 0)] for s in np.linspace(sA - 10, sB + 10, 40)]
meta = dict(v=1, vf=VF, hx=HX, hz=HZ, base=BASE, step=STEP, gw=GW, gh=GH, ow=OW, oh=OH, prom=PROM, wall=WALL, U=U, N=N, coast=coast_, tower=[round(tx, 1), round(ty, 1), round(tz, 1), round(th, 1)], proto=pr, a=head)
j = json.dumps(meta, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(os.path.join(OUT, 'model.bin'), 'wb').write(struct.pack('<4sI', b'SEA1', len(j)) + j + bytes(blob_))
print('BIN', os.path.getsize(os.path.join(OUT, 'model.bin')), {k: v[2] for k, v in head.items() if k in ('sp', 'si')})
if not QUICK:
    for im in list(bpy.data.images):
        if im.name.startswith('ao '): bpy.data.images.remove(im)
    gimg.pack(); bpy.context.preferences.filepaths.save_version = 0; bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'seafront.blend'), compress=True)
