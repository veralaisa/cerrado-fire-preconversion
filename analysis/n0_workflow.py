# -*- coding: utf-8 -*-
"""Method diagrams: Figure 2 (workflow) and the same-year baseline scheme.

Drawn from code so they change with the method. No data needed.
"""
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Patch, Rectangle

from common import save_figure

plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 8.5})
NAT, PAST, AGRI, INK, GREY = '#3d5a35', '#d4a328', '#b574b1', '#222222', '#6b6b6b'


# ------------------------------------------------ Figure 2: workflow
fig, ax = plt.subplots(figsize=(10.5, 11))
ax.set_xlim(0, 100)
ax.set_ylim(0, 105)
ax.axis('off')


def box(x, y, w, h, title, lines=(), fc='white', ec=NAT, tc=INK, size=8.6):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=1', fc=fc, ec=ec, lw=1.2))
    ax.text(x + w / 2, y + h - 1.4, title, ha='center', va='top', weight='bold', color=tc, fontsize=size + .8)
    ax.text(x + w / 2, y + h - 4.6, '\n'.join(lines), ha='center', va='top', color=tc, fontsize=size, linespacing=1.4)


def arrow(x0, y0, x1, y1):
    ax.add_patch(FancyArrowPatch((x0, y0), (x1, y1), arrowstyle='-|>', mutation_scale=13, lw=1.3, color=GREY, shrinkA=0, shrinkB=0))


def step(y, text):
    ax.text(0, y, text, fontsize=11, weight='bold', color=NAT, va='center')


step(103, '1  Input data (30 m, 1985–2025)')
box(4, 89, 44, 11, 'MapBiomas Land Cover and Land Use', ['Collection 11, annual maps', 'Native vegetation, pasture and agriculture'])
box(52, 89, 44, 11, 'MapBiomas Fire', ['Collection 5.1', 'Annual and monthly burned area'])

step(84, '2  Conversion and fire history')
box(4, 68, 44, 13, 'Conversion events, 1986–2025', ['Native vegetation in one year →', 'pasture or agriculture in the next', '4 vegetation types × 2 destinations × 40 years'])
box(52, 68, 44, 13, 'Burned area in every calendar year', ['For the land converted in each year', 'A pixel counts in every year it burned', '% of converted area burned per year'])
arrow(42, 89, 42, 81.3)
arrow(74, 89, 74, 81.3)
arrow(48, 74.5, 51.8, 74.5)

step(63, '3  Time relative to conversion (t = calendar year − conversion year)')
X = lambda t: 4 + (t + 15) * 92 / 21            # t = -15 ... +5 across the page
for a, b, c, al, lab, tcol in [(-15, -6, NAT, .35, 'Baseline period\nt = −15 to −6', INK), (-5, -1, NAT, 1, 'Before\nt = −5 to −1', 'white'),
                               (0, 0, INK, 1, 't = 0', 'white'), (1, 5, AGRI, 1, '', 'white')]:
    ax.add_patch(Rectangle((X(a), 53), X(b + 1) - X(a) - .25, 7, fc=c, alpha=al, ec='none'))
    ax.text((X(a) + X(b + 1)) / 2, 56.5, lab, ha='center', va='center', color=tcol, fontsize=8.6 if a else 7.6, weight='bold')
ax.add_patch(Rectangle((X(1), 53), X(6) - X(1) - .25, 3.5, fc=PAST, ec='none'))
ax.text((X(1) + X(6)) / 2, 56.5, 'After\nt = 1 to 5', ha='center', va='center', color='white', fontsize=8.6, weight='bold')
ax.text(50, 50.6, 'Same-year baseline: land of the same vegetation type and destination, still 6–15 years from conversion, in the same calendar year',
        ha='center', va='center', fontsize=8.6, style='italic', color=INK)
arrow(88, 68, 88, 60.3)

step(46, '4  Analyses')
W, G = 22, 2.67
cols = [('Conversion year', ['Converted area and', 'area burned at t = 0', 'Proportion burned', 'Linear trends', '', 'Table 2, Figure 3']),
        ('Before and after', ['Trajectory by year (t)', 'Change (%) from the', 'same-year baseline', 'By vegetation type', '', 'Figures 4, 5, 6, S3, S4']),
        ('Fire frequency', ['Number of fires (1 to 4+)', '5 years before and after', 'Normalized change (NFFC)', 'in 20 km² hexagons', '', 'Figures 7 and 8']),
        ('Seasonality', ['Monthly share of', 'burned area', 'After minus before', '(percentage points)', 'All observed years', 'Figure 9'])]
for k, (title, lines) in enumerate(cols):
    x = 2 + k * (W + G)
    box(x, 22, W, 20, title, lines, fc='#f6f7f4')
    arrow(x + W * .8, 49, x + W * .8, 42.3)

step(16.5, '5  Uncertainty and robustness')
box(4, 2, 44, 11.5, '95% confidence intervals', ['Figures 4 to 7 and S2 to S4. Block bootstrap:', '4,000 replicates, blocks of 3 conversion years'], ec=GREY)
box(52, 2, 44, 11.5, 'Fixed groups (Figure S2)', ['Figure 6 repeated with the same 20 conversion', 'years (1995–2014) at every t'], ec=GREY)
arrow(42, 22, 42, 13.8)
arrow(46, 22, 56, 13.8)
save_figure(fig, 'm2-workflow', bbox_inches='tight', facecolor='white')

# ------------------------------------------------ same-year baseline, worked example
conv = np.arange(2005, 2026)
years = np.arange(2000, 2017)
FOCAL = 2010
fig, ax = plt.subplots(figsize=(9, 6.4))
for c in conv:
    for y in years:
        t = y - c
        if c == FOCAL and -5 <= t <= 5:
            fc = NAT if t < 0 else INK if t == 0 else AGRI
        elif -15 <= t <= -6 and FOCAL - 5 <= y <= FOCAL + 5:
            fc = '#b9c6b3'
        else:
            fc = '#f3f3f1'
        ax.add_patch(Rectangle((y - .5, c - .5), 1, 1, fc=fc, ec='white', lw=1.2))
ax.add_patch(Rectangle((2007.5, 2013.5), 1, 10, fill=False, ec=INK, lw=2.2))
ax.add_patch(Rectangle((2007.5, 2009.5), 1, 1, fill=False, ec=INK, lw=2.2))
ax.annotate('Fire in 2008 on land converted in 2010 (t = −2)\nis compared with fire in 2008 on similar land\nconverted only in 2014–2023',
            xy=(2008, 2009.5), xytext=(2008, 2006.6), fontsize=9.5, color=INK, va='center', ha='center',
            arrowprops=dict(arrowstyle='-', color=INK, lw=1.4),
            bbox=dict(fc='white', ec=INK, lw=1, boxstyle='round,pad=0.45'))
ax.set_xlim(1999.4, 2016.6)
ax.set_ylim(2025.6, 2004.4)
ax.set_xticks(years[::2])
ax.set_yticks([2005, 2010, 2015, 2020, 2025])
ax.set_xlabel('Calendar year of the fire', fontsize=11, weight='bold')
ax.set_ylabel('Year of conversion', fontsize=11, weight='bold')
ax.spines[:].set_visible(False)
ax.tick_params(length=0, labelsize=10)
ax.legend(handles=[Patch(color=NAT, label='Before (t = −5 to −1)'), Patch(color=INK, label='Conversion year (t = 0)'),
                   Patch(color=AGRI, label='After (t = 1 to 5)'), Patch(color='#b9c6b3', label='Same-year baseline')],
          loc='upper center', bbox_to_anchor=(.5, -.12), ncol=4, frameon=False, fontsize=9.5)
save_figure(fig, 'm3-same-year-baseline', bbox_inches='tight', facecolor='white')
