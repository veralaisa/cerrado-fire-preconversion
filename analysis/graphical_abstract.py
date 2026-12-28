# -*- coding: utf-8 -*-
"""Graphical abstract: English version for submission and Portuguese version for the site.

Generates  figures/graphical-abstract-en and graphical-abstract-pt (PNG)
Reads      build/data/fig6-before-after.json, fig7-frequency.json and fig9-seasonality.json,
           data/v3/csv-annual-burned-4origens-*.csv (curves of all native vegetation, t = -15 to +15)
Paper      graphical abstract: one panel for each result of Sections 3.3 to 3.6

Top: bars of the land use before and after conversion; their colors are the key of the four panels.
Panel 1: percentage of the converted area that burned in each year relative to conversion, conversions of 1990-2020.
Panel 2: change in burned area by vegetation type, before and after conversion (Table S3); gray = not significant.
Panel 3: percentage of the converted area that burned at least once, with 95% CI (Figure 7).
Panel 4: months of the fire peak before conversion, and months whose share of the burned area increased after it (Figure 9).
At most 69 words, without numbers and month letters. The caption is in the Highlights page (dashboard/js/highlights.js).
CHECK stops the script if the data no longer give the values quoted in the manuscript.
5118 x 2046 px at 1000 dpi, drawn at its printed width (13 cm). All positions are in points, y downwards.
"""
import json
import os
import sys

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import Rectangle
from PIL import Image

from common import DATA, FIGURES, FONTS, require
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
peak = {t: tuple(sorted(np.argsort(S[t]['pre']['c'])[-3:].tolist())) for t in TARGETS}      # the three months with the largest share before conversion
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
    'once': {'pasture': (40.7, 17.8, -56), 'agriculture': (74.0, 23.5, -68)}, 'share': {'pasture': (19, 33), 'agriculture': (6, 24)}, 'peak': {t: (7, 8, 9) for t in TARGETS}}      # August to October
got = {
    'curve': {t: {k: round(curve[t][k + 15], 1) for k in v} for t, v in CHECK['curve'].items()}, 'after': {t: round(D[t]['All']['change']['change']) for t in TARGETS},
    'cells': {(w, t): tuple((round(cell[w, n, t]['change']), int(cell[w, n, t]['significant'])) for n in TYPES) for w, t in CHECK['cells']},
    'once': {t: (round(once[t]['pre']['rate'], 1), round(once[t]['post']['rate'], 1), round(once[t]['change'])) for t in TARGETS},
    'share': {t: tuple(round(share[t, w]) for w in ('pre', 'post')) for t in TARGETS}, 'peak': peak}
assert got == CHECK, f'values differ from the manuscript: { {k: (got[k], CHECK[k]) for k in CHECK if got[k] != CHECK[k]} }'

NAT, INK, GREY, AXIS, SHADE = '#3d5a35', '#2b2b2b', '#949494', '#8a8a8a', '#ececea'
COL = {'pasture': '#d4a328', 'agriculture': '#b574b1'}
CMAP = LinearSegmentedColormap.from_list('change', ['#2f6ea5', '#8fb6d6', '#ffffff', '#e8a08c', '#bf4a37'])      # limited to -100 and +100%
TITLE, HEAD, LABEL = {'en': 8, 'pt': 7.4}, 7, 5.5                                       # sizes in points at 13 cm
PX, PY, DPI = 5118, 2046, 1000                                       # 130 mm wide
W, H = 72 * PX / DPI, 72 * PY / DPI                                  # 368.5 x 147.3 pt
TEXT = {
    'en': dict(title='Fire dynamics from native vegetation to pasture and agriculture in the Cerrado', native='Native vegetation', conversion='Conversion', use={'pasture': 'Pasture', 'agriculture': 'Agriculture'},
               heads=('Burned area', 'Vegetation type', 'Fire frequency', 'Seasonality'), subs=('% of converted area\nburned per year', 'Change in\nburned area, %', '% burned\nat least once', '% of annual burning,\nbefore → after'),
               x='Years from conversion', pair=('Before', 'After'), types=TYPES, letters='JFMAMJJASOND', peak='peak before: Aug–Oct',
               end='Less fire after conversion reflects native vegetation loss, not recovery.'),
    'pt': dict(title='Dinâmica do fogo na transição da vegetação nativa para pastagem e agricultura no Cerrado', native='Vegetação nativa', conversion='Conversão', use={'pasture': 'Pastagem', 'agriculture': 'Agricultura'},
               heads=('Área queimada', 'Vegetação', 'Frequência', 'Sazonalidade'), subs=('% da área convertida\nqueimada por ano', 'Mudança na\nárea queimada, %', '% queimada\nao menos uma vez', '% da queima anual,\nantes → depois'),
               x='Anos relativos à conversão', pair=('Antes', 'Depois'), types=('Floresta', 'Savana', 'Campo', 'Alagado'), letters='JFMAMJJASOND', peak='pico antes: ago–out',
               end='Menos fogo depois da conversão reflete perda da vegetação nativa, não recuperação.'),
}
num = lambda v: f'{v:+.0f}'.replace('-', '−')
MAX_WORDS = 69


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

    # ---- top: title, land use before and after conversion
    end, mid, y, h = W - 4, W / 2, 20, 6.6
    txt(4, 9, T['title'], TITLE[lang], 'bold')
    box(4, y, mid - 4, 2 * h + .8, NAT)
    txt((4 + mid) / 2, y + h + 2.4, T['native'], ha='center', color='white')
    for i, t in enumerate(TARGETS):
        box(mid, y + i * (h + .8), end - mid, h, COL[t])
        txt((mid + end) / 2, y + i * (h + .8) + 5.25, T['use'][t], ha='center')
    line([mid] * 2, [y - 1.4, y + 2 * h + 2.2], INK, .7, 5)
    txt(mid, y - 2.8, T['conversion'], ha='center')

    # ---- the four panels: same titles, same height
    P = (4, 112, 215, 293)
    head, sub, top, base = 47.5, 55, 68.5, 115.5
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
    x0, cw, gap, y0 = P[1] + 29, 14.6, 3, top + 8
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

    # 3: burned at least once
    axis, right = P[2] + 9, P[2] + 56
    Y = lambda v: base - (base - top) * v / 80
    xs = (axis + 12, axis + 36)
    for t in TARGETS:
        r = once[t]
        line(xs, [Y(r[w]['rate']) for w in ('pre', 'post')], COL[t], 1.1, 4)
        for x, w in zip(xs, ('pre', 'post')):
            line([x] * 2, [Y(r[w]['lo']), Y(r[w]['hi'])], INK, .5, 5)
            ax.plot([x], [Y(r[w]['rate'])], 'o', ms=2.1, mfc=COL[t], mec='white', mew=.35, zorder=7)
        txt(xs[0] - 2.2, Y(r['pre']['rate']) + 1.9, f"{r['pre']['rate']:.0f}", ha='right')
        txt(xs[1] + 2.6, Y(r['post']['rate']) + (.7 if t == 'agriculture' else 4), f"{r['post']['rate']:.0f}")
    txt(xs[0] + 13, Y(58), num(once['agriculture']['change']) + '%', HEAD, 'bold')
    txt(xs[0] - 2, Y(12), num(once['pasture']['change']) + '%', HEAD, 'bold')
    line([axis] * 2, [top, base])
    line([axis, right], [base] * 2)
    for v in (0, 40, 80):
        line([axis - 1.4, axis], [Y(v)] * 2)
        txt(axis - 2.4, Y(v) + 1.9, str(v), ha='right')
    for x, s in zip(xs, T['pair']):
        line([x] * 2, [base, base + 1.4])
        txt(x, base + 7, s, ha='center')

    # 4: months of the peak before conversion, and months whose share increased
    k = (end - P[3]) / 12
    X = lambda m: P[3] + m * k
    line([X(0), X(12)], [base] * 2)
    for m in range(13):
        line([X(m)] * 2, [base, base + 1.4])
    for m, s in enumerate(T['letters']):
        txt(X(m + .5), base + 7, s, ha='center')
    lo, hi = peak['pasture'][0], peak['pasture'][-1] + 1
    share_of = lambda t: (f"{share[t, 'pre']:.0f}", f"{share[t, 'post']:.0f}%")
    width = lambda: texts[-1].get_window_extent(fig.canvas.get_renderer()).width * 72 / DPI      # of the last text, in points
    for y, a, b, color, s, side in ((77.5, lo, hi, NAT, T['peak'], 'above'), (91.5, *SEASON['agriculture'], COL['agriculture'], share_of('agriculture'), 'left'),
                                       (105, *SEASON['pasture'], COL['pasture'], share_of('pasture'), 'right')):
        box(X(a), y - 3.4, X(b) - X(a), 6.8, color, 3)
        if side == 'above':
            txt(end, y - 5.4, s, ha='right')
            continue
        # share before, arrow, share after: from the bar to the right, or from the bar to the left
        x, way = (X(b) + 2.4, 1) if side == 'left' else (X(a) - 2.4, -1)
        txt(x, y + 2.5, s[0 if way == 1 else 1], HEAD, 'bold', side)
        x += way * (width() + 1.6)
        tail, tip = (x, x + 7.6) if way == 1 else (x - 7.6, x)
        line([tail, tip - .3], [y] * 2, INK, .9, 5)
        line([tip - 2.7, tip, tip - 2.7], [y - 2.2, y, y + 2.2], INK, .9, 5)
        txt(x + way * 9.2, y + 2.5, s[1 if way == 1 else 0], HEAD, 'bold', side)

    # ---- bottom
    txt(4, 142.2, T['end'], HEAD)

    words = sum(any(c.isalpha() for c in w) and len(w) > 1 for q in texts for w in q.get_text().split())      # month letters and numbers not counted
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
