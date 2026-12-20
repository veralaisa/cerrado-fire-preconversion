# -*- coding: utf-8 -*-
"""Notebook 2b - balanced panel / fixed windows (robustness of Figures 4-6).

Addresses the reviewer comments on sample design:
  * unobserved relative years were filled with 0 by mk_pivot_with_stats() in
    n2_trajectory.py, which dilutes the deep baseline (only 1 cohort is
    observed at t = -40, 40 at t = -1) and inflates the pre/baseline ratio;
  * burned area in hectares is not comparable across cohorts of very
    different size -> here it is normalised by the area each cohort converted
    (burned fraction = ha burned / ha converted);
  * the baseline, pre- and post-conversion windows now have fixed length and
    are computed on the same set of cohorts (balanced panel);
  * the test unit is the cohort (paired Wilcoxon + cohort bootstrap CI)
    instead of the relative year (Welch t-test).

Outputs: Figures S-A, S-B, S-C and Table S-balanced.
Drop in analysis/ next to n2_trajectory.py and add to run_all.py OUTPUTS.
"""
import re

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from scipy import stats

from common import raw, require, save_figure, save_table, save_json

require(raw('csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv'),
        raw('csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'),
        raw('csv-annual-area-cerrado-4origens-ToPasture.csv'),
        raw('csv-annual-area-cerrado-4origens-ToAgriculture.csv'))

# ----------------------------------------------------------------- parameters
BASE, PRE, POST = (-15, -6), (-5, -1), (1, 5)   # primary specification
DEPTHS = [10, 15, 20, 25]                       # baseline depths for sensitivity
TMIN, TMAX = -15, 5                             # event-study window
N_BOOT = 10000
LBL = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna',
       'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
C_NAT, C_PAST, C_AGRI = '#3d5a35', '#d4a328', '#b574b1'
rng = np.random.default_rng(42)

# ----------------------------------------------------------------------- data
parse_gee = lambda s: {} if pd.isna(s) else {
    int(float(k)): float(v)
    for k, v in re.findall(r'([^=,\s]+)\s*=\s*([^,]+)', str(s).strip('{}'))
    if k.replace('.', '', 1).isdigit() and v.replace('.', '', 1).isdigit()}


def load_fire(name):
    """One row per (origin, cohort y0, calendar year): burned ha on that cohort."""
    d = pd.read_csv(raw(name))
    d['y0'] = pd.to_numeric(d['year_to'], errors='coerce').astype(int)
    rec = []
    for _, r in d.iterrows():
        hist = {**parse_gee(r['nearest_year_before_ha']), **parse_gee(r['nearest_year_after_ha'])}
        hist[r['y0']] = pd.to_numeric(r['area_fire_year_transition_ha'], errors='coerce') or 0.0
        rec += [(r['origin_class'], r['y0'], yr - r['y0'], float(a))
                for yr, a in hist.items() if 1985 <= yr <= 2025]
    return pd.DataFrame(rec, columns=['origin', 'y0', 't', 'ha'])


def load_area(name):
    d = pd.read_csv(raw(name))
    d['y0'] = pd.to_numeric(d['Ano'], errors='coerce').astype(int)
    return d.rename(columns={'Origem': 'origin', 'Área ha': 'conv_ha'})[['origin', 'y0', 'conv_ha']]


FIRE = {'Pasture': load_fire('csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv'),
        'Agriculture': load_fire('csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv')}
AREA = {'Pasture': load_area('csv-annual-area-cerrado-4origens-ToPasture.csv'),
        'Agriculture': load_area('csv-annual-area-cerrado-4origens-ToAgriculture.csv')}


def panel(target, origin=None, metric='frac'):
    """Cohort (y0) x relative year (t) matrix. NaN = year not covered by the series."""
    d, a = FIRE[target], AREA[target]
    if origin:
        d, a = d[d.origin == origin], a[a.origin == origin]
    d = d.groupby(['y0', 't'], as_index=False).ha.sum()
    d['v'] = d.ha / d.y0.map(a.groupby('y0').conv_ha.sum()) if metric == 'frac' else d.ha
    return d.pivot(index='y0', columns='t', values='v')


def windows(M, base=BASE, pre=PRE, post=POST, balanced=True):
    """Per-cohort window means, keeping only cohorts observed in every window."""
    sel = lambda w: [c for c in M.columns if w[0] <= c <= w[1]]
    wins = [w for w in (base, pre, post) if w]
    if balanced:
        M = M.loc[M[sum((sel(w) for w in wins), [])].notna().all(axis=1)]
    out = pd.DataFrame({'base': M[sel(base)].mean(axis=1), 'pre': M[sel(pre)].mean(axis=1)})
    if post:
        out['post'] = M[sel(post)].mean(axis=1)
    return out.dropna()


def boot_ci(x, y, n=N_BOOT):
    """95% CI of mean(y)/mean(x) by paired bootstrap over cohorts."""
    idx = rng.integers(0, len(x), (n, len(x)))
    return np.percentile(y.values[idx].mean(1) / x.values[idx].mean(1), [2.5, 97.5])


# ------------------------------------------------------- Table S-balanced
rows = []
for target in ['Pasture', 'Agriculture']:
    for origin, label in [(None, 'Cerrado (Native Vegetation Aggregate)')] + list(LBL.items()):
        w = windows(panel(target, origin))
        lo, hi = boot_ci(w.base, w.pre)
        rows.append({
            'Native Vegetation Class': label if origin is None else LBL[origin],
            'Converted To': target,
            'Cohorts (n)': len(w),
            'Cohort years': f'{w.index.min()}-{w.index.max()}',
            'Baseline burned fraction (% yr-1)': w.base.mean() * 100,
            'Pre-conversion burned fraction (% yr-1)': w.pre.mean() * 100,
            'Post-conversion burned fraction (% yr-1)': w.post.mean() * 100,
            'Relative fire increase (%)': (w.pre.mean() / w.base.mean() - 1) * 100,
            '95% CI': f'[{(lo - 1) * 100:.0f}, {(hi - 1) * 100:.0f}]',
            'Post vs baseline (%)': (w.post.mean() / w.base.mean() - 1) * 100,
            'Post vs pre-conversion (%)': (w.post.mean() / w.pre.mean() - 1) * 100,
            'p-value (paired Wilcoxon)': stats.wilcoxon(w.pre, w.base).pvalue})
tbl = pd.DataFrame(rows)
save_table(tbl.round(4), 'tableSbal-balanced-panel-fire-intensification')
print(tbl.to_string(index=False))


# ----------------------------------------------------- Figure S-A: event study
def curves(target, origin=None):
    M = panel(target, origin)
    cols = [c for c in M.columns if TMIN <= c <= TMAX]
    bal = M.loc[M[cols].notna().all(axis=1), cols]
    unb = M.reindex(columns=range(TMIN, TMAX + 1))
    return (bal.columns.values, bal.mean().values, bal.std().values, len(bal),
            np.arange(TMIN, TMAX + 1), unb.mean().values, unb.notna().sum().values)


fig, axes = plt.subplots(2, 2, figsize=(14, 8.5),
                         gridspec_kw={'height_ratios': [3, 1], 'hspace': .1, 'wspace': .22})
for j, (target, color, tag) in enumerate([('Pasture', C_PAST, '(A)'), ('Agriculture', C_AGRI, '(B)')]):
    t, m, s, n, tu, mu, nu = curves(target)
    ax = axes[0, j]
    ax.axvspan(PRE[0], 0, color=C_NAT, alpha=.10)
    ax.axvspan(0, TMAX, color=color, alpha=.08)
    ax.plot(tu, mu * 100, color='#999', lw=2, ls='--', label='All observed cohorts (unbalanced)')
    ax.plot(t, m * 100, color=color, lw=3.5, label=f'Balanced panel (n={n} cohorts)')
    ax.fill_between(t, (m - s / np.sqrt(n)) * 100, (m + s / np.sqrt(n)) * 100, color=color, alpha=.25)
    bl = m[(t >= BASE[0]) & (t <= BASE[1])].mean() * 100
    ax.axhline(bl, color=C_NAT, lw=1.3, ls='-.', alpha=.8)
    ax.text(TMIN + 4, bl * 1.08, 'historical baseline', color=C_NAT, fontsize=9, style='italic')
    ax.axvline(0, color='k', lw=1.5, ls='--')
    ax.axvline(PRE[0], color='k', lw=1.1, ls=':', alpha=.7)
    ax.set_title(f'Native vegetation to {target}', fontsize=13, weight='bold')
    ax.text(-.04, 1.04, tag, transform=ax.transAxes, fontsize=15, weight='bold', ha='right')
    ax.set_xlim(TMIN, TMAX)
    ax.set_xticklabels([])
    ax.spines[['top', 'right']].set_visible(False)
    ax.legend(frameon=False, fontsize=9, loc='upper left')
    if j == 0:
        ax.set_ylabel('Burned area\n(% of converted area per year)', fontsize=11, weight='bold')
    ax2 = axes[1, j]
    ax2.bar(tu, nu, color='#bbb', width=.75)
    ax2.bar(t, n, color=color, width=.75)
    ax2.axvline(0, color='k', lw=1.5, ls='--')
    ax2.set_xlim(TMIN, TMAX)
    ax2.set_xlabel('Years relative to transition ($t=0$)', fontsize=11, weight='bold')
    ax2.spines[['top', 'right']].set_visible(False)
    if j == 0:
        ax2.set_ylabel('Cohorts\nobserved (n)', fontsize=10, weight='bold')
fig.suptitle('Burned-area trajectory on a balanced panel of conversion cohorts (fixed windows)',
             fontsize=15, weight='bold', y=.97)
save_figure(fig, 'fSbal-a-event-study-balanced', bbox_inches='tight', facecolor='white')

# ------------------------------------------- Figure S-B: event study by vegetation
fig, axes = plt.subplots(2, 4, figsize=(19, 8), sharex=True)
for i, (target, color) in enumerate([('Pasture', C_PAST), ('Agriculture', C_AGRI)]):
    for j, (origin, label) in enumerate(LBL.items()):
        t, m, s, n, *_ = curves(target, origin)
        ax = axes[i, j]
        ax.axvspan(PRE[0], 0, color=C_NAT, alpha=.10)
        ax.axvspan(0, TMAX, color=color, alpha=.08)
        ax.plot(t, m * 100, color=color, lw=3)
        ax.fill_between(t, (m - s / np.sqrt(n)) * 100, (m + s / np.sqrt(n)) * 100, color=color, alpha=.25)
        ax.axhline(m[(t >= BASE[0]) & (t <= BASE[1])].mean() * 100, color=C_NAT, lw=1.2, ls='-.', alpha=.8)
        ax.axvline(0, color='k', lw=1.4, ls='--')
        ax.axvline(PRE[0], color='k', lw=1, ls=':', alpha=.6)
        ax.set_title(f'{label} to {target}', fontsize=12, weight='bold')
        ax.set_xlim(TMIN, TMAX)
        ax.spines[['top', 'right']].set_visible(False)
        if j == 0:
            ax.set_ylabel('Burned area (% of\nconverted area yr⁻¹)', fontsize=10, weight='bold')
        if i == 1:
            ax.set_xlabel('Years from transition', fontsize=10, weight='bold')
fig.suptitle('Burned-area trajectory by native vegetation type, balanced panel',
             fontsize=15, weight='bold', y=.98)
fig.tight_layout(rect=[0, 0, 1, .96])
save_figure(fig, 'fSbal-b-event-study-by-vegetation', bbox_inches='tight', facecolor='white')

# -------------------------------- Figure S-C: sensitivity and comparison
sens = []
for target in ['Pasture', 'Agriculture']:
    M = panel(target)
    for depth in DEPTHS:
        w = windows(M, base=(-depth, -6), post=None)
        lo, hi = boot_ci(w.base, w.pre)
        sens.append({'target': target, 'label': f'−{depth} to −6  (n={len(w)})',
                     'v': (w.pre.mean() / w.base.mean() - 1) * 100,
                     'lo': (lo - 1) * 100, 'hi': (hi - 1) * 100})
sens = pd.DataFrame(sens)

fig, (axA, axB) = plt.subplots(1, 2, figsize=(15, 6), gridspec_kw={'width_ratios': [1.15, 1]})
y, ticks, labels = 0, [], []
for target, color in [('Pasture', C_PAST), ('Agriculture', C_AGRI)]:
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
axA.set_xlabel('Increase in burned area, pre-conversion window vs baseline (%)', fontsize=11, weight='bold')
axA.set_title('(A) Sensitivity to baseline depth (95% CI, cohort bootstrap)', fontsize=12, weight='bold')
axA.grid(axis='x', ls=':', alpha=.4)
axA.spines[['top', 'right']].set_visible(False)

comp = []
for target in ['Pasture', 'Agriculture']:
    for origin, label in [(None, 'All native\nvegetation')] + list(LBL.items()):
        M_ha = panel(target, origin, metric='ha')
        old = windows(M_ha, base=(-40, -6), post=None, balanced=False)
        X = M_ha.reindex(columns=range(-40, 41)).fillna(0)        # current method
        old_inc = (X[[c for c in range(-5, 0)]].mean().mean()
                   / X[[c for c in range(-40, -5)]].mean().mean() - 1) * 100
        w = windows(panel(target, origin), post=None)
        comp.append({'target': target, 'label': label if origin is None else LBL[origin],
                     'old': old_inc, 'new': (w.pre.mean() / w.base.mean() - 1) * 100})
comp = pd.DataFrame(comp)
x, width = np.arange(5), .38
for k, (target, color) in enumerate([('Pasture', C_PAST), ('Agriculture', C_AGRI)]):
    s = comp[comp.target == target]
    axB.bar(x + (k - .5) * width, s.old, width * .46, color=color, alpha=.45,
            edgecolor='k', lw=.6, label=f'{target} — current method')
    axB.bar(x + (k - .5) * width + width * .48, s.new, width * .46, color=color,
            edgecolor='k', lw=.6, label=f'{target} — balanced panel')
axB.set_xticks(x)
axB.set_xticklabels(comp[comp.target == 'Pasture'].label, fontsize=10)
axB.set_ylabel('Increase vs baseline (%)', fontsize=11, weight='bold')
axB.set_title('(B) Current estimate vs balanced panel', fontsize=12, weight='bold')
axB.legend(frameon=False, fontsize=9)
axB.grid(axis='y', ls=':', alpha=.4)
axB.spines[['top', 'right']].set_visible(False)
fig.tight_layout()
save_figure(fig, 'fSbal-c-sensitivity-and-comparison', bbox_inches='tight', facecolor='white')

# ------------------------------- diagnostic: how many cohorts each t is built on,
# and a ladder of estimators that changes ONE thing at a time, so the gap between
# the published figure and the balanced one can be attributed step by step.
coverage, estimators = {}, []


def col_mean(M, win, zero_fill=False):
    """Mean over cohorts for each relative year, then mean over the window.
    zero_fill=True reproduces mk_pivot_with_stats(), which treats a relative year
    not covered by the 1985-2025 series as a year with zero burned area."""
    X = M.reindex(columns=range(-40, 41))
    if zero_fill:
        X = X.fillna(0)
    cols = [c for c in X.columns if win[0] <= c <= win[1]]
    return X[cols].mean(axis=0).mean()


for target in ['Pasture', 'Agriculture']:
    M_ha, M_fr = panel(target, metric='ha'), panel(target)
    coverage[target.lower()] = {'t': list(range(-40, 41)),
                                'n': M_ha.reindex(columns=range(-40, 41)).notna().sum().tolist(),
                                'n_total': int(len(M_ha))}
    cols_bal = [c for c in M_fr.columns if BASE[0] <= c <= PRE[1]]
    M_bal = M_fr.loc[M_fr[cols_bal].notna().all(axis=1)]
    steps = [
        ('A', 'Current method: hectares, unobserved relative years filled with 0',
         col_mean(M_ha, (-40, -6), True), col_mean(M_ha, PRE, True), len(M_ha)),
        ('B', 'Same, but unobserved relative years excluded instead of set to 0',
         col_mean(M_ha, (-40, -6)), col_mean(M_ha, PRE), len(M_ha)),
        ('C', 'Burned fraction instead of hectares (normalised by the area each cohort converted)',
         col_mean(M_fr, (-40, -6)), col_mean(M_fr, PRE), len(M_fr)),
        ('D', f'Balanced panel and fixed windows (baseline t = {BASE[0]} to {BASE[1]})',
         col_mean(M_bal, BASE), col_mean(M_bal, PRE), len(M_bal))]
    for sid, name, b, p_, n in steps:
        estimators.append({'target': target, 'id': sid, 'estimator': name, 'cohorts': int(n),
                           'baseline': b, 'pre': p_, 'increase': (p_ / b - 1) * 100})

# --------------------------------------------------------------- dashboard data
traj = {}
for target in ['Pasture', 'Agriculture']:
    traj[target.lower()] = {}
    for origin, label in [(None, 'All')] + list(LBL.items()):
        t, m, s, n, tu, mu, nu = curves(target, origin)
        traj[target.lower()][label if origin is None else LBL[origin]] = {
            't': t.tolist(), 'mean': m.tolist(), 'sd': s.tolist(), 'n': int(n),
            't_unbalanced': tu.tolist(), 'mean_unbalanced': mu.tolist(), 'n_unbalanced': nu.tolist()}
save_json({'spec': {'baseline': BASE, 'pre': PRE, 'post': POST},
           'trajectories': traj,
           'table': tbl.to_dict(orient='records'),
           'sensitivity': sens.to_dict(orient='records'),
           'comparison': comp.to_dict(orient='records'),
           'coverage': coverage,
           'estimators': estimators}, 'fig-balanced')
