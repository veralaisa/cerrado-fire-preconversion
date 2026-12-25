# -*- coding: utf-8 -*-
"""Figures 5, 6, S3 and S4 with a year-corrected baseline of the same areas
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
Same output format as n2g. Main baseline of the dashboard; n2g and n2h are the
sensitivity tests, compared in tableDID-three-baselines.
"""
import sys

import json
import os

import numpy as np
import pandas as pd

from common import DATA, MISSING_DATA, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, YEARS, annual_missing, load_annual

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from same_year import DRAWS, T

SINGLE = [(t, t) for t in range(-10, 11)]
PERIODS = [(-15, -11), (-10, -6), (-5, -1), (0, 0), (1, 5), (6, 10), (11, 15)]
WINDOWS = {'pre': (-5, -1), 'pre3': (-3, -1), 'post': (1, 5)}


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


if __name__ == '__main__':
    names = {'All': slice(None), **{LBL[o]: slice(i, i + 1) for i, o in enumerate(ORIGINS)}}
    num = lambda v: f'{v:+.0f}'.replace('-', '−')
    chg = lambda r: f"{num(r['change'])} [{num(r['lo'])}, {num(r['hi'])}]"
    out, table, table6 = {}, [], []
    for target, _ in TARGETS:
        B, A = load_annual(target)
        S = did(B, A, SINGLE + list(WINDOWS.values()) + PERIODS)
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
        for (a, b), r in zip(PERIODS, summary(S, slice(None))[-len(PERIODS):]):
            table.append({'Converted to': target, 'Years relative to conversion': '0' if a == 0 else f'{a} to {b}'.replace('-', '−'),
                          'Burned (% of area per year)': f"{r['burned']:.2f}", 'Baseline (% of area per year)': f"{r['expected']:.2f}", 'Change [95% CI] (%)': chg(r)})
        for name in names:
            table6.append({'Native vegetation type': 'All native vegetation' if name == 'All' else name, 'Converted to': target,
                           **{h: f"{types[k][name]['expected']:.2f} → {types[k][name]['burned']:.2f}; {chg(types[k][name])}" for k, h in
                              [('pre', '5 years before (t = −5 to −1)'), ('pre3', '3 years before (t = −3 to −1)'), ('post', '5 years after (t = 1 to 5)')]}})
    save_json(out, 'fig6-did-baseline')
    save_table(pd.DataFrame(table), 'tableDID-periods')
    save_table(pd.DataFrame(table6), 'tableDID-by-type')
    # sensitivity: the same change with the three baselines (n2g and n2h run before this script)
    base = {'year-corrected': out}
    for label, f in [('same calendar year', 'fig4-same-year'), ('same areas, not corrected', 'fig6-own-baseline')]:
        with open(os.path.join(DATA, f + '.json'), encoding='utf-8') as fh:
            base[label] = json.load(fh)
    save_table(pd.DataFrame([{'Native vegetation type': 'All native vegetation' if name == 'All' else name, 'Converted to': target,
                              **{f'{h}: {label}': chg(d[target.lower()]['types'][k][name]) for k, h in [('pre', '5 years before'), ('pre3', '3 years before')] for label, d in base.items()}}
                             for target, _ in TARGETS for name in names]), 'tableDID-three-baselines')
