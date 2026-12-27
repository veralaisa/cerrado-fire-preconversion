# -*- coding: utf-8 -*-
"""Graphical abstract of the article: English version for submission and Portuguese version for the site.

Every number is read from build/data/fig6-before-after.json (n2f_boxes.py and the tests write it); CHECK is used only to
stop the script if the data no longer give the values quoted in the manuscript and in the highlights.
2656 x 1062 px, drawn at its printed width (13 cm), so the letter sizes below are the printed ones: 7 and 8 pt. All positions are in points.
"""
import json
import os

import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle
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

NAT, INK, AXIS = '#3d5a35', '#333333', '#8c8c8c'          # native vegetation, text, thin lines; colors are used only for data
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
SMALL, LARGE, LEAD = 7, 8, 8.2
PX, PY, DPI = 2656, 1062, 2656 / (13 / 2.54)
W, H = 72 * PX / DPI, 72 * PY / DPI                       # 368.5 x 147.3 pt
TEXT = {
    'en': dict(time=[('Earlier years', '(t = −31 to −6)'), ('Five years before', '(t = −5 to −1)'), ('Conversion', '(t = 0)'), ('Five years after', '(t = +1 to +5)')],
               a='Forest: burned area\nbefore conversion', b='Conversion', c='All native vegetation: burned\narea before and after conversion',
               use={'pasture': 'Pasture', 'agriculture': 'Agriculture'}, zero='earlier years', nat='Native\nvegetation', pair=('Before', 'After'), axis='% of converted area burned per year',
               na='Five years before vs. earlier\nyears, conversions of 1995–2020', nb='Illustrative', nc='Five years before vs. five years\nafter, conversions of 1990–2020',
               end='Lower burned area after conversion reflects the replacement\nof native vegetation, not ecological recovery.',
               ci='Points are means; lines are 95% confidence intervals.', dec='.'),
    'pt': dict(time=[('Anos anteriores', '(t = −31 a −6)'), ('Cinco anos antes', '(t = −5 a −1)'), ('Conversão', '(t = 0)'), ('Cinco anos depois', '(t = +1 a +5)')],
               a='Floresta: área queimada\nantes da conversão', b='Conversão', c='Toda a vegetação nativa: área\nqueimada antes e depois',
               use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'}, zero='anteriores', nat='Vegetação\nnativa', pair=('Antes', 'Depois'), axis='% da área convertida queimada por ano',
               na='Cinco anos antes e anteriores,\nconversões de 1995–2020', nb='Ilustrativo', nc='Cinco anos antes e cinco depois,\nconversões de 1990–2020',
               end='A área queimada menor depois da conversão reflete a substituição\nda vegetação nativa, e não uma recuperação ecológica.',
               ci='Pontos são médias; traços são intervalos de confiança de 95%.', dec=','),
}
# pixels of the illustrative grid after conversion: n = still native, p = pasture, a = agriculture
GRID = ('ppppnp', 'pppppn', 'npppaa', 'nnpaaa', 'naaaaa', 'aaanaa')
sign = lambda v: f'{v:+.0f}%'.replace('-', '−')


def draw(lang):
    T = TEXT[lang]
    fig = plt.figure(figsize=(W / 72, H / 72), dpi=DPI, facecolor='white')
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis('off')

    def txt(x, y, s, size=SMALL, weight='medium', ha='left'):     # y = baseline of the first line, the same for any font
        for i, line in enumerate(s.split('\n')):
            ax.text(x, y + i * LEAD, line, fontsize=size, weight=weight, color=INK, ha=ha, va='baseline')

    line = lambda xs, ys, color=AXIS, lw=.5, z=1: ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', zorder=z)
    dot = lambda x, y, color: ax.plot([x], [y], 'o', ms=2.8, mfc=color, mec='white', mew=.3, zorder=4)
    arrow = lambda x0, x1, y: ax.add_patch(FancyArrowPatch((x0, y), (x1, y), arrowstyle='->', mutation_scale=4, lw=.6, color=AXIS, shrinkA=0, shrinkB=0))
    A, B, C, END = 6, 129, 223, W - 5
    title, note, top, base = 32.5, 105.5, 54, 88

    # time line relative to conversion
    y = 11.6
    conv = 246
    segments = ((A, 118), (124, 230), (262, END))
    for (x0, x1), (name, years) in zip(segments, (T['time'][0], T['time'][1], T['time'][3])):
        line([x0, x1], [y, y], lw=.7)
        for x in (x0, x1):
            line([x, x], [y - 1.6, y + 1.6], lw=.7)
        txt((x0 + x1) / 2, y - 3.6, name, ha='center')
        txt((x0 + x1) / 2, y + 8.4, years, ha='center')
    m = sum(segments[0]) / 2
    line([m - 1.6, m + 1.6], [y, y], 'white', 2.5, 2)            # //: the earlier years are not to scale
    for d in (-1.6, 1.6):
        line([m + d - 1, m + d + 1], [y + 2.2, y - 2.2], lw=.7, z=3)
    line([conv, conv], [y - 2.8, y + 2.2], INK, 1.1)
    txt(conv, y - 3.6, T['time'][2][0], ha='center')
    txt(conv, y + 8.4, T['time'][2][1], ha='center')

    for x, s in ((A, T['a']), (B, T['b']), (C, T['c'])):
        txt(x, title, s, weight='bold')

    # a. forest: change in the five years before conversion against the earlier years
    zero, unit = 52, .232
    X = lambda v: zero + unit * v
    line([X(0), X(0)], [top - 2, base])
    line([X(0), X(290)], [base, base])
    for v in (100, 200):
        line([X(v), X(v)], [base, base + 1.8])
    txt(X(200), base + 8.4, '+200%', ha='center')
    txt(X(0), base + 8.4, T['zero'], ha='center')
    for y, t in ((65, 'pasture'), (81, 'agriculture')):
        r = early[t]
        line([X(r['lo']), X(r['hi'])], [y, y], NAT, .9, 3)
        dot(X(r['change']), y, NAT)
        txt(X(r['change']), y - 3.8, sign(r['change']), LARGE, 'bold', 'center')
        txt(A, y + 2.5, T['use'][t])
    txt(A, note, T['na'])

    # b. conversion: illustrative pixels
    cell, y0 = 5, 53.5
    for x0, rows in ((B, ['n' * 6] * 6), (B + 46, GRID)):
        for i, row in enumerate(rows):
            for j, k in enumerate(row):
                ax.add_patch(Rectangle((x0 + j * cell, y0 + i * cell), cell, cell, fc={'n': NAT, 'p': COL['pasture'], 'a': COL['agriculture']}[k], ec='white', lw=.5))
    arrow(B + 32, B + 44, y0 + 3 * cell)
    txt(B, y0 + 6 * cell + 8, T['nat'])
    txt(B + 46, y0 - 3, T['use']['pasture'])
    txt(B + 46, y0 + 6 * cell + 8, T['use']['agriculture'])
    txt(B, note + LEAD, T['nb'])

    # c. all native vegetation: percentage burned per year, before and after conversion
    before, after, high = C + 31, C + 82, 17
    Y = lambda v: base - (base - top) * v / high
    txt(C, 49.5, T['axis'])
    line([C + 10, C + 10], [top, base])
    line([C + 10, after + 4], [base, base])
    for v in (0, 5, 10, 15):
        line([C + 8.2, C + 10], [Y(v), Y(v)])
        if v in (0, 10):
            txt(C + 7, Y(v) + 2.5, str(v), ha='right')
    for t, d, shift in (('pasture', -1.5, 2.4), ('agriculture', 1.5, -2.4)):
        pre, post = ALL[t]['pre'], ALL[t]['post']
        line([before, after + d], [Y(pre['rate']), Y(post['rate'])], COL[t], 1, 2)
        for x, r, color in ((before, pre, NAT), (after + d, post, COL[t])):
            line([x, x], [Y(r['lo']), Y(r['hi'])], color, .9, 3)
            dot(x, Y(r['rate']), color)
        number = lambda r: f"{r['rate']:.1f}".replace('.', T['dec'])
        txt(before - 4, Y(pre['rate']) + 2.5, number(pre), ha='right')
        txt(after + 5, Y(post['rate']) + 2.5 + shift, f"{number(post)} {T['use'][t]}")
    txt(before + 31, Y(ALL['agriculture']['pre']['rate']) + 7.5, sign(ALL['agriculture']['change']['change']), LARGE, 'bold')
    txt(before + 1.5, Y(ALL['pasture']['pre']['rate']) - 2.6, sign(ALL['pasture']['change']['change']), LARGE, 'bold')
    for x, s in zip((before, after), T['pair']):
        txt(x, base + 8.4, s, ha='center')
    txt(C, note, T['nc'])

    line([A, END], [118.4, 118.4])
    txt(A, 127, T['end'], LARGE)
    txt(A, 144.2, T['ci'])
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
