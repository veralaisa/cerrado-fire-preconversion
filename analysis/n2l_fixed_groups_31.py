# -*- coding: utf-8 -*-
"""Fixed groups, option with every conversion year that has 5 years before and 5 after.

The fire record covers 1985-2025, so t = -5 to +5 is complete for conversions of
1990-2020: 31 conversion years, the same in every relative year.

  rate     hectares burned per year / hectares converted (% per year), every fire counted
  change   5 years after (t = 1 to 5) compared with 5 years before (t = -5 to -1)
  rise     last 3 years before conversion compared with t = -5 and -4
  count    in how many of the 31 conversion years the change has that direction

Values are not corrected for the calendar year: conversions of 2013-2020 have too few
later conversions to compare with. 95% CI: block bootstrap over conversion years.
"""
import sys

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

from common import MISSING_DATA, save_figure, save_json, save_table
from paper_common import C_NAT, COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

KEEP = (COHORTS >= 1990) & (COHORTS <= 2020)
YEARS_C, T = COHORTS[KEEP], np.arange(-5, 6)
IDX = np.vstack([np.arange(KEEP.sum()), boot_index(KEEP.sum())])             # row 0 = data
PRE, POST, FIRST, LAST = T < 0, T > 0, T <= -4, (T >= -3) & (T < 0)
num = lambda v: f'{v:+.0f}'.replace('-', '−')
ns = lambda q: ' ns' if q[1] <= 0 <= q[2] else ''


def analyse(b, a):
    ha, area = relative(b)[KEEP].loc[:, -5:5].to_numpy(), a[KEEP]
    assert ha.shape == (31, 11) and np.isfinite(ha).all()
    rate = 100 * ha[IDX].sum(1) / area[IDX].sum(1)[:, None]                  # draws x t

    def ratio(x, y):
        d = 100 * (rate[:, x].mean(1) / rate[:, y].mean(1) - 1)
        return [float(d[0]), *(float(v) for v in ci(d[1:]))]
    by = 100 * ha / area[:, None]                                            # conversion year x t
    m = lambda k: by[:, k].mean(1)
    return {'rate': rate[0], 'lo': ci(rate[1:])[0], 'hi': ci(rate[1:])[1], 'pre': float(rate[0, PRE].mean()), 'post': float(rate[0, POST].mean()),
            'change': ratio(POST, PRE), 'rise': ratio(LAST, FIRST), 'n_fall': int((m(POST) < m(PRE)).sum()), 'n_rise': int((m(LAST) > m(FIRST)).sum()),
            'by_pre': m(PRE), 'by_post': m(POST)}


fig, axes = plt.subplots(3, 2, figsize=(11, 13))
table, out = [], {'groups': [1990, 2020], 'n': 31, 'years': YEARS_C}
for j, (target, color) in enumerate(TARGETS):
    B, A = load_annual(target)
    parts = {'All native vegetation': (B.sum(0), A.sum(0)), **{LBL[o]: (B[i], A[i]) for i, o in enumerate(ORIGINS)}}
    R = {k: analyse(b, a) for k, (b, a) in parts.items()}
    for k, r in R.items():
        table.append({'Native vegetation type': k, 'Converted to': target, 'pre': f"{r['pre']:.1f}", 'post': f"{r['post']:.1f}",
                      **{q: f"{num(r[q][0])} [{num(r[q][1])}, {num(r[q][2])}]{ns(r[q])}" for q in ('rise', 'change')}, 'n_rise': r['n_rise'], 'n_fall': r['n_fall']})
    q = R['All native vegetation']
    out[target.lower()] = {'share': float(100 * A[:, KEEP].sum() / A.sum()), 'by_pre': q['by_pre'], 'by_post': q['by_post'], 'n_fall': q['n_fall']}
    for i, name in enumerate(['All native vegetation', 'Forest']):
        r, ax = R[name], axes[i, j]
        ax.bar(T, r['rate'], .82, color=[C_NAT if t < 0 else '#c9cdca' if t == 0 else color for t in T])
        ax.errorbar(T, r['rate'], [r['rate'] - r['lo'], r['hi'] - r['rate']], fmt='none', color='#444', lw=.9, capsize=2)
        top = r['hi'].max()
        for x0, x1, v in [(-5.45, -.55, r['pre']), (.55, 5.45, r['post'])]:
            ax.plot([x0, x1], [v, v], color='black', lw=1.8)
            ax.text((x0 + x1) / 2, top * 1.2, f'mean {v:.1f}% per year', ha='center', va='center', fontsize=10, weight='bold')
        ax.text(3, r['hi'][T > 0].max() + top * .1, f"{num(r['change'][0])}% [{num(r['change'][1])}, {num(r['change'][2])}]", ha='center', va='center', fontsize=10.5)
        ax.set(xticks=T, ylim=(0, top * 1.3), xlabel='Years relative to conversion (t = 0)')
        ax.set_title(f"({'ABCD'[2 * i + j]}) {name} to {target.lower()}", fontsize=11.5, weight='bold')
    r = R['All native vegetation']
    ax = axes[2, j]
    ax.vlines(YEARS_C, r['by_post'], r['by_pre'], color='#b9bfbb', lw=1.6, zorder=1)
    ax.plot(YEARS_C, r['by_pre'], 'o', color=C_NAT, ms=6)
    ax.plot(YEARS_C, r['by_post'], 'o', color=color, ms=6)
    ax.set(ylim=(0, r['by_pre'].max() * 1.12), xlabel='Conversion year', xticks=range(1990, 2021, 5))
    ax.set_title(f"({'EF'[j]}) All native vegetation to {target.lower()}, by conversion year", fontsize=11.5, weight='bold')
for ax in axes.flat:
    ax.grid(axis='y', color='#eee', lw=.7)
    ax.tick_params(labelsize=10)
    ax.xaxis.label.set_size(10.5)
for i in range(3):
    axes[i, 0].set_ylabel('Burned (% of converted area per year)', fontsize=10.5)
fig.legend(handles=[Patch(color=C_NAT, label='5 years before'), Patch(color='#c9cdca', label='Conversion year')]
           + [Patch(color=c, label=f'5 years after ({t.lower()})') for t, c in TARGETS] + [Line2D([], [], color='black', lw=1.8, label='Mean of the 5 years')], loc='lower center', ncol=5, fontsize=10)
fig.tight_layout(rect=[0, .03, 1, 1], h_pad=2)
save_figure(fig, 'fS-fixed-groups-31', bbox_inches='tight', facecolor='white')
save_json({**out, 'table': table}, 'fixed-groups-31')
save_table(pd.DataFrame(table).rename(columns={'pre': '5 years before (% of area per year)', 'post': '5 years after (% of area per year)', 'rise': 'Last 3 years before vs t = -5 and -4 [95% CI] (%)',
           'change': 'After vs before [95% CI] (%)', 'n_rise': 'Conversion years with a rise (of 31)', 'n_fall': 'Conversion years with a fall (of 31)'}), 'tableSD-fixed-groups-31')
print(pd.DataFrame(table).to_string(index=False), out)
