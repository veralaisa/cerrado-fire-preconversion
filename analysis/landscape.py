# -*- coding: utf-8 -*-
"""Vegetation profile of the Cerrado for the graphical abstract, drawn as vector shapes.

Used by    graphical_abstract.py
All heights share one scale (M points per metre); y grows downwards; depth d goes from 0 (front) to 1 (back).
"""
import numpy as np
from matplotlib.path import Path
from matplotlib.patches import PathPatch
M, DEPTH = 1.25, 3.7; INKB = '#3a3128'
SAV = ['#5b6238', '#7a7f48', '#979858', '#b5b174']; SAV2 = ['#6a6436', '#8b8247', '#aa9d5b', '#c6b87a']; SAV3 = ['#525c36', '#6f7846', '#8d935a', '#adae78']
FOR = ['#3c472b', '#525e36', '#6c7645', '#8d945c']; FOR2 = ['#46492b', '#626338', '#80804a', '#a09c65']; FAR = ['#8d9a7c', '#9daa8b', '#aeb99c', '#bfc8ae']
BARK = ('#8a745c', '#5b4838')
class Land:
    def __init__(s, ax, gr, seed): s.a, s.gr, s.r, s.z = ax, gr, np.random.default_rng(seed), 3.
    def relief(s, x): return np.clip((290 - np.asarray(x, float)) / 50, 0, 1) * (.55 * np.sin(np.asarray(x) * .085 + 1.2) + .28 * np.sin(np.asarray(x) * .23) + .5)
    def gy(s, d, x=0): return s.gr - DEPTH * d - s.relief(x)     # gentle relief, flat under the crop
    def sc(s, d): return M * (1 - .10 * d)
    def _z(s): s.z += .0005; return s.z
    def polys(s, V, c, a=1):
        """many closed shapes (n, k, 2) of one color in a single path"""
        n, k = V.shape[:2]; P = np.concatenate([V, V[:, :1]], 1).reshape(-1, 2); C = np.tile([1] + [2] * (k - 1) + [79], n)
        s.a.add_patch(PathPatch(Path(P, C), fc=c, ec='none', lw=0, alpha=a, zorder=s._z()))
    def strokes(s, V, c, lw):
        n, k = V.shape[:2]; s.a.add_patch(PathPatch(Path(V.reshape(-1, 2), np.tile([1] + [2] * (k - 1), n)), fc='none', ec=c, lw=lw, capstyle='round', joinstyle='round', zorder=s._z()))
    def leaves(s, x, y, L, c, asp=.45, flat=1.):
        n = len(x); o = s.r.uniform(0, np.pi, n); L = L * s.r.uniform(.7, 1.3, n); u = np.c_[np.cos(o), np.sin(o) * flat]; v = np.c_[-u[:, 1], u[:, 0]] * asp; p = np.c_[x, y]; q = lambda a, b: p + (a * u + b * v) * L[:, None] / 2
        s.polys(np.stack([q(-1, 0), q(-.3, -1), q(.45, -.8), q(1, 0), q(.45, .8), q(-.3, 1)], 1), c)
    def mass(s, x, y, rx, ry, pal, n, L):
        """foliage of one branch: dark leaves below, light ones towards the upper left"""
        for i, (c, w) in enumerate(zip(pal, (.42, .32, .20, .11))):
            m = max(3, int(n * w)); a = s.r.uniform(0, 2 * np.pi, m); q = np.sqrt(s.r.uniform(0, 1, m)) * s.r.normal(1, .10, m) * (1 - .11 * i)
            s.leaves(x - .10 * i * rx + rx * q * np.cos(a), y - .16 * i * ry + ry * q * np.sin(a), L, c)
        m = max(2, n // 14); a = s.r.uniform(-.3, 2.2, m); s.leaves(x + rx * .95 * np.cos(a), y + ry * .95 * np.sin(a), L * .8, INKB, .25)
    def limb(s, P, w0, w1, bark=BARK, lw=.16, hatch=True):
        d = np.gradient(P, axis=0); d /= np.hypot(*d.T)[:, None] + 1e-9; N = np.c_[-d[:, 1], d[:, 0]]; t = np.linspace(0, 1, len(P)); w = (w0 + (w1 - w0) * t ** .8)[:, None] * s.r.uniform(.88, 1.12, (len(P), 1))
        N *= np.sign(N[:, :1] + 1e-9); poly = np.r_[P + N * w, (P - N * w)[::-1]]
        s.a.add_patch(PathPatch(Path(np.r_[poly, poly[:1]]), fc=bark[0], ec=INKB, lw=lw, joinstyle='round', zorder=s._z()))
        s.polys(np.r_[P + N * w * .95, (P + N * w * .15)[::-1]][None], bark[1], .75)                                       # shaded side
        if hatch and w0 > .2:
            k = max(4, int(len(P) * 2.2)); i = s.r.integers(0, len(P) - 1, k); f = s.r.uniform(-.8, .6, k)[:, None]; A = P[i] + N[i] * w[i] * f; s.strokes(np.stack([A, A + d[i] * .28 + N[i] * w[i] * s.r.normal(.1, .2, (k, 1))], 1), INKB, .10)
    def skeleton(s, lean, tort, first, split, levels, dec, up):
        B, tips = [], []
        def go(p, a, l, w, lev):
            n = 9 if lev == levels else 6; P = [np.array(p)]; b = a
            for _ in range(n): b += s.r.normal(0, tort); b += (np.pi / 2 - b) * up; b = np.clip(b, .12, np.pi - .12); P.append(P[-1] + l / n * np.array([np.cos(b), np.sin(b)]))
            k = int(s.r.choice([2, 3], p=[.62, .38])) if lev else 0; w2 = w * (.68 if lev else .3); B.append((np.array(P), w, w2, lev))
            if not lev: tips.append(P[-1]); return
            if lev < levels and s.r.random() < .25: tips.append(P[-2] + s.r.normal(0, .02, 2))
            off = np.linspace(-1, 1, k) + s.r.normal(0, .22, k)
            for o in off: go(P[-1], b + split * o, l * dec * s.r.uniform(.7, 1.2), w2 * .8, lev - 1)
        go((0, 0), np.pi / 2 + lean, first, 1, levels); return B, np.array(tips)
    def tree(s, x, d, h, pal=SAV, kind='savanna', lean=0., tw=None, wide=1., dens=1., far=False, tort=None, levels=3, cl=None):
        k = s.sc(d); r = s.r
        keep, s.r = s.r, np.random.default_rng(int(x * 977 + h * 131 + d * 71)); r = s.r                                      # own seed: a change in one plant leaves the others as they are
        if kind == 'savanna':
            for _ in range(200):                                                                                             # crown above the grass and wider than tall, but not lying down
                B, T = s.skeleton(lean, tort or .26, .42, .72, levels, .66, .05); t = T[:, 1].max(); w = np.ptp(T[:, 0]) / t
                if .7 < w < 1.25 and T[:, 1].min() > .45 * t and abs(T[:, 0].mean()) < .42 * t and min(P[:, 1].min() for P, _, _, q in B if q < levels) > .28 * t: break
            R = cl or .10; n = 85; tw = tw or .030 * h + .05
        else: B, T = s.skeleton(lean, tort or .07, .95, .50, levels, .52, .10); R = cl or .135; n = 210; tw = tw or .017 * h + .06
        top = T[:, 1].max(); f = h * (1 - R * .7) / top; xy = lambda P: np.c_[x + P[:, 0] * f * k * wide, s.gy(d, x) - P[:, 1] * f * k]
        H = h * k; o = np.argsort(T[:, 1]); T = xy(T[o]); back = r.random(len(T)) < .45; L = .32 if kind == 'savanna' else .36
        def fol(q): rr = R * H * r.uniform(.72, 1.25); m = int(n * dens * (rr / 1.4) ** 1.5) + 12; s.mass(q[0], q[1] - rr * .12, rr * r.uniform(1.1, 1.5), rr * r.uniform(.62, .85), pal, m, L)
        for q in T[back]: fol(q)
        if far:
            for P, w0, w1, lev in B:
                if lev > 1: s.limb(xy(P), w0 * tw * k * .8, w1 * tw * k * .8, ('#b9b2a2', '#a39b8a'), .06, False)
        else:
            for P, w0, w1, lev in sorted(B, key=lambda b: b[3]): s.limb(xy(P), max(.07, w0 * tw * k), max(.05, w1 * tw * k), lw=.16 if lev > 1 else .11)
        for q in T[~back]: fol(q)
        s.r = keep
    def shrub(s, x, d, h, pal):
        k = s.sc(d); y = s.gy(d, x); r = s.r
        for _ in range(4):
            q = np.array([x + r.normal(0, .38) * h * k, y - h * k * r.uniform(.5, .82)]); t = np.linspace(0, 1, 5)[:, None]; P = np.array([x, y]) * (1 - t) + q * t; P[1:-1] += r.normal(0, .12, (3, 2)); s.limb(P, .13, .07, lw=.09, hatch=False); s.mass(*q, h * k * r.uniform(.22, .36), h * k * r.uniform(.16, .26), pal, int(26 + 22 * h), .36)
    def blades(s, x0, x1, d0, d1, n, h, sd, cols, lw=.13, spread=.35, xfun=None):
        """grass from the back to the front, in bands so that near blades cover the far ones"""
        for e in np.linspace(d1, d0, 9)[:-1]:
            for c in s.r.permutation(np.array(cols, dtype=object)):
                m = max(2, n // 8 // len(cols)); d = e - s.r.uniform(0, (d1 - d0) / 8, m); x = s.r.uniform(x0, x1, m); g = np.maximum(.15, s.r.normal(h, sd, m)) * s.sc(e)
                if xfun is not None: g = g * xfun(x)
                b = s.r.normal(0, spread, m) * g; y = s.gy(d, x); s.strokes(np.stack([np.c_[x, y], np.c_[x + b * .3, y - g * .6], np.c_[x + b, y - g]], 1), c, lw)
    def ground(s, x0, x1, c, c2, ends=(1, 1)):
        """soil surface seen from the side: soft back edge, thin line in front following the relief"""
        m = int((x1 - x0) * 1.1) + 2; xx = np.linspace(x0, x1, m); e = np.interp(xx, [x0, x0 + 2, x0 + 7, x1 - 7, x1 - 2, x1], [1 - ends[0], 1 - .4 * ends[0], 1, 1, 1 - .4 * ends[1], 1 - ends[1]]) + s.r.normal(0, .03, m)
        back = np.c_[xx, s.gy(0, xx) - (DEPTH + .5) * e]; front = np.c_[xx, s.gy(0, xx) + .7 + s.r.normal(0, .05, m)]
        s.polys(np.r_[front, back[::-1]][None], c); n = int((x1 - x0) * 2.4)
        X = s.r.uniform(x0 + 5 * ends[0], x1 - 5 * ends[1], n); Y = s.gy(0, X) + .4 - DEPTH * .8 * s.r.uniform(0, 1, n) ** 1.5; w = s.r.uniform(.4, 1.6, n)
        s.strokes(np.stack([np.c_[np.maximum(X - w / 2, x0 + .3), Y], np.c_[np.minimum(X + w / 2, x1 - .3), Y]], 1), c2, .10); s.strokes(front[None], '#7d6b57', .2)
    def tussock(s, x, d, h, cols):
        """bunch of native grass: blades that open from one base, a few with seed heads"""
        k = s.sc(d) * h; n = int(s.r.integers(16, 26)); y = s.gy(d, x); b = s.r.normal(0, .36, n); g = s.r.uniform(.55, 1.05, n) * k * (1 - .35 * np.abs(b)); x0 = x + s.r.normal(0, .12, n) * k
        V = np.stack([np.c_[x0, np.full(n, y)], np.c_[x0 + b * g * .35, y - g * .62], np.c_[x0 + b * g * 1.1, y - g]], 1)
        for i, c in enumerate(cols): s.strokes(V[i::len(cols)], c, .13)
        q = V[g > .85 * k][:4]; s.strokes(np.stack([q[:, 2], q[:, 2] + (.05, -.22)], 1), '#a98a55', .26) if len(q) else None
    def palm(s, x, d, h):
        """low palm of the savanna, almost without a stem"""
        k = s.sc(d) * h; c = np.array([x, s.gy(d, x) - .28 * k]); s.limb(np.array([(x, s.gy(d, x)), (x, c[1] + .1), c]), .16, .13, lw=.09, hatch=False)
        for a in np.linspace(.15, np.pi - .15, 9) + s.r.normal(0, .08, 9):
            u = np.linspace(0, 1, 9); l = k * s.r.uniform(.62, .85); P = np.c_[c[0] + l * np.cos(a) * u, c[1] - l * np.sin(a) * u + .32 * l * u ** 2]; col = ['#66753f', '#7f8c50', '#98a064'][s.r.integers(3)]; s.strokes(P[None], '#4f5b33', .12)
            for i in range(2, 9):
                for q in (-1, 1): v = np.array([np.cos(a + q * .85), -np.sin(a + q * .85)]) * l * .26 * (1.1 - u[i] * .5); s.strokes(np.array([[P[i], P[i] + v + (0, .05 * l)]]), col, .13)
    def stump(s, x, d, h, w):
        y = s.gy(d, x); k = s.sc(d); w, h = w * k, h * k; s.limb(np.array([(x, y + .1), (x + .02, y - h * .5), (x + .05, y - h)]), w * .62, w * .5, lw=.13)
        t = np.linspace(0, 2 * np.pi, 16)[:-1]; s.polys(np.c_[x + .05 + w * .5 * np.cos(t), y - h + w * .17 * np.sin(t)][None], '#cdb48c'); s.strokes(np.c_[x + .05 + w * .5 * np.cos(t), y - h + w * .17 * np.sin(t)][None], INKB, .08)
    def branch(s, x, d, l, a, w=.16):
        """fallen branch with a few broken twigs"""
        k = s.sc(d); y = s.gy(d, x) - .15; t = np.linspace(0, 1, 7); P = np.c_[x + l * k * np.cos(a) * t, y - abs(l * k * np.sin(a)) * t + s.r.normal(0, .06, 7)]; s.limb(P, w * k, w * k * .45, ('#9c8a74', '#6e5c4b'), .09, False)
        for i in (2, 4, 5): e = P[i] + (l * k * .22 * s.r.uniform(-.4, 1), -l * k * s.r.uniform(.1, .22)); s.strokes(np.array([[P[i], e]]), '#6e5c4b', .16)
    def termite(s, x, d, h):
        k = s.sc(d) * h; y = s.gy(d, x); P = np.array([(-.62, 0), (-.55, .3), (-.40, .55), (-.30, .82), (-.12, .98), (.08, 1), (.20, .85), (.36, .66), (.40, .42), (.56, .2), (.64, 0)]) * (k, -k) + (x, y)
        s.a.add_patch(PathPatch(Path(np.r_[P, P[:1]]), fc='#b98a62', ec=INKB, lw=.18, zorder=s._z())); s.polys((np.array([(.02, .97), (.08, 1), (.20, .85), (.36, .66), (.40, .42), (.56, .2), (.64, 0), (.16, 0), (.20, .4), (.1, .7)]) * (k, -k) + (x, y))[None], '#8a6142', .8)
        q = s.r.uniform((-.35, .08), (.4, .8), (22, 2)) * (k, -k) + (x, y); s.strokes(np.stack([q, q + s.r.normal((.02, .12), .06, (22, 2)) * k], 1), INKB, .09)
    def buriti(s, x, d, h):
        k = s.sc(d); y0 = s.gy(d, x); r = s.r; t = np.linspace(0, 1, 16); xs = x + .25 * np.sin(t * 2.2) * k; H = (h - 1.9) * k; P = np.c_[xs, y0 - H * t]; s.limb(P, .22 * k, .17 * k, ('#a3917a', '#6f5d4a'), .15, False)
        q = P[1:-1:1]; s.strokes(np.stack([q - (.2 * k, 0), q + (.18 * k, .05)], 1), INKB, .09); c = P[-1]
        ang = np.r_[np.linspace(-.95, -.45, 4), np.linspace(-.3, np.pi + .3, 17), np.linspace(np.pi + .45, np.pi + .95, 4)]; dead = (ang < -.4) | (ang > np.pi + .4)
        for i in np.argsort(-dead.astype(int) * 2 + r.random(len(ang))):
            a = ang[i] + r.normal(0, .07); l = k * r.uniform(1.1, 1.75) * (.8 if dead[i] else 1); u = np.linspace(0, 1, 6); pet = np.c_[c[0] + l * np.cos(a) * u, c[1] - l * np.sin(a) * u + .25 * l * u ** 2]; col = ('#a98d5c', '#876c43') if dead[i] else [('#5b7040', '#3e5230'), ('#768a50', '#4e6338'), ('#92a064', '#5d7040')][r.integers(3)]
            s.strokes(pet[None], col[1], .17); e = pet[-1]; b = a - .25 * np.sign(np.cos(a)) + np.linspace(-1.35, 1.35, 17); q = k * r.uniform(.62, .95) * (1 - .25 * np.abs(np.linspace(-1, 1, 17)))
            tip = np.c_[e[0] + q * np.cos(b), e[1] - q * np.sin(b) + .22 * q]; mid = e + (tip - e) * .55 - (0, .05 * k); w = np.c_[np.sin(b), np.cos(b)] * .10; s.polys(np.stack([np.repeat(e[None], 17, 0), mid + w, tip, mid - w], 1), col[0]); s.strokes(np.stack([np.repeat(e[None], 17, 0), tip], 1)[::3], col[1], .07)
    def fence(s, x0, x1, d):
        k = s.sc(d); X = np.arange(x0, x1, 3.1 * k); X = X + s.r.normal(0, .15, len(X)); tops = []
        for x in X: y = s.gy(d, x); h = 1.35 * k * s.r.uniform(.93, 1.05); l = s.r.normal(0, .08); tops.append((x + l, y - h)); s.limb(np.array([(x, y), (x + l * .5, y - h / 2), (x + l, y - h)]), .13, .11, lw=.10, hatch=False)
        T = np.array(tops)
        for f in (.90, .64, .38): yy = s.gy(d, T[:, 0]); W = np.c_[T[:, 0], yy + (T[:, 1] - yy) * f]; s.strokes(W[None], '#5e554b', .11)
    def nelore(s, x, d, face=1, graze=False, tone='#e9e4da', size=1.):
        k = s.sc(d) * size; y = s.gy(d, x); q = lambda P: np.array(P) * (k * face, -k) + (x, y); A = lambda P, c, lw=.10: s.a.add_patch(PathPatch(Path(np.r_[q(P), q(P)[:1]]), fc=c, ec=INKB, lw=lw, joinstyle='round', zorder=s._z())); j = s.r.normal(0, .05, 4)
        for i, (lx, c) in enumerate(((-.72, '#bdb5a6'), (.50, '#bdb5a6'), (-.90, tone), (.66, tone))): e = lx + j[i]; A([(lx - .12, .85), (lx - .08, .42), (e - .06, .05), (e - .07, 0), (e + .08, 0), (e + .06, .42), (lx + .13, .85)], c, .08)
        s.strokes(q([(-1.08, 1.28), (-1.16, 1.0), (-1.13, .62), (-1.15, .5)])[None], INKB, .16)
        body = [(-1.06, 1.30), (-.95, 1.40), (-.5, 1.42), (.10, 1.44), (.24, 1.50), (.36, 1.68), (.52, 1.72), (.66, 1.62), (.76, 1.48)]
        if graze: body += [(.95, 1.28), (1.18, .82), (1.24, .58), (1.44, .26), (1.38, .12), (1.24, .14), (1.06, .48), (.92, .62), (.80, .60)]
        else: body += [(.95, 1.58), (1.10, 1.70), (1.24, 1.68), (1.52, 1.36), (1.50, 1.26), (1.36, 1.26), (1.14, 1.36), (1.00, 1.02), (.86, .70)]
        body += [(.62, .72), (.1, .66), (-.5, .72), (-.80, .74), (-1.02, .90)]; A(body, tone); s.polys(q([(.62, .72), (.1, .66), (-.5, .72), (-.80, .74), (-.98, .92), (-.5, .92), (.1, .88), (.7, .95)])[None], '#b3a998', .8)
        s.polys(q([(.30, 1.52), (.36, 1.68), (.52, 1.72), (.64, 1.54)])[None], '#a59c8c', .8); hx, hy = (1.16, .74) if graze else (1.10, 1.60); s.polys(q([(hx, hy), (hx - .20, hy - .12), (hx - .22, hy - .26), (hx - .06, hy - .14)])[None], '#8f8575')
    def soy(s, x0, x1):
        cx = (x0 + x1) / 2; n = int((x1 - x0) / 1.95); xf = np.linspace(x0 + .9, x1 - .9, n); y = lambda d: s.gr - DEPTH * d; X = lambda i, d: cx + (xf[i] - cx) * (1 - .07 * d)
        for i in range(n - 1): t = np.array([0, 1.]); s.polys(np.r_[np.c_[(X(i, t) + X(i + 1, t)) / 2 - .32, y(t)], np.c_[(X(i, t) + X(i + 1, t)) / 2 + .32, y(t)][::-1]][None], '#93704e', .75)
        D = 1 - np.linspace(0, 1, 17) ** 1.1
        for d in D:
            k = s.sc(d) * (1 - .12 * d)
            for i in range(n):
                x = X(i, d) + s.r.normal(0, .07); h = .8 * k * s.r.uniform(.9, 1.1); yy = y(d) + s.r.normal(0, .06); t = np.array([[x, yy], [x + s.r.normal(0, .08), yy - h * .8]]); s.strokes(t[None], '#5a6236', .11)
                for c, m, f, w in (('#56652f', 13, .40, 1.25), ('#717f42', 11, .64, 1.1), ('#949b5b', 6, .90, .8)): s.leaves(x + s.r.uniform(-.5, .5, m) * w * k, yy - h * (f + s.r.uniform(-.2, .16, m)), .40 * (1 - .2 * d), c, .68)


DRY = ['#b59a58', '#c8b06c', '#9c9150', '#8a8a4a', '#d3bf83']
GREEN = ['#8d9048', '#a3a156', '#777f40', '#b9ae66']


def landscape(ax, ground, x):
    """Grassland, savanna and forest up to the conversion; then pasture or agriculture. x: limits of the parts, in points."""
    I = Land(ax, ground, 11)
    r = I.r
    g0, g1, f0, n1, p0, p1, a0, a1 = x
    s = lambda u: g1 + u * (f0 - g1)
    f = lambda u: f0 + u * (n1 - f0)
    # ---- native vegetation, from the back to the front
    I.ground(g0, n1 + 1, '#e6dcc0', '#c9b68a', (1, 0))
    I.blades(g0 + 2, f0 + 3, .5, .92, 420, .3, .08, DRY[:4], .08)                            # open terrain behind the grass
    for u, h in ((.05, 11), (.15, 13.6), (.26, 12.2), (.37, 14.4), (.48, 12.8), (.58, 14.2), (.68, 13), (.78, 14.6), (.88, 12.6)):
        I.tree(f(u), 1, h, FAR, 'forest', r.normal(0, .05), far=True, dens=.7, cl=.17)
    trees = ((.02, .55, 3.3, SAV, .30, .95, .34), (.09, .3, 5.3, SAV2, -.26, .95, .30), (.165, .75, 4.0, SAV3, .20, .95, .36), (.235, .25, 6.4, SAV, .24, .9, .32), (.31, .65, 3.7, SAV2, -.34, 1., .36),
             (.385, .2, 5.7, SAV3, -.18, .95, .33), (.46, .7, 4.7, SAV2, .28, .9, .30), (.53, .3, 6.9, SAV, -.22, .85, .30), (.61, .6, 4.3, SAV3, .32, .95, .35), (.685, .25, 5.9, SAV2, .16, .95, .33),
             (.76, .7, 3.6, SAV, -.30, 1., .36), (.835, .3, 6.6, SAV3, .22, .9, .31), (.92, .55, 5.0, SAV2, -.24, .95, .33))
    for far in (True, False):                                                                # trees of 3 to 7 m; the grass in the middle
        for u, d, h, p, l, w, t in sorted(trees, key=lambda q: -q[1]):
            if (d > .4) == far:
                I.tree(s(u), d, h, p, lean=l, wide=w, tort=t)
        if far:
            for q, d, h, p in ((g0 + 6, .62, 1.3, SAV2), (g0 + 16, .7, 1.5, SAV), (g0 + 30, .6, 1.2, SAV3), (s(.055), .7, 1.4, SAV3), (s(.13), .5, 1.6, SAV), (s(.27), .5, 1.3, SAV2), (s(.35), .62, 1.7, SAV3),
                               (s(.5), .5, 1.5, SAV2), (s(.575), .72, 1.3, SAV), (s(.65), .6, 1.6, SAV3), (s(.8), .5, 1.4, SAV2), (s(.88), .7, 1.5, SAV)):
                I.shrub(q, d, h, p)
            I.blades(g0 + 1, f0 + 2, .25, .5, 860, .8, .13, DRY, .09)
            I.palm(s(.2), .4, 2.1)
            I.palm(s(.44), .35, 1.8)
            I.palm(s(.73), .4, 2.)
    for u, d, h, p in ((.1, .6, 12.6, FOR2), (.27, .65, 15.2, FOR), (.44, .6, 13.4, FOR2), (.62, .65, 15.4, FOR), (.8, .6, 13.8, FOR2)):
        I.tree(f(u), d, h, p, 'forest', r.normal(0, .06), wide=.92, dens=.7, cl=.125)
    for q in np.arange(f0, n1 - 1, 1.7):
        I.shrub(q + r.normal(0, .5), .5, r.uniform(1.4, 3.4), [FOR, FOR2, SAV3][r.integers(3)])
    for u, d, h, p in ((.2, .3, 14.4, FOR), (.36, .28, 13, FOR2), (.53, .35, 15.6, FOR), (.7, .3, 13.6, FOR2), (.89, .33, 15.2, FOR)):
        I.tree(f(u), d, h, p, 'forest', r.normal(-.02, .05), wide=.9, dens=.7, cl=.125)
    I.buriti(f0 - 1.5, .3, 13.6)
    I.buriti(f0 + 2.6, .2, 11.2)
    for q in np.arange(f0 + 4, n1 - 1, 2.6):
        I.shrub(q + r.normal(0, .7), .12, r.uniform(.8, 2.), [FOR2, FOR, SAV3][r.integers(3)])
    for q in np.arange(g0 + 1.5, g1 + 1, 1.35):
        I.tussock(q + r.normal(0, .5), r.uniform(.02, .45), r.uniform(.8, 1.1), DRY)
    I.blades(g0 + .8, f0 + 3, 0, .27, 1300, .75, .14, DRY, .10)
    I.termite(g0 + .62 * (g1 - g0), .22, 1.7)
    for q in np.arange(g1 + 1, f0, 3.2):
        I.tussock(q + r.normal(0, 1), r.uniform(.03, .35), r.uniform(.75, 1.05), DRY)
    I.blades(f0 + 1, n1 - 1, 0, .3, 560, .5, .2, ['#5f7140', '#7b8a4e', '#4b5d36'], .11)
    # ---- conversion: bare soil, stumps and fallen branches
    I.ground(n1, p0 + 1, '#cfae88', '#a07c5a', (0, 0))
    I.blades(n1 - 2, n1 + 1.3, 0, 1, 110, .55, .2, DRY[:4], .10)
    I.blades(p0 - 1.6, p0 + 1, 0, 1, 90, .38, .06, GREEN, .10, .18)
    k = (p0 - n1) / 12
    for u, d, l, a in ((1.6, .75, 2.8, .12), (8.6, .85, 2.2, .1), (4.8, .3, 3.1, .2), (6.8, .08, 2.2, .1), (9.3, .35, 2.4, .15)):
        I.branch(n1 + u * k, d, l, a)
    for u, d, h, w in ((3.4, .55, .7, .55), (8.2, .6, .5, .45), (1.5, .15, .6, .6), (6.1, .7, .55, .5), (10.4, .12, .6, .55)):
        I.stump(n1 + u * k, d, h, w)
    # ---- pasture
    I.ground(p0, p1, '#c9c488', '#a5a35f', (0, 0))
    I.blades(p0 + .5, p1 - .5, .7, .9, 640, .42, .04, GREEN, .09, .18)
    I.fence(p0 + 1.5, p1 - .5, .8)
    I.tree(p0 + .8 * (p1 - p0), .62, 6.8, SAV3, lean=-.12, wide=1.2, tort=.2, dens=1.2, cl=.11)
    I.blades(p0 + .5, p1 - .5, .22, .7, 1700, .45, .04, GREEN, .10, .18)
    for u, d, face, graze, tone, size in ((.17, .42, 1, True, '#e9e4da', 1), (.42, .5, -1, False, '#ded7ca', .97), (.6, .24, 1, False, '#f0ece4', 1.02)):
        I.nelore(p0 + u * (p1 - p0), d, face, graze, tone, size)
    I.blades(p0 + .3, p1 - .3, 0, .2, 1400, .45, .04, GREEN, .11, .18)
    # ---- agriculture
    I.ground(a0, a1, '#c8ab84', '#a58561', (0, 0))
    I.soy(a0 + .2, a1 - .2)
