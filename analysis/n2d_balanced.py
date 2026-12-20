# -*- coding: utf-8 -*-
"""Step D - balanced panel with windows of fixed length.

Step C still lets the composition of the curve change along the t axis: the
deep relative years rest on recent conversion groups only, the shallow ones on
all of them. Step D keeps only the groups observed right through every window,
so every point of the curve rests on the same groups.

Baseline t = -15 to -6, pre-conversion t = -5 to -1, post-conversion t = +1 to
+5, which leaves the 21 groups that converted between 2000 and 2020. Fewer
groups, so this is a robustness check: supplementary material.
"""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.patches import Patch
from matplotlib.ticker import FuncFormatter
from scipy import stats

from common import raw, require, save_figure, save_table, save_json
from panel_common import (LBL, C_NAT, C_PAST, C_AGRI, BASELINE, PRE,
                          BAL_BASE, BAL_PRE, BAL_POST,
                          panel, window_mean, group_windows, boot_ci)

require(*[raw(f) for f in
          ['csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-ToPasture.csv',
           'csv-annual-area-cerrado-4origens-ToAgriculture.csv']])

TMIN, TMAX = BAL_BASE[0], BAL_POST[1]
XTICKS = list(range(TMIN, TMAX + 1, 5))
DEPTHS = [10, 15, 20, 25]
TARGETS = [('Pasture', C_PAST), ('Agriculture', C_AGRI)]
UNIT = {'frac': dict(scale=100, label='Burned area (% of converted area per year)',
                     short='Burned area (% of\nconverted area yr⁻¹)',
                     fmt=FuncFormatter(lambda x, _: f"{x:.1f}".replace(".", ","))),
        'ha': dict(scale=1, label='Mean annual burned area (ha year⁻¹)',
                   short='Mean annual burned\narea (ha year⁻¹)',
                   fmt=FuncFormatter(lambda x, _: f"{int(round(x)):,}".replace(",", ".")))}


def balanced(M, tmin=TMIN, tmax=TMAX):
    cols = [c for c in M.columns if tmin <= c <= tmax]
    return M.loc[M[cols].notna().all(axis=1), cols]


def curves(target, origin=None, metric='frac'):
    M = panel(target, origin, metric=metric)
    B = balanced(M)
    U = M.reindex(columns=range(TMIN, TMAX + 1))
    return (B.columns.values, B.mean().values, B.std().values, len(B),
            np.arange(TMIN, TMAX + 1), U.mean().values, U.notna().sum().values)


# --------------------------------------- Figure D0: what the balancing does
years = np.arange(1986, 2026)
ts = np.arange(TMIN, TMAX + 1)
grid = np.zeros((len(years), len(ts)))
for i, y0 in enumerate(years):
    for j, t in enumerate(ts):
        if 1985 <= y0 + t <= 2025:
            grid[i, j] = 2 if (y0 - 15 >= 1985 and y0 + 5 <= 2025) else 1
kept = [y for y in years if y - 15 >= 1985 and y + 5 <= 2025]

fig, ax = plt.subplots(figsize=(12, 7.5))
ax.imshow(grid, aspect='auto', interpolation='nearest', vmin=0, vmax=2,
          cmap=plt.matplotlib.colors.ListedColormap(['#f4f2ef', '#cfd8cb', C_NAT]),
          extent=[TMIN - .5, TMAX + .5, years[-1] + .5, years[0] - .5])
for lab, w in [('baseline', BAL_BASE), ('pre', BAL_PRE), ('post', BAL_POST)]:
    ax.axvline(w[0] - .5, color='#b05535', lw=1.4, ls='--')
    ax.axvline(w[1] + .5, color='#b05535', lw=1.4, ls='--')
    ax.text((w[0] + w[1]) / 2, 1989, lab, ha='center', va='center', fontsize=9.5,
            weight='bold', color='#b05535',
            bbox=dict(boxstyle='round,pad=0.25', fc='white', ec='#b05535', lw=.6, alpha=.95))
ax.axvline(0, color='k', lw=1.6, ls='--')
ax.set_xticks(XTICKS)
ax.set_yticks(np.arange(1986, 2026, 4))
ax.set_xlabel('Years relative to conversion ($t$)', fontsize=12, weight='semibold')
ax.set_ylabel('Conversion group (year of conversion)', fontsize=12, weight='semibold')
ax.set_title('Which conversion groups the balanced panel keeps', fontsize=14, weight='bold', pad=26)
ax.text(0.5, 1.035, f'{len(kept)} of {len(years)} groups are observed across all three windows '
                    f'({kept[0]}\u2013{kept[-1]})',
        transform=ax.transAxes, ha='center', fontsize=11, color='#444')
ax.legend(handles=[Patch(facecolor=C_NAT, label=f'kept: observed in every window (n={len(kept)})'),
                   Patch(facecolor='#cfd8cb', label='observed, but the group is dropped'),
                   Patch(facecolor='#f4f2ef', ec='#ddd', label='outside the 1985\u20132025 series')],
          loc='upper center', bbox_to_anchor=(0.5, -0.11), ncol=3, frameon=False, fontsize=10)
fig.tight_layout()
save_figure(fig, 'fD0-what-the-balancing-keeps', bbox_inches='tight', facecolor='white')

# ------------------------------------------------- Table
rows = []
for target, _ in TARGETS:
    for origin, label in [(None, 'Cerrado (Native Vegetation Aggregate)')] + list(LBL.items()):
        M = panel(target, origin)
        w = group_windows(M, BAL_BASE, BAL_PRE, BAL_POST, balanced=True)
        Mb = M.loc[w.index]
        lo, hi = boot_ci(Mb, BAL_BASE, BAL_PRE)
        b, p, q = (window_mean(Mb, BAL_BASE), window_mean(Mb, BAL_PRE), window_mean(Mb, BAL_POST))
        Mh = panel(target, origin, metric='ha').loc[w.index]
        rows.append({
            'Native Vegetation Class': label if origin is None else LBL[origin],
            'Converted To': target, 'Conversion groups (n)': len(w),
            'Group years': f'{w.index.min()}-{w.index.max()}',
            'Baseline burned fraction (% yr-1)': round(b * 100, 2),
            'Pre-conversion burned fraction (% yr-1)': round(p * 100, 2),
            'Post-conversion burned fraction (% yr-1)': round(q * 100, 2),
            'Baseline burned area (ha/yr)': round(window_mean(Mh, BAL_BASE)),
            'Pre-conversion burned area (ha/yr)': round(window_mean(Mh, BAL_PRE)),
            'Post-conversion burned area (ha/yr)': round(window_mean(Mh, BAL_POST)),
            'Relative increase (%)': round((p / b - 1) * 100),
            '95% CI': '[%.0f, %.0f]' % ((lo - 1) * 100, (hi - 1) * 100),
            'Post vs baseline (%)': round((q / b - 1) * 100),
            'Post vs pre-conversion (%)': round((q / p - 1) * 100),
            'p-value (paired Wilcoxon)': round(stats.wilcoxon(w.pre, w.base).pvalue, 5)})
tbl = pd.DataFrame(rows)
save_table(tbl, 'tableSD-balanced-panel')
print(tbl.to_string(index=False))


# ------------------------------- Figures D1 and D2, in both units
def event_study(metric):
    u = UNIT[metric]
    fig, axes = plt.subplots(2, 2, figsize=(14, 8.5),
                             gridspec_kw={'height_ratios': [3, 1], 'hspace': .1, 'wspace': .22})
    for j, (target, color) in enumerate(TARGETS):
        t, m, s, n, tu, mu, nu = curves(target, metric=metric)
        ax = axes[0, j]
        ax.axvspan(BAL_PRE[0], 0, color=C_NAT, alpha=.10)
        ax.axvspan(0, TMAX, color=color, alpha=.08)
        ax.plot(tu, mu * u['scale'], color='#999', lw=2, ls='--', label='All observed groups (step C)')
        ax.plot(t, m * u['scale'], color=color, lw=3.5, label=f'Balanced panel (n={n} groups)')
        ax.fill_between(t, (m - s / np.sqrt(n)) * u['scale'], (m + s / np.sqrt(n)) * u['scale'],
                        color=color, alpha=.25)
        bl = m[(t >= BAL_BASE[0]) & (t <= BAL_BASE[1])].mean() * u['scale']
        ax.axhline(bl, color=C_NAT, lw=1.3, ls='-.', alpha=.8)
        ax.text(TMIN + 4, bl * 1.08, 'historical baseline', color=C_NAT, fontsize=9, style='italic')
        ax.axvline(0, color='k', lw=1.5, ls='--')
        ax.axvline(BAL_PRE[0], color='k', lw=1.1, ls=':', alpha=.7)
        ax.set_title(f'Native vegetation to {target}', fontsize=13, weight='bold')
        ax.text(-.04, 1.04, f"({'AB'[j]})", transform=ax.transAxes, fontsize=15,
                weight='bold', ha='right')
        ax.set_xlim(TMIN, TMAX)
        ax.set_xticks(XTICKS)
        ax.set_xticklabels([])
        ax.yaxis.set_major_formatter(u['fmt'])
        ax.spines[['top', 'right']].set_visible(False)
        ax.legend(frameon=False, fontsize=9, loc='upper left')
        if j == 0:
            ax.set_ylabel(u['label'], fontsize=11, weight='bold')
        ax2 = axes[1, j]
        ax2.bar(tu, nu, color='#bbb', width=.75)
        ax2.bar(t, n, color=color, width=.75)
        ax2.axvline(0, color='k', lw=1.5, ls='--')
        ax2.set_xlim(TMIN, TMAX)
        ax2.set_xticks(XTICKS)
        ax2.set_xlabel('Years relative to transition ($t=0$)', fontsize=11, weight='bold')
        ax2.spines[['top', 'right']].set_visible(False)
        if j == 0:
            ax2.set_ylabel('Groups\nobserved (n)', fontsize=10, weight='bold')
    fig.suptitle('Burned-area trajectory on a balanced panel of conversion groups',
                 fontsize=15, weight='bold', y=.97)
    return fig


def by_vegetation(metric):
    u = UNIT[metric]
    fig, axes = plt.subplots(2, 4, figsize=(19, 8), sharex=True)
    for i, (target, color) in enumerate(TARGETS):
        for j, (origin, label) in enumerate(LBL.items()):
            t, m, s, n, *_ = curves(target, origin, metric=metric)
            ax = axes[i, j]
            ax.axvspan(BAL_PRE[0], 0, color=C_NAT, alpha=.10)
            ax.axvspan(0, TMAX, color=color, alpha=.08)
            ax.plot(t, m * u['scale'], color=color, lw=3)
            ax.fill_between(t, (m - s / np.sqrt(n)) * u['scale'],
                            (m + s / np.sqrt(n)) * u['scale'], color=color, alpha=.25)
            ax.axhline(m[(t >= BAL_BASE[0]) & (t <= BAL_BASE[1])].mean() * u['scale'],
                       color=C_NAT, lw=1.2, ls='-.', alpha=.8)
            ax.axvline(0, color='k', lw=1.4, ls='--')
            ax.axvline(BAL_PRE[0], color='k', lw=1, ls=':', alpha=.6)
            ax.set_title(f'{label} to {target}', fontsize=12, weight='bold')
            ax.set_xlim(TMIN, TMAX)
            ax.set_xticks(XTICKS)
            ax.yaxis.set_major_formatter(u['fmt'])
            ax.spines[['top', 'right']].set_visible(False)
            if j == 0:
                ax.set_ylabel(u['short'], fontsize=10, weight='bold')
            if i == 1:
                ax.set_xlabel('Years from transition', fontsize=10, weight='bold')
    fig.suptitle('Balanced-panel trajectory by native vegetation type',
                 fontsize=15, weight='bold', y=.98)
    fig.tight_layout(rect=[0, 0, 1, .96])
    return fig


for metric, tag in [('frac', 'fraction'), ('ha', 'hectares')]:
    save_figure(event_study(metric), f'fD1-balanced-event-study-{tag}',
                bbox_inches='tight', facecolor='white')
    save_figure(by_vegetation(metric), f'fD2-balanced-by-vegetation-{tag}',
                bbox_inches='tight', facecolor='white')

# ---------------------------- Figure D3: sensitivity to the baseline depth
sens = []
for target, _ in TARGETS:
    M = panel(target)
    for depth in DEPTHS:
        Mb = balanced(M, -depth, PRE[1])
        lo, hi = boot_ci(Mb, (-depth, -6), BAL_PRE)
        v = window_mean(Mb, (-depth, -6))
        sens.append({'target': target, 'label': f'−{depth} to −6  (n={len(Mb)})',
                     'v': (window_mean(Mb, BAL_PRE) / v - 1) * 100,
                     'lo': (lo - 1) * 100, 'hi': (hi - 1) * 100, 'n': len(Mb)})
sens = pd.DataFrame(sens)

fig, (axA, axB) = plt.subplots(1, 2, figsize=(15, 6), gridspec_kw={'width_ratios': [1.15, 1]})
y, ticks, labels = 0, [], []
for target, color in TARGETS:
    for _, r in sens[sens.target == target].iterrows():
        axA.errorbar(r.v, y, xerr=[[r.v - r.lo], [r.hi - r.v]], fmt='o', ms=9,
                     color=color, capsize=4, lw=2, mec='k')
        axA.text(r.hi + 25, y, f'{r.v:.0f}%', va='center', fontsize=9, color=color, weight='bold')
        ticks.append(y); labels.append(r.label); y -= 1
    y -= 1
axA.set_yticks(ticks); axA.set_yticklabels(labels, fontsize=10); axA.set_ylim(y + .4, .8)
axA.text(-.33, .88, 'to Pasture', transform=axA.transAxes, fontsize=11, weight='bold', color=C_PAST)
axA.text(-.33, .38, 'to Agriculture', transform=axA.transAxes, fontsize=11, weight='bold', color=C_AGRI)
axA.axvline(0, color='k', lw=1)
axA.set_xlabel('Increase in the burned fraction, pre-conversion vs baseline (%)',
               fontsize=11, weight='bold')
axA.set_title('(A) Sensitivity to the depth of the baseline', fontsize=12, weight='bold')
axA.grid(axis='x', ls=':', alpha=.4)
axA.spines[['top', 'right']].set_visible(False)

comp = []
for target, _ in TARGETS:
    for origin, label in [(None, 'All native\nvegetation')] + list(LBL.items()):
        M = panel(target, origin)
        Mb = balanced(M)
        comp.append({'target': target, 'label': label if origin is None else LBL[origin],
                     'C': (window_mean(M, PRE) / window_mean(M, BASELINE) - 1) * 100,
                     'D': (window_mean(Mb, BAL_PRE) / window_mean(Mb, BAL_BASE) - 1) * 100})
comp = pd.DataFrame(comp)
x, width = np.arange(5), .38
for k, (target, color) in enumerate(TARGETS):
    s = comp[comp.target == target]
    axB.bar(x + (k - .5) * width, s.C, width * .46, color=color, alpha=.45,
            edgecolor='k', lw=.6, label=f'{target} — step C (all groups)')
    axB.bar(x + (k - .5) * width + width * .48, s.D, width * .46, color=color,
            edgecolor='k', lw=.6, label=f'{target} — step D (balanced)')
axB.set_xticks(x)
axB.set_xticklabels(comp[comp.target == 'Pasture'].label, fontsize=10)
axB.set_ylabel('Increase vs baseline (%)', fontsize=11, weight='bold')
axB.set_title('(B) Step C compared with step D', fontsize=12, weight='bold')
axB.legend(frameon=False, fontsize=9)
axB.grid(axis='y', ls=':', alpha=.4)
axB.spines[['top', 'right']].set_visible(False)
fig.tight_layout()
save_figure(fig, 'fD3-balanced-sensitivity', bbox_inches='tight', facecolor='white')

# --------------------------------------------------------------- dashboard data
traj = {}
for metric in ['frac', 'ha']:
    traj[metric] = {}
    for target, _ in TARGETS:
        traj[metric][target.lower()] = {}
        for origin, key in [(None, 'All')] + [(k, v) for k, v in LBL.items()]:
            t, m, s, n, tu, mu, nu = curves(target, origin, metric=metric)
            sc = UNIT[metric]['scale']
            traj[metric][target.lower()][key] = {
                't': t.tolist(), 'mean': (m * sc).tolist(), 'sd': (s * sc).tolist(), 'n': int(n),
                't_all': tu.tolist(), 'mean_all': (mu * sc).tolist(), 'n_all': nu.tolist()}
save_json({'spec': {'baseline': BAL_BASE, 'pre': BAL_PRE, 'post': BAL_POST,
                    'kept': [int(kept[0]), int(kept[-1])], 'n_kept': len(kept),
                    'n_total': len(years)},
           'trajectories': traj, 'table': tbl.to_dict(orient='records'),
           'sensitivity': sens.to_dict(orient='records'),
           'comparison': comp.to_dict(orient='records')}, 'figD')
