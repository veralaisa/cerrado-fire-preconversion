# -*- coding: utf-8 -*-
"""4-analises_mensal_transicoes_cerrado.ipynb

Adapted from the Colab notebook in ../notebooks/: only inputs (data/raw/) and
outputs (build/) changed; the plotting code is unchanged.

Original file is located at
    https://colab.research.google.com/drive/1mmNW7yL4onGyZSirYCPl22blxQfXrAcF

# Parametros iniciais
"""

from common import raw, require, save_figure
require(raw('csv-monthly-areaHa-prepos-NatToPast.csv'),
        raw('csv-monthly-areaHa-prepos-NatToAgric.csv'))

import os
import re
import json
import glob
import warnings
from collections import Counter

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import matplotlib.ticker as mticker
from matplotlib.ticker import FuncFormatter, MaxNLocator, ScalarFormatter
from matplotlib.patches import Patch
from matplotlib.colors import LogNorm
from matplotlib.lines import Line2D

from shapely.geometry import shape
from scipy.stats import gaussian_kde, chi2_contingency




# Autenticação com as credenciais do Google
# auth.authenticate_user()
# creds, _ = default()
# scoped_creds = creds.with_scopes(['https://www.googleapis.com/auth/spreadsheets'])
# gc = gspread.authorize(scoped_creds)
# ee.Initialize(project='ee-veraarruda')

"""# Distribição **mensal** da area queimada na transicao"""

# === 1) Leitura e padronização
# --- Nativo → Pastagem ---
df_monthPast = (pd.read_csv(raw('csv-monthly-areaHa-prepos-NatToPast.csv'))
      .assign(Ano=lambda d: pd.to_numeric(d["year_to"], errors="coerce").astype("Int64"))
      .dropna(subset=["Ano"])
      .astype({"Ano": "int64"}))
col_meses = [c for c in df_monthPast.columns if c.startswith("pre_m") or c.startswith("post_m")]
df_metricsPast = df_monthPast[["Ano"] + col_meses]

#df_metricsAgr.head()
# --- Nativo → Agricultura ---
df_monthAgr = (pd.read_csv(raw('csv-monthly-areaHa-prepos-NatToAgric.csv'))
      .assign(Ano=lambda d: pd.to_numeric(d["year_to"], errors="coerce").astype("Int64"))
      .dropna(subset=["Ano"])
      .astype({"Ano": "int64"}))
col_meses = [c for c in df_monthAgr.columns if c.startswith("pre_m") or c.startswith("post_m")]
df_metricsAgr = df_monthAgr[["Ano"] + col_meses]
#df_metricsAgr.head()

"""## Graficos mensal antes e depois da transição"""

M = np.arange(1,13)
LAB = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
c_pre, c_agri, c_past = "#446b3c", "#bd73b8", "#d49b00"

def _prep(df, smooth=True, w=3, band=0.6):
    pre = df[[f"pre_m{m:02d}" for m in M]].apply(pd.to_numeric, errors="coerce").fillna(0).to_numpy(float)
    post= df[[f"post_m{m:02d}" for m in M]].apply(pd.to_numeric, errors="coerce").fillna(0).to_numpy(float)
    def norm(x):
        s = x.sum(1, keepdims=True)
        y = np.full_like(x, np.nan)
        np.divide(x, s, out=y, where=s>0)
        return y
    preP, postP = norm(pre), norm(post)
    mpre, mpost = np.nanmean(preP,0), np.nanmean(postP,0)
    spre, spost = np.nanstd(preP,0,ddof=1), np.nanstd(postP,0,ddof=1)
    if smooth:
        roll = lambda a: pd.Series(a).rolling(w, center=True, min_periods=1).mean().to_numpy()
        mpre, mpost, spre, spost = map(roll, [mpre, mpost, spre, spost])
    return mpre, mpost, band*spre, band*spost, preP, postP

def _style(ax, ylab, fs_label=12, fs_tick=12):
    ax.set_xlim(1,12); ax.set_xticks(M); ax.set_xticklabels(LAB, fontsize=fs_tick)
    ax.spines["top"].set_visible(False); ax.spines["right"].set_visible(False)
    ax.grid(False); ax.set_ylabel(ylab, fontsize=fs_label, weight="semibold")
    ax.tick_params(axis="both", labelsize=fs_tick)
    ax.yaxis.set_major_formatter(ScalarFormatter(useOffset=False))
    ax.ticklabel_format(axis="y", style="plain", useOffset=False)

def yfmt_delta(x, pos):
    if np.isclose(abs(x) % 5, 2.5): return f"{x:.1f}"
    else: return f"{int(x)}"

def plot_panels(dfAgr, dfPast, smooth=True, w=3, band=0.6, a=0.18,
                out_path="f9-fire-seasonality-change-in-conversion"):

    preA, postA, bpreA, bpostA, prePA, postPA = _prep(dfAgr, smooth, w, band)
    preP, postP, bpreP, bpostP, prePP, postPP = _prep(dfPast, smooth, w, band)
    style_handles = [Line2D([0],[0], color="0.2", lw=2.6, label="Solid line: monthly mean"),
        Patch(facecolor="0.5", edgecolor="none", alpha=a, label="Shaded band: ± standard deviation")]
    fig, ax = plt.subplots(2, 2, figsize=(13.2, 8.2), dpi=150, sharex=True, sharey="row")
    for axtop in (ax[0,0], ax[0,1]):
      axtop.tick_params(axis="x", labelbottom=True, pad=2)
    for axbot in (ax[1,0], ax[1,1]):
        axbot.set_xlabel("Month", fontsize=14, weight="medium")


    # (a) Normalized - Pasture
    ax[0,0].plot(M, preP*100,  lw=2.6, color=c_pre)
    ax[0,0].plot(M, postP*100, lw=2.6, color=c_past)
    ax[0,0].fill_between(M, (preP-bpreP)*100,   (preP+bpreP)*100,   color=c_pre,  alpha=a, linewidth=0)
    ax[0,0].fill_between(M, (postP-bpostP)*100, (postP+bpostP)*100, color=c_past, alpha=a, linewidth=0)
    ax[0,0].set_title("Native vegetation converted to pasture", loc="left")
    ax[0,0].text(-0.14, 1.03, "(A)", transform=ax[0,0].transAxes, fontweight="bold", clip_on=False)
    _style(ax[0,0], "Monthly share of\nannual burned area (%)")
    ax[0,0].legend(handles=[
        Line2D([0],[0], color=c_pre,  lw=2.6, label="Pre conversion (native vegetation)"),
        Line2D([0],[0], color=c_past, lw=2.6, label="Post conversion (pasture)")
    ], frameon=True, fontsize=11, loc="upper left")

    # (b) Normalized - Agriculture
    ax[0,1].plot(M, preA*100,  lw=2.6, color=c_pre)
    ax[0,1].plot(M, postA*100, lw=2.6, color=c_agri)
    ax[0,1].fill_between(M, (preA-bpreA)*100,   (preA+bpreA)*100,   color=c_pre,  alpha=a, linewidth=0)
    ax[0,1].fill_between(M, (postA-bpostA)*100, (postA+bpostA)*100, color=c_agri, alpha=a, linewidth=0)
    ax[0,1].set_title("Native vegetation converted to agriculture", loc="left")
    ax[0,1].text(-0.14, 1.03, "(B)", transform=ax[0,1].transAxes, fontweight="bold", clip_on=False)
    _style(ax[0,1], "Monthly share of\nannual burned area (%)")
    ax[0,1].tick_params(labelleft=True)
    ax[0,1].legend(handles=[
        Line2D([0],[0], color=c_pre,  lw=2.6, label="Pre conversion (native vegetation)"),
        Line2D([0],[0], color=c_agri, lw=2.6, label="Post conversion (agriculture)")
    ], frameon=True, fontsize=11, loc="upper left")

    # Delta curves
    dA = np.nanmean(postPA-prePA, 0); sA = np.nanstd(postPA-prePA, 0, ddof=1) * band
    dP = np.nanmean(postPP-prePP, 0); sP = np.nanstd(postPP-prePP, 0, ddof=1) * band
    if smooth:
        roll = lambda x: pd.Series(x).rolling(w, center=True, min_periods=1).mean().to_numpy()
        dA, sA, dP, sP = map(roll, [dA, sA, dP, sP])

    # (c) Delta - Pasture
    ax[1,0].axhline(0, color="0.2", lw=1.0)
    ax[1,0].plot(M, dP*100, lw=2.6, color=c_past)
    ax[1,0].fill_between(M, (dP-sP)*100, (dP+sP)*100, color=c_past, alpha=a, linewidth=0)
    ax[1,0].set_title("Native vegetation converted to pasture", loc="left")
    ax[1,0].text(-0.14, 1.09, "(C)", transform=ax[1,0].transAxes, fontweight="bold", clip_on=False)
    _style(ax[1,0], "Monthly share difference\n(post minus pre, %)")
    ax[1,0].yaxis.set_major_formatter(FuncFormatter(yfmt_delta))

    # (d) Delta - Agriculture
    ax[1,1].axhline(0, color="0.2", lw=1.0)
    ax[1,1].plot(M, dA*100, lw=2.6, color=c_agri)
    ax[1,1].fill_between(M, (dA-sA)*100, (dA+sA)*100, color=c_agri, alpha=a, linewidth=0)
    ax[1,1].set_title("Native vegetation converted to agriculture", loc="left")
    ax[1,1].text(-0.14, 1.09, "(D)", transform=ax[1,1].transAxes, fontweight="bold", clip_on=False)
    _style(ax[1,1], "Monthly share difference\n(post minus pre, %)")
    ax[1,1].yaxis.set_major_formatter(FuncFormatter(yfmt_delta))
    ax[1,1].tick_params(labelleft=True)

    # Titles (bold) + bottom legend (styles)
    fig.text(0.5, 0.965,r"$\bf{Normalized\ seasonality\ within\ converted\ pixels}$", ha="center", va="top", fontsize=14)
    fig.text(0.5, 0.515, r"$\bf{Change\ in\ normalized\ seasonality\ within\ converted\ pixels}$",ha="center", va="top", fontsize=14)
    fig.legend(handles=style_handles, frameon=False, loc="lower center",
               bbox_to_anchor=(0.5, -0.01), ncol=2, columnspacing=3.0, handletextpad=0.8, fontsize=12)
    plt.subplots_adjust(left=0.07, right=0.99, bottom=0.11, top=0.90, hspace=0.38, wspace=0.18)

    save_figure(fig, out_path, bbox_inches="tight", facecolor="white")
    plt.show()

# run
plot_panels(df_metricsAgr, df_metricsPast, smooth=True, w=3, band=0.6)
# ======================================================
# Dashboard data export (not in the notebook): per-year monthly shares of
# burned area (rows = conversion years, as normalized in _prep) and the
# monthly burned area summed over all years, pre and post conversion.
# ======================================================
from common import save_json

def _months_export(df):
    *_, preP, postP = _prep(df, smooth=False)
    pre = df[[f"pre_m{m:02d}" for m in M]].apply(pd.to_numeric, errors="coerce").fillna(0)
    post = df[[f"post_m{m:02d}" for m in M]].apply(pd.to_numeric, errors="coerce").fillna(0)
    return {'years': df['Ano'].tolist(), 'pre_share': preP, 'post_share': postP,
            'pre_ha': pre.sum().tolist(), 'post_ha': post.sum().tolist()}

save_json({'months': LAB,
           'pasture': _months_export(df_metricsPast),
           'agriculture': _months_export(df_metricsAgr)}, 'fig9')
