# -*- coding: utf-8 -*-
"""Figure S4: variability among conversion years in the percentage of the converted area burned.

Generates  figures/figure-S4-variability (PNG)
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Sections 2.3 and 3.2

One box per relative year. Each observation is one conversion year of 1990-2020 (hectares burned in that
relative year / hectares it converted). Line: the same share for all the conversion years together.
"""
import sys

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

from common import MISSING_DATA
from paper_common import COHORTS, C_NAT, TARGETS, annual_missing, load_annual, relative
from figure_style import COLOR, WIDTH, save_article_figure  # after paper_common: sets the style of the article

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

C_ZERO = COLOR['year0']  # conversion year, the same grey as in Figures 2, S1, 4 and 5
STEP = 10               # numbers of the y axis of Figure S4


def panel(ax, b, a, color, keep, span):
    H, a = relative(b)[keep], a[keep]
    F = H.div(a, axis=0) * 100
    n = F.notna().sum()
    t = np.array([c for c in F.columns if n[c] >= 1 and abs(c) <= span])
    for x in t:
        c = C_NAT if x < 0 else C_ZERO if x == 0 else color
        ax.boxplot(F[x].dropna(), positions=[x], widths=.7, whis=1.5, patch_artist=True, manage_ticks=False,
                   boxprops=dict(fc=c, ec=c, alpha=.35 if x else .8, lw=.5), whiskerprops=dict(color=c, lw=.5, alpha=.7),
                   medianprops=dict(color=c if x else 'black', lw=.8), showcaps=False, showfliers=False)
    line = 100 * H.sum() / H.notna().mul(a, axis=0).sum()
    # two segments that stop at the conversion year, so the line does not join before and after
    for m, c in [(t[t < 0], C_NAT), (t[t > 0], color)]:
        ax.plot(m, line[m], color=c, lw=1, zorder=5)
    ax.set_xlim(min(t.min(), -1) - 1, max(t.max(), 1) + 1)


FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)
TICKS = (-31, -5, 0, 5, 31)
fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.75))
highest = []                                                # end of the highest whisker or line of each panel
for ax, letter, (target, color) in zip(axes, 'ab', TARGETS):
    B, A = load_annual(target)
    panel(ax, B.sum(0), A.sum(0), color, FIXED, 31)
    highest.append(max(np.nanmax(q.get_ydata()) for q in ax.lines))
    for x in (-5.5, 5.5):      # outside the boxes, as in Figure 4
        ax.axvline(x, color='black', lw=.6, ls=':')
    ax.set_title(f'({letter}) Native vegetation to {target.lower()}')
    ax.set_xticks(list(TICKS), [f'{v:+d}'.replace('-', '−') if v else '0' for v in TICKS])
    ax.set_xticks([-20, -10, 10, 20], minor=True)          # marks without numbers
    ax.set_xlabel('Years relative to conversion (t = 0)')
axes[0].set_ylabel('Burned area\n(% of converted area per year)')
grey = '#5c625e'
fig.legend(handles=[Patch(fc='#c3c8c4', ec=grey, lw=.6, label='Box: median and quartiles'), Line2D([], [], ls='', marker='|', ms=9, mew=.8, color=grey, label='Whiskers: up to 1.5 × IQR'), Patch(fc=C_ZERO, label='Conversion year (t = 0)'), Line2D([], [], color=grey, lw=1, label='Line: area-weighted mean')], loc='lower center', ncol=4, columnspacing=1.2, handletextpad=.5, handlelength=1.5, bbox_to_anchor=(.5, 0))
fig.tight_layout(rect=(0, .065, 1, 1), pad=.4, w_pad=2)
# the last number of the axis covers the highest value
top = STEP * np.ceil(max(highest) / STEP)
for ax in axes:
    ax.set_ylim(0, top)
    ax.set_yticks(np.arange(0, top + 1, STEP))
save_article_figure(fig, 'figure-S4-variability')
