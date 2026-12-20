# -*- coding: utf-8 -*-
"""Figure 7 on windows of equal length.

Figure 7 compares fire frequency over t = -40 to -1 against t = +1 to +40.
Those windows are the same length on paper but not in the data: a group that
converted in 1990 has 5 observed years before and 35 after, and a group that
converted in 2020 has the opposite. Counting events over unequal windows makes
the frequency classes depend on when the group converted, so part of the
post-conversion drop is just the shorter observed period.

The GEE export also carries freq_before_5_year_ha and freq_after_5_year_ha:
the same count over the five years either side of conversion. Same length,
same number of chances to burn, so the two sides are comparable.
"""
import re

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter
from scipy.stats import chi2_contingency

from common import raw, require, save_figure, save_table, save_json
from panel_common import C_NAT, C_PAST, C_AGRI

FILES = {'Pasture': 'csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv',
         'Agriculture': 'csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv'}
require(*[raw(f) for f in FILES.values()])

KMAX = 5
ha_fmt = FuncFormatter(lambda x, _: f"{int(round(x)):,}".replace(",", "."))
parse_map = lambda s: {} if pd.isna(s) else {
    int(float(k)): float(v)
    for k, v in re.findall(r'([^=,\s]+)\s*=\s*([^,]+)', str(s).strip('{}'))
    if k.replace('.', '', 1).isdigit() and v.replace('.', '', 1).isdigit()}


def classes(target, col):
    """Hectares by number of fires, summed over every conversion group."""
    d = pd.read_csv(raw(FILES[target]))
    out = np.zeros(KMAX)
    for v in d[col]:
        for k, a in parse_map(v).items():
            if 1 <= k <= KMAX:
                out[k - 1] += a
    return out


rows, data = [], {}
for target in ['Pasture', 'Agriculture']:
    before = classes(target, 'freq_before_5_year_ha')
    after = classes(target, 'freq_after_5_year_ha')
    chi2, p, _, _ = chi2_contingency(np.vstack([before, after]))
    data[target] = dict(before=before, after=after, chi2=chi2, p=p)
    for k in range(KMAX):
        rows.append({'Converted To': target, 'Fires in the window': k + 1,
                     'Burned area, 5 years before (ha)': round(before[k]),
                     'Burned area, 5 years after (ha)': round(after[k]),
                     'Absolute change (ha)': round(after[k] - before[k]),
                     'Relative change (%)': round((after[k] / before[k] - 1) * 100) if before[k] else None})
tbl = pd.DataFrame(rows)
save_table(tbl, 'tableSB7-frequency-equal-windows')
print(tbl.to_string(index=False))

fig, axes = plt.subplots(2, 2, figsize=(14, 9), gridspec_kw={'height_ratios': [2.1, 1], 'hspace': .32})
k = np.arange(1, KMAX + 1)
for j, (target, color) in enumerate([('Pasture', C_PAST), ('Agriculture', C_AGRI)]):
    r = data[target]
    ax = axes[0, j]
    ax.bar(k - .19, r['before'], .36, color=C_NAT, label='5 years before conversion')
    ax.bar(k + .19, r['after'], .36, color=color, label='5 years after conversion')
    ax.set_title(f"({'ab'[j]}) Burned area by number of fires\nNative vegetation to {target}",
                 fontsize=13, weight='semibold')
    ax.set_xticks(k)
    ax.set_xlabel('Fires in the five-year window', fontsize=12, weight='semibold')
    ax.set_ylabel('Burned area (ha)', fontsize=12, weight='semibold')
    ax.yaxis.set_major_formatter(ha_fmt)
    ax.spines[['top', 'right']].set_visible(False)
    ax.legend(frameon=False, fontsize=10)
    ax.text(.98, .78, f"χ² = {r['chi2']:,.0f}\np < 0.001".replace(",", "."), transform=ax.transAxes,
            ha='right', fontsize=10, style='italic', color='#444')

    ax2 = axes[1, j]
    rel = np.where(r['before'] > 0, (r['after'] / r['before'] - 1) * 100, np.nan)
    ax2.bar(k, rel, .5, color=color, edgecolor='k', lw=.5)
    for x, v in zip(k, rel):
        ax2.text(x, v - 3 if v < 0 else v + 3, f'{v:.0f}%', ha='center',
                 va='top' if v < 0 else 'bottom', fontsize=10, weight='bold', color='#333')
    ax2.axhline(0, color='k', lw=1)
    ax2.set_title(f"({'cd'[j]}) Relative change after conversion", fontsize=12, weight='semibold')
    ax2.set_xticks(k)
    ax2.set_xlabel('Fires in the five-year window', fontsize=12, weight='semibold')
    ax2.set_ylabel('Change (%)', fontsize=12, weight='semibold')
    ax2.set_ylim(min(np.nanmin(rel) * 1.35, -10), max(np.nanmax(rel) * 1.35, 10))
    ax2.spines[['top', 'right']].set_visible(False)
fig.suptitle('Fire frequency before and after conversion, on windows of equal length',
             fontsize=16, weight='bold', y=.97)
fig.text(0.5, 0.005, 'Note: both windows cover five years, so the two sides have the same number of '
                     'chances to burn.\nFigure 7 compares t = −40 to −1 with t = +1 to +40, whose '
                     'observed lengths differ by conversion group.',
         ha='center', fontsize=10, style='italic', color='#333')
fig.tight_layout(rect=[0, 0.03, 1, 0.95])
save_figure(fig, 'fB7-fire-frequency-equal-windows', bbox_inches='tight', facecolor='white')

save_json({'classes': k.tolist(),
           'data': {t: {'before': data[t]['before'].tolist(), 'after': data[t]['after'].tolist(),
                        'chi2': data[t]['chi2'], 'p': data[t]['p']} for t in data},
           'table': tbl.to_dict(orient='records')}, 'figB7')
