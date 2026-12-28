# -*- coding: utf-8 -*-
"""Graphical abstract: English version for submission and Portuguese version for the site.

Generates  figures/graphical-abstract-en and graphical-abstract-pt (PNG)
Reads      build/data/fig6-before-after.json, build/data/fig9-seasonality.json,
           data/v3/csv-annual-burned-4origens-*.csv (curves of forest, t = -15 to +15)
Paper      graphical abstract

Top: vegetation profile of the Cerrado (landscape.py), illustrative, up to the conversion at t = 0; pasture and agriculture
are alternative destinations. Below: percentage of the converted forest area that burned in each year relative to conversion,
conversions of 1990-2020 (as in Figure 5). Right: all native vegetation, five years before and after conversion (Table S3).
CHECK stops the script if the data no longer give the values quoted in the manuscript and in the highlights.
5118 x 2046 px at 1000 dpi, drawn at its printed width (13 cm). All positions are in points, y downwards.
"""
import json
import os
import sys

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require
from landscape import M as METER, landscape
from paper_common import COHORTS, ORIGINS, load_annual, relative

SRC, SHARE = (os.path.join(DATA, f) for f in ('fig6-before-after.json', 'fig9-seasonality.json'))
require(SRC, SHARE)
with open(SRC, encoding='utf-8') as f:
    D = json.load(f)
with open(SHARE, encoding='utf-8') as f:
    M = json.load(f)
TARGETS = ('pasture', 'agriculture')
early = {t: D[t]['Forest']['earlier']['mean'] for t in TARGETS}
ALL = {t: D[t]['All'] for t in TARGETS}
share = {(t, w): sum(M[t][w]['c'][a:b]) for t, (a, b) in {'agriculture': (3, 6), 'pasture': (9, 11)}.items() for w in ('pre', 'post')}

# ---- values quoted in the text: the build stops if one of them changes
CHECK = {('early', 'pasture'): (104, 69, 143), ('early', 'agriculture'): (211, 139, 286), ('after', 'pasture'): (-53, -59, -47), ('after', 'agriculture'): (-77, -82, -71),
         ('share', 'pasture'): (19, 33), ('share', 'agriculture'): (6, 24), ('rate', 'pasture'): (4.7, 2.2), ('rate', 'agriculture'): (15.6, 3.6)}
trio = lambda r: tuple(round(r[k]) for k in ('change', 'lo', 'hi'))
got = {}
for t in TARGETS:
    got.update({('early', t): trio(early[t]), ('after', t): trio(ALL[t]['change']), ('share', t): tuple(round(share[t, w]) for w in ('pre', 'post')),
                ('rate', t): tuple(round(ALL[t][w]['rate'], 1) for w in ('pre', 'post'))})
    assert round(early[t]['p_holm'], 3) == .004 and ALL[t]['change']['p_holm'] < .001, f'review the p-values: {t}'
assert got == CHECK, f'values differ from the manuscript: { {k: (got[k], CHECK[k]) for k in CHECK if got[k] != CHECK[k]} }'

# ---- forest: % of the converted area burned in each relative year, conversions of 1990-2020
YEARS_T = np.arange(-15, 16)
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)
curve = {}
for t in TARGETS:
    B, A = load_annual(t.capitalize())
    k = [str(o) for o in ORIGINS].index('Formacao_Florestal')
    ha = relative(B[k])[FIXED][YEARS_T]
    curve[t] = (100 * ha.sum() / ha.notna().mul(A[k][FIXED], axis=0).sum()).to_numpy()
    for r in D[t]['Forest']['years']:                      # the same values as in the data of Figure 6
        if r['from'] == r['to'] and -5 <= r['from'] <= 5:
            assert abs(r['rate'] - curve[t][r['from'] + 15]) < 1e-6
    assert YEARS_T[curve[t].argmax()] == -1
    want = {'pasture': (2.2, 5.9, 2.0), 'agriculture': (2.0, 9.3, 1.3)}[t]
    assert tuple(round(curve[t][k + 15], 1) for k in (-5, -1, 5)) == want, f'curve of {t} differs from the published one'

NAT, INK, AXIS, RULE, SHADE = '#3d5a35', '#2b2b2b', '#7a7a7a', '#b5b5b5', '#ececea'
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
SMALL, LARGE = 7, 9
PX, PY, DPI = 5118, 2046, 1000                            # 130 mm wide
W, H = 72 * PX / DPI, 72 * PY / DPI                       # 368.5 x 147.3 pt
TEXT = {
    'en': dict(title='Forest: burned area before and after conversion', versus=('Five years before', 'vs. earlier years'), low={'pasture': 'pasture', 'agriculture': 'agriculture'}, conv='conversions of 1995–2020', parts=('Grassland', 'Savanna', 'Forest', 'Pasture', 'or', 'Agriculture'), shown='shown in the chart',
               illus='Illustrative', before='Five years before', after='Five years after', y=('% of converted', 'area burned'), x='Years relative to conversion (t)',
               to={'pasture': 'Forest to pasture', 'agriculture': 'Forest to agriculture'}, use={'pasture': 'Pasture', 'agriculture': 'Agriculture'},
               all=('All native vegetation,', 'after conversion'), unit=('% of converted area', 'burned per year'), pair=('before', 'after'), note=('Five years before vs.', 'after, conversions of', '1990–2020', 'Lines: 95% CI'), dec='.',
               end='Lower burned area after conversion reflects native vegetation loss, not ecological recovery.'),
    'pt': dict(title='Floresta: área queimada antes e depois da conversão', versus=('Cinco anos antes', 'vs. anos anteriores'), low={'pasture': 'pastagem', 'agriculture': 'agricultura'}, conv='conversões 1995–2020', parts=('Campo', 'Savana', 'Floresta', 'Pastagem', 'ou', 'Agricultura'), shown='mostrada no gráfico',
               illus='Ilustrativo', before='Cinco anos antes', after='Cinco anos depois', y=('% da área', 'convertida queimada'), x='Anos relativos à conversão (t)',
               to={'pasture': 'Floresta para pastagem', 'agriculture': 'Floresta para agricultura'}, use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'},
               all=('Toda a vegetação', 'nativa, antes e depois'), unit=('% da área convertida', 'queimada por ano'), pair=('antes', 'depois'), note=('Cinco anos antes vs.', 'depois, conversões', 'de 1990–2020', 'Linhas: IC de 95%'), dec=',',
               end='Menos fogo depois da conversão reflete perda da vegetação nativa, não recuperação ecológica.'),
}
sign = lambda v: f'{v:+.0f}%'.replace('-', '−')


def draw(lang):
    T = TEXT[lang]
    fig = plt.figure(figsize=(W / 72, H / 72), dpi=DPI, facecolor='white')
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis('off')
    pct = lambda v: f'{v:.1f}%'.replace('.', T['dec'])
    texts = []

    def txt(x, y, s, size=SMALL, weight='medium', ha='left', color=INK, rotation=0):      # y = baseline
        texts.append(ax.text(x, y, s, fontsize=size, weight=weight, ha=ha, va='baseline', color=color, rotation=rotation, rotation_mode='anchor', zorder=9))

    line = lambda xs, ys, color=AXIS, lw=.5, z=2: ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', solid_joinstyle='round', zorder=z)
    box = lambda x, y, w, h, color, z=1: ax.add_patch(Rectangle((x, y), w, h, fc=color, ec='none', lw=0, zorder=z))
    X = lambda t: 36 + (t + 15) * 7.7

    # ---- landscape: native vegetation up to the conversion, then pasture or agriculture
    ground = 48.5
    g0, g1, f0, n1, p0, p1, a0, a1 = part = (32, 53, 115, 146, 158, 206, 222, X(15.5))
    landscape(ax, ground, part)
    txt(4, 7.4, T['title'], LARGE, 'bold')
    for x, y, s in zip(((g0 + g1) / 2, (g1 + f0) / 2, (f0 + n1) / 2, (p0 + p1) / 2, (p1 + a0) / 2, (a0 + a1) / 2), (16.2,) * 6, T['parts']):
        txt(x, y, s, ha='center')
    low = 27.8                                                                             # scale of all heights
    line([low] * 2, [ground, ground - 10 * METER], INK, .5)
    for y in (ground, ground - 10 * METER):
        line([low - 1.2, low + 1.2], [y] * 2, INK, .5)
    txt(low - 2.8, ground - 5 * METER + 2.5, '10 m', ha='right')
    line([f0, f0, n1, n1], [50, 51.5, 51.5, 50], INK, .5)
    txt((f0 + n1) / 2, 57.8, T['shown'], ha='center')
    txt(a1, 57.8, T['illus'], ha='right')

    # ---- forest, year by year
    base, top = 114.3, 67.6
    Y = lambda v: base - 1.7 - 4.25 * v
    axis, right = X(-15.5), X(15.5)
    for a, b in ((-5, -1), (1, 5)):
        box(X(a - .5), top, X(b + .5) - X(a - .5), base - top, SHADE, 0)
    txt(X(-.5), top - 2.2, T['before'], ha='right')
    txt(X(.5), top - 2.2, T['after'])
    line([X(0)] * 2, [top, base], INK, .5, 1)
    at = lambda t, k: curve[t][k + 15]
    for t in reversed(TARGETS):
        line(X(YEARS_T), Y(curve[t]), COL[t], 1.13, 4)
        ax.plot([X(-1)], [Y(at(t, -1))], 'o', ms=3.2, mfc=COL[t], mec='white', mew=.5, zorder=6)
        line([X(.5) + 2, X(.5) + 9], [Y(at(t, -1)) + .6] * 2, COL[t], 1.13, 5)
        txt(X(.5) + 11, Y(at(t, -1)) + 3, T['to'][t])
    txt(X(-2) - 3, Y(at('agriculture', -1)) + 2.8, pct(at('agriculture', -1)), ha='right')
    line([X(-2.65), X(-1) - 2.2], [Y(at('pasture', -1))] * 2, INK, .4, 5)
    txt(X(-2.65) - 1.5, Y(at('pasture', -1)) + 2.5, pct(at('pasture', -1)), ha='right')
    # five years before conversion vs. earlier years, on the left
    for y, s in zip((71.1, 78.4), T['versus']):
        txt(34, y, s)
    for y, t in ((85.7, 'agriculture'), (93, 'pasture')):
        txt(34, y, sign(early[t]['change']), weight='bold')
        txt(34 + 24.6, y, T['low'][t])
    txt(34, 100.3, T['conv'])
    line([axis] * 2, [Y(10), Y(0)])
    line([axis, right], [base] * 2)
    for v in (0, 5, 10):
        line([axis - 2, axis], [Y(v)] * 2)
        txt(axis - 3.5, Y(v) + 2.5, str(v), ha='right')
    for x, s in zip((9.5, 18), T['y']):
        txt(x, 91, s, ha='center', rotation=90)
    for t in range(-15, 16, 5):
        line([X(t)] * 2, [base, base + 1.8])
        txt(X(t), base + 8.8, f'{t:+d}'.replace('-', '−') if t else '0', ha='center')
    txt(X(0), base + 17, T['x'], ha='center')

    # ---- right: all native vegetation, before and after conversion
    x0, end, k = 285, W - 4, 1.88
    line([x0 - 6] * 2, [3, 130], RULE)
    for y, s in zip((8.2, 16.6), T['all']):
        txt(x0, y, s, weight='bold')
    for y, s in zip((25.4, 33.6), T['unit']):
        txt(x0, y, s)
    for y, t in ((46.5, 'pasture'), (75.5, 'agriculture')):
        txt(x0, y, T['use'][t])
        txt(end, y, sign(ALL[t]['change']['change']), LARGE, 'bold', 'right')
        for i, (w, s) in enumerate(zip(('pre', 'post'), T['pair'])):
            r, u = ALL[t][w], y + 4 + i * 9
            box(x0, u, k * r['rate'], 6.4, COL[t] if i else NAT)
            line([x0 + k * r['lo'] - .35, x0 + k * r['hi'] + .35], [u + 3.2] * 2, 'white', 1.5, 5)
            line([x0 + k * r['lo'], x0 + k * r['hi']], [u + 3.2] * 2, INK, .6, 6)
            txt(x0 + k * r['hi'] + 2.2, u + 5.7, f"{pct(r['rate'])} {s}")
        line([x0] * 2, [y + 2.5, y + 21], INK, .5, 6)
    for i, s in enumerate(T['note']):
        txt(x0, 105.2 + i * 8.2, s)
    line([4, end], [134.6, 134.6], RULE)
    txt(4, 143.8, T['end'], weight='bold')

    # warning (also in the page of the GitHub run) if a text leaves the image or covers another one; positions are set for Montserrat
    fig.canvas.draw()
    boxes = [(q.get_text(), q.get_window_extent()) for q in texts] if 'Montserrat' in FONTS else []
    warn = lambda m: print(f'::warning::graphical abstract, {lang}: {m}')
    for i, (s, b) in enumerate(boxes):
        if b.x0 < 0 or b.x1 > PX or b.y0 < 0 or b.y1 > PY:
            warn(f'"{s}" outside the image')
        for s2, b2 in boxes[:i]:
            dx, dy = min(b.x1, b2.x1) - max(b.x0, b2.x0), min(b.y1, b2.y1) - max(b.y0, b2.y0)
            if dx > 0 and dy > .25 * min(b.height, b2.height):
                warn(f'"{s}" over "{s2}" ({72 * dx / DPI:.1f} x {72 * dy / DPI:.1f} pt)')
    return fig


plt.rcParams.update({'font.family': FONTS})
for lang in sys.argv[1:] or TEXT:                          # both languages, or only the one given
    fig = draw(lang)
    out = os.path.join(FIGURES, f'graphical-abstract-{lang}')
    fig.savefig(out + '.png', dpi=DPI, facecolor='white')
    im = Image.open(out + '.png').convert('RGB')
    assert im.size == (PX, PY), im.size
    im.save(out + '.png', dpi=(DPI, DPI))
    print('saved graphical abstract', lang, im.size)
