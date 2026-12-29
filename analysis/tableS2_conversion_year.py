# -*- coding: utf-8 -*-
"""Table S2: native vegetation conversion and fire in the conversion year (t = 0), 1986-2025.

Generates  tables/table-S2-conversion-year.csv
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Sections 2.3 and 3.1

  proportion burned   total burned in the conversion year / total converted, 1986-2025
  trends              Sen's slope over the 40 conversion years, with the Mann-Kendall
                      statistic with AR(1) bootstrap (trends.py); p corrected for the six tests (Holm).
                      Areas are given as % of the 40-year mean
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_table
from paper_common import COHORTS, TARGETS, YEARS, annual_missing, load_annual
from trends import holm, mann_kendall

if annual_missing():
    print('MISSING DATA: data/v3 files of GEE script 45')
    sys.exit(MISSING_DATA)

ROWS = ['Total converted area (Mha)',                                     # rows, names and order of the manuscript
        'Mean annual conversion (ha ± SD)',
        'Total area burned in the conversion year (Mha)',
        'Percentage of the converted area burned in the conversion year (%)*',
        'Trend in the percentage burned (percentage points per year)',
        'Trend in annual conversion (% of the mean per year)',
        'Trend in area burned in the conversion year (% of the mean per year)']

ptxt = lambda p: 'p < 0.001' if p < 0.001 else f'p = {p:.3f}' if p < 0.1 else f'p = {p:.2f}'
num = lambda v: f'{v:+.2f}'.replace('-', '−')

out, trends = {}, []
for target, _ in TARGETS:
    B, A = load_annual(target)
    conv = A.sum(0)
    fire = B.sum(0)[np.arange(len(COHORTS)), COHORTS - YEARS[0]]      # burned in the conversion year itself
    trends += [mann_kendall(v) for v in (100 * fire / conv, 100 * conv / conv.mean(), 100 * fire / fire.mean())]
    out[f'Native to {target}'] = [f'{conv.sum() / 1e6:.2f}', f'{conv.mean():,.0f} ± {conv.std(ddof=1):,.0f}',
                                             f'{fire.sum() / 1e6:.2f}', f'{100 * fire.sum() / conv.sum():.2f}']
adj = holm([t[3] for t in trends])
text = [f'{num(e)} ({ptxt(p)})' for (e, *_), p in zip(trends, adj)]
tbl = pd.DataFrame({'Metric': ROWS, **{k: v + text[3 * i:3 * i + 3] for i, (k, v) in enumerate(out.items())}})
save_table(tbl, 'table-S2-conversion-year')
print(tbl.to_string(index=False))
