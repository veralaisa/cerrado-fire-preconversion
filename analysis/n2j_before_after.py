# -*- coding: utf-8 -*-
"""Figures 6 and S4, option without a baseline: 5 years before x 5 years after conversion.

  rate    hectares burned per year / hectares converted (% per year), every fire counted
  change  100 x (rate after / rate before - 1)

Only conversions of 1990-2020, observed in all the years from t = -5 to t = +5, so the
two windows have the same length and the same areas. The conversion year (t = 0) is in
neither window. 95% CI: block bootstrap over conversion years.

Nothing here says whether fire was already rising before conversion (that needs a
baseline), and differences between calendar years are not removed.
"""
import sys

import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

KEEP = (COHORTS >= 1990) & (COHORTS <= 2020)
IDX = boot_index(KEEP.sum())


def compare(b, a):
    ha, area = relative(b)[KEEP], a[KEEP]
    assert not ha.loc[:, -5:5].isna().any().any()

    def rate(first, last):
        y = ha.loc[:, first:last].mean(axis=1).to_numpy()
        return 100 * y.sum() / area.sum(), 100 * y[IDX].sum(1) / area[IDX].sum(1)

    def row(first, last):
        p, d = rate(first, last)
        lo, hi = ci(d)
        return {'from': first, 'to': last, 'rate': p, 'lo': lo, 'hi': hi}

    (p0, d0), (p1, d1) = rate(-5, -1), rate(1, 5)
    lo, hi = ci(100 * (d1 / d0 - 1))
    return {'pre': row(-5, -1), 'post': row(1, 5), 'years': [row(t, t) for t in range(-5, 6)],
            'change': {'change': 100 * (p1 / p0 - 1), 'lo': lo, 'hi': hi}}


num = lambda v: f'{v:+.0f}'.replace('-', '−')
out, table = {}, []
for target, _ in TARGETS:
    B, A = load_annual(target)
    parts = {'All': (B.sum(0), A.sum(0)), **{LBL[o]: (B[i], A[i]) for i, o in enumerate(ORIGINS)}}
    out[target.lower()] = {n: compare(b, a) for n, (b, a) in parts.items()}
    for n, r in out[target.lower()].items():
        rng = lambda q: f"{q['rate']:.2f} [{q['lo']:.2f}, {q['hi']:.2f}]"
        c = r['change']
        table.append({'Native vegetation type': 'All native vegetation' if n == 'All' else n, 'Converted to': target,
                      '5 years before (% of area per year)': rng(r['pre']), '5 years after (% of area per year)': rng(r['post']),
                      'Change, after vs before [95% CI] (%)': f"{num(c['change'])} [{num(c['lo'])}, {num(c['hi'])}]"})
save_json(out, 'fig6-before-after')
save_table(pd.DataFrame(table), 'tableBA-before-after')
print(pd.DataFrame(table).to_string(index=False))
