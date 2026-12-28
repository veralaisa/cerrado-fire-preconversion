# -*- coding: utf-8 -*-
"""Trend test (Mann-Kendall with an AR(1) sieve bootstrap) and Holm correction.

Module imported by the scripts of Tables S2, S3 and S4 and of Figures 7 and S2; it writes nothing.
"""
import numpy as np
from scipy import stats


def holm(ps):
    ps = np.asarray(ps, float)
    o = np.argsort(ps)
    out = np.empty(len(ps))
    out[o] = np.minimum(1, np.maximum.accumulate(ps[o] * (len(ps) - np.arange(len(ps)))))
    return out


def _pairs(n):
    i, j = np.triu_indices(n, 1)
    return i, j, j - i


def mann_kendall(y, reps=9999, seed=42):
    """Sen's slope with 95% CI and two-sided p of the Mann-Kendall S, both from an AR(1) sieve bootstrap.

    The residuals around Sen's line give the lag-1 autocorrelation (corrected for its small-sample bias,
    never below zero) and the innovations, which are resampled to build trend-free series with the same
    autocorrelation. p: share of these series with |S| at least as large as observed (Noguchi et al. 2011).
    No normal approximation is used. With 40 years, the Hamed-Rao variance correction used before rejects a
    true null hypothesis in 15-20% of the series when the autocorrelation is 0.4-0.6, and the usual interval
    of Sen's slope ignores the autocorrelation (checked in check_trend_test.py).
    """
    y = np.asarray(y, float)
    n = len(y)
    i, j, d = _pairs(n)
    sen = lambda Y: np.median((Y[:, j] - Y[:, i]) / d, axis=1)
    mk_s = lambda Y: np.abs(np.sign(Y[:, j] - Y[:, i]).sum(1))
    slope = sen(y[None])[0]
    e = y - slope * np.arange(n)
    e = e - e.mean()
    rho = np.clip(((e[1:] * e[:-1]).sum() / (e ** 2).sum() * n + 2) / (n - 4), 0, .95)
    u = e[1:] - rho * e[:-1]
    u = (u - u.mean()) * np.sqrt(n / (n - 2))
    z = np.random.default_rng(seed).choice(u, (reps, n + 50))
    for k in range(1, n + 50):
        z[:, k] += rho * z[:, k - 1]
    z = z[:, 50:]
    p = (1 + (mk_s(z) >= mk_s(y[None])[0]).sum()) / (reps + 1)
    lo, hi = slope - np.percentile(sen(z), [97.5, 2.5])
    return slope, lo, hi, p
