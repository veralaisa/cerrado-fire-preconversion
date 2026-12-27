# -*- coding: utf-8 -*-
"""Table S2 of the New version: conversion and fire in the conversion year (t = 0).

Same numbers as the table of n1_transitions.py (which feeds the Current version
and stays as it is), with explicit row names, units, English number format and
the trends of the series drawn in Figure 3.

  proportion burned   total burned in the conversion year / total converted, 1986-2025
  trends              Sen's slope [95% CI] over the 40 conversion years, with the Mann-Kendall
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

ROWS = ['Total converted area (Mha)',
        'Mean annual converted area (ha ± SD)',
        'Total area burned in the conversion year (Mha)',
        'Percentage of the converted area burned in the conversion year (%)',
        'Trend in converted area (% of the mean per year)',
        'Trend in area burned in the conversion year (% of the mean per year)',
        'Trend in the percentage burned (percentage points per year)']

ptxt = lambda p: 'p < 0.001' if p < 0.001 else f'p = {p:.3f}' if p < 0.1 else f'p = {p:.2f}'
num = lambda v: f'{v:+.2f}'.replace('-', '−')

out, trends = {}, []
for target, _ in TARGETS:
    B, A = load_annual(target)
    conv = A.sum(0)
    fire = B.sum(0)[np.arange(len(COHORTS)), COHORTS - YEARS[0]]      # burned in the conversion year itself
    trends += [mann_kendall(v) for v in (100 * conv / conv.mean(), 100 * fire / fire.mean(), 100 * fire / conv)]
    out[f'Converted to {target.lower()}'] = [f'{conv.sum() / 1e6:.2f}', f'{conv.mean():,.0f} ± {conv.std(ddof=1):,.0f}',
                                             f'{fire.sum() / 1e6:.2f}', f'{100 * fire.sum() / conv.sum():.2f}']
adj = holm([t[3] for t in trends])
text = [f"{num(e)} [{num(lo)}, {num(hi)}]; {ptxt(p)}{'*' if p < .05 else ''}" for (e, lo, hi, _), p in zip(trends, adj)]
tbl = pd.DataFrame({'Metric': ROWS, **{k: v + text[3 * i:3 * i + 3] for i, (k, v) in enumerate(out.items())}})
save_table(tbl, 'table2-conversion-fire-year0')
print(tbl.to_string(index=False))
