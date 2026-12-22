# -*- coding: utf-8 -*-
"""Table 2 of the New version: conversion and fire in the conversion year (Year0).

Same calculation as the table of n1_transitions.py (which feeds the Current
version and stays as it is), with explicit row names, units, English number
format and the p-value of each trend.

Conversions of 1986 and 2025 are left out: they depend on the first and last
maps of the series (1985 and 2025), where the MapBiomas temporal filters have no
year before or after to compare with, and the converted area jumps.

  proportion burned   total burned in Year0 / total converted, 1987-2024
  trends              least-squares line over the 38 conversion years; the
                      conversion trend is given as % of the mean
"""
import sys

import numpy as np
import pandas as pd
from scipy import stats

from common import MISSING_DATA, save_table
from paper_common import COHORTS, TARGETS, YEARS, annual_missing, load_annual

if annual_missing():
    print('MISSING DATA: data/v3 files of GEE script 45')
    sys.exit(MISSING_DATA)

FIRST, LAST = 1987, 2024
keep = (COHORTS >= FIRST) & (COHORTS <= LAST)
years = COHORTS[keep]

ROWS = ['Total area of conversion events (Mha)',
        'Mean annual conversion (ha ± SD)',
        'Proportion of converted area burned in Year0 (%)*',
        'Trend in the proportion burned (percentage points per year)',
        'Trend in annual conversion (% of the mean per year)']

ptxt = lambda p: 'p < 0.001' if p < 0.001 else f'p = {p:.3f}' if p < 0.01 else f'p = {p:.2f}'
num = lambda v, d: f'{v:+.{d}f}'.replace('-', '−')

out = {'Metric': ROWS}
for target, _ in TARGETS:
    B, A = load_annual(target)
    conv = A.sum(0)[keep]
    fire = B.sum(0)[np.arange(len(COHORTS)), COHORTS - YEARS[0]][keep]      # burned in the conversion year itself
    burn, trend = stats.linregress(years, 100 * fire / conv), stats.linregress(years, conv)
    out[f'Native to {target}'] = [
        f'{conv.sum() / 1e6:.2f}',
        f'{conv.mean():,.0f} ± {conv.std(ddof=1):,.0f}',
        f'{100 * fire.sum() / conv.sum():.2f}',
        f'{num(burn.slope, 3)} ({ptxt(burn.pvalue)})',
        f'{num(100 * trend.slope / conv.mean(), 2)} ({ptxt(trend.pvalue)})']

tbl = pd.DataFrame(out)
save_table(tbl, 'table2-conversion-fire-year0')
print(tbl.to_string(index=False))
