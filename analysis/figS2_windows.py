# -*- coding: utf-8 -*-
"""Figure S2: change in burned area after conversion with windows of 3, 5, 7, 10 and 15 years.

Generates  data/figS2-windows.json, drawn by dashboard/js/explore.js; tables/windows-onset.csv, tables/windows-length.csv
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Section 2.3

Figure S2 draws `windows`; `onset` and `test` are complementary checks of the five-year window.

  onset    change in each period before conversion against a baseline that ends 11 years
           before it (t <= -11), so t = -10 to -6 is not part of the baseline. Corrected
           for the calendar year with areas converted 11 to 20 years later. Conversions
           from 1996 on.
  windows  mean % burned per year in the n years before and after conversion, using only
           the conversion years observed in all of them; not corrected for the calendar year.
  test     does the length of the window change the result? The change with n years minus
           the change with five years, both in the same conversion years (those observed in
           the longer of the two windows), so only the length differs. Two-sided bootstrap p,
           Holm-corrected for the eight comparisons.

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

from did_baseline import did, summary

num = lambda v: f'{v:+.0f}'.replace('-', '−')
cell = lambda c, lo, hi: f'{num(c)} [{num(lo)}, {num(hi)}]'
num1 = lambda v: f'{v:+.1f}'.replace('-', '−')
cell1 = lambda c, lo, hi: f'{num1(c)} [{num1(lo)}, {num1(hi)}]'
PERIODS = [(-10, -6), (-5, -5), (-4, -4), (-3, -3), (-2, -2), (-1, -1)]
onset, windows, test = [], [], []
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
        if n == 5:
            continue
        m = max(n, 5)
        k = (COHORTS - m >= 1985) & (COHORTS + m <= 2025)
        h, idx = ha[k], np.vstack([np.arange(k.sum()), boot_index(k.sum())])
        c = {}
        for q in (n, 5):
            pre, post = (h.loc[:, a:b].mean(axis=1).to_numpy()[idx].sum(1) for a, b in [(-q, -1), (1, q)])
            c[q] = 100 * (post / pre - 1)
        d = c[n] - c[5]
        b = d[1:]
        test.append({'window': n, 'target': target, 'first': int(COHORTS[k][0]), 'last': int(COHORTS[k][-1]), 'n': int(k.sum()), 'change_n': num(c[n][0]), 'change_5': num(c[5][0]),
                     'diff': cell1(d[0], *ci(b)), 'p': min(1, 2 * (min((b <= 0).sum(), (b >= 0).sum()) + 1) / (len(b) + 1))})
order, run = np.argsort([r['p'] for r in test]), 0
for i, j in enumerate(order):                                     # Holm
    run = max(run, min(1, test[j]['p'] * (len(test) - i)))
    test[j]['p_holm'], test[j]['significant'] = run, bool(run < 0.05)
for r in windows:                                                 # the test goes in the table of windows
    q = next((q for q in test if (q['window'], q['target']) == (r['window'], r['target'])), None)
    r.update(diff=q['diff'] if q else '–', p_holm=q['p_holm'] if q else None, significant=bool(q and q['significant']))
got = [(r['window'], r['target']) for r in test if r['significant']]
assert got == [(15, 'Pasture')], f'review the text of the Methods page: {got}'
save_json({'onset': onset, 'windows': windows, 'test': test}, 'figS2-windows')
print(pd.DataFrame(test).to_string(index=False))
save_table(pd.DataFrame([{'Native vegetation type': r['type'], 'Converted to': r['target'], **{(f'{a} to {b}' if a != b else f'{a}'): c['text'] for (a, b), c in zip(PERIODS, r['cells'])}} for r in onset]), 'windows-onset')
save_table(pd.DataFrame(windows), 'windows-length')
print(pd.DataFrame(windows).to_string(index=False))
