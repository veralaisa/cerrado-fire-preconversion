# -*- coding: utf-8 -*-
"""Figures 6 and S4, option focused on the years close to conversion (t = -5 to +5).

  event study           fire in each year relative to a reference close to conversion
                        (mean of t = -5 and -4)
  segmented regression  yearly change before conversion, drop at conversion and yearly
                        change after it; the conversion year (t = 0) is left out

Both are the same Poisson regression of burned hectares, with one intercept per group
(vegetation type x conversion year), so each area is compared only with itself:

  log E[burned(o, g, t)] = a(o, g) + log[control(o, g, t)] + f(t)

control = proportion burned in the same calendar year in areas of the same type and
destination converted 11 to 20 years after g, which are still at least 6 years from
their own conversion. It removes differences between calendar years. Every area here is
eventually converted, so without these areas the calendar year and the relative year
could not be separated, and a trend before conversion could not be estimated.

Conversions of 1990-2012: the whole window is observed and there are at least four
later conversion years to compare with. 95% CI and p: block bootstrap over conversion
years (the unit of analysis), with the control recalculated in each draw. The Poisson
model only sets the shape of the mean; its own standard errors, which assume independent
hectares, are not used.

Placebo: the same model with a false conversion 11 years before the real one, using only
years at least 6 years before conversion. It should find nothing.
"""
import sys

import numpy as np
import pandas as pd

from common import MISSING_DATA, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, YEARS, annual_missing, load_annual
from same_year import DRAWS

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

T = np.arange(-5, 6)
NAMES = ['All', *[LBL[o] for o in ORIGINS]]


def panel(B, A, groups, shift=0, near=11, far=20):
    """burned (o, g, t) and control rate (draw, o, g, t); shift = 11 for the placebo."""
    y = np.array([[g - shift + t - YEARS[0] for t in T] for g in groups])                    # calendar year, g x t
    gi = np.array(groups) - COHORTS[0]
    burned = np.stack([B[:, i][:, yy] for i, yy in zip(gi, y)], 1)
    control = []
    for g, yy in zip(groups, y):
        c = ((COHORTS - (g - shift) >= near) & (COHORTS - (g - shift) <= far) & (COHORTS != g)).astype(float)
        w = DRAWS * c
        num, den = np.einsum('dc,oct->dot', w, B[:, :, yy]), np.einsum('dc,oc->do', w, A)
        control.append(np.divide(num, den[:, :, None], out=np.zeros_like(num), where=den[:, :, None] > 0))
    return burned, np.stack(control, 2), DRAWS[:, gi]


def poisson(y, off, w, X, steps=150):
    """Poisson with one intercept per group (concentrated out): draws x coefficients.

    y: group x t; off: draw x group x t; w: draw x group; X: t x k.
    """
    ok = (off > 0).all(2) & (y.sum(1) > 0)
    W, b = w * ok * y.sum(1), np.zeros((len(w), X.shape[1]))
    empty = W.sum(1) == 0                                                   # draws without comparison areas
    W[empty] = 1
    share = y / np.maximum(y.sum(1, keepdims=True), 1e-9)
    for n in range(steps):
        m = off * np.exp(b @ X.T)[:, None, :]
        p = m / np.maximum(m.sum(2, keepdims=True), 1e-300)
        xb = p @ X
        grad = np.einsum('dg,dgt,tk->dk', W, share - p, X, optimize=True)
        H = 1e-9 * W.sum(1)[:, None, None] * np.eye(X.shape[1]) + np.einsum('dgt,tk,tl->dkl', W[:, :, None] * p, X, X, optimize=True) - np.einsum('dg,dgk,dgl->dkl', W, xb, xb, optimize=True)
        step = np.linalg.solve(H, grad[:, :, None])[:, :, 0]
        b += np.clip(step, -1, 1) * (1 if n < 12 else .4)                   # damped when plain Newton oscillates
        if np.abs(step[~empty]).max() < 1e-8:
            break
    b[empty | (np.abs(step).max(1) > 1e-6)] = np.nan
    assert np.isfinite(b[0]).all() and np.isnan(b[:, 0]).mean() < .01, np.isnan(b[:, 0]).mean()
    return b


def est(d):
    """Estimate, 95% CI and two-sided p of log ratios, as % change."""
    x = d[1:][np.isfinite(d[1:])]
    lo, hi = np.percentile(x, [2.5, 97.5])
    p = min(1, 2 * (min((x <= 0).sum(), (x >= 0).sum()) + 1) / (len(x) + 1))
    return dict(zip(['change', 'lo', 'hi'], 100 * np.expm1([d[0], lo, hi]).astype(float)), p=p)


def fit(burned, control, w, sel, ref=(-5, -4)):
    y = burned[sel].reshape(-1, len(T))
    off = control[:, sel].reshape(len(w), -1, len(T))
    ww = np.tile(w, (1, len(y) // w.shape[1]))
    es = poisson(y, off, ww, np.eye(len(T))[:, 1:])                       # t = -5 is the omitted year
    es = np.column_stack([np.zeros(len(es)), es])
    es = es - np.log(np.exp(es[:, np.isin(T, ref)]).mean(1, keepdims=True))
    k = T != 0
    t, post = T[k].astype(float), (T[k] > 0).astype(float)
    sg = poisson(y[:, k], off[:, :, k], ww, np.column_stack([t, post, post * (t - 1)]))
    lev = np.log(np.exp(es[0, np.isin(T, [t0 for t0 in T if t0 < 0])]).mean())
    b0 = lev - np.log(np.exp(sg[0, 0] * np.arange(-5, 0)).mean())         # height of the drawn line only
    line = [None if t0 == 0 else 100 * np.expm1(b0 + sg[0, 0] * t0 + (sg[0, 1] + sg[0, 2] * (t0 - 1) if t0 > 0 else 0)) for t0 in T]
    return {'years': [{'t': int(t0), **(est(es[:, i]) if np.nanmax(np.abs(es[:, i])) > 0 else {'change': 0, 'lo': 0, 'hi': 0, 'p': 1})} for i, t0 in enumerate(T)],
            'line': line, 'before': est(sg[:, 0]), 'jump': est(sg[:, 1]), 'after': est(sg[:, 0] + sg[:, 2])}


if __name__ == '__main__':
    num = lambda v: f'{v:+.1f}'.replace('-', '−')
    ptxt = lambda p: '< 0.001' if p < .001 else f'{p:.3f}' if p < .1 else f'{p:.2f}'
    cell = lambda r: f"{num(r['change'])} [{num(r['lo'])}, {num(r['hi'])}], p {'' if r['p'] < .001 else '= '}{ptxt(r['p'])}"
    out, table = {}, []
    for target, _ in TARGETS:
        B, A = load_annual(target)
        runs = {'main': panel(B, A, range(1990, 2013)), 'placebo': panel(B, A, range(2001, 2022), shift=11)}
        res = out[target.lower()] = {}
        for i, name in enumerate(NAMES):
            sel = slice(None) if name == 'All' else slice(i - 1, i)
            res[name] = fit(*runs['main'], sel)
            res[name]['placebo'] = {k: v for k, v in fit(*runs['placebo'], sel).items() if k in ('before', 'jump', 'after')}
            for lab, r in [('Conversion', res[name]), ('Placebo', res[name]['placebo'])]:
                table.append({'Native vegetation': 'All native vegetation' if name == 'All' else name, 'Converted to': target, 'Model': lab,
                              'Before conversion (% per year)': cell(r['before']), 'At conversion (%)': cell(r['jump']), 'After conversion (% per year)': cell(r['after'])})
            print(target, name, ' '.join(f"{r['t']}:{r['change']:+.0f}[{r['lo']:+.0f},{r['hi']:+.0f}]" for r in res[name]['years']))
        for ref in [(-5,), (-5, -4, -3)]:
            print('  ref', ref, ' '.join(f"{r['t']}:{r['change']:+.0f}[{r['lo']:+.0f},{r['hi']:+.0f}]" for r in fit(*runs['main'], slice(None), ref)['years']))
        for near, far in [(11, 15), (13, 25)]:
            r = fit(*panel(B, A, range(1990, 2011), near=near, far=far), slice(None))
            print('  controls', near, far, {k: cell(r[k]) for k in ('before', 'jump', 'after')})
    save_json(out, 'fig6-event-study')
    save_table(pd.DataFrame(table), 'tableES-event-study')
    print(pd.DataFrame(table).to_string(index=False))
