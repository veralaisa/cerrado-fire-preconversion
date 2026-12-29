# -*- coding: utf-8 -*-
"""Graphical abstract: English version for submission and Portuguese version for the site.

Generates  figures/graphical-abstract-en and graphical-abstract-pt (PNG)
Reads      build/data/fig6-before-after.json, fig7-frequency.json and fig9-seasonality.json,
           data/v3/csv-annual-burned-4origens-*.csv (curves of all native vegetation, t = -15 to +15)
Paper      graphical abstract: one panel for each result of Sections 3.3 to 3.6

Top: strip with the land use before and after conversion; its colors are the key of the four panels. The silhouettes are drawn in the code.
Panel 1: percentage of the converted area that burned in each year relative to conversion, conversions of 1990-2020.
Panel 2: change in burned area by vegetation type, before and after conversion (Table S3); gray = not significant.
Panel 3: bars with the percentage of the converted area that burned in two or more years, before and after (first row of `long` in fig7_frequency.py).
Panel 4: for each land use, months whose share of the burned area increased after conversion; dashed outline: the three months with the largest share,
         the same before and after conversion (Figure 9).
At most 79 words, without numbers. The caption is in the Results page (dashboard/js/results.js).
CHECK stops the script if the data no longer give the values quoted in the manuscript.
5118 x 2046 px at 1000 dpi, drawn at its printed width (13 cm). All positions are in points, y downwards.
"""
import json
import os
import sys

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import Ellipse, Polygon, Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require
from paper_common import COHORTS, load_annual, relative


def read(name):
    path = os.path.join(DATA, name + '.json')
    require(path)
    with open(path, encoding='utf-8') as f:
        return json.load(f)


D, F, S = read('fig6-before-after'), {t: rows[0] for t, rows in read('fig7-frequency')['long'].items()}, read('fig9-seasonality')
TARGETS = ('pasture', 'agriculture')
TYPES = ('Forest', 'Savanna', 'Grassland', 'Wetlands')
SEASON = {'pasture': (9, 11), 'agriculture': (3, 6)}                 # months that changed: Oct-Nov and Apr-Jun
share = {(t, w): sum(S[t][w]['c'][slice(*SEASON[t])]) for t in TARGETS for w in ('pre', 'post')}
peak = {(t, w): tuple(sorted(np.argsort(S[t][w]['c'])[-3:].tolist())) for t in TARGETS for w in ('pre', 'post')}      # the three months with the largest share, before and after conversion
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
    'twice': {'pasture': (21.4, 6.5, -70, -80, -55), 'agriculture': (55.7, 9.4, -83, -88, -74)}, 'share': {'pasture': (19, 33), 'agriculture': (6, 24)}, 'peak': {(t, w): (7, 8, 9) for t in TARGETS for w in ('pre', 'post')}}      # August to October
got = {
    'curve': {t: {k: round(curve[t][k + 15], 1) for k in v} for t, v in CHECK['curve'].items()}, 'after': {t: round(D[t]['All']['change']['change']) for t in TARGETS},
    'cells': {(w, t): tuple((round(cell[w, n, t]['change']), int(cell[w, n, t]['significant'])) for n in TYPES) for w, t in CHECK['cells']},
    'twice': {t: (round(F[t]['pre']['rate'], 1), round(F[t]['post']['rate'], 1), *(round(F[t][k]) for k in ('change', 'lo', 'hi'))) for t in TARGETS},
    'share': {t: tuple(round(share[t, w]) for w in ('pre', 'post')) for t in TARGETS}, 'peak': peak}
assert got == CHECK, f'values differ from the manuscript: { {k: (got[k], CHECK[k]) for k in CHECK if got[k] != CHECK[k]} }'

NAT, INK, GREY, AXIS, SHADE = '#3d5a34', '#2b2b2b', '#858585', '#8a8a8a', '#ececea'
YEAR = '#e2e2e0'                                                     # light gray: January to December
COL = {'pasture': '#d6a429', 'agriculture': '#b572b0'}
TINT = {'native': '#64865a', 'pasture': '#b5871a', 'agriculture': '#945591'}      # silhouettes in the strip at the top
CMAP = LinearSegmentedColormap.from_list('change', ['#1f5a66', '#6fa3aa', '#a5c9c6', '#ffffff', '#f3bd8b', '#e08a5c', '#a63d17'])      # colors of Figure 8 with white at zero; limited to -100 and +100%
TITLE, HEAD, LABEL = {'en': 8, 'pt': 7.4}, 7, 5.5                                       # sizes in points at 13 cm
PX, PY, DPI = 5118, 2046, 1000                                       # 130 mm wide
W, H = 72 * PX / DPI, 72 * PY / DPI                                  # 368.5 x 147.3 pt
TEXT = {
    'en': dict(title='Fire dynamics from native vegetation to pasture and agriculture in the Cerrado', native='Native vegetation', conversion='Conversion', use={'pasture': 'Pasture', 'agriculture': 'Agriculture'},
               heads=('Burned area', 'Vegetation type', 'Fire frequency', 'Seasonality'), subs=('% of converted area\nburned per year', 'Change in\nburned area, %', '% burned in two\nor more years', 'Months that gained share\nof annual burning'),
               x='Years from conversion', pair=('Before', 'After'), types=TYPES, peak='Peak, before and after', month='Month',
               end='Less fire after conversion reflects native vegetation loss, not recovery.'),
    'pt': dict(title='Dinâmica do fogo na transição da vegetação nativa para pastagem e agricultura no Cerrado', native='Vegetação nativa', conversion='Conversão', use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'},
               heads=('Área queimada', 'Vegetação', 'Frequência', 'Sazonalidade'), subs=('% da área convertida\nqueimada por ano', 'Mudança na\nárea queimada, %', '% queimada em dois\nou mais anos', 'Meses que ganharam peso\nna queima anual'),
               x='Anos relativos à conversão', pair=('Antes', 'Depois'), types=('Floresta', 'Savana', 'Campo', 'Alagado'), peak='Pico, antes e depois', month='Mês',
               end='Menos fogo depois da conversão reflete perda da vegetação nativa, não recuperação.'),
}
num = lambda v: f'{v:+.0f}'.replace('-', '−')
MAX_WORDS = 79


def draw(lang):
    T = TEXT[lang]
    fig = plt.figure(figsize=(W / 72, H / 72), dpi=DPI, facecolor='white')
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(H, 0)
    ax.axis('off')
    texts = []

    def txt(x, y, s, size=LABEL, weight='medium', ha='left', color=INK):      # y = baseline
        texts.append(ax.text(x, y, s, fontsize=size, weight=weight, ha=ha, va='baseline', color=color, zorder=9))

    line = lambda xs, ys, color=AXIS, lw=.4, z=2: ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', solid_joinstyle='round', zorder=z)
    box = lambda x, y, w, h, color, z=1: ax.add_patch(Rectangle((x, y), w, h, fc=color, ec='none', lw=0, zorder=z))

    # ---- top: title, land use before and after conversion, with simple silhouettes drawn here
    end, mid, y, h, tip = W - 4, W / 2, 19.5, 20.5, 6
    low, half = y + h, y + h / 2                                     # ground of the native vegetation, middle of the strip
    txt(4, 9, T['title'], TITLE[lang], 'bold')
    shape = lambda pts, color, z=1: ax.add_patch(Polygon(pts, closed=True, fc=color, ec='none', lw=0, zorder=z))
    oval = lambda x, y, w, h, color, angle=0: ax.add_patch(Ellipse((x, y), w, h, angle=angle, fc=color, ec='none', lw=0, zorder=2))

    def tree(x, size, color):                                        # crooked trunk and flat crown of the Cerrado
        u = size / 10
        line([x, x + .5 * u, x - .4 * u, x + .3 * u], [low - .25, low - 2.4 * u, low - 4.4 * u, low - 7 * u], color, 1.05 * u)
        line([x - .2 * u, x + 2.6 * u], [low - 4 * u, low - 6.8 * u], color, .7 * u)
        line([x + .2 * u, x - 2.6 * u], [low - 3.2 * u, low - 6.2 * u], color, .7 * u)
        for dx, dy, w, k in ((-2.7, 6.9, 4.6, 2.5), (2.7, 7.4, 4.8, 2.6), (0, 8.7, 5.4, 2.8)):
            oval(x + dx * u, low - dy * u, w * u, k * u, color)

    def grass(x, ground, size, color):
        for dx, k in ((-.5, .75), (0, 1), (.5, .7)):
            shape([(x + dx * size * .35 - .35, ground), (x + dx * size * .35 + .35, ground), (x + dx * size, ground - k * size)], color, 2)

    def ox(x, ground, color, side=1):                                # looks to the right (side = 1) or to the left
        q = lambda *pts: shape([(x + side * a, ground - b) for a, b in pts], color, 2)
        q((-3.6, 5.3), (-1.2, 5.2), (.9, 5.5), (1.7, 6.3), (2.6, 5.6), (3.4, 5.5), (5, 4.6), (4.8, 3.9), (3.5, 4), (2.7, 3.1), (2.4, 2.1), (-3.1, 2.2), (-3.8, 3.2))
        for a in (-3.5, -2.3, 1, 2):
            q((a, 2.6), (a + .8, 2.6), (a + .65, 0), (a + .1, 0))
        q((3, 5.3), (3.6, 5.3), (3.9, 6.6))                          # horn
        q((-3.5, 5.2), (-4.2, 4.6), (-4.4, 2.2), (-4, 2.3), (-3.8, 4.2))      # tail

    def crop(x, ground, color):                                      # stem with two pairs of leaves
        line([x, x], [ground, ground - 5.6], color, .55)
        for dy, w in ((2.4, 3.2), (4.5, 2.6)):
            for side in (-1, 1):
                oval(x + side * w * .46, ground - dy - .5, w, 1.35, color, -side * 28)
        oval(x, ground - 6.2, 1.1, 1.9, color)

    shape([(4, y), (mid - tip / 2, y), (mid + tip / 2, half), (mid - tip / 2, low), (4, low)], NAT)
    for x, size in ((14, 16), (27, 11), (41, 17.5), (55, 12.5), (131, 12), (145, 17.5), (159, 11.5), (171, 15)):
        tree(x, size, TINT['native'])
    for x in (7.5, 21, 34, 48.5, 62, 124, 138, 152, 165.5, 178.5):
        grass(x, low, 3, TINT['native'])
    txt((4 + mid) / 2, half + 1.9, T['native'], ha='center', color='white')
    centre = (mid + end) / 2 + 2
    for t, sign in zip(TARGETS, (-1, 1)):                            # pasture above, agriculture below
        edge, inner = y if sign < 0 else low, half + sign * .5
        shape([(mid - tip / 2 + 1.8, edge), (end, edge), (end, inner), (mid + tip / 2 + 1.5, inner)], COL[t])
        ground = max(edge, inner)
        if t == 'pasture':
            for x, side in ((212, 1), (236, -1), (314, 1), (342, -1)):
                ox(x, ground, TINT[t], side)
            for x in (196, 203, 222, 227.5, 246, 303, 324, 330.5, 352, 359):
                grass(x, ground, 2.6, TINT[t])
        else:
            for x in (*np.arange(198, 250, 7.6), *np.arange(303, 362, 7.6)):
                crop(x, ground, TINT[t])
        txt(centre, (edge + inner) / 2 + 1.9, T['use'][t], ha='center')
    txt(mid, y - 2.6, T['conversion'], ha='center')

    # ---- the four panels: same titles, same height
    P = (4, 104, 201, {'en': 287, 'pt': 285}[lang])
    head, sub, top, base = 50.5, 58, 71.5, 118.5
    for i, (x, a, b) in enumerate(zip(P, T['heads'], T['subs']), 1):
        txt(x, head, f'{i}  {a}', HEAD, 'bold')
        for j, s in enumerate(b.split('\n')):
            txt(x, sub + 6.6 * j, s)

    # 1: burned area
    axis, right = P[0] + 9, 93
    k = (right - axis) / 31
    X, Y = lambda t: axis + (t + 15.5) * k, lambda v: base - (base - top) * v / 20
    for a, b in ((-5, -1), (1, 5)):
        box(X(a - .5), top, X(b + .5) - X(a - .5), base - top, SHADE, 0)
    line([X(0)] * 2, [top, base], INK, .4, 1)
    for t in TARGETS:
        line(X(YEARS_T), Y(curve[t]), COL[t], 1.1, 4)
    for v, t in ((14.2, 'agriculture'), (9.4, 'pasture')):
        line([X(.5) + 1.6, X(.5) + 6.2], [Y(v) - 2.4] * 2, COL[t], 1.1, 5)
        txt(X(.5) + 8, Y(v), num(D[t]['All']['change']['change']) + '%', HEAD, 'bold')
    line([axis] * 2, [top, base])
    line([axis, right], [base] * 2)
    for v in (0, 10, 20):
        line([axis - 1.4, axis], [Y(v)] * 2)
        txt(axis - 2.4, Y(v) + 1.9, str(v), ha='right')
    for t in (-15, 0, 15):
        line([X(t)] * 2, [base, base + 1.4])
        txt(X(t), base + 7, f'{t:+d}'.replace('-', '−') if t else '0', ha='center')
    txt((axis + right) / 2, base + 14, T['x'], ha='center')

    # 2: change by vegetation type
    x0, cw, gap, y0 = P[1] + 29, 14.3, 3, top + 8
    rh = (base - y0) / 4
    for g, w in enumerate(('early', 'after')):
        gx = x0 + g * (2 * cw + gap)
        txt(gx + cw, top + 3.4, T['pair'][g], ha='center')
        for j, t in enumerate(TARGETS):
            cx = gx + j * cw
            box(cx + .3, y0 - 2.4, cw - .6, 1.3, COL[t], 3)
            for i, n in enumerate(TYPES):
                r = cell[w, n, t]
                v = r['change']
                box(cx + .3, y0 + i * rh + .3, cw - .6, rh - .6, CMAP(.5 + np.clip(v, -100, 100) / 200))
                txt(cx + cw / 2, y0 + (i + .5) * rh + 1.9, num(v), ha='center', color=GREY if not r['significant'] else 'white' if abs(v) > 75 else INK)
    for i, s in enumerate(T['types']):
        txt(P[1], y0 + (i + .5) * rh + 1.9, s)

    # 3: burned in two or more years, before and after conversion to each use
    Y = lambda v: base - (base - top - 8) * v / 56                   # room above the highest bar for its value
    dec = lambda v: f'{v:.1f}'.replace('.', ',' if lang == 'pt' else '.')
    bw = 12.4
    centers = {'en': ((9.8, 27.5), (46.6, 64.3)), 'pt': ((8.3, 28), (46.9, 66.6))}[lang]      # bars before and after
    for t, xs in zip(TARGETS, centers):
        xs = [P[2] + x for x in xs]
        for x, w, s, color in zip(xs, ('pre', 'post'), T['pair'], (NAT, COL[t])):
            v = F[t][w]['rate']
            box(x - bw / 2, Y(v), bw, base - Y(v), color, 3)
            txt(x, Y(v) - 2, dec(v), ha='center')
            txt(x, base + 7, s.lower(), ha='center')
        txt(xs[1], Y(F['pasture']['pre']['rate']) - 8.5, num(F[t]['change']) + '%', HEAD, 'bold', 'center')      # above the line of the value before
        txt(sum(xs) / 2, base + 14, T['use'][t], ha='center')
    line([P[2] + centers[0][0] - bw / 2 - 1, P[2] + centers[1][1] + bw / 2 + 1], [base] * 2, z=4)

    # 4: months whose share increased, and the peak (dashed outline), the same before and after conversion
    first = P[3] + 33                                                # the names of the land uses are on the left
    k = (end - first) / 12                                           # width of a month
    X = lambda m: first + m * k                                      # m = 0 is the start of January
    for y, t in ((89.5, 'agriculture'), (106.5, 'pasture')):
        a, b = SEASON[t]
        txt(P[3], y + 1.9, T['use'][t])
        box(X(0), y - 5, X(12) - X(0), 10, YEAR, 1)
        box(X(a), y - 5, X(b) - X(a), 10, COL[t], 3)
    lo, hi = peak['pasture', 'pre'][0], peak['pasture', 'pre'][-1] + 1
    ax.add_patch(Rectangle((X(lo), 81), X(hi) - X(lo), 34, fc='none', ec=NAT, lw=.9, ls=(0, (2.6, 1.5)), zorder=6))
    txt(end, top + 5.4, T['peak'], ha='right')
    line([X(0), X(12)], [base] * 2)
    for m in range(1, 13):                                           # one tick for each month; there is no room for the twelve numbers
        line([X(m - .5)] * 2, [base, base + 1.4])
        if m in (1, 4, 6, 8, 10, 12):
            txt(X(m - .5), base + 7, str(m), ha='center')
    txt((X(0) + X(12)) / 2, base + 14, T['month'], ha='center')

    # ---- bottom
    txt(4, 143.6, T['end'], HEAD)

    words = sum(any(c.isalpha() for c in w) and len(w) > 1 for q in texts for w in q.get_text().split())      # numbers not counted
    print(f'graphical abstract, {lang}: {words} words')
    assert words <= MAX_WORDS, f'{lang}: {words} words, more than {MAX_WORDS}'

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
