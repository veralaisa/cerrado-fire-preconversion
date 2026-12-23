# -*- coding: utf-8 -*-
"""Data, estimator and style shared by the proposed article figures (paper_*.py).

Every figure uses the same estimator, so they can be compared with each other:

  rate = hectares burned per year / hectares converted      (% per year)

A pixel counts in EVERY year it burned. The earlier Figures 4-6 read the
"nearest fire" columns, where a pixel counts once (last fire before, first fire
after); that alone produces a peak next to t = 0.

Rates are computed inside each conversion group (all land converted in the same
year) and then averaged with the converted area as weight, the same weight in
every window. Intervals resample blocks of three consecutive conversion years,
because neighbouring groups share climate and are not independent.

Main sample: groups converted in 1995-2015. They are the ones observed over the
whole of t = -10 to +10, so no point of a curve rests on different groups.
"""
import glob
import os

import matplotlib
import numpy as np
import pandas as pd

from common import BUILD, ROOT, raw
from panel_common import AREA, C_AGRI, C_NAT, C_PAST, FIRE, LBL, parse_gee

import matplotlib.pyplot as plt

TARGETS = [('Pasture', C_PAST), ('Agriculture', C_AGRI)]
ORIGINS = list(LBL)
YEARS = np.arange(1985, 2026)
COHORTS = np.arange(1986, 2026)
MAIN = (1995, 2015)
NBOOT = 4000
INK, MUTED = '#222222', '#6b6b6b'

FREQ_FILES = {'Pasture': 'csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv',
              'Agriculture': 'csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv'}
MONTH_FILES = {'Pasture': 'csv-monthly-areaHa-prepos-NatToPast.csv',
               'Agriculture': 'csv-monthly-areaHa-prepos-NatToAgric.csv'}

# Script 45 (gee/v3/45_*), CSVs in data/v3/. PAPER_ANNUAL_DIR lets a test point at
# simulated files, and then every figure that uses them is stamped.
ANNUAL_DIR = os.environ.get('PAPER_ANNUAL_DIR', os.path.join(ROOT, 'data', 'v3'))
SIMULATED = 'PAPER_ANNUAL_DIR' in os.environ
ANNUAL_CODE = {'Pasture': 'NatToPast', 'Agriculture': 'NatToAgr'}


def annual_path(target, origin):
    return os.path.join(ANNUAL_DIR, f'csv-annual-burned-4origens-{ANNUAL_CODE[target]}-{origin}-Col11-v3.csv')


def annual_missing():
    return [p for t, _ in TARGETS for o in ORIGINS for p in [annual_path(t, o)] if not os.path.exists(p)]


def load_annual(target):
    """burned[origin, group, calendar year] and converted[origin, group], in ha."""
    B = np.zeros((len(ORIGINS), len(COHORTS), len(YEARS)))
    A = np.zeros((len(ORIGINS), len(COHORTS)))
    for i, o in enumerate(ORIGINS):
        d = pd.read_csv(annual_path(target, o)).set_index('year_to').loc[COHORTS]
        B[i] = d[[f'burned_{y}_ha' for y in YEARS]].to_numpy(float)
        A[i] = d['converted_ha'].to_numpy(float)
    return B, A


def relative(B):
    """groups x calendar years -> DataFrame groups x t; outside 1985-2025 is NaN."""
    out = pd.DataFrame(np.nan, index=COHORTS, columns=np.arange(-40, 41))
    for i, c in enumerate(COHORTS):
        out.loc[c, YEARS - c] = B[i]
    return out


def converted(target):
    a = AREA[target]
    return a.groupby('y0').conv_ha.sum().reindex(COHORTS)


def load_windows(target):
    """Hectares x years burned per group and window, from the fire counts.

    Sum of k x ha(k) = every fire of every pixel, so this needs no new export.
    """
    d = pd.read_csv(raw(FREQ_FILES[target]))
    d.index = pd.to_numeric(d['year_to']).astype(int)
    ev = lambda col: d[col].map(lambda s: sum(k * v for k, v in parse_gee(s).items())).reindex(COHORTS).astype(float)
    b, b5, a, a5 = (ev(c) for c in ['freq_before_ha', 'freq_before_5_year_ha', 'freq_after_ha', 'freq_after_5_year_ha'])
    y = pd.Series(COHORTS, index=COHORTS)
    burned = pd.DataFrame({'base': b - b5, 'pre': b5,
                           'year0': d['area_fire_year_transition_ha'].reindex(COHORTS).astype(float),
                           'post': a5, 'late': a - a5})
    nyears = pd.DataFrame({'base': (y - 1990).clip(lower=0), 'pre': (y - 1985).clip(upper=5), 'year0': 1,
                           'post': (2025 - y).clip(upper=5), 'late': (2020 - y).clip(lower=0)})
    return burned, nyears


def window_rates(target, cohorts=MAIN):
    """% of the converted area burned per year, group x window, and the weights."""
    burned, n = load_windows(target)
    conv = converted(target)
    r = burned.div(conv, axis=0).div(n.where(n > 0)) * 100
    keep = (r.index >= cohorts[0]) & (r.index <= cohorts[1])
    return r[keep], conv[keep]


def boot_index(n, reps=NBOOT, block=3, seed=42):
    """Circular block bootstrap over consecutive conversion years."""
    rng = np.random.default_rng(seed)
    starts = rng.integers(0, n, (reps, int(np.ceil(n / block))))
    return ((starts[:, :, None] + np.arange(block)) % n).reshape(reps, -1)[:, :n]


def wmean(X, w):
    """Point estimate and bootstrap draws of the area-weighted mean of each column."""
    X, w = np.asarray(X, float), np.asarray(w, float)
    idx = boot_index(len(w))
    W = w[idx]
    draws = (X[idx] * W[:, :, None]).sum(1) / W.sum(1)[:, None]
    return (X * w[:, None]).sum(0) / w.sum(), draws


def ci(draws):
    return np.nanpercentile(draws, [2.5, 97.5], axis=0)


def change(X, w, a, b):
    """Relative change (%) of column b against column a, with 95% CI."""
    p, d = wmean(X[[a, b]], w)
    lo, hi = ci(100 * (d[:, 1] / d[:, 0] - 1))
    return 100 * (p[1] / p[0] - 1), lo, hi


# ---------- style: 190 mm wide (journal double column), 8-9 pt text ----------
WIDTH = 7.48
plt.rcParams.update({
    'font.family': 'DejaVu Sans', 'font.size': 8, 'axes.titlesize': 9, 'axes.titleweight': 'semibold',
    'axes.labelsize': 8.5, 'axes.labelweight': 'semibold', 'xtick.labelsize': 8, 'ytick.labelsize': 8,
    'axes.spines.top': False, 'axes.spines.right': False, 'axes.linewidth': .7, 'axes.edgecolor': '#555555',
    'xtick.major.width': .7, 'ytick.major.width': .7, 'legend.frameon': False, 'legend.fontsize': 8,
    'text.color': 'black', 'axes.labelcolor': 'black', 'xtick.color': INK, 'ytick.color': INK,
    'pdf.fonttype': 42, 'axes.axisbelow': True})
OUT = os.path.join(BUILD, 'article')
os.makedirs(OUT, exist_ok=True)


def letter(ax, s, title, color=INK):
    ax.set_title(f'({s}) {title}', loc='left', pad=7)


def grid(ax, axis='y'):
    ax.grid(axis=axis, color='#e6e6e6', lw=.6)


def sign(v, d=0):
    return f'{v:+.{d}f}%'.replace('-', '−')


def save(fig, name, annual=False):
    if annual and SIMULATED:
        fig.text(.5, .5, 'SIMULATED DATA - LAYOUT TEST', ha='center', va='center', rotation=20,
                 fontsize=26, color='#c0392b', alpha=.28, weight='bold', zorder=99)
        name = 'SIMULATED_' + name
    for ext, dpi in [('png', 300), ('pdf', 300)]:
        fig.savefig(os.path.join(OUT, f'{name}.{ext}'), dpi=dpi, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print('saved', name)
