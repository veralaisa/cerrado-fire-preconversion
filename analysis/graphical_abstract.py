# -*- coding: utf-8 -*-
"""Graphical abstract: English version for submission and Portuguese version for the site.

Generates  figures/graphical-abstract-en and graphical-abstract-pt (PNG, PDF, TIFF)
Reads      build/data/fig6-before-after.json, build/data/fig9-seasonality.json
Paper      graphical abstract

Every number is read from build/data/fig6-before-after.json and build/data/fig9-seasonality.json; CHECK is used only to
stop the script if the data no longer give the values quoted in the manuscript and in the highlights.
5118 x 2046 px at 1000 dpi, drawn at its printed width (13 cm), so the letter sizes below are the printed ones: 7 and 8 pt. All positions are in points.
"""
import json
import os

import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require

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

NAT, INK, AXIS = '#3d5a35', '#333333', '#8c8c8c'          # native vegetation, text, thin lines; colors are used only for data
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
SMALL, LARGE, LEAD = 7, 8, 8.2
PX, PY, DPI = 5118, 2046, 1000                            # 130 mm wide
W, H = 72 * PX / DPI, 72 * PY / DPI                       # 368.5 x 147.3 pt
TEXT = {
    'en': dict(a='Forest: burned area\nbefore conversion', b='Conversion', c='All native vegetation:\nburned area before and after',
               rows={'pasture': 'Before\npasture', 'agriculture': 'Before\nagriculture'}, sub='Change vs. earlier years', axis='% of converted area\nburned per year',
               use={'pasture': 'Pasture', 'agriculture': 'Agriculture'}, nat='Native vegetation', pair=('Before', 'After'),
               na='Conversions of 1995–2020', nb='Illustrative', nc='Conversions of 1990–2020',
               end='Lower burned area after conversion reflects the replacement\nof native vegetation, not ecological recovery.',
               key='Before: five years before conversion. After: five years after.\nEarlier years: t = −31 to −6. Points: estimates; lines: 95% CI.', dec='.'),
    'pt': dict(a='Floresta: área queimada\nantes da conversão', b='Conversão', c='Toda a vegetação nativa:\nárea queimada antes e depois',
               rows={'pasture': 'Antes da\npastagem', 'agriculture': 'Antes da\nagricultura'}, sub='Mudança vs. anos anteriores', axis='% da área convertida\nqueimada por ano',
               use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'}, nat='Vegetação nativa', pair=('Antes', 'Depois'),
               na='Conversões de 1995–2020', nb='Ilustrativo', nc='Conversões de 1990–2020',
               end='A área queimada menor depois da conversão reflete a substituição\nda vegetação nativa, e não uma recuperação ecológica.',
               key='Antes: cinco anos antes da conversão. Depois: cinco anos depois.\nAnos anteriores: t = −31 a −6. Pontos: estimativas; linhas: IC de 95%.', dec=','),
}
# illustrative pixels after conversion: 25 still native (n), 10 pasture (p), 1 agriculture (a)
GRID = ('nnnnnn', 'nnnnnn', 'nnnnnp', 'nnnppp', 'nnnppp', 'nnpppa')
assert [''.join(GRID).count(k) for k in 'npa'] == [25, 10, 1]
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
    dot = lambda x, y, color: ax.plot([x], [y], 'o', ms=3, mfc=color, mec='white', mew=.3, zorder=4)
    A, B, C, END = 6, 150, 234, W - 5
    title, sub, top, base, tick, note = 8, 24.8, 39.5, 84, 92.5, 102.3     # the same heights in the three panels
    for x, t, s, n in ((A, 'a', 'sub', 'na'), (B, 'b', None, 'nb'), (C, 'c', 'axis', 'nc')):
        txt(x, title, T[t], weight='bold')
        if s:
            txt(x, sub, T[s])
        txt(x, note, T[n])

    # a. forest: change in the five years before conversion against the earlier years
    X = lambda v: 51 + .26 * v
    line([X(0), X(0)], [top, base + 1.8])
    line([X(0), X(300)], [base, base])
    for v in (0, 100, 200, 300):
        line([X(v), X(v)], [base, base + 1.8])
        txt(X(v), tick, sign(v) if v else '0', ha='center')
    for y, t in ((52.5, 'pasture'), (73.5, 'agriculture')):
        r = early[t]
        assert 0 <= r['lo'] and r['hi'] <= 300
        line([X(r['lo']), X(r['hi'])], [y, y], NAT, .9, 3)
        dot(X(r['change']), y, NAT)
        txt(X(r['change']), y - 4, sign(r['change']), LARGE, 'bold', 'center')
        txt(A, y - 1.6, T['rows'][t])

    # b. conversion: illustrative pixels, with one key below them
    cell, gap = 4.6, 11.5
    color = {'n': NAT, 'p': COL['pasture'], 'a': COL['agriculture']}
    for x0, rows in ((B, ['n' * 6] * 6), (B + 6 * cell + gap, GRID)):
        for i, row in enumerate(rows):
            for j, k in enumerate(row):
                ax.add_patch(Rectangle((x0 + j * cell, top + i * cell), cell, cell, fc=color[k], ec='white', lw=.5))
    x0, y = B + 6 * cell, top + 3 * cell
    ax.add_patch(FancyArrowPatch((x0 + 1.5, y), (x0 + gap - 1.5, y), arrowstyle='->', mutation_scale=4, lw=.6, color=AXIS, shrinkA=0, shrinkB=0))
    for i, (k, s) in enumerate((('n', T['nat']), ('p', T['use']['pasture']), ('a', T['use']['agriculture']))):
        y = 75.4 + i * 8.6
        ax.add_patch(Rectangle((B, y - 4.9), 4.9, 4.9, fc=color[k], ec='none'))
        txt(B + 8, y, s)

    # c. all native vegetation: percentage burned per year, before and after conversion
    axis, before, after = C + 11, C + 31, C + 74
    Y = lambda v: base - (base - top) * v / 20
    line([axis, axis], [top, base])
    line([axis, after + 2.5], [base, base])
    for v in (0, 10, 20):
        line([axis - 1.8, axis], [Y(v), Y(v)])
        txt(axis - 3, Y(v) + 2.5, str(v), ha='right')
    for t in TARGETS:
        pre, post = ALL[t]['pre'], ALL[t]['post']
        line([before, after], [Y(pre['rate']), Y(post['rate'])], COL[t], 1, 2)
        for x, r, c in ((before, pre, NAT), (after, post, COL[t])):
            assert 0 <= r['lo'] and r['hi'] <= 20
            line([x, x], [Y(r['lo']), Y(r['hi'])], c, .7, 3)
            for v in (r['lo'], r['hi']):                          # caps: some intervals are shorter than a point
                line([x - 2, x + 2], [Y(v), Y(v)], c, .45, 3)
            dot(x, Y(r['rate']), c)
        number = lambda r: f"{r['rate']:.1f}".replace('.', T['dec'])
        txt(before - 4, Y(pre['rate']) + 2.5, number(pre), ha='right')
        txt(after + 5, Y(post['rate']) + {'agriculture': 0, 'pasture': 4.9}[t], f"{number(post)} {T['use'][t]}")    # only the texts are moved apart
    change = lambda t: sign(ALL[t]['change']['change'])
    txt(before + 21, Y(12), change('agriculture'), LARGE, 'bold')
    txt(before + 1.5, Y(ALL['pasture']['pre']['rate']) - 2, change('pasture'), LARGE, 'bold')
    for x, s in zip((before, after), T['pair']):
        txt(x, tick, s, ha='center')

    line([A, END], [107.5, 107.5])
    txt(A, 117, T['end'], LARGE)
    txt(A, 135.4, T['key'])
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
