# -*- coding: utf-8 -*-
"""Fixed groups: does the change before conversion depend on which conversion years enter?

In Figure 6 each year relative to conversion rests on a different set of
conversion years (the 1986 conversions have no t = -5, those of 2025 have no
t = +5). Here every year from t = -10 to +5 rests on the same 20 conversion
years, 1995-2014, the ones with fire data and a baseline in all of
them. Same measure, baseline and confidence interval as Figure 6; every fire
counted. Robustness check for the supplement.

The earlier version of this analysis counted only the fire nearest to
conversion, and therefore reproduced the rise that the counting creates.
"""
import sys

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

from common import MISSING_DATA, save_figure, save_json, save_table
from paper_common import C_NAT, COHORTS, LBL, ORIGINS, TARGETS, annual_missing, load_annual

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from n2i_did_baseline import did, summary

FIXED = np.arange(1995, 2015)
YEARS_T = [(t, t) for t in range(-10, 6)]
WINDOWS = [(-5, -1), (-3, -1), (1, 5)]


def change(S, sel, k):
    R = summary(S[k], sel)
    return [np.array([r[v] for r in R]) for v in ('change', 'lo', 'hi')]


f = lambda c, lo, hi: f'{c:+.0f} [{lo:+.0f}, {hi:+.0f}]'.replace('-', '−')
fig, axes = plt.subplots(1, 2, figsize=(11, 4.8), sharey=True)
table, out = [], {'groups': [int(FIXED[0]), int(FIXED[-1])], 'n': len(FIXED)}
t = np.array([a for a, _ in YEARS_T])
for ax, letter, (target, color) in zip(axes, 'AB', TARGETS):
    B, A = load_annual(target)
    S, SF = did(B, A, YEARS_T + WINDOWS), did(B, A, YEARS_T + WINDOWS, groups=FIXED)
    one, win = slice(0, len(YEARS_T)), slice(len(YEARS_T), None)
    every, fixed = change(S, slice(None), one), change(SF, slice(None), one)
    col = [C_NAT + '59' if x < -5 else C_NAT if x < 0 else color for x in t]
    ax.axvspan(-5.5, -.5, color=C_NAT, alpha=.09, lw=0)
    ax.bar(t, fixed[0], .84, color=col)
    ax.errorbar(t, fixed[0], [fixed[0] - fixed[1], fixed[2] - fixed[0]], fmt='none', color='#555', lw=.9, capsize=2)
    ax.plot(t, every[0], 'o', ms=5, mfc='white', mec='black', mew=1.1, zorder=5)
    ax.axhline(0, color='black', lw=1)
    ax.set_title(f'({letter}) Native vegetation to {target.lower()}', fontsize=11, weight='bold')
    ax.set_xticks([-10, -5, 0, 5])
    ax.set_xlim(-10.6, 5.6)
    ax.set_ylim(-95, 70)
    ax.grid(axis='y', color='#eee', lw=.7)
    ax.tick_params(labelsize=10, labelleft=True)
    for lab, sel in [('All native vegetation', slice(None))] + [(LBL[o], slice(i, i + 1)) for i, o in enumerate(ORIGINS)]:
        a, b = change(S, sel, win), change(SF, sel, win)
        row = {'Native vegetation type': lab, 'Converted to': target}
        for k, w in enumerate(['5 years before', '3 years before', '5 years after']):
            row[f'{w}: all conversions'] = f(*[v[k] for v in a])
            row[f'{w}: fixed groups'] = f(*[v[k] for v in b])
        table.append(row)
    out[target.lower()] = {'share': float(100 * A[:, np.isin(COHORTS, FIXED)].sum() / A.sum())}
axes[0].set_ylabel('Change from the baseline (%)', fontsize=11)
fig.supxlabel('Years relative to conversion (t = 0)', fontsize=11, weight='bold', y=.1)
fig.legend(handles=[Patch(color=C_NAT, alpha=.35, label='Baseline period'), Patch(color=C_NAT, label='5 years before')]
           + [Patch(color=c, label=f'From t = 0 ({x.lower()})') for x, c in TARGETS]
           + [Line2D([], [], ls='', marker='o', mfc='white', mec='black', label='All conversions, 1991–2025')],
           loc='lower center', ncol=5, fontsize=9.5)
fig.tight_layout(rect=[0, .1, 1, 1])
save_figure(fig, 'fS-fixed-groups', bbox_inches='tight', facecolor='white')
tbl = pd.DataFrame(table)
save_table(tbl, 'tableSD-fixed-groups')
save_json({**out, 'table': table}, 'fixed-groups')
print(tbl.to_string(index=False))
print(out)
