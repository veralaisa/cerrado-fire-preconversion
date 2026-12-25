# -*- coding: utf-8 -*-
"""Figures 4, 5 and 6 of the New version with every fire counted (GEE script 45).

The earlier versions read the "nearest fire" columns, where a pixel counts once
(last fire before conversion, first fire after). Here it counts in every year
it burned. All conversion groups, 1986-2025, as in the article.

  ha    hectares burned per year, mean over the conversion groups
  frac  hectares burned / hectares converted, % per year

Curves: each relative year averages the groups observed in it (years outside
1985-2025 are absent, never zero), over the whole record (t = -40 to +39). The
95% CI is given where at least 10 groups are observed (t = -31 to +30).

Windows, as in the article: baseline t <= -6, before t = -5 to -1, after
t = 1 to 5. Each group is averaged over the years it has in the window, and a
comparison uses every group that has data in both windows, so the two sides
always describe the same land: 1991-2025 for before vs baseline, 1986-2024 for
after vs before. Both units then give the same relative change. 95% CI: block
bootstrap over conversion years (paper_common.py).
"""
import sys
import warnings

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import (COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, change, ci,
                          load_annual, relative)

miss = annual_missing()
if miss:
    print('MISSING DATA: ' + ', '.join('data/v3/' + p.replace('\\', '/').split('/')[-1] for p in miss))
    sys.exit(MISSING_DATA)
warnings.filterwarnings('ignore', message='All-NaN slice')

MIN_GROUPS = 10
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)      # observed in every year from t = -5 to +5
WIN = {'base': (-40, -6), 'pre': (-5, -1), 'post': (1, 5)}


def curve(ha, area, unit):
    """Mean of the observed groups in each relative year, with its 95% CI."""
    H, seen = ha.fillna(0).to_numpy(), ha.notna().to_numpy().astype(float)
    D = seen * (np.asarray(area, float)[:, None] if unit == 'frac' else 1)
    k = 100 if unit == 'frac' else 1
    idx = boot_index(len(H))
    with np.errstate(invalid='ignore', divide='ignore'):
        point = k * H.sum(0) / D.sum(0)
        lo, hi = ci(k * H[idx].sum(1) / D[idx].sum(1))
    n = seen.sum(0)
    few = n < MIN_GROUPS
    return point, np.where(few, np.nan, lo), np.where(few, np.nan, hi), n > 0


out = {u: {'trajectories': {}, 'trajectories_fixed': {}, 'table_s1': [], 'table_post': []} for u in ('ha', 'frac')}
increase, table = [], []
C1, C2, C3 = ('Historical Baseline Burned Area (ha/year)', 'Pre-conversion Burned Area (ha/year)',
              'Post-conversion Burned Area (ha/year)')

for target, _ in TARGETS:
    B, A = load_annual(target)
    for u in out:
        out[u]['trajectories'][target.lower()], out[u]['trajectories_fixed'][target.lower()] = {}, {}
    for key, b, a in [('All', B.sum(0), A.sum(0))] + [(LBL[o], B[i], A[i]) for i, o in enumerate(ORIGINS)]:
        ha, name = relative(b), 'Cerrado (Native Vegetation Aggregate)' if key == 'All' else key
        t = ha.columns.to_numpy()
        for u in out:
            for tab, keep in [('trajectories', np.ones(len(COHORTS), bool)), ('trajectories_fixed', FIXED)]:
                p, lo, hi, drawn = curve(ha[keep], a[keep], u)
                s = {}
                for half, m in [('pre', drawn & (t <= 0)), ('post', drawn & (t >= 0))]:      # t = 0 closes both halves
                    s.update({f't_{half}': t[m], f'{half}_m': p[m], f'{half}_lo': lo[m], f'{half}_hi': hi[m]})
                out[u][tab][target.lower()][key] = s

        W = pd.DataFrame({k: ha.loc[:, w[0]:w[1]].mean(axis=1) for k, w in WIN.items()})
        res = {}
        for x, y, tab, cols in [('base', 'pre', 'table_s1', (C1, C2)), ('pre', 'post', 'table_post', (C2, C3))]:
            k = W[[x, y]].notna().all(axis=1).to_numpy()
            R = W[k].div(a[k], axis=0) * 100
            c = change(R, a[k], x, y)
            m_ha, m_fr = W.loc[k, [x, y]].mean().to_numpy(), 100 * W.loc[k, [x, y]].sum().to_numpy() / a[k].sum()
            assert abs(c[0] - 100 * (m_ha[1] / m_ha[0] - 1)) < 1e-6      # same change in both units
            res[y] = (c, m_ha, m_fr, COHORTS[k])
            for u, m in [('ha', m_ha), ('frac', m_fr)]:
                out[u][tab].append({'Native Vegetation Class': name, 'Converted To': target, cols[0]: m[0], cols[1]: m[1]})
        (pre, h1, f1, g1), (post, h2, f2, g2) = res['pre'], res['post']
        increase.append({'LULC': 'BIOME (Mean)' if key == 'All' else key, 'Target': target,
                         'Increase': pre[0], 'CI_lo': pre[1], 'CI_hi': pre[2], 'sig': bool(pre[1] > 0 or pre[2] < 0),
                         'Post': post[0], 'Post_lo': post[1], 'Post_hi': post[2]})
        f = lambda v: '%+.0f [%+.0f, %+.0f]' % v
        table.append({'Native Vegetation Class': name, 'Converted To': target,
                      'Baseline → before (ha/year)': '%.0f → %.0f' % tuple(h1),
                      'Baseline → before (%/year)': '%.2f → %.2f' % tuple(f1),
                      'Before vs baseline, % [95% CI]': f(pre), 'Conversion years ': f'{g1.min()}–{g1.max()}',
                      'Before → after (ha/year)': '%.0f → %.0f' % tuple(h2),
                      'Before → after (%/year)': '%.2f → %.2f' % tuple(f2),
                      'After vs before, % [95% CI]': f(post), 'Conversion years': f'{g2.min()}–{g2.max()}'})

for u in out:
    out[u]['increase'] = increase
save_json(out, 'fig4-6-every-fire')
tbl = pd.DataFrame(table)
save_table(tbl, 'tableSE-every-fire')
print(tbl.to_string(index=False))
