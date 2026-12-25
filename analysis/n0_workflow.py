# -*- coding: utf-8 -*-
"""Method diagrams: Figure 2 (workflow) and the comparison areas (Figure S5).

Drawn from code so they change with the method. No data needed.
"""
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch, Patch, Polygon, Rectangle, RegularPolygon

from common import FONTS, save_figure

plt.rcParams.update({'font.family': FONTS, 'mathtext.fontset': 'dejavusans', 'font.size': 8.5})
NAT, PAST, AGRI, INK, GREY = '#3d5a35', '#d4a328', '#b574b1', '#222222', '#6b6b6b'

# ------------------------------------------------ Figure 2: workflow
# Layout and colours of the author's own diagram; coordinates in a 2000 x 1130 canvas, y downwards.
LINE, MUTED, ARROW = '#e0dccb', '#66665f', '#55554f'
W_NAT, W_PAST, W_AGRI, T0 = '#3f7d5b', '#eddf8f', '#e974ed', '#d97b58'
TYPES = [('Forest', '#1f8d49', 'white'), ('Savanna', '#7dc975', INK), ('Grassland', '#d6bc74', INK), ('Wetland', '#519799', 'white')]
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
LULC = ['#1f8d49', '#7dc975', '#d6bc74', '#519799', W_AGRI, W_PAST]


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
line([X(0)] * 2, [280, 498], T0, 1.6)
box(X(0) - 102, 255, X(0) + 102, 297, T0, 'none')
txt(X(0), 276, 'Conversion year  t = 0', 13.5, 'white', 'bold', 'center')
txt(507, 322, 'Land cover', 13, MUTED, 'bold')
txt(507, 420, 'Fire analysis windows', 13, MUTED, 'bold')
box(X(-15.5), 349, X(-.5), 386, W_NAT, 'none', 14)
txt((X(-15.5) + X(-.5)) / 2, 367, 'Native vegetation', 14, 'white', 'bold', 'center')
for y, fc, t in [(349, W_PAST, 'Pasture'), (368, W_AGRI, 'Agriculture')]:
    box(X(.5), y, X(5.5), y + 18, fc, 'none', 8)
    txt(X(3), y + 9, t, 12, INK, 'bold', 'center')
for a, b, fc, t in [(-15, -6, '#c9d3dc', 'Earlier years (trajectories)'), (-5, -1, '#db4241', 'Before'), (1, 5, '#9ca3b0', 'After')]:
    box(X(a - .5) + 3, 447, X(b + .5) - 3, 483, fc, 'none', 14)
    txt((X(a) + X(b)) / 2, 465, t, 13.5, INK if a == -15 else 'white', 'bold', 'center')
line([X(-15), X(5)], [498, 498], INK)
for t in (-15, -6, -5, -1, 0, 1, 5):  # schematic: the first tick stands for t = -20, first relative year shown in the trajectories
    line([X(t)] * 2, [498, 507], INK)
    txt(X(t), 521, ('+' if t > 0 else '−' if t < 0 else '') + str(20 if t == -15 else abs(t)), 13, weight='bold' if t == 0 else 'normal', ha='center')
txt(X(-5), 542, 'Relative year (t = calendar year − conversion year)', 13, MUTED, ha='center')
txt(507, 567, 'Conversion event: native vegetation in one year, pasture or agriculture in the next (1986–2025).', 12, MUTED)
txt(507, 588, 'Fixed groups: conversions of 1990–2020, with all years from t = −5 to t = +5 observed.', 12, MUTED)
line([506, 1207], [609, 609], LINE)

# 2b. trajectories and levels of analysis
sub(506, 1206, 639, 'b. Conversion trajectories and levels of analysis', 'Table 1')
for x, t in [(573, 'Whole Cerrado'), (806, 'By native vegetation type'), (1116, 'Destination')]:
    txt(x, 683, t, 13.5, MUTED, 'bold', 'center')
box(507, 718, 639, 962, W_NAT, 'none', 16)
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
box(1031, 745, 1200, 815, W_PAST, 'none', 16)
txt(1116, 780, 'Pasture', 15.5, weight='bold', ha='center')
box(1031, 865, 1200, 935, W_AGRI, 'none', 16)
txt(1116, 889, 'Agriculture', 15.5, weight='bold', ha='center')
txt(1116, 917, 'temporary + perennial crops', 10.5, ha='center')
line([573, 573, 970, 970], [962, 983, 983, 938], ls=(0, (4, 3)))
txt(771, 998, 'all native vegetation', 12, MUTED, ha='center', style='italic')
txt(507, 1032, 'Direct conversions only. A pixel is counted in every year in which it burned.', 12.5, MUTED)
txt(507, 1060, 'All analyses use all native vegetation; step 3b is also run for each vegetation type.', 12.5, MUTED)

# 3. analyses
R = 1963
sub(1287, R, 216, 'a. Conversion year', 'Table 2, Figures 3 and S1')
bullets(248, ['Converted area and area burned at t = 0', 'Proportion burned and trends (40 conversion years)'])
line([1287, R], [306, 306], LINE)
sub(1287, R, 334, 'b. Fire before and after conversion', 'Figures 4 to 6, S3 and S4')
bullets(366, ['Mean annual burned area (ha and % of the converted area) per relative year', 'Change (%) from the five years before to the five years after conversion,',
              '>in the same 31 conversion years (fixed groups, 1990–2020)'])
line([1287, R], [454, 454], LINE)
sub(1287, R, 482, 'c. Fire frequency and spatial change', 'Figures 7 and 8')
bullets(514, ['Number of fires in the five years before and the five years after conversion', '% of the converted area burned 1, 2, 3 and 4 or more times'])
clip = FancyBboxPatch((1296, 574), 219, 190, boxstyle='round,pad=0,rounding_size=18', fc='none', ec='#bbbbbb', lw=.5)
ax.add_patch(clip)
cmap = plt.get_cmap('RdBu_r')
h = 15.6
for r in range(10):
    for c in range(9):
        x, y = 1296 + (c + .5 * (r % 2)) * h * 3 ** .5, 574 + r * h * 1.5
        v = .95 * np.sin((x - 1330) / 62) * np.cos((y - 560) / 75) * -1 + rng.normal(0, .22)
        p = RegularPolygon((x, y), 6, radius=h, fc=cmap((np.clip(v, -1, 1) + 1) / 2), ec='white', lw=.6)
        ax.add_patch(p)
        p.set_clip_path(clip)
txt(1405, 783, '20 km² hexagonal cells (illustration)', 12, MUTED, ha='center')
for k in range(95):                     # colour bar, +1 at the top
    ax.add_patch(Rectangle((1534, 574 + 2 * k), 13, 2.4, fc=cmap(1 - k / 94), ec='none'))
for y, t in [(576, '+1'), (669, '0'), (762, '−1')]:
    line([1547, 1551], [y, y], INK, .5)
    txt(1555, y, t, 12)
txt(1618, 594, 'Normalized Fire Frequency Change', 13.5, weight='bold')
txt(1790, 656, r'$\mathrm{NFFC}=\dfrac{F_{post}-F_{pre}}{F_{post}+F_{pre}}$', 20, ha='center')
txt(1618, 717, 'F: mean annual fire frequency (area burned /', 12, MUTED)
txt(1618, 736, 'area observed), in all years before (pre)', 12, MUTED)
txt(1618, 755, 'and all years after (post) conversion', 12, MUTED)
line([1287, R], [806, 806], LINE)
sub(1287, R, 834, 'd. Fire seasonality', 'Figure 9')
bullets(866, ['Monthly share of the burned area, all years before and all years after', 'Difference between shares (after − before, percentage points)'])
line([1287, R], [924, 924], LINE)
sub(1287, R, 952, 'e. Uncertainty and robustness', 'Figures 4 to 7 and S2')
bullets(984, ['95% confidence intervals: block bootstrap over conversion years', '>(4,000 replicates, blocks of 3 consecutive years)',
              'Length of the period: tests repeated with 3, 5, 7, 10 and 15 years,', '>with a placebo test (Figure S2, Tables S8, S9 and S11)'], 28)
ax.set_xlim(0, 2000)
ax.set_ylim(1130, 0)
save_figure(fig, 'm2-workflow', facecolor='white')

# ------------------------------------------------ Figure S5: comparison areas, worked example
FOCAL, conv, years = 2000, np.arange(1997, 2024), np.arange(1994, 2006)
fig, ax = plt.subplots(figsize=(9, 6.4))
for c in conv:
    for y in years:
        t = y - c
        if c == FOCAL and -5 <= t <= 0:
            fc = '#9db08f' if t < -3 else NAT if t < 0 else INK
        elif 11 <= c - FOCAL <= 20 and FOCAL - 5 <= y < FOCAL:
            fc = '#c9cdca'
        else:
            fc = '#f3f3f1'
        ax.add_patch(Rectangle((y - .5, c - .5), 1, 1, fc=fc, ec='white', lw=1.2))
ax.add_patch(Rectangle((FOCAL - 5.5, FOCAL - .5), 5, 1, fill=False, ec=INK, lw=2.2))
ax.add_patch(Rectangle((FOCAL - 5.5, FOCAL + 10.5), 5, 10, fill=False, ec=INK, lw=2.2))
ax.annotate('Fire in areas converted in 2000 is divided by\nfire in the same calendar years (1995–1999) in\nareas converted only in 2011–2020', xy=(1997, 2010.5), xytext=(1997, 2005.5),
            fontsize=9.5, color=INK, va='center', ha='center', arrowprops=dict(arrowstyle='-', color=INK, lw=1.4), bbox=dict(fc='white', ec=INK, lw=1, boxstyle='round,pad=0.45'))
ax.set_xlim(1993.4, 2005.6)
ax.set_ylim(2023.6, 1996.4)
ax.set_xticks(years[1::2])
ax.set_yticks([2000, 2005, 2010, 2015, 2020])
ax.set_xlabel('Calendar year of the fire', fontsize=11, weight='bold')
ax.set_ylabel('Year of conversion', fontsize=11, weight='bold')
ax.spines[:].set_visible(False)
ax.tick_params(length=0, labelsize=10)
ax.legend(handles=[Patch(color='#9db08f', label='Earlier years (t = −5 and −4)'), Patch(color=NAT, label='Last three years (t = −3 to −1)'), Patch(color=INK, label='Conversion year (t = 0)'), Patch(color='#c9cdca', label='Comparison areas')],
          loc='upper center', bbox_to_anchor=(.5, -.12), ncol=4, frameon=False, fontsize=9.5)
save_figure(fig, 'm3-comparison-areas', bbox_inches='tight', facecolor='white')
