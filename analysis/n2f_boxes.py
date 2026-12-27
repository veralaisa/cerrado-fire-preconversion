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

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

C_ZERO = '#8f9692'      # conversion year, the same grey as in Figures 2, S1, 4 and 5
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
    edge = .5 if split else 0               # split: the conversion year belongs to neither period, as in Figure 4
    ax.axvspan(-60, -edge, color=C_NAT, alpha=.06, lw=0)
    ax.axvspan(edge, 60, color=color, alpha=.07, lw=0)
    if not split:
        ax.axvline(0, color='black', lw=.8, ls='--')
    ax.set_xlim(min(t.min(), -1) - 1, max(t.max(), 1) + 1)
    return line, t


def title(ax, letter, text, size=9):
    ax.set_title(f'({letter}) {text}', loc='left', fontsize=size, weight='semibold')


def semibold(axes):
    """Numbers of the axes in black semi-bold, as in the other figures."""
    for ax in axes:
        for t in ax.get_xticklabels() + ax.get_yticklabels():
            t.set(fontweight='semibold', color='black')


FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)
for span, keep, name, ticks in [(99, None, 'fE4-boxes', range(-40, 41, 10)),               # all conversions, every year
                                       (31, FIXED, 'fE4-boxes-fixed', (-31, -5, 0, 5, 31))]:      # fixed group
    fig, axes = plt.subplots(1, 2, figsize=(7.5, 3.9))
    for ax, letter, (target, color) in zip(axes, 'ab', TARGETS):
        B, A = load_annual(target)
        panel(ax, B.sum(0), A.sum(0), color, 1, keep, span, split=True, fliers=False)
        for x in (-5.5,) if keep is None else (-5.5, 5.5):      # outside the boxes, as in Figure 4
            ax.axvline(x, color='black', lw=.7, ls=':')
        title(ax, letter, f'Native vegetation to {target.lower()}', 10)
        ax.set_xticks(list(ticks), [f'{v:+d}'.replace('-', '−') if v else '0' for v in ticks])
        if keep is not None:
            ax.set_xticks([-20, -10, 10, 20], minor=True)      # marks without numbers
        ax.tick_params(labelsize=9)
        ax.set_ylim(0)
    axes[0].set_ylabel('Burned area\n(% of converted area per year)', fontsize=10, weight='semibold', color='black')
    fig.supxlabel('Years relative to conversion (t = 0)', fontsize=10, weight='semibold', y=.145)
    grey = '#5c625e'
    fig.legend(handles=[Patch(fc='#c3c8c4', ec=grey, lw=.6, label='Box: median and quartiles'), Line2D([], [], ls='', marker='|', ms=10, mew=.9, color=grey, label='Whiskers: up to 1.5 × IQR'), Patch(fc=C_ZERO, label='Conversion year (t = 0)'), Line2D([], [], color=grey, lw=1, label='Line: area-weighted mean')], loc='lower center', ncol=2, columnspacing=2, frameon=False, prop=dict(size=9, weight='medium'), labelcolor='black', bbox_to_anchor=(.5, 0))
    semibold(axes)
    fig.tight_layout(rect=(0, .11, 1, 1))
    save_figure(fig, name, bbox_inches='tight', facecolor='white')
    top = max(ax.get_ylim()[1] for ax in axes)
    for ax in axes:
        ax.set_ylim(0, top)
    semibold(axes)
    save_figure(fig, name + '-same-scale', bbox_inches='tight', facecolor='white')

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
