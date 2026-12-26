# -*- coding: utf-8 -*-
"""Method diagrams: Figure 2 (workflow) and Figure 3 (fixed group of conversion years).

Drawn from code so they change with the method. No data needed.
"""
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch, Patch, Polygon, Rectangle, RegularPolygon

from common import FONTS, save_figure

plt.rcParams.update({'font.family': FONTS, 'mathtext.fontset': 'dejavusans', 'font.size': 8.5})
NAT, PAST, AGRI, INK, GREY = '#3d5a35', '#d4a328', '#b574b1', '#222222', '#6b6b6b'
EARLY, POST, MID, OUT = '#b3c0af', '#5f84a2', '#8f9692', '#b3261e'     # earlier years, after, conversion year (same grey as in Figures 5 and 6), not observed

# ------------------------------------------------ Figure 2: workflow
# Same content and order of the author's own diagram, in the width of a journal page (190 mm): inputs on top, steps 2 and 3
# side by side. Coordinates in a 1540 x 1322 canvas, y downwards; 20 units of letter size are 7 pt in print.
LINE, MUTED, ARROW = '#e0dccb', '#55554f', '#55554f'
TYPES = [('Forest', '#1f8d49', 'white'), ('Savanna', '#7dc975', INK), ('Grassland', '#d6bc74', INK), ('Wetlands', '#519799', 'white')]
CW, CH = 1540, 1322
fig = plt.figure(figsize=(7.5, 7.5 * CH / CW))
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, CW)
ax.set_ylim(CH, 0)
ax.axis('off')


def txt(x, y, s, size=18, color=INK, weight='normal', ha='left', **kw):
    size = {18: 20, 19: 20.5, 20: 21.5}.get(size, size)
    return ax.text(x, y, s, fontsize=size * 540 / CW, color=color, weight=weight, ha=ha, va=kw.pop('va', 'center'), **kw)


def box(x0, y0, x1, y1, fc='white', ec=LINE, r=18, lw=.75, **kw):
    ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f'round,pad=0,rounding_size={r}', fc=fc, ec=ec, lw=lw, **kw))


def line(xs, ys, color=ARROW, lw=.8, **kw):
    ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', **kw)


def arrow(p, q):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle='-|>', mutation_scale=6, lw=.9, color=ARROW, shrinkA=0, shrinkB=0))


def head(n, x0, x1, y, t):
    box(x0, y, x1, y + 54, r=26)
    ax.add_patch(Circle((x0 + 29, y + 27), 21, fc='#8b8578', ec='none'))
    txt(x0 + 29, y + 26.5, str(n), 21, 'white', 'bold', 'center')
    txt(x0 + 62, y + 27, t, 22, weight='bold')


def sub(x, x1, y, title, ref=''):
    txt(x, y, title, 20, weight='bold')
    txt(x1, y, ref, 17, MUTED, ha='right')


def bullets(x, y, items, step=28):
    for k, t in enumerate(items):           # a line starting with '>' continues the bullet above
        if t[0] != '>':
            txt(x, y + k * step, '•', 18)
        txt(x + 17, y + k * step, t.lstrip('>'), 18)


# 1. inputs
head(1, 14, 1526, 8, 'Input datasets and study area')
box(14, 72, 1526, 276)
for a, b in [(26, 318), (330, 910), (922, 1514)]:
    box(a, 84, b, 264)
txt(172, 134, 'Study area', 18, MUTED, 'bold', 'center')
txt(172, 172, 'Cerrado, Brazil', 20, weight='bold', ha='center')
txt(172, 210, '1985 to 2025', 18, MUTED, ha='center')
rng = np.random.default_rng(7)
LULC = ['#1f8d49', '#7dc975', '#d6bc74', '#519799', AGRI, PAST]


def stack(x, y, cells):
    """Three map layers in perspective; the top one shows 8 x 5 pixels."""
    P = lambda u, v, dy: (x + 150 * u + 44 * (1 - v), y + 60 * v + dy)
    for dy, fc in [(64, '#e4e6e9'), (32, '#f3f5f6'), (0, 'white')]:
        ax.add_patch(Polygon([P(0, 0, dy), P(1, 0, dy), P(1, 1, dy), P(0, 1, dy)], closed=True, fc=fc, ec=INK, lw=.8))
    for r in range(5):
        for c in range(8):
            ax.add_patch(Polygon([P(c / 8, r / 5, 0), P((c + 1) / 8, r / 5, 0), P((c + 1) / 8, (r + 1) / 5, 0), P(c / 8, (r + 1) / 5, 0)], closed=True, fc=cells[r][c], ec='white', lw=.4))
    ax.add_patch(Polygon([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], closed=True, fc='none', ec=INK, lw=.8))


stack(346, 112, [[LULC[k] for k in rng.choice(6, 8, p=[.2, .28, .14, .08, .15, .15])] for _ in range(5)])
FIRE = {(0, 0), (0, 4), (0, 5), (1, 2), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (2, 6), (3, 5), (3, 6), (4, 5), (4, 6), (3, 7)}
stack(938, 112, [['#dc2626' if (r, c) in FIRE else '#eceef1' for c in range(8)] for r in range(5)])
for x, rows in [(560, ['MapBiomas Land Cover', 'and Land Use, Collection 11', 'Annual maps, 30 m']), (1152, ['MapBiomas Fire,', 'Collection 5.1', 'Annual and monthly burned', 'area, 30 m'])]:
    for k, t in enumerate(rows):
        txt(x, 174 + (k - (len(rows) - 1) / 2) * 30, t, 19 if k < 2 else 18, INK if k < 2 else MUTED, 'bold' if k < 2 else 'normal')
arrow((388, 278), (388, 304))

# 2a. time relative to conversion, drawn to scale
L0, L1, R0, R1, TOP, END = 14, 752, 790, 1526, 306, 1310
head(2, L0, L1, TOP, 'Temporal alignment and variable definition')
box(L0, TOP + 64, L1, END)
head(3, R0, R1, TOP, 'Analytical steps')
box(R0, TOP + 64, R1, END)
arrow((754, 800), (788, 800))
a0, a1 = L0 + 16, L1 - 14
sub(a0, a1, 396, 'a. Time relative to conversion')
X = lambda t: 47 + (t + 15) * 32.4
line([X(0)] * 2, [456, 650], MID, 1.6)
box(X(0) - 136, 416, X(0) + 136, 456, MID, 'none')
txt(X(0), 436, 'Conversion year, t = 0', 18, INK, 'bold', 'center')
txt(a0, 484, 'Land cover', 18, MUTED, 'bold')
txt(a0, 572, 'Fire analysis windows', 18, MUTED, 'bold')
box(X(-15.5), 502, X(-.5), 548, NAT, 'none', 14)
txt((X(-15.5) + X(-.5)) / 2, 525, 'Native vegetation', 18, 'white', 'bold', 'center')
for y, fc, t in [(501, PAST, 'Pasture'), (526, AGRI, 'Agriculture')]:
    box(X(.5), y, X(5.5), y + 23, fc, 'none', 8)
    txt(X(3), y + 11.5, t, 17, INK, 'bold', 'center')
for a, b, fc, t in [(-15, -6, EARLY, 'Earlier years'), (-5, -1, NAT, 'Before'), (1, 5, POST, 'After')]:
    box(X(a - .5) + 3, 592, X(b + .5) - 3, 634, fc, 'none', 14)
    txt((X(a) + X(b)) / 2, 613, t, 18, INK if a == -15 else 'white', 'bold', 'center')
line([X(-15), X(5)], [650, 650], INK)
for t in (-15, -6, -5, -1, 0, 1, 5):  # schematic: the first tick stands for t = -31, first relative year shown in the trajectories
    line([X(t)] * 2, [650, 659], INK)
    txt(X(t), 676, ('+' if t > 0 else '−' if t < 0 else '') + str(31 if t == -15 else abs(t)), 17, weight='bold' if t == 0 else 'normal', ha='center')
txt((a0 + a1) / 2, 706, 'Relative year (t = calendar year − conversion year)', 18, MUTED, ha='center')
for y, t in [(744, 'Conversion event: from native vegetation to pasture or'), (770, 'agriculture between consecutive years (1986–2025).'), (802, 'Conversion years analyzed: 1990–2020 (n = 31), with all'), (828, 'years from t = −5 to t = +5 observed.')]:
    txt(a0, y, t, 18, MUTED)
line([a0, a1], [854, 854], LINE)

# 2b. trajectories and levels of analysis
sub(a0, a1, 882, 'b. Conversion trajectories and levels of analysis', 'Table 1')
for x, t in [(106, 'Whole Cerrado'), (366, 'By native vegetation type'), (657, 'Destination')]:
    txt(x, 924, t, 18, MUTED, 'bold', 'center')
Y = [970 + 64 * k for k in range(4)]
box(a0, Y[0] - 26, 182, Y[3] + 26, NAT, 'none', 16)
txt(106, 1054, 'Native\nvegetation', 20, 'white', 'bold', 'center', linespacing=1.15)
txt(106, 1104, '(sum of 4 types)', 17, 'white', ha='center')
line([182, 214], [1066, 1066])
line([214, 214], [Y[0], Y[3]])
line([524, 524], [Y[0], Y[3]])
for (t, fc, tc), y in zip(TYPES, Y):
    arrow((214, y), (242, y))
    box(244, y - 26, 488, y + 26, fc, 'none', 14)
    txt(366, y, t, 19, tc, 'bold', 'center')
    line([488, 524], [y, y])
for y0, fc, t, extra in [(974, PAST, 'Pasture', ''), (1074, AGRI, 'Agriculture', 'temporary and\nperennial crops')]:
    h = 100 if extra else 72
    arrow((524, y0 + h / 2), (576, y0 + h / 2))
    box(578, y0, a1, y0 + h, fc, 'none', 16)
    txt(657, y0 + (26 if extra else h / 2), t, 20, weight='bold', ha='center')
    txt(657, y0 + 66, extra, 17, ha='center', linespacing=1.1)
line([106, 106, 524, 524], [1188, 1206, 1206, 1162], ls=(0, (4, 3)))
txt(315, 1222, 'all native vegetation', 17, MUTED, ha='center', style='italic')
for y, t in [(1256, 'Direct conversions only. A pixel is counted in every year in'), (1282, 'which it burned. Step 3b is also run for each vegetation type.')]:
    txt(a0, y, t, 18, MUTED)

# 3. analyses
b0, b1 = R0 + 16, R1 - 14
sub(b0, b1, 396, 'a. Conversion year', 'Table 2, Figures 4 and S2')
bullets(b0, 428, ['Converted area and area burned at t = 0', 'Percentage burned and trends (40 conversion years)'])
line([b0, b1], [482, 482], LINE)
sub(b0, b1, 510, 'b. Fire before and after conversion', 'Figures 5–7, S3; Tables S1, S2')
bullets(b0, 542, ['Burned area per relative year (% of the converted area)', 'Change from earlier years (t = −31 to −6) to the five years before', 'Change from the five years before to the five years after',
                  'Conversion years: 1990–2020 (n = 31); in Figure 7, 1995–2020', '>(n = 26)'])
line([b0, b1], [680, 680], LINE)
sub(b0, b1, 708, 'c. Fire frequency and spatial change', 'Figures 8 and 9')
bullets(b0, 740, ['Years with fire in all years observed before and after conversion', '% of the converted area in ten classes (1 to 9, and 10+ years)'])
clip = FancyBboxPatch((b0, 790), 212, 182, boxstyle='round,pad=0,rounding_size=18', fc='none', ec='#bbbbbb', lw=.5)
ax.add_patch(clip)
cmap = plt.get_cmap('RdBu_r')
h = 15.6
for r in range(10):
    for c in range(9):
        x, y = b0 + (c + .5 * (r % 2)) * h * 3 ** .5, 790 + r * h * 1.5
        v = .95 * np.sin((x - b0 - 34) / 62) * np.cos((y - 776) / 75) * -1 + rng.normal(0, .22)
        p = RegularPolygon((x, y), 6, radius=h, fc=cmap((np.clip(v, -1, 1) + 1) / 2), ec='white', lw=.6)
        ax.add_patch(p)
        p.set_clip_path(clip)
txt(b0, 992, 'Hexagonal cells (illustration)', 17, MUTED)
for k in range(91):                     # colour bar, +1 at the top
    ax.add_patch(Rectangle((b0 + 230, 790 + 2 * k), 14, 2.4, fc=cmap(1 - k / 90), ec='none'))
for y, t in [(796, '+1'), (881, '0'), (966, '−1')]:
    txt(b0 + 251, y, t, 17)
c0 = b0 + 300
txt(c0, 804, 'Normalized Fire Frequency', 19, weight='bold')
txt(c0, 830, 'Change (NFFC)', 19, weight='bold')
txt(c0, 890, r'$\mathrm{NFFC}=\dfrac{F_{after}-F_{before}}{F_{after}+F_{before}}$', 21)
for k, t in enumerate(['F: mean annual fire frequency (area', 'burned / area observed) in all years', 'before or after conversion']):
    txt(c0, 944 + 25 * k, t, 17, MUTED)
line([b0, b1], [1018, 1018], LINE)
sub(b0, b1, 1046, 'd. Fire seasonality', 'Figure 10')
bullets(b0, 1078, ['Monthly share of the burned area before and after conversion', 'Difference between shares (after − before, percentage points)', 'Conversion years: 1990–2020 (n = 31)'])
line([b0, b1], [1158, 1158], LINE)
sub(b0, b1, 1186, 'e. Uncertainty and robustness', 'Figure S1')
bullets(b0, 1218, ['95% confidence intervals: block bootstrap over conversion', '>years (4,000 replicates, blocks of 3 consecutive years)', 'Length of the period: 3, 5, 7, 10 and 15 years compared'])
ax.set_xlim(0, CW)
ax.set_ylim(CH, 0)
save_figure(fig, 'm2-workflow', facecolor='white')

# ------------------------------------------------ Figure 3: conversion years analyzed (fixed group)
# One row per conversion year (examples), one cell per calendar year. "After" is neutral, because yellow and purple
# mean pasture and agriculture in the other figures. The version with horizontal text (flat) is a
# separate file, for the button of the Methods page.
ROWS = [(1987, '1986–1989 excluded: years before 1985 not observed'), (1990, 'First conversion year analyzed'), (2005, ''),
        (2020, 'Last conversion year analyzed'), (2023, '2021–2025 excluded: years after 2025 not observed')]
STEP, H = 1.5, .8


def conversion_years(flat):
    fig = plt.figure(figsize=(7.2, 2.9))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(*((1972.3, 2042) if flat else (1971.5, 2036.5)))
    ax.set_ylim(9.55, -1.75)
    ax.axis('off')
    fs = dict(fontsize=9, color=INK, va='center')
    semi = {**fs, 'weight': 'semibold'}
    unseen = dict(fc='white', ec=OUT, lw=.7, ls=(0, (2.2, 1.6)))
    last = (len(ROWS) - 1) * STEP + H
    ax.add_patch(Rectangle((1985, -.28), 41, last + .56, fc='#eef2ed', ec='none'))
    for x in (1985, 2026):                          # start and end of the fire record
        ax.plot([x, x], [-.28, last + .28], color=INK, lw=.8)
    for r in (1, 4):                                # between the years excluded and the years analyzed
        ax.plot([1980.3, 2029.2], [r * STEP - (STEP - H) / 2] * 2, color=GREY, lw=.7, ls=(0, (5, 3)))
    ax.text(2005.5, -1.4, 'Fire record (1985–2025)', ha='center', **semi)
    for y in range(1985, 2026, 5):
        ax.text(y + .5, -.74, str(y), ha='center', **{**fs, 'fontsize': 8.2})
        ax.plot([y + .5] * 2, [-.42, -.28], color=MID, lw=.6)
    if flat:
        ax.text(1977.6, -1.05, 'Conversion year\n(examples)', ha='center', linespacing=1.2, **semi)
    else:
        ax.text(1973.1, last / 2, 'Conversion year (examples)', rotation=90, ha='center', **semi)
    for r, (g, label) in enumerate(ROWS):
        y, ok = r * STEP, 1990 <= g <= 2020
        ax.text(1979.2, y + H / 2, str(g), ha='right', **(semi if ok else fs))
        if r:                                       # years left out between two examples
            for k in (-.17, 0, .17):
                ax.plot(1978, y - (STEP - H) / 2 + k, 'o', ms=1.2, color=INK, mec='none')
        for t in range(-5, 6):
            c = g + t
            cell = dict(fc=NAT if t < 0 else POST if t else MID, ec='none', alpha=1 if ok else .32) if 1985 <= c <= 2025 else unseen
            ax.add_patch(Rectangle((c + .07, y), .86, H, **cell))
        left = g < 2005
        ax.text(g + 6.6 if left else g - 5.6, y + H / 2, label, ha='left' if left else 'right', **{**fs, 'color': INK if ok else OUT})
    a, b = STEP, 3 * STEP + H                       # bracket: the conversion years analyzed
    x = 2030.2 if flat else 2031.2
    ax.plot([x, x + .7, x + .7, x], [a, a, b, b], color=INK, lw=.9)
    if flat:
        ax.text(x + 1.6, (a + b) / 2, 'Conversion\nyears analyzed:\n1990–2020\n(n = 31)', ha='left', linespacing=1.35, **semi)
    else:
        ax.text(x + 2.9, (a + b) / 2, 'Conversion years analyzed:\n1990–2020 (n = 31)', ha='center', rotation=90, linespacing=1.35, **semi)
    items = [(NAT, 'Five years before\n(t = −5 to −1)', 13), (MID, 'Conversion year\n(t = 0, not compared)', 15), (POST, 'Five years after\n(t = +1 to +5)', 12.5), (None, 'Not observed', 10), ('light', 'Lighter rows: excluded\nconversion years', 13)]
    x0, x1 = ax.get_xlim()
    x = (x0 + x1 - sum(w for *_, w in items) ) / 2
    y = last + 1.35
    for c, label, w in items:
        if c == 'light':
            for k, q in enumerate((NAT, MID, POST)):
                ax.add_patch(Rectangle((x + k * .5, y), .46, H, fc=q, ec='none', alpha=.32))
        else:
            ax.add_patch(Rectangle((x, y), 1.3, H, **(dict(fc=c, ec='none') if c else unseen)))
        ax.text(x + 2, y + H / 2, label, linespacing=1.2, **{**fs, 'fontsize': 8.1})
        x += w
    save_figure(fig, 'm3-fixed-group' + '-flat' * flat, facecolor='white')


for flat in (False, True):
    conversion_years(flat)
