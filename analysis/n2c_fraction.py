# -*- coding: utf-8 -*-
"""Step C - burned fraction instead of hectares.

Same trajectories as Figures 4, 5 and 6, with two changes:
  * a relative year outside the 1985-2025 series is left absent, not set to 0
    (this is already applied to the published figures by n2_trajectory.py);
  * burned area is divided by the area each conversion group converted, so
    groups of very different size are comparable and the y axis reads as the
    share of the converted area that burns per year.

These are candidate replacements for Figures 4, 5 and 6.
"""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
from matplotlib.lines import Line2D
from matplotlib.ticker import FuncFormatter
from scipy import stats

from common import raw, require, save_figure, save_table, save_json
from panel_common import (LBL, C_NAT, C_PAST, C_AGRI, BASELINE, PRE, BAL_BASE, BAL_PRE, BAL_POST,
                          panel, col_stats, window_mean, group_windows, boot_ci, roll)

require(*[raw(f) for f in
          ['csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-ToPasture.csv',
           'csv-annual-area-cerrado-4origens-ToAgriculture.csv']])

pct_fmt = FuncFormatter(lambda x, _: f"{x:.1f}".replace(".", ","))
TARGETS = [('Pasture', C_PAST), ('Agriculture', C_AGRI)]


def style(ax, label, color_after, target):
    ax.text(-0.05, 1.02, label, transform=ax.transAxes, fontsize=16, weight='bold', ha='right')
    ax.set_title(f"Native Vegetation to {target}", fontsize=14, pad=12, weight='semibold')
    ax.axvspan(-40, 0, color=C_NAT, alpha=.06)
    ax.axvspan(0, 40, color=color_after, alpha=.06)
    ax.text(.25, .93, "Pre-conversion", transform=ax.transAxes, ha='center', weight='bold',
            color=C_NAT, fontsize=11)
    ax.text(.75, .93, f"Post-conversion ({target})", transform=ax.transAxes, ha='center',
            weight='bold', color=color_after, fontsize=11)
    ax.axvline(0, color='black', lw=1.5, ls='--')
    ax.axvline(-5, color='black', lw=1.2, ls=':', alpha=.7)
    ax.set_xlim(-40, 40)
    ax.set_xticks([-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40])
    ax.set_xlabel("Years relative to transition ($t=0$)", fontsize=13, weight='semibold')
    ax.yaxis.set_major_formatter(pct_fmt)
    ax.spines[['top', 'right']].set_visible(False)


def halves(M):
    m, s = col_stats(M)
    return {'pre_m': m[m.index < 0], 'post_m': m[m.index > 0],
            'pre_sd': s[s.index < 0], 'post_sd': s[s.index > 0]}


# ---------------------------------------------- Figure C4: biome-wide trajectory
res = {t: halves(panel(t)) for t, _ in TARGETS}
fig = plt.figure(figsize=(16, 7))
gs = gridspec.GridSpec(1, 2, wspace=0.25)
fig.suptitle("Share of the converted area that burns, before and after conversion",
             fontsize=18, weight='bold', y=0.98)
for j, (target, color) in enumerate(TARGETS):
    ax = fig.add_subplot(gs[0, j])
    style(ax, f"({'AB'[j]})", color, target)
    for key, c in [('pre', C_NAT), ('post', color)]:
        m = roll(res[target][f'{key}_m']) * 100
        sd = roll(res[target][f'{key}_sd']) * 50          # half a standard deviation
        ax.plot(res[target][f'{key}_m'].index, m, color=c, lw=3.5)
        ax.fill_between(res[target][f'{key}_m'].index, m - sd, m + sd, color=c, alpha=.12)
    ax.set_ylabel("Burned area (% of converted area year⁻¹)", fontsize=13, weight='semibold')
    ax.tick_params(axis='both', labelsize=11)
fig.legend(handles=[Line2D([0], [0], color=c, lw=4, label=l) for c, l in
                    [(C_NAT, 'Native Vegetation'), (C_PAST, 'Pasture (Post-conversion)'),
                     (C_AGRI, 'Agriculture (Post-conversion)')]],
           loc='lower center', bbox_to_anchor=(0.5, -0.05), ncol=3, frameon=False, fontsize=14)
plt.tight_layout(rect=[0, 0.05, 1, 0.95])
save_figure(fig, 'fC4-burned-fraction-trajectory', bbox_inches='tight')

# ------------------------------------- Figure C5: trajectory by vegetation type
origins = list(LBL)
fig, axes = plt.subplots(2, len(origins), figsize=(5.5 * len(origins), 10))
fig.suptitle("Share of the converted area that burns, by native vegetation type",
             fontsize=18, weight='bold', y=0.98)
letters = 'abcdefgh'
for j, origin in enumerate(origins):
    for row, (target, color) in enumerate(TARGETS):
        ax = axes[row, j]
        r = halves(panel(target, origin))
        for key, c in [('pre', C_NAT), ('post', color)]:
            m = roll(r[f'{key}_m']) * 100
            sd = roll(r[f'{key}_sd']) * 50
            ax.plot(r[f'{key}_m'].index, m, color=c, lw=3)
            ax.fill_between(r[f'{key}_m'].index, m - sd, m + sd, color=c, alpha=.12)
        ax.set_ylim(bottom=0)
        ax.set_title(f"{LBL[origin]} to {target}", fontsize=14, pad=15, weight='semibold')
        ax.text(-0.02, 1.05, f"({letters[row * len(origins) + j]})", transform=ax.transAxes,
                fontsize=15, weight='bold', va='bottom')
        ax.axvspan(-40, 0, color=C_NAT, alpha=.06)
        ax.axvspan(0, 40, color=color, alpha=.06)
        ax.axvline(0, color='black', lw=1.5, ls='--')
        ax.axvline(-5, color='black', lw=1.2, ls=':', alpha=.7)
        ax.set_xlim(-40, 40)
        ax.set_xticks([-40, -20, -5, 0, 20, 40])
        ax.set_xlabel("Years from transition ($t=0$)", fontsize=13, weight='semibold')
        if j == 0:
            ax.set_ylabel("Burned area (% of converted\narea year⁻¹)", fontsize=13, weight='semibold')
        ax.tick_params(axis='both', labelsize=11)
        ax.spines[['top', 'right']].set_visible(False)
        ax.yaxis.set_major_formatter(pct_fmt)
fig.legend(handles=[Line2D([0], [0], color=c, lw=4, label=l) for c, l in
                    [(C_NAT, 'Native Vegetation (Pre-conversion)'), (C_PAST, 'Pasture (Post-conversion)'),
                     (C_AGRI, 'Agriculture (Post-conversion)')]],
           loc='lower center', bbox_to_anchor=(0.5, -0.02), ncol=3, frameon=False, fontsize=15)
plt.tight_layout(rect=[0, 0.03, 1, 0.96])
save_figure(fig, 'fC5-burned-fraction-by-vegetation', bbox_inches='tight', facecolor='white')

# ------------------------------------------ Figure C6 and table: the increase
rows = []
for target, _ in TARGETS:
    for origin, label in [(None, 'BIOME (Mean)')] + list(LBL.items()):
        M = panel(target, origin)
        lo, hi = boot_ci(M, BASELINE, PRE)
        b, p = window_mean(M, BASELINE), window_mean(M, PRE)
        w = group_windows(M, BASELINE, PRE)
        rows.append({'LULC': label if origin is None else LBL[origin], 'Target': target,
                     'Baseline_frac_pct': b * 100, 'Pre_frac_pct': p * 100,
                     'Increase': (p / b - 1) * 100, 'Groups': len(M),
                     'CI_lo': (lo - 1) * 100, 'CI_hi': (hi - 1) * 100,
                     'p_val': stats.wilcoxon(w.pre, w.base).pvalue})
inc = pd.DataFrame(rows)

order = ['BIOME (Mean)', 'Forest', 'Savanna', 'Grassland', 'Wetlands']
labels = {'BIOME (Mean)': 'All classes of\nNative Vegetation', 'Forest': 'Forest',
          'Savanna': 'Savanna', 'Grassland': 'Grassland', 'Wetlands': 'Wetlands'}
piv = inc.pivot(index='LULC', columns='Target', values='Increase').reindex(order)
lo_piv = inc.pivot(index='LULC', columns='Target', values='CI_lo').reindex(order)
y_pos = np.arange(len(order))[::-1]
colors = {'Pasture': C_PAST, 'Agriculture': C_AGRI}

fig, ax = plt.subplots(figsize=(11, 6.4))
ax.axhspan(y_pos[0] - 0.45, y_pos[0] + 0.45, color='#f0f0f0', zorder=0)
for idx, lulc in enumerate(order):
    y = y_pos[idx]
    ax.plot([piv.loc[lulc, 'Pasture'], piv.loc[lulc, 'Agriculture']], [y, y],
            color='#777777', lw=2.2, alpha=0.75, zorder=2)
    for target, offset, va in [('Pasture', 0.16, 'bottom'), ('Agriculture', -0.18, 'top')]:
        val = piv.loc[lulc, target]
        ax.scatter(val, y, s=130, color=colors[target], edgecolor='black', lw=1.1,
                   label=f'to {target}' if idx == 0 else "", zorder=4)
        ax.text(val, y + offset, '*' if lo_piv.loc[lulc, target] > 0 else 'ns', ha='center',
                va=va, fontsize=11, weight='bold', color=colors[target], zorder=5)
ax.set_title("Pre-conversion fire intensification, burned fraction", fontsize=14, weight='bold', pad=14)
ax.set_yticks(y_pos)
ax.set_yticklabels([labels[l] for l in order], fontsize=12)
ax.get_yticklabels()[0].set_weight("bold")
ax.axhline(y=y_pos[0] - 0.5, color='#888888', lw=1.2, alpha=0.6, ls='--', zorder=1)
ax.set_xlabel('Increase in the burned fraction (%): pre-conversion vs. historical baseline',
              fontsize=12, weight='bold', labelpad=15)
ax.grid(axis='x', ls=':', alpha=0.4, zorder=1)
ax.legend(frameon=True, fontsize=10, loc='lower right', title='Target Land Use')
ax.spines[['top', 'right']].set_visible(False)
fig.text(0.5, 0.01, "Note: burned area divided by the area each conversion group converted.\n"
                    "Historical baseline t ≤ −6; pre-conversion window t = −5 to −1. "
                    "Significance: 95% CI excludes zero (bootstrap over conversion groups).",
         ha='center', fontsize=10, style='italic', color='#333333')
plt.tight_layout(rect=[0, 0.05, 1, 0.98])
save_figure(fig, 'fC6-burned-fraction-increase', bbox_inches='tight')

tbl = inc.assign(**{
    'Native Vegetation Class': lambda d: d.LULC.replace({'BIOME (Mean)': 'Cerrado (Native Vegetation Aggregate)'}),
    'Converted To': lambda d: d.Target,
    'Baseline burned fraction (% yr-1)': lambda d: d.Baseline_frac_pct.round(2),
    'Pre-conversion burned fraction (% yr-1)': lambda d: d.Pre_frac_pct.round(2),
    'Relative increase (%)': lambda d: d.Increase.round(0),
    '95% CI': lambda d: ['[%.0f, %.0f]' % (a, b) for a, b in zip(d.CI_lo, d.CI_hi)],
    'Conversion groups (n)': lambda d: d.Groups,
})[['Native Vegetation Class', 'Converted To', 'Baseline burned fraction (% yr-1)',
    'Pre-conversion burned fraction (% yr-1)', 'Relative increase (%)', '95% CI',
    'Conversion groups (n)']]
save_table(tbl, 'tableSC-burned-fraction-intensification')
print(tbl.to_string(index=False))

# --------------------------------------------------------------- dashboard data
coverage, ladder = {}, []
for target, _ in TARGETS:
    M_ha, M_fr = panel(target, metric='ha'), panel(target)
    coverage[target.lower()] = {'t': list(range(-40, 41)),
                                'n': M_ha.notna().sum().tolist(), 'n_total': int(len(M_ha))}
    # step D balances on all three windows, as n2d_balanced.py does
    cols_bal = [c for c in M_fr.columns if BAL_BASE[0] <= c <= BAL_POST[1]]
    M_bal = M_fr.loc[M_fr[cols_bal].notna().all(axis=1)]
    for sid, b, p, n in [
            ('B', window_mean(M_ha, BASELINE), window_mean(M_ha, PRE), len(M_ha)),
            ('C', window_mean(M_fr, BASELINE), window_mean(M_fr, PRE), len(M_fr)),
            ('D', window_mean(M_bal, BAL_BASE), window_mean(M_bal, BAL_PRE), len(M_bal))]:
        ladder.append({'target': target, 'id': sid, 'groups': int(n),
                       'baseline': b, 'pre': p, 'increase': (p / b - 1) * 100})

traj = {}
for target, _ in TARGETS:
    traj[target.lower()] = {}
    for origin, key in [(None, 'All')] + [(k, v) for k, v in LBL.items()]:
        m, s = col_stats(panel(target, origin))
        traj[target.lower()][key] = {'t': m.index.tolist(),
                                     'mean': (m * 100).tolist(), 'sd': (s * 100).tolist()}
save_json({'trajectories': traj, 'increase': inc.to_dict(orient='records'),
           'table': tbl.to_dict(orient='records'),
           'coverage': coverage, 'ladder': ladder}, 'figC')
