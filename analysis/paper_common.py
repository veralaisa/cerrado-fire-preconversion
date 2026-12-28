# -*- coding: utf-8 -*-
"""Data, estimator and bootstrap shared by the scripts of the figures and tables. It writes nothing.

  rate = hectares burned per year / hectares converted      (% per year)

A pixel counts in every year it burned. Intervals resample blocks of three consecutive conversion years,
because neighboring years share climate and are not independent.

Reads  data/v3/csv-annual-burned-4origens-*.csv (GEE script 45) and names the files of data/raw/
"""
import os

import numpy as np
import pandas as pd

from common import FONTS, ROOT, raw
from panel_common import AREA, C_AGRI, C_NAT, C_PAST, FIRE, LBL, parse_gee  # FIRE: read by paper_validate.py

import matplotlib.pyplot as plt

TARGETS = [('Pasture', C_PAST), ('Agriculture', C_AGRI)]
ORIGINS = list(LBL)
YEARS = np.arange(1985, 2026)
COHORTS = np.arange(1986, 2026)
NBOOT = 4000
INK = '#222222'

FREQ_FILES = {'Pasture': 'csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv',
              'Agriculture': 'csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv'}
MONTH_FILES = {'Pasture': 'csv-monthly-areaHa-prepos-NatToPast.csv',
               'Agriculture': 'csv-monthly-areaHa-prepos-NatToAgric.csv'}

ANNUAL_DIR = os.path.join(ROOT, 'data', 'v3')      # exports of GEE script 45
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


def boot_index(n, reps=NBOOT, block=3, seed=42):
    """Circular block bootstrap over consecutive conversion years."""
    rng = np.random.default_rng(seed)
    starts = rng.integers(0, n, (reps, int(np.ceil(n / block))))
    return ((starts[:, :, None] + np.arange(block)) % n).reshape(reps, -1)[:, :n]


def ci(draws):
    return np.nanpercentile(draws, [2.5, 97.5], axis=0)


# ---------- style: 190 mm wide (journal double column), 8-9 pt text ----------
plt.rcParams.update({
    'font.family': FONTS, 'font.size': 8, 'axes.titlesize': 9, 'axes.titleweight': 'semibold',
    'axes.labelsize': 8.5, 'axes.labelweight': 'semibold', 'xtick.labelsize': 8, 'ytick.labelsize': 8,
    'axes.spines.top': False, 'axes.spines.right': False, 'axes.linewidth': .7, 'axes.edgecolor': '#555555',
    'xtick.major.width': .7, 'ytick.major.width': .7, 'legend.frameon': False, 'legend.fontsize': 8,
    'text.color': 'black', 'axes.labelcolor': 'black', 'xtick.color': INK, 'ytick.color': INK,
    'pdf.fonttype': 42, 'axes.axisbelow': True})
