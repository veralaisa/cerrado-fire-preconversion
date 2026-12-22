# -*- coding: utf-8 -*-
"""Figures 4, 5 and 6 of the New version with every fire counted (GEE script 45).

The earlier versions read the "nearest fire" columns, where a pixel counts once
(last fire before conversion, first fire after). Here it counts in every year
it burned. Two units, same estimator:

  ha    mean over the conversion groups of the hectares burned per year
  frac  hectares burned / hectares converted, % per year (area-weighted mean)

Groups converted in 1995-2015, observed over the whole of t = -10 to +10, so
every point of a curve rests on the same groups. With area weights both units
give the same relative change. Windows: baseline t = -10 to -6, before
t = -5 to -1, after t = 1 to 5. 95% CI: block bootstrap (paper_common.py).
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import (COHORTS, LBL, MAIN, ORIGINS, TARGETS, annual_missing, change,
                          ci, load_annual, relative, wmean)

miss = annual_missing()
if miss:
    print('MISSING DATA: ' + ', '.join('data/v3/' + p.replace('\\', '/').split('/')[-1] for p in miss))
    sys.exit(MISSING_DATA)

keep = (COHORTS >= MAIN[0]) & (COHORTS <= MAIN[1])
out = {u: {'trajectories': {}, 'table_s1': []} for u in ('ha', 'frac')}
increase, table = [], []

for target, _ in TARGETS:
    B, A = load_annual(target)
    for u in out:
        out[u]['trajectories'][target.lower()] = {}
    for key, b, a in [('All', B.sum(0), A.sum(0))] + [(LBL[o], B[i], A[i]) for i, o in enumerate(ORIGINS)]:
        ha, area = relative(b)[keep].loc[:, -10:10], a[keep]
        rate = ha.div(area, axis=0) * 100
        t = ha.columns.to_numpy()
        win = lambda R: pd.DataFrame({'base': R.loc[:, -10:-6].mean(axis=1), 'pre': R.loc[:, -5:-1].mean(axis=1),
                                      'post': R.loc[:, 1:5].mean(axis=1)})
        cls = 'BIOME (Mean)' if key == 'All' else key
        name = 'Cerrado (Native Vegetation Aggregate)' if key == 'All' else key
        means = {}
        for u, R, w in [('ha', ha, np.ones(len(ha))), ('frac', rate, area)]:
            p, d = wmean(R, w)
            lo, hi = ci(d)
            s = {}
            for half, m in [('pre', t <= 0), ('post', t >= 0)]:      # t = 0 closes both halves
                s.update({f't_{half}': t[m], f'{half}_m': p[m], f'{half}_lo': lo[m], f'{half}_hi': hi[m]})
            out[u]['trajectories'][target.lower()][key] = s
            means[u] = wmean(win(R), w)[0]
            out[u]['table_s1'].append({'Native Vegetation Class': name, 'Converted To': target,
                                       'Historical Baseline Burned Area (ha/year)': means[u][0],
                                       'Pre-conversion Burned Area (ha/year)': means[u][1],
                                       'Post-conversion Burned Area (ha/year)': means[u][2]})
        W = win(rate)
        pre, post = change(W, area, 'base', 'pre'), change(W, area, 'pre', 'post')
        # both units must give the same change
        assert abs(pre[0] - 100 * (means['ha'][1] / means['ha'][0] - 1)) < 1e-6
        increase.append({'LULC': cls, 'Target': target, 'Increase': pre[0], 'CI_lo': pre[1], 'CI_hi': pre[2],
                         'sig': bool(pre[1] > 0 or pre[2] < 0),
                         'Post': post[0], 'Post_lo': post[1], 'Post_hi': post[2],
                         'share': 100 * area.sum() / A.sum(0)[keep].sum(),
                         'groups_up': int((W.pre > W.base).sum()), 'Groups': len(W)})
        f = lambda v: '%+.0f [%+.0f, %+.0f]' % v
        table.append({'Native Vegetation Class': name, 'Converted To': target,
                      'Baseline (ha/year)': round(means['ha'][0]), 'Before (ha/year)': round(means['ha'][1]),
                      'After (ha/year)': round(means['ha'][2]),
                      'Baseline (%/year)': round(means['frac'][0], 2), 'Before (%/year)': round(means['frac'][1], 2),
                      'After (%/year)': round(means['frac'][2], 2),
                      'Before vs baseline, % [95% CI]': f(pre), 'After vs before, % [95% CI]': f(post)})

for u in out:
    out[u]['increase'] = increase
save_json(out, 'fig4-6-every-fire')
tbl = pd.DataFrame(table)
save_table(tbl, 'tableSE-every-fire')
print(tbl.to_string(index=False))
