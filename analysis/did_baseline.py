# -*- coding: utf-8 -*-
"""Baseline of the same areas corrected for the calendar year (difference in differences, in ratio form).

Module imported by figS2_windows.py (`onset`); it writes nothing.

For the areas of type o converted in year g, and calendar year y = g + t:

  own past    mean hectares burned per year in t <= -6 (all observed years)
  correction  areas of the same type and destination converted 6 to 15 years after y:
              their fire in y / their mean fire in the calendar years of the own past
  baseline    own past x correction
  change      100 x (observed / baseline - 1), hectares summed over types, conversion
              years and calendar years

The correction removes what changed in the whole native vegetation between the two
periods (years with more or less fire, long-term trend); the own past removes fixed
differences between areas. Areas are never their own comparison, so t = -10 to -6 is
a check: it should stay close to zero. Conversions from 1991 on; calendar years up to
2019, the last with comparison areas. 95% CI: block bootstrap over conversion years.
"""
import numpy as np

from paper_common import COHORTS, YEARS
from same_year import DRAWS, T


def did(B, A, windows, near=6, far=15, first=1991, draws=DRAWS, groups=None, past_end=-6):
    """Observed, expected, exposed area and group-years: window x 4 x type x draw."""
    n, ny, no = len(COHORTS), len(YEARS), len(B)
    comp = ((-T >= near) & (-T <= far)).astype(float)                    # comparison area c in year y
    past = (T <= past_end).astype(float)                                       # own past of g
    past /= np.maximum(past.sum(1, keepdims=True), 1)
    K = np.einsum('ocy,gy->ocg', B, past)                                # mean fire of c in the past years of g
    own = np.einsum('ogg->og', K)
    num = np.einsum('cy,ocy->coy', comp, B).reshape(n, -1)
    den = np.einsum('cy,ocg->cogy', comp, K).reshape(n, -1)
    self_num, self_den = np.einsum('gy,ogy->ogy', comp, B), np.einsum('gy,og->ogy', comp, own)
    use = ((COHORTS >= first) & (True if groups is None else np.isin(COHORTS, groups)))[:, None]   # groups: areas analysed
    out = []
    for m in np.array_split(draws, 16):
        w = m[:, None, :, None]
        N = (m @ num).reshape(-1, no, 1, ny) - w * self_num              # the areas are not their own comparison
        D = (m @ den).reshape(-1, no, n, ny) - w * self_den
        ok = (D > 1e-6) & use
        exp = np.divide(own[:, :, None] * N, D, out=np.zeros_like(D), where=ok)
        rows = []
        for a, b in windows:
            k = w * ok * ((T >= a) & (T <= b))
            rows.append([(k * B).sum((2, 3)).T, (k * exp).sum((2, 3)).T, (k * A[:, :, None]).sum((2, 3)).T,
                         np.broadcast_to((w * ok.any(1, keepdims=True) * ((T >= a) & (T <= b))).sum((2, 3)), (len(m), no)).T])
        out.append(np.array(rows))
    return np.concatenate(out, axis=3)


def summary(S, sel):
    """Rows of all windows for the types in sel."""
    s = S[:, :, sel].sum(2)
    with np.errstate(divide='ignore', invalid='ignore'):  # draws without comparison areas
        ch = 100 * (s[:, 0] / s[:, 1] - 1)
    ch[~np.isfinite(ch)] = np.nan
    lo, hi = np.nanpercentile(ch[:, 1:], [2.5, 97.5], axis=1)
    gy = S[:, 3, 0, 0]
    return [{'burned': 100 * s[i, 0, 0] / s[i, 2, 0], 'expected': 100 * s[i, 1, 0] / s[i, 2, 0], 'change': ch[i, 0], 'lo': lo[i], 'hi': hi[i],
             'ha': [s[i, 1, 0] / gy[i], s[i, 0, 0] / gy[i]]} for i in range(len(s))]
