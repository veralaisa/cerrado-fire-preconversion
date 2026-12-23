# -*- coding: utf-8 -*-
"""Figure 6 and Figures S3-S4 with the baseline of the article: the converted areas
themselves, six or more years before their conversion (t <= -6).

  baseline  mean hectares burned per year in t <= -6 (all observed years)
  observed  mean hectares burned per year in the window (or in one relative year)
  change    100 x (observed / baseline - 1), summed over the conversion years that
            are observed in both, so the two sides always describe the same areas
            (conversions from 1991 on have a baseline)

Unlike the same-year baseline (n2g), the two sides come from different calendar
years, so differences between years and long-term trends of fire stay in the change.
95% CI: block bootstrap over conversion years. Same output format as n2g.
"""
import sys
import warnings

import numpy as np

from common import MISSING_DATA, save_json
from paper_common import LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)
warnings.filterwarnings('ignore', message='Mean of empty slice')

SINGLE = [(t, t) for t in range(-10, 11)]
WINDOWS = {'pre': (-5, -1), 'pre3': (-3, -1), 'post': (1, 5)}


def compare(b, a, windows):
    ha = relative(b)
    base = ha.loc[:, -40:-6].mean(axis=1).to_numpy()
    rows = []
    for lo_t, hi_t in windows:
        w = ha.loc[:, lo_t:hi_t].mean(axis=1).to_numpy()
        k = ~np.isnan(base) & ~np.isnan(w)
        x, y, area = base[k], w[k], a[k]
        idx = boot_index(k.sum())
        lo, hi = ci(100 * (y[idx].sum(1) / x[idx].sum(1) - 1))
        rows.append({'from': lo_t, 'to': hi_t, 'burned': 100 * y.sum() / area.sum(), 'expected': 100 * x.sum() / area.sum(),
                     'change': 100 * (y.sum() / x.sum() - 1), 'lo': lo, 'hi': hi, 'ha': [x.mean(), y.mean()]})
    return rows


out = {}
for target, _ in TARGETS:
    B, A = load_annual(target)
    parts = {'All': (B.sum(0), A.sum(0)), **{LBL[o]: (B[i], A[i]) for i, o in enumerate(ORIGINS)}}
    years = {n: compare(b, a, SINGLE) for n, (b, a) in parts.items()}
    types = {k: {} for k in WINDOWS}
    for n, (b, a) in parts.items():
        for k, r in zip(WINDOWS, compare(b, a, WINDOWS.values())):
            types[k][n] = {**r, 'frac': [r['expected'], r['burned']]}
    out[target.lower()] = {'years': years['All'], 'periods': [types['pre']['All'], types['post']['All']], 'types': types,
                           'type_years': {n: v for n, v in years.items() if n != 'All'}}
    print(target, ' '.join(f"{r['from']}:{r['change']:+.0f}[{r['lo']:+.0f},{r['hi']:+.0f}]" for r in years['All']))
    for k in WINDOWS:
        print(' ', k, {n: f"{r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]" for n, r in types[k].items()})
save_json(out, 'fig6-own-baseline')
