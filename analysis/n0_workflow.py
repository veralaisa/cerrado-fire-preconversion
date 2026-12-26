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
EARLY, POST, MID, OUT = '#b3c0af', '#5f84a2', '#b4b9b5', '#b3261e'     # earlier years, after, conversion year, not observed: same in Figures 2, 3, 5 and 7

# ------------------------------------------------ Figure 2: workflow
# Layout of the author's own diagram, colours of the other figures; coordinates in a 2000 x 1130 canvas, y downwards.
LINE, MUTED, ARROW = '#e0dccb', '#66665f', '#55554f'
TYPES = [('Forest', '#1f8d49', 'white'), ('Savanna', '#7dc975', INK), ('Grassland', '#d6bc74', INK), ('Wetlands', '#519799', 'white')]
fig = plt.figure(figsize=(10, 5.65))
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, 2000)
ax.set_ylim(1130, 0)
ax.axis('off')


def txt(x, y, s, size=15, color=INK, weight='normal', ha='left', **kw):
    return ax.text(x, y, s, fontsize=size * .36, color=color, weight=weight, ha=ha, va=kw.pop('va', 'center'), **kw)


def box(x0, y0, x1, y1, fc='white', ec=LINE, r=20, lw=.75, **kw):
    ax.add_patch(FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f'round,pad=0,rounding_size={r}', fc=fc, ec=ec, lw=lw, **kw))


def line(xs, ys, color=ARROW, lw=.8, **kw):
    ax.plot(xs, ys, color=color, lw=lw, solid_capstyle='butt', **kw)


def arrow(x0, x1, y, lw=.8):
    ax.add_patch(FancyArrowPatch((x0, y), (x1, y), arrowstyle='-|>', mutation_scale=5, lw=lw, color=ARROW, shrinkA=0, shrinkB=0))


def sub(x, x1, y, title, ref=''):
    txt(x, y, title, 16.5, weight='bold')
    txt(x1, y, ref, 13, MUTED, ha='right')


def bullets(y, items, step=30):
    for k, t in enumerate(items):           # a line starting with '>' continues the bullet above
        if t[0] != '>':
            txt(1301, y + k * step, '•', 14)
        t = t.lstrip('>')
        txt(1318, y + k * step, t, 14.2)


txt(19, 36, 'Methodological workflow: fire history relative to native vegetation conversion in the Cerrado', 27, weight='bold')
for n, x0, x1, t in [(1, 19, 444, 'Input datasets and study area'), (2, 488, 1225, 'Temporal alignment and variable definition'), (3, 1269, 1981, 'Analytical steps')]:
    box(x0, 89, x1, 158, r=34)
    ax.add_patch(Circle((x0 + 35, 123.5), 28, fc='#8b8578', ec='none'))
    txt(x0 + 35, 123, str(n), 20, 'white', 'bold', 'center')
    txt(x0 + 82, 123, t, 18.5, weight='bold')
    box(x0, 187, x1, 1094)
arrow(447, 484, 625)
arrow(1228, 1265, 625)

# 1. inputs
box(34, 214, 429, 368)
txt(56, 254, 'Study area', 14, MUTED, 'bold')
txt(56, 296, 'Cerrado biome, Brazil', 18.5, weight='bold')
txt(56, 336, '1985 to 2025', 15, MUTED)
rng = np.random.default_rng(7)
LULC = ['#1f8d49', '#7dc975', '#d6bc74', '#519799', AGRI, PAST]


def stack(y, cells):
    """Three map layers in perspective; the top one shows 8 x 5 pixels."""
    P = lambda u, v, dy: (108 + 188 * u + 55 * (1 - v), y + 60 * v + dy)
    for dy, fc in [(75, '#e4e6e9'), (38, '#f3f5f6'), (0, 'white')]:
        ax.add_patch(Polygon([P(0, 0, dy), P(1, 0, dy), P(1, 1, dy), P(0, 1, dy)], closed=True, fc=fc, ec=INK, lw=.9))
    for r in range(5):
        for c in range(8):
            ax.add_patch(Polygon([P(c / 8, r / 5, 0), P((c + 1) / 8, r / 5, 0), P((c + 1) / 8, (r + 1) / 5, 0), P(c / 8, (r + 1) / 5, 0)], closed=True, fc=cells[r][c], ec='white', lw=.4))
    ax.add_patch(Polygon([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], closed=True, fc='none', ec=INK, lw=.9))


box(34, 403, 429, 730)
stack(453, [[LULC[k] for k in rng.choice(6, 8, p=[.2, .28, .14, .08, .15, .15])] for _ in range(5)])
box(34, 755, 429, 1082)
FIRE = {(0, 0), (0, 4), (0, 5), (1, 2), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (2, 6), (3, 5), (3, 6), (4, 5), (4, 6), (3, 7)}
stack(805, [['#dc2626' if (r, c) in FIRE else '#eceef1' for c in range(8)] for r in range(5)])
for y, a, b, c in [(634, 'MapBiomas Land Cover and Land Use', 'Collection 11', 'Annual maps, 30 m'), (987, 'MapBiomas Fire', 'Collection 5.1', 'Annual and monthly burned area, 30 m')]:
    txt(231, y, a, 14.5, weight='bold', ha='center')
    txt(231, y + 31, b, 14.5, weight='bold', ha='center')
    txt(231, y + 65, c, 13.5, MUTED, ha='center')

# 2a. time relative to conversion, drawn to scale
sub(506, 1206, 216, 'a. Time relative to conversion')
X = lambda t: 541 + (t + 15) * 31.9
line([X(0)] * 2, [297, 498], '#8f9692', 1.6)
box(X(0) - 102, 255, X(0) + 102, 297, MID, 'none')
txt(X(0), 276, 'Conversion year  t = 0', 13.5, INK, 'bold', 'center')
txt(507, 322, 'Land cover', 13, MUTED, 'bold')
txt(507, 420, 'Fire analysis windows', 13, MUTED, 'bold')
box(X(-15.5), 349, X(-.5), 386, NAT, 'none', 14)
txt((X(-15.5) + X(-.5)) / 2, 367, 'Native vegetation', 14, 'white', 'bold', 'center')
for y, fc, t in [(349, PAST, 'Pasture'), (368, AGRI, 'Agriculture')]:
    box(X(.5), y, X(5.5), y + 18, fc, 'none', 8)
    txt(X(3), y + 9, t, 12, INK, 'bold', 'center')
for a, b, fc, t in [(-15, -6, EARLY, 'Earlier years'), (-5, -1, NAT, 'Before'), (1, 5, POST, 'After')]:
    box(X(a - .5) + 3, 447, X(b + .5) - 3, 483, fc, 'none', 14)
    txt((X(a) + X(b)) / 2, 465, t, 13.5, INK if a == -15 else 'white', 'bold', 'center')
line([X(-15), X(5)], [498, 498], INK)
for t in (-15, -6, -5, -1, 0, 1, 5):  # schematic: the first tick stands for t = -31, first relative year shown in the trajectories
    line([X(t)] * 2, [498, 507], INK)
    txt(X(t), 521, ('+' if t > 0 else '−' if t < 0 else '') + str(31 if t == -15 else abs(t)), 13, weight='bold' if t == 0 else 'normal', ha='center')
txt(X(-5), 542, 'Relative year (t = calendar year − conversion year)', 13, MUTED, ha='center')
txt(507, 567, 'Conversion event: native vegetation in one year, pasture or agriculture in the next (1986–2025).', 12, MUTED)
txt(507, 588, 'Conversion years analyzed: 1990–2020 (n = 31), with all years from t = −5 to t = +5 observed.', 12, MUTED)
line([506, 1207], [609, 609], LINE)

# 2b. trajectories and levels of analysis
sub(506, 1206, 639, 'b. Conversion trajectories and levels of analysis', 'Table 1')
for x, t in [(573, 'Whole Cerrado'), (806, 'By native vegetation type'), (1116, 'Destination')]:
    txt(x, 683, t, 13.5, MUTED, 'bold', 'center')
box(507, 718, 639, 962, NAT, 'none', 16)
txt(573, 827, 'Native\nvegetation', 14.5, 'white', 'bold', 'center', linespacing=1.1)
txt(573, 873, '(sum of the 4 types)', 11, 'white', ha='center')
line([639, 663], [840, 840])
line([663, 663], [743, 938])
line([970, 970], [743, 938])
for k, (t, fc, tc) in enumerate(TYPES):
    y = 743 + 65 * k
    arrow(663, 684, y)
    box(687, y - 25, 925, y + 25, fc, 'none', 14)
    txt(806, y, t, 14, tc, 'bold', 'center')
    line([925, 970], [y, y])
arrow(970, 1028, 780)
arrow(970, 1028, 900)
box(1031, 745, 1200, 815, PAST, 'none', 16)
txt(1116, 780, 'Pasture', 15.5, weight='bold', ha='center')
box(1031, 865, 1200, 935, AGRI, 'none', 16)
txt(1116, 889, 'Agriculture', 15.5, weight='bold', ha='center')
txt(1116, 917, 'temporary + perennial crops', 10.5, ha='center')
line([573, 573, 970, 970], [962, 983, 983, 938], ls=(0, (4, 3)))
txt(771, 998, 'all native vegetation', 12, MUTED, ha='center', style='italic')
txt(507, 1032, 'Direct conversions only. A pixel is counted in every year in which it burned.', 12.5, MUTED)
txt(507, 1060, 'All analyses use all native vegetation; step 3b is also run for each vegetation type.', 12.5, MUTED)

# 3. analyses
R = 1963
sub(1287, R, 216, 'a. Conversion year', 'Table 2, Figures 4 and S2')
bullets(248, ['Converted area and area burned at t = 0', 'Proportion burned and trends (40 conversion years)'])
line([1287, R], [306, 306], LINE)
sub(1287, R, 334, 'b. Fire before and after conversion', 'Figures 5 to 7 and S3, Tables S1 and S2')
bullets(366, ['Mean annual burned area (ha and % of the converted area) per relative year', 'Change (%) from earlier years (t = −31 to −6) to the five years before conversion',
              'Change (%) from the five years before to the five years after conversion',
              'Conversion years analyzed: 1990–2020 (n = 31); in Figure 7, 1995–2020 (n = 26)'])
line([1287, R], [484, 484], LINE)
sub(1287, R, 512, 'c. Fire frequency and spatial change', 'Figures 8 and 9')
bullets(544, ['Number of years with fire in all years observed before and after conversion', '% of the converted area by number of years with fire: classes 1 to 9 and 10+'])
clip = FancyBboxPatch((1296, 604), 219, 190, boxstyle='round,pad=0,rounding_size=18', fc='none', ec='#bbbbbb', lw=.5)
ax.add_patch(clip)
cmap = plt.get_cmap('RdBu_r')
h = 15.6
for r in range(10):
    for c in range(9):
        x, y = 1296 + (c + .5 * (r % 2)) * h * 3 ** .5, 604 + r * h * 1.5
        v = .95 * np.sin((x - 1330) / 62) * np.cos((y - 590) / 75) * -1 + rng.normal(0, .22)
        p = RegularPolygon((x, y), 6, radius=h, fc=cmap((np.clip(v, -1, 1) + 1) / 2), ec='white', lw=.6)
        ax.add_patch(p)
        p.set_clip_path(clip)
txt(1405, 813, '20 km² hexagonal cells (illustration)', 12, MUTED, ha='center')
for k in range(95):                     # colour bar, +1 at the top
    ax.add_patch(Rectangle((1534, 604 + 2 * k), 13, 2.4, fc=cmap(1 - k / 94), ec='none'))
for y, t in [(606, '+1'), (699, '0'), (792, '−1')]:
    line([1547, 1551], [y, y], INK, .5)
    txt(1555, y, t, 12)
txt(1618, 624, 'Normalized Fire Frequency Change', 13.5, weight='bold')
txt(1790, 686, r'$\mathrm{NFFC}=\dfrac{F_{after}-F_{before}}{F_{after}+F_{before}}$', 17, ha='center')
txt(1618, 747, 'F: mean annual fire frequency (area burned /', 12, MUTED)
txt(1618, 766, 'area observed), in all years before', 12, MUTED)
txt(1618, 785, 'and all years after conversion', 12, MUTED)
line([1287, R], [836, 836], LINE)
sub(1287, R, 864, 'd. Fire seasonality', 'Figure 10')
bullets(896, ['Monthly share of the burned area, all years before and all years after', 'Difference between shares (after − before, percentage points)'])
line([1287, R], [954, 954], LINE)
sub(1287, R, 982, 'e. Uncertainty and robustness', 'Figure S1')
bullets(1014, ['95% confidence intervals: block bootstrap over conversion years', '>(4,000 replicates, blocks of 3 consecutive years)',
              'Length of the period: comparison repeated with 3, 5, 7, 10 and 15 years'], 28)
ax.set_xlim(0, 2000)
ax.set_ylim(1130, 0)
save_figure(fig, 'm2-workflow', facecolor='white')

# ------------------------------------------------ Figure 3: conversion years analyzed (fixed group)
# One row per conversion year (examples), one cell per calendar year. "After" is neutral, because yellow and purple
# mean pasture and agriculture in the other figures. Two optional details are saved as separate files, for the
# buttons of the Methods page: light = excluded rows in the legend, flat = horizontal text.
ROWS = [(1987, '1986–1989 excluded: years before 1985 not observed'), (1990, 'First conversion year analyzed'), (2005, ''),
        (2020, 'Last conversion year analyzed'), (2023, '2021–2025 excluded: years after 2025 not observed')]
STEP, H = 1.5, .8


def conversion_years(light, flat):
    fig = plt.figure(figsize=(7.2, 2.9))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(*((1972.3, 2042) if flat else (1971.5, 2036.5)))
    ax.set_ylim(9.55, -1.75)
    ax.axis('off')
    fs = dict(fontsize=8, color=INK, va='center')
    semi = {**fs, 'weight': 'semibold'}
    unseen = dict(fc='white', ec=OUT, lw=.7, ls=(0, (2.2, 1.6)))
    last = (len(ROWS) - 1) * STEP + H
    ax.add_patch(Rectangle((1985, -.28), 41, last + .56, fc='#eef2ed', ec='none'))
    ax.text(2005.5, -1.4, 'Fire record (1985–2025)', ha='center', **semi)
    for y in range(1985, 2026, 5):
        ax.text(y + .5, -.74, str(y), ha='center', **{**fs, 'fontsize': 7})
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
    items = [(NAT, 'Five years before\n(t = −5 to −1)', 13), (MID, 'Conversion year\n(t = 0, not compared)', 15), (POST, 'Five years after\n(t = +1 to +5)', 12.5), (None, 'Not observed', 11)]
    if light:
        items.append(('light', 'Excluded\nconversion years', 11))
    x0, x1 = ax.get_xlim()
    x = (x0 + x1 - sum(w for *_, w in items) + (0 if light else 2)) / 2
    y = last + 1.35
    for c, label, w in items:
        if c == 'light':
            for k, q in enumerate((NAT, MID, POST)):
                ax.add_patch(Rectangle((x + k * .5, y), .46, H, fc=q, ec='none', alpha=.32))
        else:
            ax.add_patch(Rectangle((x, y), 1.3, H, **(dict(fc=c, ec='none') if c else unseen)))
        ax.text(x + 2, y + H / 2, label, linespacing=1.2, **{**fs, 'fontsize': 7.5})
        x += w
    save_figure(fig, 'm3-fixed-group' + '-light' * light + '-flat' * flat, facecolor='white')


for light in (False, True):
    for flat in (False, True):
        conversion_years(light, flat)
