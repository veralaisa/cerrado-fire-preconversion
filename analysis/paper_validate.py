# -*- coding: utf-8 -*-
"""Check the script-45 CSVs against the exports already in data/raw/.

Run before any figure uses them. Exits with 1 if a check fails.
  1 converted area         = area CSVs
  2 fire at t = -1, 0, +1  = nearest-fire CSVs (there the two definitions agree)
  3 fire in every year    >= nearest fire of that year
  4 all fires before/after, 5-year windows and totals = fire-count CSVs
"""
import sys

import numpy as np

from common import MISSING_DATA
from paper_common import (COHORTS, ORIGINS, TARGETS, YEARS, AREA, FIRE, annual_missing,
                          load_annual, load_windows)

miss = annual_missing()
if miss:
    print('MISSING DATA: ' + ', '.join(p.replace('\\', '/').split('/')[-1] for p in miss))
    sys.exit(MISSING_DATA)

bad = 0


def report(name, diff, tol):
    global bad
    n = int((diff > tol).sum())
    bad += n
    print(f"{'OK ' if n == 0 else 'BAD'} {name}: {diff.size} values, largest difference {np.nanmax(diff):.2f} ha, {n} above {tol} ha")


for target, _ in TARGETS:
    B, A = load_annual(target)
    a = AREA[target].pivot(index='origin', columns='y0', values='conv_ha').loc[ORIGINS, COHORTS].to_numpy()
    report(f'{target} converted area', np.abs(A - a), 1)
    f = FIRE[target].assign(year=lambda d: d.y0 + d.t).set_index(['origin', 'y0', 'year']).ha
    near = np.array([[[f.get((o, c, y), 0.0) for y in YEARS] for c in COHORTS] for o in ORIGINS])
    t = YEARS[None, :] - COHORTS[:, None]
    report(f'{target} fire at t = -1, 0, +1', np.abs(B - near)[:, np.abs(t) <= 1], 1.5)
    report(f'{target} below nearest fire', np.clip(near - B, 0, None), 1.5)
    burned, _n = load_windows(target)
    tot = B.sum(0)
    for w, m in {'base': t < -5, 'pre': (t >= -5) & (t < 0), 'year0': t == 0,
                 'post': (t > 0) & (t <= 5), 'late': t > 5}.items():
        report(f'{target} all fires, {w}', np.abs((tot * m).sum(1) - burned[w].to_numpy()), 60)
sys.exit(1 if bad else 0)
