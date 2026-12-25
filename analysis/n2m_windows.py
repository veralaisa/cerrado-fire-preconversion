# -*- coding: utf-8 -*-
"""Why five years: when fire starts to increase, and what other window lengths would give.

  onset    change in each period before conversion against a baseline that ends 11 years
           before it (t <= -11), so t = -10 to -6 is not part of the baseline. Corrected
           for the calendar year with areas converted 11 to 20 years later. Conversions
           from 1996 on.
  windows  mean % burned per year in the n years before and after conversion, using only
           the conversion years observed in all of them; not corrected for the calendar year.

95% CI: block bootstrap over conversion years.
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from n2i_did_baseline import did, summary

num = lambda v: f'{v:+.0f}'.replace('-', '−')
cell = lambda c, lo, hi: f'{num(c)} [{num(lo)}, {num(hi)}]'
PERIODS = [(-10, -6), (-5, -5), (-4, -4), (-3, -3), (-2, -2), (-1, -1)]
onset, windows = [], []
for target, _ in TARGETS:
    B, A = load_annual(target)
    S = did(B, A, PERIODS, near=11, far=20, first=1996, past_end=-11)
    for name, sel in [('All native vegetation', slice(None)), *[(LBL[o], slice(i, i + 1)) for i, o in enumerate(ORIGINS)]]:
        onset.append({'type': name, 'target': target, 'cells': [{'text': cell(r['change'], r['lo'], r['hi']), 'up': bool(r['lo'] > 0)} for r in summary(S, sel)]})
    ha, area = relative(B.sum(0)), A.sum(0)
    for n in (3, 5, 7, 10, 15):
        k = (COHORTS - n >= 1985) & (COHORTS + n <= 2025)
        h, w = ha[k], area[k]
        assert not h.loc[:, -n:n].isna().any().any()
        idx = np.vstack([np.arange(k.sum()), boot_index(k.sum())])
        pre, post = (h.loc[:, a:b].mean(axis=1).to_numpy()[idx].sum(1) for a, b in [(-n, -1), (1, n)])
        d = 100 * (post / pre - 1)
        windows.append({'window': n, 'target': target, 'first': int(COHORTS[k][0]), 'last': int(COHORTS[k][-1]), 'n': int(k.sum()),
                        'share': float(100 * w.sum() / area.sum()), 'change': cell(d[0], *ci(d[1:]))})
save_json({'onset': onset, 'windows': windows}, 'window-choice')
save_table(pd.DataFrame([{'Native vegetation type': r['type'], 'Converted to': r['target'], **{(f'{a} to {b}' if a != b else f'{a}'): c['text'] for (a, b), c in zip(PERIODS, r['cells'])}} for r in onset]), 'tableWIN-onset')
save_table(pd.DataFrame(windows), 'tableWIN-windows')
print(pd.read_csv('../build/tables/tableWIN-onset.csv').to_string(index=False))
print(pd.DataFrame(windows).to_string(index=False))
