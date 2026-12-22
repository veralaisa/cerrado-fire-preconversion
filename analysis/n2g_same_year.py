# -*- coding: utf-8 -*-
"""Figure 6 and Figures S3-S4 of the New version: fire against a same-year baseline.

Every fire counted (GEE script 45), all conversions of 1986-2025.

  burned    % of the converted area that burned per year
  expected  the same measure, in the same calendar year, for land of the same
            native vegetation type and same destination that was still 6 to 15
            years away from its own conversion (the baseline)
  change    100 x (burned / expected - 1)

Comparing inside each calendar year removes the effect of years with more or
less fire in the whole biome (e.g. 1985-1988), which otherwise enters the
baseline of the older conversions only. Years with no baseline land (after
2019) are left out of both sides. For t = -15 to -6 the land is part of its own
baseline, so the change is close to zero by construction.

95% CI: block bootstrap over conversion years (paper_common.py), with the
baseline recomputed in every draw.
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import LBL, ORIGINS, TARGETS, annual_missing, load_annual

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from same_year import sums

SINGLE = [(t, t) for t in range(-10, 11)]
WINDOWS = {'pre': (-5, -1), 'pre3': (-3, -1), 'post': (1, 5)}      # Figure S4
PERIODS = [(-15, -11), (-10, -6), (-5, -1), (0, 0), (1, 5), (6, 10), (11, 15)]


def rows_of(S, windows):
    change = 100 * (S[:, 0] / S[:, 1] - 1)
    lo, hi = np.percentile(change[:, 1:], [2.5, 97.5], axis=1)
    return [{'from': a, 'to': b, 'burned': 100 * S[i, 0, 0] / S[i, 2, 0], 'expected': 100 * S[i, 1, 0] / S[i, 2, 0],
             'change': change[i, 0], 'lo': lo[i], 'hi': hi[i]} for i, (a, b) in enumerate(windows)]


def by_type(B, A):
    """Figure S4 and Table: each window for all native vegetation and for each type, in % and in ha per year."""
    res = {k: {} for k in WINDOWS}
    for name, sel in [('All', slice(None))] + [(LBL[o], slice(i, i + 1)) for i, o in enumerate(ORIGINS)]:
        S = sums(B[sel], A[sel], list(WINDOWS.values()))
        ch = 100 * (S[:, 0] / S[:, 1] - 1)
        lo, hi = np.percentile(ch[:, 1:], [2.5, 97.5], axis=1)
        for i, k in enumerate(WINDOWS):
            res[k][name] = {'frac': [100 * S[i, j, 0] / S[i, 2, 0] for j in (1, 0)],      # baseline, observed
                            'ha': [S[i, j, 0] / S[i, 3, 0] for j in (1, 0)],
                            'change': ch[i, 0], 'lo': lo[i], 'hi': hi[i]}
    return res


out, table, table6 = {}, [], []
for target, _ in TARGETS:
    B, A = load_annual(target)
    S = sums(B, A, SINGLE + PERIODS)
    rows = rows_of(S, SINGLE + PERIODS)
    # Figure S3: the same bars for each native vegetation type
    type_years = {LBL[o]: rows_of(sums(B[i:i + 1], A[i:i + 1], SINGLE), SINGLE) for i, o in enumerate(ORIGINS)}
    out[target.lower()] = {'years': rows[:len(SINGLE)], 'periods': rows[len(SINGLE):], 'types': by_type(B, A), 'type_years': type_years}
    f = lambda q: f"{q['frac'][0]:.2f} → {q['frac'][1]:.2f}; {q['change']:+.0f} [{q['lo']:+.0f}, {q['hi']:+.0f}]".replace('-', '−')
    for name in ['All'] + [LBL[o] for o in ORIGINS]:
        table6.append({'Native vegetation type': 'All native vegetation' if name == 'All' else name, 'Converted to': target,
                       **{h: f(out[target.lower()]['types'][k][name]) for k, h in
                          [('pre', '5 years before (t = −5 to −1)'), ('pre3', '3 years before (t = −3 to −1)'), ('post', '5 years after (t = 1 to 5)')]}})
    for r in rows[len(SINGLE):]:
        table.append({'Converted to': target,
                      'Years relative to conversion': '0' if r['from'] == 0 else f"{r['from']} to {r['to']}".replace('-', '−'),
                      'Burned (% of area per year)': f"{r['burned']:.2f}",
                      'Same-year baseline (% of area per year)': f"{r['expected']:.2f}",
                      'Change [95% CI] (%)': f"{r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]".replace('-', '−')})
save_json(out, 'fig4-same-year')
tbl = pd.DataFrame(table)
save_table(tbl, 'tableSY-same-year-baseline')
print(tbl.to_string(index=False))
tbl6 = pd.DataFrame(table6)
save_table(tbl6, 'tableSY6-same-year-by-type')
print(tbl6.to_string(index=False))
for k, v in out.items():
    print(k, ' '.join(f"{r['from']}:{r['change']:+.0f}[{r['lo']:+.0f},{r['hi']:+.0f}]" for r in v['years']))
