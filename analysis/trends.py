# -*- coding: utf-8 -*-
"""Trend test shared by Table 2 (n1b_table2.py) and Figure S1 (n6_tests.py)."""
import numpy as np
from scipy import stats


def holm(ps):
    ps = np.asarray(ps, float)
    o = np.argsort(ps)
    out = np.empty(len(ps))
    out[o] = np.minimum(1, np.maximum.accumulate(ps[o] * (len(ps) - np.arange(len(ps)))))
    return out


def mann_kendall(y):
    """Two-sided p with the variance corrected for autocorrelation (Hamed & Rao 1998), and Sen's slope."""
    y = np.asarray(y, float)
    n, x = len(y), np.arange(len(y))
    s = np.sign(y[None, :] - y[:, None])[np.triu_indices(n, 1)].sum()
    slope, _, lo, hi = stats.theilslopes(y, x)
    r = stats.rankdata(y - slope * x)
    r = r - r.mean()
    k = np.arange(1, n - 1)
    rho = np.array([(r[:-i] * r[i:]).sum() for i in k]) / (r ** 2).sum()
    rho[np.abs(rho) < 1.96 / np.sqrt(n)] = 0
    f = max(1, 1 + 2 / (n * (n - 1) * (n - 2)) * ((n - k) * (n - k - 1) * (n - k - 2) * rho).sum())   # never below the usual variance
    z = (s - np.sign(s)) / np.sqrt(n * (n - 1) * (2 * n + 5) / 18 * f)
    return slope, lo, hi, 2 * stats.norm.sf(abs(z))
