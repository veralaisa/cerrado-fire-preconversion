# -*- coding: utf-8 -*-
"""Graphical abstract: English version for submission and Portuguese version for the site.

Generates  figures/graphical-abstract-en and graphical-abstract-pt (PNG)
Reads      build/data/fig6-before-after.json, fig7-frequency.json and fig9-seasonality.json,
           data/v3/csv-annual-burned-4origens-*.csv (curves of all native vegetation, t = -15 to +15)
Paper      graphical abstract: one panel for each result of Sections 3.3 to 3.6

Top: vegetation profile of the Cerrado (landscape.py), illustrative; pasture and agriculture are alternative destinations.
Panel 1: percentage of the converted area that burned in each year relative to conversion, conversions of 1990-2020.
Panel 2: change in burned area by vegetation type, before and after conversion (Table S3).
Panel 3: percentage of the converted area that burned at least once, with 95% CI (Figure 7).
Panel 4: percentage of the burned area in each month, all the years observed (Figure 9).
CHECK stops the script if the data no longer give the values quoted in the manuscript.
5118 x 2046 px at 1000 dpi, drawn at its printed width (13 cm). All positions are in points, y downwards.
"""
import json
import os
import sys

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import Polygon, Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require
from landscape import M as METER, landscape
from paper_common import COHORTS, load_annual, relative


def read(name):
    path = os.path.join(DATA, name + '.json')
    require(path)
    with open(path, encoding='utf-8') as f:
        return json.load(f)


D, F, S = read('fig6-before-after'), read('fig7-frequency')['long'], read('fig9-seasonality')
TARGETS = ('pasture', 'agriculture')
TYPES = ('Forest', 'Savanna', 'Grassland', 'Wetlands')
once = {t: next(r for r in F[t] if r['name'] == 'At least once') for t in TARGETS}
SEASON = {'pasture': (9, 11), 'agriculture': (3, 6)}                 # months that changed: Oct-Nov and Apr-Jun
share = {(t, w): sum(S[t][w]['c'][slice(*SEASON[t])]) for t in TARGETS for w in ('pre', 'post')}
cell = {('early', n, t): D[t][n]['earlier']['mean'] for n in TYPES for t in TARGETS} | {('after', n, t): D[t][n]['change'] for n in TYPES for t in TARGETS}

# ---- all native vegetation: % of the converted area burned in each relative year, conversions of 1990-2020
YEARS_T = np.arange(-15, 16)
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)
curve = {}
for t in TARGETS:
    B, A = load_annual(t.capitalize())
    ha = relative(B.sum(0))[FIXED][YEARS_T]
    curve[t] = (100 * ha.sum() / ha.notna().mul(A.sum(0)[FIXED], axis=0).sum()).to_numpy()
    for r in D[t]['All']['years']:                                   # the same values as in the data of Figure 6
        assert r['from'] != r['to'] or abs(r['rate'] - curve[t][r['from'] + 15]) < 1e-6

# ---- values quoted in the manuscript: the build stops if one of them changes. Cells: (change in %, significant)
CHECK = {
    'curve': {'pasture': {-1: 5.0, 5: 1.9}, 'agriculture': {-2: 18.9, 5: 3.5}}, 'after': {'pasture': -53, 'agriculture': -77},
    'cells': {('early', 'pasture'): ((104, 1), (-19, 1), (-34, 1), (-32, 1)), ('early', 'agriculture'): ((211, 1), (5, 0), (-20, 1), (9, 0)),
              ('after', 'pasture'): ((-26, 1), (-59, 1), (-64, 1), (-47, 1)), ('after', 'agriculture'): ((-69, 1), (-81, 1), (-65, 1), (-29, 1))},
    'once': {'pasture': (40.7, 17.8, -56), 'agriculture': (74.0, 23.5, -68)}, 'share': {'pasture': (19, 33), 'agriculture': (6, 24)}}
got = {
    'curve': {t: {k: round(curve[t][k + 15], 1) for k in v} for t, v in CHECK['curve'].items()}, 'after': {t: round(D[t]['All']['change']['change']) for t in TARGETS},
    'cells': {(w, t): tuple((round(cell[w, n, t]['change']), int(cell[w, n, t]['significant'])) for n in TYPES) for w, t in CHECK['cells']},
    'once': {t: (round(once[t]['pre']['rate'], 1), round(once[t]['post']['rate'], 1), round(once[t]['change'])) for t in TARGETS},
    'share': {t: tuple(round(share[t, w]) for w in ('pre', 'post')) for t in TARGETS}}
assert got == CHECK, f'values differ from the manuscript: { {k: (got[k], CHECK[k]) for k in CHECK if got[k] != CHECK[k]} }'

NAT, INK, GREY, AXIS, RULE, SHADE = '#3d5a35', '#2b2b2b', '#737373', '#8a8a8a', '#b5b5b5', '#ececea'
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
CMAP = LinearSegmentedColormap.from_list('change', ['#2f6ea5', '#8fb6d6', '#ffffff', '#e8a08c', '#bf4a37'])
TITLE, HEAD, LABEL, NOTE = 7, 6, 5.5, 5                              # sizes in points at 13 cm
PX, PY, DPI = 5118, 2046, 1000                                       # 130 mm wide
W, H = 72 * PX / DPI, 72 * PY / DPI                                  # 368.5 x 147.3 pt
TEXT = {
    'en': dict(title='Fire dynamics along the transition from native vegetation to pasture and agriculture', place='Cerrado, Brazil, 1985–2025, 30 m', illus='Illustrative',
               parts=('Grassland', 'Savanna', 'Forest', 'Conversion (t = 0)', 'Pasture', 'or', 'Agriculture'), use={'pasture': 'Pasture', 'agriculture': 'Agriculture'}, short={'pasture': 'Past.', 'agriculture': 'Agric.'},
               heads=('Burned area', 'Vegetation types', 'Fire frequency', 'Fire seasonality'), burned=('% of converted area burned per year',), x='Years relative to conversion (t)', pair=('Before', 'After'),
               change=('Change in burned area (%): before, vs.', 'earlier years; after, vs. five years before'), groups=(('Before', 'conversion'), ('After', 'conversion')), types=TYPES,
               once=('% of area burned', 'at least once'), month=('% of burned area by month', 'line: before; fill: after'), letters='JFMAMJJASOND',
               season={'pasture': ('Oct–Nov:', '{} to {}%'), 'agriculture': ('Apr–Jun:', '{} to {}%')}, dec='.',
               end='Fire after conversion is lower and shifted in time, reflecting native vegetation loss rather than ecological recovery.',
               note=('Before: t = −5 to −1; after: t = +1 to +5; earlier years: t = −31 to −6. Panels 3 and 4 use all observed years.',
                     'Conversions of 1990–2020 (1995–2020 for changes before conversion). * p < 0.05.')),
    'pt': dict(title='Dinâmica do fogo ao longo da transição da vegetação nativa para pastagem e agricultura', place='Cerrado, Brasil, 1985–2025, 30 m', illus='Ilustrativo',
               parts=('Campo', 'Savana', 'Floresta', 'Conversão (t = 0)', 'Pastagem', 'ou', 'Agricultura'), use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'}, short={'pasture': 'Past.', 'agriculture': 'Agric.'},
               heads=('Área queimada', 'Tipos de vegetação', 'Frequência', 'Sazonalidade do fogo'), burned=('% da área convertida queimada por ano',), x='Anos relativos à conversão (t)', pair=('Antes', 'Depois'),
               change=('Mudança na área queimada (%): antes, vs.', 'anos anteriores; depois, vs. 5 anos antes'), groups=(('Antes da', 'conversão'), ('Depois da', 'conversão')), types=('Floresta', 'Savana', 'Campo', 'Alagado'),
               once=('% da área queimada', 'ao menos uma vez'), month=('% da área queimada por mês', 'linha: antes; cor: depois'), letters='JFMAMJJASOND',
               season={'pasture': ('Out–Nov:', '{} para {}%'), 'agriculture': ('Abr–Jun:', '{} para {}%')}, dec=',',
               end='Depois da conversão, o fogo é menor e muda de época, o que reflete perda da vegetação nativa, e não recuperação ecológica.',
               note=('Antes: t = −5 a −1; depois: t = +1 a +5; anos anteriores: t = −31 a −6. Painéis 3 e 4: todos os anos observados.',
                     'Conversões de 1990–2020 (1995–2020 nas mudanças antes da conversão). * p < 0,05.')),
}
num = lambda v: f'{v:+.0f}'.replace('-', '−')


def draw(lang, land=True):
    T = TEXT[lang]
    fig = plt.figure(figsize=(W / 72, H / 72), dpi=DPI, facecolor='white')
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis('off')
    dec = lambda v: f'{v:.1f}'.replace('.', T['dec'])
    texts = []

    def txt(x, y, s, size=LABEL, weight='medium', ha='left', color=INK):      # y = baseline
        texts.append(ax.text(x, y, s, fontsize=size, weight=weight, ha=ha, va='baseline', color=color, zorder=9))

    line = lambda xs, ys, color=AXIS, lw=.4, z=2: ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', solid_joinstyle='round', zorder=z)
    box = lambda x, y, w, h, color, z=1: ax.add_patch(Rectangle((x, y), w, h, fc=color, ec='none', lw=0, zorder=z))
    dot = lambda x, y, color, ms=2.1: ax.plot([x], [y], 'o', ms=ms, mfc=color, mec='white', mew=.35, zorder=7)

    # ---- top: title and landscape
    end = W - 4
    txt(4, 8, T['title'], TITLE, 'bold')
    ground, part = 40.5, (22, 60, 148, 196, 220, 287, 303, end)
    g0, g1, f0, n1, p0, p1, a0, a1 = part
    if land:
        landscape(ax, ground, part)
    low, high = 24, 15.6
    for x, y, s in zip((g0 + 18, (g1 + f0) / 2, (f0 + n1) / 2, (n1 + p0) / 2 + 5, (p0 + p1) / 2, (p1 + a0) / 2, (a0 + a1) / 2), (low, low, high, high, low, low, low), T['parts']):
        txt(x, y, s, ha='center')
    line([(n1 + p0) / 2] * 2, [18, 34], INK, .35)
    txt(4, high, T['illus'], NOTE, color=GREY)
    txt(end, high, T['place'], NOTE, ha='right', color=GREY)
    line([18.5] * 2, [ground, ground - 10 * METER], INK, .4)
    for y in (ground, ground - 10 * METER):
        line([17.6, 19.4], [y] * 2, INK, .4)
    txt(16.4, ground - 5 * METER + 1.8, '10 m', NOTE, ha='right')

    # ---- the four panels: same titles, same height
    P = (4, 114, 224, 283)
    head, sub, top, base = 51.5, 58, 69, 112.5
    for i, (x, s) in enumerate(zip(P, T['heads'])):
        txt(x, head, f'{i + 1}  {s}', HEAD, 'bold')
    for x, k in zip(P, ('burned', 'change', 'once', 'month')):
        for j, s in enumerate(T[k]):
            txt(x, sub + 6 * j, s, NOTE)

    # 1: burned area
    axis, right = P[0] + 9, 105
    k = (right - axis) / 31
    X, Y = lambda t: axis + (t + 15.5) * k, lambda v: base - (base - top) * v / 20
    for (a, b), s, x, ha in zip(((-5, -1), (1, 5)), T['pair'], (X(-.5), X(.5)), ('right', 'left')):
        box(X(a - .5), top, X(b + .5) - X(a - .5), base - top, SHADE, 0)
        txt(x, top - 1.8, s, NOTE, ha=ha)
    line([X(0)] * 2, [top, base], INK, .4, 1)
    for t in TARGETS:
        line(X(YEARS_T), Y(curve[t]), COL[t], 1, 4)
    txt(X(-15), Y(max(curve['agriculture'][:8])) - 2.2, T['use']['agriculture'])
    txt(X(-15), Y(max(curve['pasture'][:8])) - 2.2, T['use']['pasture'])
    for y, t in ((Y(15), 'agriculture'), (Y(11), 'pasture')):
        line([X(.5) + 1.2, X(.5) + 5.2], [y - 2] * 2, COL[t], 1, 5)
        txt(X(.5) + 6.6, y, num(D[t]['All']['change']['change']) + '%', HEAD, 'bold')
    line([axis] * 2, [top, base])
    line([axis, right], [base] * 2)
    for v in (0, 5, 10, 15, 20):
        line([axis - 1.4, axis], [Y(v)] * 2)
        txt(axis - 2.2, Y(v) + 1.9, str(v), ha='right')
    for t in range(-15, 16, 5):
        line([X(t)] * 2, [base, base + 1.4])
        txt(X(t), base + 6.8, f'{t:+d}'.replace('-', '−') if t else '0', ha='center')
    txt((axis + right) / 2, base + 13.2, T['x'], ha='center')

    # 2: change by vegetation type
    x0, cw, gap, rh, y0 = P[1] + 29.5, 17, 2.5, 7.4, 84.4
    for g, w in enumerate(('early', 'after')):
        gx = x0 + g * (2 * cw + gap)
        for j, s in enumerate(T['groups'][g]):
            txt(gx + cw, 70 + 5.4 * j, s, NOTE, ha='center')
        for j, t in enumerate(TARGETS):
            cx = gx + j * cw
            box(cx + .2, y0 - 1.5, cw - .4, 1, COL[t], 3)
            txt(cx + cw / 2, y0 - 2.6, T['short'][t], NOTE, ha='center')
            for i, n in enumerate(TYPES):
                r = cell[w, n, t]
                v = r['change']
                box(cx, y0 + i * rh, cw, rh, CMAP(.5 + np.clip(v, -100, 100) / 200))
                strong = abs(v) > 75
                txt(cx + cw / 2, y0 + (i + .5) * rh + 1.9, num(v) + ('*' if r['significant'] else ''), ha='center', color=GREY if not r['significant'] else 'white' if strong else INK)
        for i in range(5):
            line([gx, gx + 2 * cw], [y0 + i * rh] * 2, 'white', .5, 3)
        line([gx + cw] * 2, [y0, y0 + 4 * rh], 'white', .5, 3)
        ax.add_patch(Rectangle((gx, y0), 2 * cw, 4 * rh, fc='none', ec=AXIS, lw=.3, zorder=4))
    for i, s in enumerate(T['types']):
        txt(P[1], y0 + (i + .5) * rh + 1.9, s)
    bw, by = 2 * (2 * cw + gap) - gap, y0 + 4 * rh + 2.2
    for i in range(100):
        box(x0 + i * bw / 100, by, bw / 100 + .05, 2.2, CMAP((i + .5) / 100))
    ax.add_patch(Rectangle((x0, by), bw, 2.2, fc='none', ec=AXIS, lw=.3, zorder=4))
    for q, s, ha in ((0, '≤ −100', 'left'), (.5, '0', 'center'), (1, '≥ +100', 'right')):
        txt(x0 + q * bw, by + 7, s, NOTE, ha=ha)

    # 3: burned at least once
    axis, right = P[2] + 9, P[2] + 51
    Y = lambda v: base - (base - top) * v / 80
    xs = (axis + 14.8, axis + 34)
    for t in TARGETS:
        r = once[t]
        line(xs, [Y(r[w]['rate']) for w in ('pre', 'post')], COL[t], 1, 4)
        for x, w, dy in zip(xs, ('pre', 'post'), (0, -1.1 if t == 'agriculture' else 3)):
            line([x] * 2, [Y(r[w]['lo']), Y(r[w]['hi'])], INK, .5, 5)
            dot(x, Y(r[w]['rate']), COL[t])
            if w == 'post':
                txt(x + 3, Y(r[w]['rate']) + 1.9 + dy, dec(r[w]['rate']))
    line([axis] * 2, [top, base])
    line([axis, right], [base] * 2)
    for v in (0, 20, 40, 60, 80):
        line([axis - 1.4, axis], [Y(v)] * 2)
        txt(axis - 2.2, Y(v) + 1.9, str(v), ha='right')
    for x, s in zip(xs, T['pair']):
        line([x] * 2, [base, base + 1.4])
        txt(x, base + 6.8, s, ha='center')
    a, p = once['agriculture'], once['pasture']
    for r in (a, p):
        txt(xs[0] - 2.4, Y(r['pre']['rate']) + 1.9, dec(r['pre']['rate']), ha='right')
    txt(xs[0] + 11, Y(57), num(a['change']) + '%', HEAD, 'bold')
    txt(xs[0] - 5, Y(14), num(p['change']) + '%', HEAD, 'bold')

    # 4: share of each month; radius = square root of the value, so that the area does not exaggerate the differences
    R, step = 14.4, np.pi / 6
    rad = lambda v: R * np.sqrt(np.asarray(v) / 40)
    cy = 91.8
    for cx, t in zip((P[3] + 19.8, end - 19.8), TARGETS):
        txt(cx, 70, T['use'][t], ha='center')
        at = lambda r, a: (cx + r * np.sin(a), cy - r * np.cos(a))
        full = np.linspace(0, 2 * np.pi, 181)
        for v in (10, 20, 30):
            line(*at(rad(v), full), '#c4c4c4', .3, 2)
        pre, post = (rad(S[t][w]['c']) for w in ('pre', 'post'))
        for m in range(12):
            a = np.linspace(m, m + 1, 16) * step
            ax.add_patch(Polygon(np.c_[at(np.r_[0, np.full(16, post[m])], np.r_[0, a])], fc=COL[t], ec='white', lw=.25, zorder=3))
            txt(*np.add(at(R + 3.6, (m + .5) * step), (0, 1.7)), T['letters'][m], NOTE, ha='center')
        a = np.linspace(0, 12, 12 * 16 + 1)[:-1]
        q = np.repeat(pre, 16)
        line(*at(np.r_[q, q[0]], np.r_[a, 0] * step), NAT, .8, 5)
        lo, hi = SEASON[t]
        line(*at(R + .1, np.linspace(lo + .06, hi - .06, 40) * step), INK, .9, 5)
        s = T['season'][t]
        txt(cx, base + 6.8, s[0], ha='center')
        txt(cx, base + 13.2, s[1].format(*(f"{share[t, w]:.0f}" for w in ('pre', 'post'))), ha='center', weight='bold')
        if t == 'pasture':
            for v, a in ((10, .7), (20, 1.95), (30, 3.05)):
                x, y = at(rad(v), a * step)
                txt(x, y + 1.7, str(v) + ('%' if v == 30 else ''), NOTE, ha='center', color=GREY)

    # ---- bottom
    line([4, end], [128.3] * 2, RULE)
    txt(4, 134.2, T['end'])
    for i, s in enumerate(T['note']):
        txt(4, 139.9 + 5.7 * i, s, NOTE, color='#4d4d4d')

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


if __name__ == '__main__':
    plt.rcParams.update({'font.family': FONTS})
    for lang in sys.argv[1:] or TEXT:                                # both languages, or only the one given
        fig = draw(lang)
        out = os.path.join(FIGURES, f'graphical-abstract-{lang}.png')
        fig.savefig(out, dpi=DPI, facecolor='white')
        im = Image.open(out).convert('RGB')
        assert im.size == (PX, PY), im.size
        im.save(out, dpi=(DPI, DPI))
        print('saved graphical abstract', lang, im.size)
