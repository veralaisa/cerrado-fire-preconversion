# -*- coding: utf-8 -*-
"""Supplementary methods, "Length of the period": burned area before conversion with periods of 3 to 15 years.

Generates  data/supplementary-period-length.json, tables/supplementary-period-length.csv
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Supplementary methods (site); the script stops if the values quoted in that text change

  rise   last 3 years before conversion (t = -3 to -1) compared with the earlier years of the
         same period (t = -n to -4), for n = 5, 7, 10 and 15 years. With n = 3 there is no
         earlier year left, so the last 2 years are compared with t = -3.
  drop   the n years after conversion compared with the n years before (figS2_windows.py).

Direct comparison of the periods, with the conversion years that have the n years observed on
both sides (the same of the drop). 95% CI and p: block bootstrap over conversion years; Holm
within each family (all native vegetation; vegetation types).
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, YEARS, annual_missing, load_annual
from trends import holm

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from same_year import DRAWS

LENGTHS = (3, 5, 7, 10, 15)
NAMES = ['All native vegetation', *[LBL[o] for o in ORIGINS]]
num = lambda v: f'{v:+.0f}'.replace('-', '−')
cell = lambda q: f"{num(q['change'])} [{num(q['lo'])}, {num(q['hi'])}]" + ('*' if q.get('significant') else '')


def rise(B, groups, n):
    """Change (%) from the earlier to the last years of the period: draws x (all, 4 types)."""
    late, T, ha = 3 if n > 3 else 2, np.arange(-n, 0), np.zeros((len(DRAWS), len(B), 2))
    for g in groups:
        i, y = g - COHORTS[0], g + T - YEARS[0]
        for k, sel in enumerate([T < -late, T >= -late]):
            ha[:, :, k] += DRAWS[:, [i]] * B[:, i][:, y[sel]].mean(1)
    ha = np.concatenate([ha.sum(1, keepdims=True), ha], 1)
    with np.errstate(divide='ignore', invalid='ignore'):
        return 100 * (ha[:, :, 1] / ha[:, :, 0] - 1)


def est(d):
    b = d[1:][np.isfinite(d[1:])]
    lo, hi = np.percentile(b, [2.5, 97.5])
    return {'change': float(d[0]), 'lo': float(lo), 'hi': float(hi), 'p': float(min(1, 2 * (min((b <= 0).sum(), (b >= 0).sum()) + 1) / (len(b) + 1)))}


rows = []
for target, _ in TARGETS:
    B, _ = load_annual(target)
    for n in LENGTHS:
        own = range(1985 + n, 2026 - n)
        d = rise(B, own, n)
        rows += [{'target': target, 'type': name, 'years': n, 'first': own[0], 'last': own[-1], 'n': len(own), 'rise': est(d[:, k])} for k, name in enumerate(NAMES)]
for fam in (True, False):
    q = [r['rise'] for r in rows if (r['type'] == NAMES[0]) == fam]
    for x, p in zip(q, holm([x['p'] for x in q])):
        x['p_holm'], x['significant'] = float(p), bool(p < .05)
for r in rows:
    r['rise']['text'] = cell(r['rise'])
save_json({'rows': rows}, 'supplementary-period-length')
tab = pd.DataFrame([{'Native vegetation': r['type'], 'Converted to': r['target'], 'Period (years)': r['years'], 'Conversion years': f"{r['first']}–{r['last']} ({r['n']})",
                     'Change before conversion (%) [95% CI]': cell(r['rise'])} for r in rows])
save_table(tab, 'supplementary-period-length')
print(tab.to_string(index=False))
# the text of the Methods page depends on this
sig = {(r['target'], r['years']) for r in rows if r['type'] == NAMES[0] and r['rise']['significant']}
assert sig == {('Pasture', 15), ('Agriculture', 10), ('Agriculture', 15)}, f'review the text: {sig}'
forest = {r['target']: (round(r['rise']['change']), r['rise']['significant']) for r in rows if r['type'] == 'Forest' and r['years'] == 5}
assert forest == {'Pasture': (88, True), 'Agriculture': (227, True)}, f'review the text: {forest}'
