# -*- coding: utf-8 -*-
"""The three trajectory figures, drawn from a panel of conversion groups.

Shared by n2b_corrected.py (hectares) and n2c_fraction.py (burned fraction):
same layout and colours as the published figures, only the unit changes.
"""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
from matplotlib.lines import Line2D
from matplotlib.ticker import FuncFormatter

from panel_common import (LBL, C_NAT, C_PAST, C_AGRI, BASELINE, PRE,
                          panel, col_stats, window_mean, boot_ci, roll)

TARGETS = [('Pasture', C_PAST), ('Agriculture', C_AGRI)]
XTICKS = [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40]
ha_fmt = FuncFormatter(lambda x, _: f"{int(round(x)):,}".replace(",", "."))
pct_fmt = FuncFormatter(lambda x, _: f"{x:.1f}".replace(".", ","))

UNITS = {
    'ha': dict(scale=1, fmt=ha_fmt,
               ylabel="Mean Annual Burned Area (ha year⁻¹)",
               ylabel_small="Mean Annual Burned\nArea (ha year⁻¹)"),
    'frac': dict(scale=100, fmt=pct_fmt,
                 ylabel="Burned area (% of converted area year⁻¹)",
                 ylabel_small="Burned area (% of\nconverted area yr⁻¹)"),
}


def _halves(M):
    m, s = col_stats(M)
    return {'pre_m': m[m.index < 0], 'post_m': m[m.index > 0],
            'pre_sd': s[s.index < 0], 'post_sd': s[s.index > 0]}


def _frame(ax, color_after, target, xticks=XTICKS, xlim=(-40, 40)):
    ax.axvspan(xlim[0], 0, color=C_NAT, alpha=.06)
    ax.axvspan(0, xlim[1], color=color_after, alpha=.06)
    ax.axvline(0, color='black', lw=1.5, ls='--')
    ax.axvline(-5, color='black', lw=1.2, ls=':', alpha=.7)
    ax.set_xlim(*xlim)
    ax.set_xticks([t for t in xticks if xlim[0] <= t <= xlim[1]])
    ax.spines[['top', 'right']].set_visible(False)


def fig_trajectory(metric, suptitle):
    """Two panels: conversion to pasture and to agriculture, biome-wide."""
    u = UNITS[metric]
    fig = plt.figure(figsize=(16, 7))
    gs = gridspec.GridSpec(1, 2, wspace=0.25)
    fig.suptitle(suptitle, fontsize=18, weight='bold', y=0.98)
    for j, (target, color) in enumerate(TARGETS):
        ax = fig.add_subplot(gs[0, j])
        r = _halves(panel(target, metric=metric))
        _frame(ax, color, target)
        ax.text(-0.05, 1.02, f"({'AB'[j]})", transform=ax.transAxes, fontsize=16,
                weight='bold', ha='right')
        ax.set_title(f"Native Vegetation to {target}", fontsize=14, pad=12, weight='semibold')
        ax.text(.25, .93, "Pre-conversion", transform=ax.transAxes, ha='center',
                weight='bold', color=C_NAT, fontsize=11)
        ax.text(.75, .93, f"Post-conversion ({target})", transform=ax.transAxes,
                ha='center', weight='bold', color=color, fontsize=11)
        for key, c in [('pre', C_NAT), ('post', color)]:
            m = roll(r[f'{key}_m']) * u['scale']
            sd = roll(r[f'{key}_sd']) * u['scale'] * 0.5
            ax.plot(r[f'{key}_m'].index, m, color=c, lw=3.5)
            ax.fill_between(r[f'{key}_m'].index, m - sd, m + sd, color=c, alpha=.12)
        ax.set_xlabel("Years relative to transition ($t=0$)", fontsize=13, weight='semibold')
        ax.set_ylabel(u['ylabel'], fontsize=13, weight='semibold')
        ax.yaxis.set_major_formatter(u['fmt'])
        ax.tick_params(axis='both', labelsize=11)
    fig.legend(handles=[Line2D([0], [0], color=c, lw=4, label=l) for c, l in
                        [(C_NAT, 'Native Vegetation'), (C_PAST, 'Pasture (Post-conversion)'),
                         (C_AGRI, 'Agriculture (Post-conversion)')]],
               loc='lower center', bbox_to_anchor=(0.5, -0.05), ncol=3, frameon=False, fontsize=14)
    plt.tight_layout(rect=[0, 0.05, 1, 0.95])
    return fig


def fig_by_vegetation(metric, suptitle, ylims_past=None):
    """Two rows (pasture, agriculture) by four native vegetation types."""
    u = UNITS[metric]
    origins = list(LBL)
    letters = 'abcdefgh'
    fig, axes = plt.subplots(2, len(origins), figsize=(5.5 * len(origins), 10))
    fig.suptitle(suptitle, fontsize=18, weight='bold', y=0.98)
    for j, origin in enumerate(origins):
        for row, (target, color) in enumerate(TARGETS):
            ax = axes[row, j]
            r = _halves(panel(target, origin, metric=metric))
            for key, c in [('pre', C_NAT), ('post', color)]:
                m = roll(r[f'{key}_m']) * u['scale']
                sd = roll(r[f'{key}_sd']) * u['scale'] * 0.5
                ax.plot(r[f'{key}_m'].index, m, color=c, lw=3)
                ax.fill_between(r[f'{key}_m'].index, m - sd, m + sd, color=c, alpha=.12)
            if row == 0 and ylims_past:
                ax.set_ylim(0, ylims_past[j])
            else:
                ax.set_ylim(bottom=0)
            _frame(ax, color, target, xticks=[-40, -20, -5, 0, 20, 40])
            ax.set_title(f"{LBL[origin]} to {target}", fontsize=14, pad=15, weight='semibold')
            ax.text(-0.02, 1.05, f"({letters[row * len(origins) + j]})", transform=ax.transAxes,
                    fontsize=15, weight='bold', va='bottom')
            ax.set_xlabel("Years from transition ($t=0$)", fontsize=13, weight='semibold')
            if j == 0:
                ax.set_ylabel(u['ylabel_small'], fontsize=13, weight='semibold')
            ax.yaxis.set_major_formatter(u['fmt'])
            ax.tick_params(axis='both', labelsize=11)
    fig.legend(handles=[Line2D([0], [0], color=c, lw=4, label=l) for c, l in
                        [(C_NAT, 'Native Vegetation (Pre-conversion)'),
                         (C_PAST, 'Pasture (Post-conversion)'),
                         (C_AGRI, 'Agriculture (Post-conversion)')]],
               loc='lower center', bbox_to_anchor=(0.5, -0.02), ncol=3, frameon=False, fontsize=15)
    plt.tight_layout(rect=[0, 0.03, 1, 0.96])
    return fig


def increase_table(metric):
    """Baseline, pre-conversion window and the increase, with a bootstrap CI."""
    rows = []
    for target, _ in TARGETS:
        for origin, label in [(None, 'BIOME (Mean)')] + list(LBL.items()):
            M = panel(target, origin, metric=metric)
            lo, hi = boot_ci(M, BASELINE, PRE)
            b, p = window_mean(M, BASELINE), window_mean(M, PRE)
            rows.append({'LULC': label if origin is None else LBL[origin], 'Target': target,
                         'Baseline': b, 'Pre': p, 'Increase': (p / b - 1) * 100,
                         'Groups': len(M), 'CI_lo': (lo - 1) * 100, 'CI_hi': (hi - 1) * 100,
                         # significant when the 95% CI of the ratio excludes zero increase
                         'sig': bool(lo > 1)})
    return pd.DataFrame(rows)


def fig_increase(inc, title, xlabel, note):
    """Dumbbell of the percentage increase; 'ns' when the 95% CI includes zero."""
    order = ['BIOME (Mean)', 'Forest', 'Savanna', 'Grassland', 'Wetlands']
    labels = {'BIOME (Mean)': 'All classes of\nNative Vegetation', 'Forest': 'Forest',
              'Savanna': 'Savanna', 'Grassland': 'Grassland', 'Wetlands': 'Wetlands'}
    piv = inc.pivot(index='LULC', columns='Target', values='Increase').reindex(order)
    lo = inc.pivot(index='LULC', columns='Target', values='CI_lo').reindex(order)
    y_pos = np.arange(len(order))[::-1]
    colors = {'Pasture': C_PAST, 'Agriculture': C_AGRI}
    fig, ax = plt.subplots(figsize=(11, 6.4))
    ax.axhspan(y_pos[0] - 0.45, y_pos[0] + 0.45, color='#f0f0f0', zorder=0)
    for idx, lulc in enumerate(order):
        y = y_pos[idx]
        ax.plot([piv.loc[lulc, 'Pasture'], piv.loc[lulc, 'Agriculture']], [y, y],
                color='#777777', lw=2.2, alpha=0.75, zorder=2)
        for target, off, va in [('Pasture', 0.16, 'bottom'), ('Agriculture', -0.18, 'top')]:
            val = piv.loc[lulc, target]
            ax.scatter(val, y, s=130, color=colors[target], edgecolor='black', lw=1.1,
                       label=f'to {target}' if idx == 0 else "", zorder=4)
            ax.text(val, y + off, '*' if lo.loc[lulc, target] > 0 else 'ns', ha='center',
                    va=va, fontsize=11, weight='bold', color=colors[target], zorder=5)
    ax.set_title(title, fontsize=14, weight='bold', pad=14)
    ax.set_yticks(y_pos)
    ax.set_yticklabels([labels[l] for l in order], fontsize=12)
    ax.get_yticklabels()[0].set_weight("bold")
    ax.axhline(y=y_pos[0] - 0.5, color='#888888', lw=1.2, alpha=0.6, ls='--', zorder=1)
    ax.set_xlabel(xlabel, fontsize=12, weight='bold', labelpad=15)
    ax.grid(axis='x', ls=':', alpha=0.4, zorder=1)
    ax.legend(frameon=True, fontsize=10, loc='lower right', title='Target Land Use')
    ax.spines[['top', 'right']].set_visible(False)
    fig.text(0.5, 0.01, note, ha='center', fontsize=10, style='italic', color='#333333')
    plt.tight_layout(rect=[0, 0.05, 1, 0.98])
    return fig
