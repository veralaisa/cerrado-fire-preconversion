# -*- coding: utf-8 -*-
"""Graphical abstract of the article: English version for submission and Portuguese version for the site.

Every number is read from build/data/fig6-before-after.json (n2f_boxes.py and the tests write it); CHECK is used only to
stop the script if the data no longer give the values quoted in the manuscript and in the highlights.
2656 x 1062 px, drawn at its printed width (13 cm), so the letter sizes below are the printed ones: 7 pt or more.
"""
import json
import os

import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch, Polygon, Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require

SRC, SHARE = (os.path.join(DATA, f) for f in ('fig6-before-after.json', 'fig9-share.json'))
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

NAT, INK, SOFT = '#3d5a35', '#1f2321', '#eef2ed'
LS = .93 if FONTS[0] == 'Montserrat' else 1.12          # Montserrat has taller lines than DejaVu Sans
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
PX, PY, DPI = 2656, 1062, 2656 / (13 / 2.54)
W, H = PX / DPI, PY / DPI
TEXT = {
    'en': dict(before='BEFORE', conv='CONVERSION', after='AFTER', a='Forest: burned area\nvs. earlier years', c='All native vegetation: converted\narea burned per year',
               bef={'pasture': 'before\npasture', 'agriculture': 'before\nagriculture'}, dest={'pasture': 'Pasture', 'agriculture': 'Agriculture'}, nat='Native\nvegetation', pair=('before', 'after'),
               na='Five years before (t = −5 to −1)\nvs. earlier years (t = −31 to −6),\nconversions of 1995–2020', nc='Five years before vs. five years after,\nconversions of 1990–2020',
               strip='Lower burned area after conversion reflects the replacement\nof native vegetation, not ecological recovery.', dec='.'),
    'pt': dict(before='ANTES', conv='CONVERSÃO', after='DEPOIS', a='Floresta: área queimada em\nrelação a anos anteriores', c='Toda a vegetação nativa: área\nconvertida que queimou por ano',
               bef={'pasture': 'antes da\npastagem', 'agriculture': 'antes da\nagricultura'}, dest={'pasture': 'Pastagem', 'agriculture': 'Agricultura'}, nat='Vegetação\nnativa', pair=('antes', 'depois'),
               na='Cinco anos antes (t = −5 a −1) e\nanos anteriores (t = −31 a −6),\nconversões de 1995–2020', nc='Cinco anos antes e cinco anos depois,\nconversões de 1990–2020',
               strip='A área queimada menor depois da conversão reflete a substituição\nda vegetação nativa, e não uma recuperação ecológica.', dec=','),
}
sign = lambda v: f'{v:+.0f}%'.replace('-', '−')


def draw(lang):
    T = TEXT[lang]
    fig = plt.figure(figsize=(W, H), dpi=DPI, facecolor='white')
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis('off')
    txt = lambda x, y, s, size=7, weight='medium', color=INK, ha='center', va='center', **k: ax.text(x, y, s, fontsize=size, weight=weight, color=color, ha=ha, va=va, linespacing=k.pop('ls', LS), **k)
    box = lambda x0, y0, x1, y1, fc, r=.05: ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f'round,pad=0,rounding_size={r}', fc=fc, ec='none'))
    arrow = lambda p, q, lw=1.1, m=6: ax.add_patch(FancyArrowPatch(p, q, arrowstyle='-|>', mutation_scale=m, lw=lw, color=INK, shrinkA=0, shrinkB=0))
    A, B, C = (.05, 1.93), (2.02, 2.96), (3.05, W - .05)
    foot = 1.70

    # panels a and c have different measures: separate boxes, each with its own title
    for p in (A, C):
        box(p[0], .11, p[1], foot - .05, SOFT)
    # time line relative to conversion
    arrow((.05, .11), (W - .02, .11), 1.2, 7)
    for p, s, fc in ((A, T['before'], NAT), (B, T['conv'], INK), (C, T['after'], INK)):
        m = (p[0] + p[1]) / 2
        half = .36 if p is not B else .46
        box(m - half, .03, m + half, .19, NAT if p is A else '#55554f', .04)
        txt(m, .112, s, 7, 'bold', 'white')

    # a. forest, five years before conversion against the earlier years
    m = (A[0] + A[1]) / 2
    txt(m, .335, T['a'], 7.3, 'bold')
    base, tall, top = 1.02, .33, max(early[t]['change'] for t in TARGETS)
    for x, t in ((m - .45, 'pasture'), (m + .45, 'agriculture')):
        h = tall * early[t]['change'] / top
        ax.add_patch(Rectangle((x - .2, base - h), .4, h, fc=NAT, ec='none'))
        txt(x, base - h - .075, sign(early[t]['change']), 10.5, 'bold')
        txt(x, base + .12, T['bef'][t], 7, 'semibold')
    ax.plot([A[0] + .1, A[1] - .1], [base, base], color=INK, lw=.9)
    txt(m, 1.455, T['na'], 7)

    # b. conversion: native vegetation to pasture or agriculture
    m = (B[0] + B[1]) / 2
    txt(m, .265, 't = 0', 7, 'semibold')
    ax.plot([m - .4, m + .4], [.66, .66], color=NAT, lw=1.6)
    for x, r in ((m - .26, .075), (m, .1), (m + .26, .075)):
        ax.add_patch(Rectangle((x - .016, .55), .032, .11, fc='#6b4a2b', ec='none'))
        ax.add_patch(Circle((x, .55 - r * .7), r, fc=NAT, ec='none'))
    txt(m, .785, T['nat'], 7, 'bold')
    arrow((m, .915), (m, 1.035))
    for y, t in ((1.05, 'pasture'), (1.36, 'agriculture')):
        box(B[0], y, B[1], y + .27, COL[t], .04)
        x = B[0] + .15
        for k in (-1, 0, 1):
            if t == 'pasture':                            # grass
                for d in (-.022, 0, .022):
                    ax.plot([x + k * .075, x + k * .075 + d], [y + .19, y + .08], color=INK, lw=.8, solid_capstyle='round')
            else:                                         # crop rows
                ax.add_patch(Polygon([(x + k * .08 - .024, y + .22), (x + k * .08 + .024, y + .22), (x + k * .035 + .009, y + .05), (x + k * .035 - .009, y + .05)], closed=True, fc=INK, ec='none'))
        txt(B[0] + .61, y + .135, T['dest'][t], 7, 'bold')

    # c. all native vegetation, before and after conversion
    m = (C[0] + C[1]) / 2
    txt(m, .335, T['c'], 7.3, 'bold')
    base, tall, top = 1.12, .5, max(ALL[t]['pre']['rate'] for t in TARGETS)
    for x, t in ((m - .5, 'pasture'), (m + .5, 'agriculture')):
        for dx, w, fc, s in ((-.21, 'pre', NAT, T['pair'][0]), (.21, 'post', COL[t], T['pair'][1])):
            h = tall * ALL[t][w]['rate'] / top
            ax.add_patch(Rectangle((x + dx - .15, base - h), .3, h, fc=fc, ec='none'))
            txt(x + dx, base - h - .06, f"{ALL[t][w]['rate']:.1f}%".replace('.', T['dec']), 7, 'semibold')
            txt(x + dx, base + .065, s, 7)
        txt(x + .21, base - tall * ALL[t]['post']['rate'] / top - .205, sign(ALL[t]['change']['change']), 10.5, 'bold')
        txt(x, base + .185, T['dest'][t], 7, 'bold')
    ax.plot([C[0] + .06, C[1] - .06], [base, base], color=INK, lw=.9)
    txt(m, 1.51, T['nc'], 7)

    box(.05, foot, W - .05, H - .03, NAT)
    txt(W / 2, (foot + H - .03) / 2 + .005, T['strip'], 7.6, 'semibold', 'white')
    return fig


plt.rcParams.update({'font.family': FONTS, 'pdf.fonttype': 42})
for lang in TEXT:
    fig = draw(lang)
    out = os.path.join(FIGURES, f'graphical-abstract-{lang}')
    fig.savefig(out + '.png', dpi=DPI, facecolor='white')
    fig.savefig(out + '.pdf', facecolor='white')
    im = Image.open(out + '.png').convert('RGB')
    assert im.size == (PX, PY), im.size
    im.save(out + '.png', dpi=(DPI, DPI))
    im.save(out + '.tiff', compression='tiff_lzw', dpi=(DPI, DPI))
    print('saved graphical abstract', lang, im.size)
