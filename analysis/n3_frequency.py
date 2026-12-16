# -*- coding: utf-8 -*-
"""3-analises_transicoes_cerrado-trajetory-frequency-col11.ipynb

Adapted from the Colab notebook in ../notebooks/: only inputs (data/raw/) and
outputs (build/) changed; the plotting code is unchanged.

Original file is located at
    https://colab.research.google.com/drive/1vi06yuId3DyngvL-VthLHNroznOsuSS8

# Parametros iniciais
"""

#!pip install gspread gspread-dataframe
#!pip install geemap

from common import raw, require, save_figure
require(raw('csv-annual-area-cerrado-NatToPasture-Col11.csv'),
        raw('csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv'),
        raw('csv-annual-area-cerrado-NatToAgriculture-Col11.csv'),
        raw('csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv'))

import re
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

from scipy.stats import gaussian_kde, chi2_contingency
from scipy.integrate import trapezoid
from matplotlib.lines import Line2D
from matplotlib.ticker import FuncFormatter


# Autenticação com as credenciais do Google
# auth.authenticate_user()
# creds, _ = default()
# scoped_creds = creds.with_scopes(['https://www.googleapis.com/auth/spreadsheets'])
# gc = gspread.authorize(scoped_creds)
# ee.Initialize(project='ee-veraarruda')

"""1. Distribição temporal da area queimada na transicao"""

def read_tran(path, col):
    return (pd.read_csv(path)
        .rename(columns={'Área ha': col})
        .assign(Ano=lambda d: pd.to_numeric(d['Ano'], errors='coerce'),
                **{col: lambda d: pd.to_numeric(d[col], errors='coerce')})
        .dropna(subset=['Ano', col])
        .astype({'Ano': 'int64', col: 'int64'}))

def read_metrics(path, col):
    return (pd.read_csv(path)
        .assign(Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
                **{col: lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round()})
        .dropna(subset=['Ano'])
        .astype({'Ano': 'int64', col: 'int64'}))

df_tranPast    = read_tran(raw('csv-annual-area-cerrado-NatToPasture-Col11.csv'), 'area_transPast_ha')
df_metricsPast = read_metrics(raw('csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv'), 'area_firePast_ha')

df_tranAgr     = read_tran(raw('csv-annual-area-cerrado-NatToAgriculture-Col11.csv'), 'area_transAgr_ha')
df_metricsAgr  = read_metrics(raw('csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv'), 'area_fireAgr_ha')

"""#Distribuição da frequencia da área queimada por transições

"""

# ---------- apoio ----------
def parse_map(s):
    if pd.isna(s): return {}
    out = {}
    for k, v in re.findall(r'([^=,\s]+)\s*=\s*([^,]+)', str(s).strip().strip('{}')):
        if k.replace('.', '', 1).isdigit() and v.replace('.', '', 1).isdigit():
            out[int(float(k))] = float(v)
    return out

def area_por_classe_fire(df):
    if {'freq_before_ha', 'freq_after_ha'} <= set(df.columns):
        B, A = {}, {}
        for _, r in df[['freq_before_ha', 'freq_after_ha']].iterrows():
            for k, a in parse_map(r['freq_before_ha']).items(): B[k] = B.get(k, 0) + a
            for k, a in parse_map(r['freq_after_ha']).items():  A[k] = A.get(k, 0) + a
    else:
        cols_b = [c for c in df.columns if re.fullmatch(r'freq_before_ha_k\d+', c)]
        cols_a = [c for c in df.columns if re.fullmatch(r'freq_after_ha_k\d+', c)]
        if not (cols_b and cols_a):
            raise ValueError("Faltam colunas freq_before_ha/freq_after_ha ou *_k1..kN.")
        soma = lambda cols: {int(re.search(r'k(\d+)$', c).group(1)): pd.to_numeric(df[c], errors='coerce').fillna(0).sum() for c in cols}
        B, A = soma(cols_b), soma(cols_a)

    ks = sorted(set(B) | set(A))
    out = pd.DataFrame({'k': ks, 'Before_ha': [B.get(k, 0) for k in ks], 'After_ha': [A.get(k, 0) for k in ks]})
    out = out[out.k > 0].copy()
    out.loc[out.k >= 10, 'k'] = 10
    return out.groupby('k', as_index=False)[['Before_ha', 'After_ha']].sum().sort_values('k')

def build_series(df_area):
    k = np.arange(1, 11)
    B = pd.Series(df_area.set_index('k')['Before_ha'], index=k).fillna(0).to_numpy()
    A = pd.Series(df_area.set_index('k')['After_ha'],  index=k).fillna(0).to_numpy()
    return k, B, A

def kde_area(k, w, lo=1, hi=10, n=901, bw='scott'):
    tot, xg = float(np.sum(w)), np.linspace(lo, hi, n)
    if tot <= 0: return xg, np.zeros_like(xg)
    ns = np.maximum(1, (w / tot * 4000).astype(int))
    x = np.repeat(k, ns)
    x_ref = np.r_[x, 2 * lo - x, 2 * hi - x]
    pdf = gaussian_kde(x_ref, bw).evaluate(xg)
    y = pdf * (tot / trapezoid(pdf, xg))
    y[0] = 0
    return xg, y

def chi2_p(df_area):
    chi2, p, *_ = chi2_contingency(np.vstack([df_area['Before_ha'], df_area['After_ha']]))
    return chi2, p

def diff_metrics(B, A):
    d = A - B
    with np.errstate(divide='ignore', invalid='ignore'):
        r = np.where(B > 0, d / B * 100, 0)
    return d, r

# ---------- dados ----------
df_area_k_past = area_por_classe_fire(df_metricsPast)
df_area_k_agri = area_por_classe_fire(df_metricsAgr)

kP, BP, AP = build_series(df_area_k_past)
kA, BA, AA = build_series(df_area_k_agri)

xgP, yBP = kde_area(kP, BP); _, yAP = kde_area(kP, AP)
xgA, yBA = kde_area(kA, BA); _, yAA = kde_area(kA, AA)

chi2P, pP = chi2_p(df_area_k_past)
chi2A, pA = chi2_p(df_area_k_agri)

dP, redP = diff_metrics(BP, AP)
dA, redA = diff_metrics(BA, AA)

k = np.arange(1, 11)

# ---------- gráfico ----------
color_before, color_pasture, color_agri = '#446b3c', '#d49b00', '#bd73b8'
fmt_ha  = FuncFormatter(lambda x, _: f"{int(x):,}".replace(",", "."))
fmt_pct = FuncFormatter(lambda x, _: f"{x:.0f}%")

sns.set_theme(style="ticks", context="paper")
fig, axes = plt.subplots(2, 2, figsize=(12, 10), constrained_layout=True)

def x_axis_classes(ax):
    ax.set_xlim(0.5, 10.2)
    ax.set_xticks(range(1, 11))
    ax.set_xticklabels([*map(str, range(1, 10)), '10+'])
    ax.tick_params(axis='both', labelsize=11)

def add_panel_label(ax, label):
    ax.text(-0.12, 1.18, f"({label})", transform=ax.transAxes,
            fontsize=16, fontweight='bold', va='top', ha='right')

def legend_with_stats(ax, lines):
    h, l = ax.get_legend_handles_labels()
    for s in lines:
        h.append(Line2D([], [], linestyle=''))
        l.append(s)
    leg = ax.legend(h, l, frameon=True, loc='upper right', fontsize=9)
    leg.get_frame().set_alpha(0.8)

def format_AB(ax, xg, yB, yA, title, color_after, stats):
    ax.plot(xg, yB, color=color_before, lw=2.5, label='Burned area before conversion (Native)')
    ax.fill_between(xg, 0, yB, color=color_before, alpha=0.25)
    ax.plot(xg, yA, color=color_after, lw=2.5, label='Burned area after conversion')
    ax.fill_between(xg, 0, yA, color=color_after, alpha=0.4)
    x_axis_classes(ax)
    ax.set_xlabel('Fire frequency class', fontsize=12, weight='semibold')
    ax.set_ylabel('Burned area (ha)', fontsize=12, weight='semibold')
    ax.set_title(title, pad=22, fontsize=12, weight='medium')
    ax.yaxis.set_major_formatter(fmt_ha)
    ax.grid(axis='y', linestyle='--', alpha=0.3)
    legend_with_stats(ax, stats)

def format_CD(ax, diff_val, rel_val, color_main, title, panel):
    add_panel_label(ax, panel)
    ax.bar(k, diff_val, width=0.7, color=color_main, alpha=0.8, label='Absolute change (ha)')
    ax.axhline(0, color='black', lw=0.8)
    ax.set_ylim(-2500000, 0)
    ax.set_ylabel('Absolute change (ha)', fontsize=12, weight='semibold')
    ax.set_xlabel('Fire frequency class', fontsize=12, weight='semibold')
    ax.set_title(title, pad=22, fontsize=12, weight='medium')
    ax.yaxis.set_major_formatter(fmt_ha)
    x_axis_classes(ax)

    ax2 = ax.twinx()
    ax2.plot(k, rel_val, marker='o', color='black', lw=1.5, label='Relative change (%)')
    min_rel_val = np.min(rel_val)
    ax2.set_ylim(min_rel_val * 1.1, 0)
    ax2.set_ylabel('Relative change (%)', fontsize=12, weight='semibold')
    ax2.yaxis.set_major_formatter(fmt_pct)
    ax2.tick_params(axis='both', labelsize=11)

    h1, l1 = ax.get_legend_handles_labels()
    h2, l2 = ax2.get_legend_handles_labels()
    ax.legend(h1 + h2, l1 + l2, loc='lower right', fontsize=9, frameon=True, ncol=2,
          columnspacing=0.8, handletextpad=0.5, handlelength=1.5)

add_panel_label(axes[0, 0], 'a')
format_AB(
    axes[0, 0], xgP, yBP, yAP,
    'Burned area by fire frequency class:\nBefore and after conversion from native vegetation to pasture',
    color_pasture, [f"Pasture: χ²={chi2P:.0f}, p={pP:.0e}"]
)
axes[0, 1].set_ylim(0, 1_200_000)

add_panel_label(axes[0, 1], 'b')
format_AB(
    axes[0, 1], xgA, yBA, yAA,
    'Burned area by fire frequency class:\nBefore and after conversion from native vegetation to agriculture',
    color_agri, [f"Agriculture: χ²={chi2A:.0f}, p={pA:.0e}"]
)

format_CD(
    axes[1, 0], dP, redP, color_pasture,
    'Absolute and relative change by fire-frequency class:\nconversion from native vegetation to pasture', 'c'
)

format_CD(
    axes[1, 1], dA, redA, color_agri,
    'Absolute and relative change by fire-frequency class:\nconversion from native vegetation to agriculture', 'd'
)

cross_color = '#e0e0e0'
fig.add_artist(Line2D([0, 1], [0.5, 0.5], transform=fig.transFigure, color=cross_color, lw=1.5, zorder=0))
fig.add_artist(Line2D([0.5, 0.5], [0, 1], transform=fig.transFigure, color=cross_color, lw=1.5, zorder=0))

sns.despine(ax=axes[0, 0]); sns.despine(ax=axes[0, 1])
sns.despine(ax=axes[1, 0], right=False); sns.despine(ax=axes[1, 1], right=False)

plt.show()

save_figure(fig, 'f7-fire-frequency-change-in-conversion-col11', bbox_inches='tight')