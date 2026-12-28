# -*- coding: utf-8 -*-
"""Figure 4 (fire trajectories) and Figure 5 (trajectories by native vegetation type).

Generates  data/fig4-fig5-trajectories.json, drawn by dashboard/js/explore.js
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Sections 2.3 and 3.2

Percentage of the converted area that burned in each year relative to conversion (t): hectares burned
in that year / hectares converted, over the conversion years of 1990-2020 observed at t. A pixel counts
in every year it burned. Years outside 1985-2025 are absent, never zero. The 95% CI (block bootstrap over
conversion years) is given where at least 10 conversion years are observed.
"""
import sys
import warnings

import numpy as np

from common import MISSING_DATA, save_json
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative

miss = annual_missing()
if miss:
    print('MISSING DATA: ' + ', '.join('data/v3/' + p.replace('\\', '/').split('/')[-1] for p in miss))
    sys.exit(MISSING_DATA)
warnings.filterwarnings('ignore', message='All-NaN slice')

MIN_GROUPS = 10
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)      # observed in every year from t = -5 to +5


def curve(ha, area):
    """Mean of the observed groups in each relative year, with its 95% CI."""
    H, seen = ha.fillna(0).to_numpy(), ha.notna().to_numpy().astype(float)
    D = seen * np.asarray(area, float)[:, None]
    idx = boot_index(len(H))
    with np.errstate(invalid='ignore', divide='ignore'):
        point = 100 * H.sum(0) / D.sum(0)
        lo, hi = ci(100 * H[idx].sum(1) / D[idx].sum(1))
    n = seen.sum(0)
    few = n < MIN_GROUPS
    return point, np.where(few, np.nan, lo), np.where(few, np.nan, hi), n > 0


out = {}
for target, _ in TARGETS:
    B, A = load_annual(target)
    out[target.lower()] = {}
    for key, b, a in [('All', B.sum(0), A.sum(0))] + [(LBL[o], B[i], A[i]) for i, o in enumerate(ORIGINS)]:
        ha = relative(b)
        t = ha.columns.to_numpy()
        p, lo, hi, drawn = curve(ha[FIXED], a[FIXED])
        s = {}
        for half, m in [('pre', drawn & (t <= 0)), ('post', drawn & (t >= 0))]:      # t = 0 closes both halves
            s.update({f't_{half}': t[m], f'{half}_m': p[m], f'{half}_lo': lo[m], f'{half}_hi': hi[m]})
        out[target.lower()][key] = s
save_json(out, 'fig4-fig5-trajectories')
