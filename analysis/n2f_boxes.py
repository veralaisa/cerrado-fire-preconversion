# -*- coding: utf-8 -*-
"""Share of the converted area that burns each year, before and after conversion.

Every fire counted (GEE script 45), all conversions of 1986-2025. One box per
relative year: each observation is one conversion year (hectares burned in that
relative year / hectares it converted). Line: the same share for all the
conversion years together. fE4 shows every relative year; the other figures need
a minimum number of conversion years.

  fE4  all native vegetation, one panel per destination (own y scale, and -same-scale)
  fE5  by native vegetation type (columns) and destination (rows)
  fE5p by period of conversion, so that each curve follows the same areas
"""
import sys

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

from common import MISSING_DATA, save_figure
from paper_common import COHORTS, C_NAT, LBL, ORIGINS, TARGETS, annual_missing, load_annual, relative

EARLIER_STYLE = plt.rcParams.copy()
from figure_style import COLOR, WIDTH, save_article_figure  # noqa: E402 (sets the style of the article)

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

C_ZERO = COLOR['year0']  # conversion year, the same grey as in Figures 2, S1, 4 and 5
STEP = 10               # numbers of the y axis of Figure S4
PERIODS = [(1986, 1993), (1994, 2001), (2002, 2009), (2010, 2017), (2018, 2025)]


def panel(ax, b, a, color, min_n, keep=None, span=99, split=False, fliers=True):
    keep = np.ones(len(COHORTS), bool) if keep is None else keep
    H, a = relative(b)[keep], a[keep]
    F = H.div(a, axis=0) * 100
    n = F.notna().sum()
    t = np.array([c for c in F.columns if n[c] >= min_n and abs(c) <= span])
    for x in t:
        c = C_NAT if x < 0 else C_ZERO if x == 0 else color
        ax.boxplot(F[x].dropna(), positions=[x], widths=.7, whis=1.5, patch_artist=True, manage_ticks=False,
                   boxprops=dict(fc=c, ec=c, alpha=.35 if x else .8, lw=.5), whiskerprops=dict(color=c, lw=.5, alpha=.7),
                   medianprops=dict(color=c if x else 'black', lw=.8), showcaps=False, showfliers=fliers,
                   flierprops=dict(marker='o', ms=1.6, mfc=c, mec='none', alpha=.6))
    line = 100 * H.sum() / H.notna().mul(a, axis=0).sum()
    # split: thin straight segments that stop at the conversion year, so the line does not join before and after
    for m, c in [(t[t < 0], C_NAT), (t[t > 0], color)] if split else [(t[t <= 0], C_NAT), (t[t >= 0], color)]:
        ax.plot(m, line[m], color=c, lw=1 if split else 2, zorder=5)
    if not split:                           # split (Figure S4): white background, as in Figure 4
        ax.axvspan(-60, 0, color=C_NAT, alpha=.06, lw=0)
        ax.axvspan(0, 60, color=color, alpha=.07, lw=0)
        ax.axvline(0, color='black', lw=.8, ls='--')
    ax.set_xlim(min(t.min(), -1) - 1, max(t.max(), 1) + 1)
    return line, t


def title(ax, letter, text, size=9):
    ax.set_title(f'({letter}) {text}', loc='left', fontsize=size, weight='semibold')


FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)
for span, keep, name, ticks in [(99, None, 'fE4-boxes', range(-40, 41, 10)),               # all conversions, every year
                                       (31, FIXED, 'fE4-boxes-fixed', (-31, -5, 0, 5, 31))]:      # fixed group
    fig, axes = plt.subplots(1, 2, figsize=(WIDTH, 3.75))
    highest = []                                                # end of the highest whisker or line of each panel
    for ax, letter, (target, color) in zip(axes, 'ab', TARGETS):
        B, A = load_annual(target)
        panel(ax, B.sum(0), A.sum(0), color, 1, keep, span, split=True, fliers=False)
        highest.append(max(np.nanmax(q.get_ydata()) for q in ax.lines))
        for x in (-5.5,) if keep is None else (-5.5, 5.5):      # outside the boxes, as in Figure 4
            ax.axvline(x, color='black', lw=.6, ls=':')
        ax.set_title(f'({letter}) Native vegetation to {target.lower()}')
        ax.set_xticks(list(ticks), [f'{v:+d}'.replace('-', '−') if v else '0' for v in ticks])
        if keep is not None:
            ax.set_xticks([-20, -10, 10, 20], minor=True)      # marks without numbers
        ax.set_xlabel('Years relative to conversion (t = 0)')
    axes[0].set_ylabel('Burned area\n(% of converted area per year)')
    grey = '#5c625e'
    fig.legend(handles=[Patch(fc='#c3c8c4', ec=grey, lw=.6, label='Box: median and quartiles'), Line2D([], [], ls='', marker='|', ms=9, mew=.8, color=grey, label='Whiskers: up to 1.5 × IQR'), Patch(fc=C_ZERO, label='Conversion year (t = 0)'), Line2D([], [], color=grey, lw=1, label='Line: area-weighted mean')], loc='lower center', ncol=4, columnspacing=1.2, handletextpad=.5, handlelength=1.5, bbox_to_anchor=(.5, 0))
    fig.tight_layout(rect=(0, .065, 1, 1), pad=.4, w_pad=2)
    # the last number of the axis covers the highest value
    limits = [STEP * np.ceil(v / STEP) for v in highest]
    for suffix, tops in (('', limits), ('-same-scale', [max(limits)] * 2)):
        for ax, top in zip(axes, tops):
            ax.set_ylim(0, top)
            ax.set_yticks(np.arange(0, top + 1, STEP))
        save_article_figure(fig, name + suffix)

plt.rcParams.update(EARLIER_STYLE)                              # options of the site, not in the article
fig, axes = plt.subplots(2, 4, figsize=(11, 5.6), sharey='row', sharex=True)
for i, (target, color) in enumerate(TARGETS):
    B, A = load_annual(target)
    for j, o in enumerate(ORIGINS):
        line, _ = panel(axes[i, j], B[j], A[j], color, 10)
        title(axes[i, j], 'abcdefgh'[4 * i + j], f'{LBL[o]} to {target.lower()}')
        print(target, LBL[o], {k: round(float(line[k]), 1) for k in (-30, -20, -10, -5, -3, -2, -1, 0, 1, 2, 5, 10, 20, 30)})
        axes[i, j].set_xticks([-30, -20, -10, 0, 10, 20, 30])
    axes[i, 0].set_ylim(0)
    axes[i, 0].set_ylabel('Burned area\n(% of converted area per year)')
fig.supxlabel('Years relative to conversion (t = 0)', fontsize=9, weight='semibold')
fig.tight_layout()
save_figure(fig, 'fE5-boxes-by-vegetation', bbox_inches='tight', facecolor='white')

fig, axes = plt.subplots(2, 5, figsize=(11, 5), sharey='row')
for i, (target, color) in enumerate(TARGETS):
    B, A = load_annual(target)
    for j, (y0, y1) in enumerate(PERIODS):
        ax = axes[i, j]
        line, t = panel(ax, B.sum(0), A.sum(0), color, 4, (COHORTS >= y0) & (COHORTS <= y1))
        title(ax, 'abcdefghij'[5 * i + j], f'{y0}–{y1}', 10)
        ax.tick_params(labelsize=9.5)
        print(target, y0, y1, {int(k): round(float(line[k]), 1) for k in (-10, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5) if k in t})
    axes[i, 0].set_ylim(0)
    axes[i, 0].set_ylabel(f'To {target.lower()}\n(% burned per year)', fontsize=10)
fig.supxlabel('Years relative to conversion (t = 0)', fontsize=10, weight='semibold')
fig.tight_layout()
save_figure(fig, 'fE5p-boxes-by-period', bbox_inches='tight', facecolor='white')
