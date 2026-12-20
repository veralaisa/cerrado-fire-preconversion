# -*- coding: utf-8 -*-
"""Shared machinery for the improved trajectory analyses (steps B, C and D).

Vocabulary used throughout:
  * conversion group (cohort) - every pixel that changed from native vegetation
    to pasture or agriculture in the same calendar year;
  * relative year t - years counted from that group's conversion year (t = 0).

A group can only be observed over the part of the t axis that the 1985-2025
series covers: the 2025 group is the only one with data at t = -40, and the
1986 group has none before t = -1. Those cells are left absent, never set to 0.
"""
import re

import numpy as np
import pandas as pd

from common import raw

LBL = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna',
       'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
C_NAT, C_PAST, C_AGRI = '#3d5a35', '#d4a328', '#b574b1'
BASELINE, PRE = (-40, -6), (-5, -1)          # windows of the published figures
BAL_BASE, BAL_PRE, BAL_POST = (-15, -6), (-5, -1), (1, 5)   # step D

FIRE_FILES = {'Pasture': 'csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
              'Agriculture': 'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'}
AREA_FILES = {'Pasture': 'csv-annual-area-cerrado-4origens-ToPasture.csv',
              'Agriculture': 'csv-annual-area-cerrado-4origens-ToAgriculture.csv'}

parse_gee = lambda s: {} if pd.isna(s) else {
    int(float(k)): float(v)
    for k, v in re.findall(r'([^=,\s]+)\s*=\s*([^,]+)', str(s).strip('{}'))
    if k.replace('.', '', 1).isdigit() and v.replace('.', '', 1).isdigit()}


def _load_fire(name):
    d = pd.read_csv(raw(name))
    d['y0'] = pd.to_numeric(d['year_to'], errors='coerce').astype(int)
    rec = []
    for _, r in d.iterrows():
        hist = {**parse_gee(r['nearest_year_before_ha']), **parse_gee(r['nearest_year_after_ha'])}
        hist[r['y0']] = pd.to_numeric(r['area_fire_year_transition_ha'], errors='coerce') or 0.0
        rec += [(r['origin_class'], r['y0'], yr - r['y0'], float(a))
                for yr, a in hist.items() if 1985 <= yr <= 2025]
    return pd.DataFrame(rec, columns=['origin', 'y0', 't', 'ha'])


def _load_area(name):
    d = pd.read_csv(raw(name))
    d['y0'] = pd.to_numeric(d['Ano'], errors='coerce').astype(int)
    return d.rename(columns={'Origem': 'origin', 'Área ha': 'conv_ha'})[['origin', 'y0', 'conv_ha']]


FIRE = {k: _load_fire(v) for k, v in FIRE_FILES.items()}
AREA = {k: _load_area(v) for k, v in AREA_FILES.items()}


def panel(target, origin=None, metric='frac'):
    """Conversion group (rows) x relative year (columns).

    metric='ha'   -> hectares burned on that group in that relative year
    metric='frac' -> that divided by the hectares the group converted
    NaN marks a relative year outside the 1985-2025 series.
    """
    d, a = FIRE[target], AREA[target]
    if origin:
        d, a = d[d.origin == origin], a[a.origin == origin]
    d = d.groupby(['y0', 't'], as_index=False).ha.sum()
    d['v'] = d.ha / d.y0.map(a.groupby('y0').conv_ha.sum()) if metric == 'frac' else d.ha
    return d.pivot(index='y0', columns='t', values='v').reindex(columns=range(-40, 41))


def col_stats(M):
    """Mean and SD over the groups observed at each relative year."""
    return M.mean(), M.std()


def window_mean(M, win):
    """Mean over groups for each t in the window, then mean over the window."""
    cols = [c for c in M.columns if win[0] <= c <= win[1]]
    return M[cols].mean(axis=0).mean()


def group_windows(M, base, pre, post=None, balanced=False):
    """One row per conversion group: its mean in each window.

    balanced=True keeps only the groups observed right through every window,
    so each point of the curve rests on the same groups.
    """
    sel = lambda w: [c for c in M.columns if w[0] <= c <= w[1]]
    if balanced:
        need = sum((sel(w) for w in (base, pre, post) if w), [])
        M = M.loc[M[need].notna().all(axis=1)]
    out = pd.DataFrame({'base': M[sel(base)].mean(axis=1), 'pre': M[sel(pre)].mean(axis=1)})
    if post:
        out['post'] = M[sel(post)].mean(axis=1)
    return out.dropna()


def boot_ci(M, base, pre, n=10000, seed=42, chunk=500):
    """95% CI of the pre/baseline ratio, resampling conversion groups.

    Resamples whole groups (rows) and recomputes the statistic exactly as
    window_mean does - mean over the groups observed at each relative year,
    then mean over the window - so the interval matches the point estimate.
    """
    sel = lambda w: [i for i, c in enumerate(M.columns) if w[0] <= c <= w[1]]
    X, ib, ip = M.to_numpy(dtype=float), sel(base), sel(pre)
    rng = np.random.default_rng(seed)
    out = []
    with np.errstate(invalid='ignore'):
        for start in range(0, n, chunk):
            k = min(chunk, n - start)
            S = X[rng.integers(0, len(X), (k, len(X)))]        # k x G x T
            col = np.nanmean(S, axis=1)                        # k x T
            out.append(np.nanmean(col[:, ip], 1) / np.nanmean(col[:, ib], 1))
    return np.percentile(np.concatenate(out), [2.5, 97.5])


def roll(y, w=5):
    """5-year centred moving average, as in the published figures."""
    return pd.Series(y).rolling(w, center=True, min_periods=1).mean().bfill().ffill().to_numpy()
