# -*- coding: utf-8 -*-
"""Figures 5, 6, S3, S4 and S7 with a year-corrected baseline of the same areas
(difference in differences, in ratio form).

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
Same output format as n2g.
"""
import sys

import numpy as np

from common import MISSING_DATA, save_json
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, YEARS, annual_missing, load_annual

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from same_year import DRAWS, T

SINGLE = [(t, t) for t in range(-10, 11)]
WINDOWS = {'pre': (-5, -1), 'pre3': (-3, -1), 'post': (1, 5)}


def did(B, A, windows, near=6, far=15, first=1991, draws=DRAWS):
    """Observed, expected, exposed area and group-years: window x 4 x type x draw."""
    n, ny, no = len(COHORTS), len(YEARS), len(B)
    comp = ((-T >= near) & (-T <= far)).astype(float)                    # comparison area c in year y
    past = (T <= -6).astype(float)                                       # own past of g
    past /= np.maximum(past.sum(1, keepdims=True), 1)
    K = np.einsum('ocy,gy->ocg', B, past)                                # mean fire of c in the past years of g
    own = np.einsum('ogg->og', K)
    num = np.einsum('cy,ocy->coy', comp, B).reshape(n, -1)
    den = np.einsum('cy,ocg->cogy', comp, K).reshape(n, -1)
    self_num, self_den = np.einsum('gy,ogy->ogy', comp, B), np.einsum('gy,og->ogy', comp, own)
    use = (COHORTS >= first)[:, None]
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


if __name__ == '__main__':
    names = {'All': slice(None), **{LBL[o]: slice(i, i + 1) for i, o in enumerate(ORIGINS)}}
    out = {}
    for target, _ in TARGETS:
        B, A = load_annual(target)
        S = did(B, A, SINGLE + list(WINDOWS.values()))
        years, types = {}, {k: {} for k in WINDOWS}
        for name, sel in names.items():
            R = summary(S, sel)
            years[name] = [{'from': t, 'to': t, **r} for (t, _), r in zip(SINGLE, R)]
            for (k, (a, b)), r in zip(WINDOWS.items(), R[len(SINGLE):]):
                types[k][name] = {'from': a, 'to': b, **r, 'frac': [r['expected'], r['burned']]}
        out[target.lower()] = {'years': years['All'], 'periods': [types['pre']['All'], types['post']['All']], 'types': types,
                               'type_years': {k: v for k, v in years.items() if k != 'All'}}
        print(target, ' '.join(f"{r['from']}:{r['change']:+.0f}[{r['lo']:+.0f},{r['hi']:+.0f}]" for r in years['All']))
        for k in WINDOWS:
            print(' ', k, {n: f"{r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]" for n, r in types[k].items()})
    save_json(out, 'fig6-did-baseline')
