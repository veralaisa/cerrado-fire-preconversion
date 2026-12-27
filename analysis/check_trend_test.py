# -*- coding: utf-8 -*-
"""Check of the trend test of Table S2 and Figures S3 and S4 (not part of run_all.py).

Simulated series of 40 years with autocorrelation 0 to 0.6: share of p < 0.05 without a trend (should be
0.05), with a trend, and share of 95% intervals that contain the true slope (should be 0.95).
"""
import sys

import numpy as np
from scipy import stats

from trends import mann_kendall

N, SIMS = 40, int(sys.argv[1]) if len(sys.argv) > 1 else 500


def hamed_rao(y):
    """The previous test: normal p with the variance of S corrected for autocorrelation (Hamed and Rao 1998)."""
    n, x = len(y), np.arange(len(y))
    s = np.sign(y[None, :] - y[:, None])[np.triu_indices(n, 1)].sum()
    slope, _, lo, hi = stats.theilslopes(y, x)
    r = stats.rankdata(y - slope * x)
    r = r - r.mean()
    k = np.arange(1, n - 1)
    rho = np.array([(r[:-i] * r[i:]).sum() for i in k]) / (r ** 2).sum()
    rho[np.abs(rho) < 1.96 / np.sqrt(n)] = 0
    f = max(1, 1 + 2 / (n * (n - 1) * (n - 2)) * ((n - k) * (n - k - 1) * (n - k - 2) * rho).sum())
    return slope, lo, hi, 2 * stats.norm.sf(abs((s - np.sign(s)) / np.sqrt(n * (n - 1) * (2 * n + 5) / 18 * f)))


rng = np.random.default_rng(1)
print('autocorrelation, slope (SD/year) | Hamed-Rao: p < 0.05, coverage | AR(1) bootstrap: p < 0.05, coverage')
for rho in (0, .2, .4, .6):
    e = rng.standard_normal((SIMS, N + 50))
    for t in range(1, N + 50):
        e[:, t] += rho * e[:, t - 1]
    e = e[:, 50:] * np.sqrt(1 - rho ** 2)
    for b in (0, .04):
        cells = []
        for f in (hamed_rao, lambda y: mann_kendall(y, reps=499)):
            r = np.array([f(y) for y in e + b * np.arange(N)])
            cells.append(f'{(r[:, 3] < .05).mean():.3f}, {((r[:, 1] <= b) & (b <= r[:, 2])).mean():.3f}')
        print(f'{rho:.1f}, {b:.2f} | ' + ' | '.join(cells), flush=True)
