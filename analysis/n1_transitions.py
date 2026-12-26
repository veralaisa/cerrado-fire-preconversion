# -*- coding: utf-8 -*-
"""Notebook 1 - 1_analises_transicoes_cerrado (Colab).

Outputs: Table 1 (summary statistics, 1986–2025; the notebook stops at 2024) and Figure 3
(f3-annual-conversion-burned-area).
Changes from the notebook: inputs read from data/raw/, outputs saved to build/.
"""
import os

import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter

from common import raw, require, save_figure, save_table

# Fire in the transition year. The notebook reads the all-native files below; when
# they are not in the repository, the per-origin files are used instead. The
# notebook sums by year in both cases, and each pixel has a single origin, so the
# yearly totals are the same.
def fire_metrics_file(native_all, per_origin):
    path = raw(native_all)
    if os.path.exists(path):
        return path
    print(f"note: {native_all} not found, using {per_origin} (summed by year)")
    return raw(per_origin)

metrics_csv_past = fire_metrics_file('csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv',
                                     'csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv')
metrics_csv_agri = fire_metrics_file('csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv',
                                     'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv')
require(raw('csv-annual-area-cerrado-NatToPasture-Col11.csv'),
        raw('csv-annual-area-cerrado-NatToAgriculture-Col11.csv'),
        metrics_csv_past, metrics_csv_agri)

"""# Tabela dados gerais transição e fogo no ano da transição"""

# --- 1) Ler, padronizar e agrupar datasets por ano (Soma das 4 origens) ---

# Transições (Nativo → Pastagem)
df_tranPast = (
    pd.read_csv(raw('csv-annual-area-cerrado-NatToPasture-Col11.csv'))
      .rename(columns={'Área ha': 'area_transPast_ha'})
      .assign(Ano=lambda d: pd.to_numeric(d['Ano'], errors='coerce'),
              area_transPast_ha=lambda d: pd.to_numeric(d['area_transPast_ha'], errors='coerce'))
      .dropna(subset=['Ano', 'area_transPast_ha'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_transPast_ha'].sum()  # <--- Agrupa e soma por ano
)

# Métricas de fogo (Nativo → Pastagem)
df_metrics_past = (
    pd.read_csv(metrics_csv_past)
      .assign(Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
              area_firePast_ha=lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round().astype(int))
      .dropna(subset=['Ano'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_firePast_ha'].sum()  # <--- Agrupa e soma por ano
)

# Transições (Nativo → Agricultura)
df_tranAgr = (
    pd.read_csv(raw('csv-annual-area-cerrado-NatToAgriculture-Col11.csv'))
      .rename(columns={'Área ha': 'area_transAgr_ha'})
      .assign(Ano=lambda d: pd.to_numeric(d['Ano'], errors='coerce'),
              area_transAgr_ha=lambda d: pd.to_numeric(d['area_transAgr_ha'], errors='coerce'))
      .dropna(subset=['Ano', 'area_transAgr_ha'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_transAgr_ha'].sum()  # <--- Agrupa e soma por ano
)

# Métricas de fogo (Nativo → Agricultura)
df_metrics_agri = (
    pd.read_csv(metrics_csv_agri)
      .assign(Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
              area_fireAgr_ha=lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round().astype(int))
      .dropna(subset=['Ano'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_fireAgr_ha'].sum()  # <--- Agrupa e soma por ano
)

# ======================================================
# 2) FUNÇÃO DE CÁLCULO E GERAÇÃO DA TABELA 1
# ======================================================

def get_summary_stats(df_trans, df_fire, col_trans, col_fire):
    # Agrupamento interno de segurança por ano caso receba dados brutos
    df_trans_clean = df_trans.groupby('Ano', as_index=False)[col_trans].sum()
    df_fire_clean = df_fire.groupby('Ano', as_index=False)[col_fire].sum()

    # Merge e filtro do período temporal (1986 a 2025; o notebook usava até 2024)
    merged_df = pd.merge(df_trans_clean, df_fire_clean, on='Ano', how='inner')
    merged_df = merged_df[(merged_df['Ano'] >= 1986) & (merged_df['Ano'] <= 2025)].sort_values('Ano').reset_index(drop=True)

    if merged_df.empty:
        return {
            'total_trans': "N/A", 'mean_annual': "N/A", 'burn_rate': "N/A",
            'trend_burn': "N/A", 'trend_conv': "N/A"
        }

    # Métricas de área
    total_trans = merged_df[col_trans].sum() / 1e6  # Converte ha para Mha
    mean_trans = merged_df[col_trans].mean()
    std_trans = merged_df[col_trans].std()

    # Taxa de Queimada Média (%)
    burn_rate_numerator = merged_df[col_fire].sum()
    burn_rate_denominator = merged_df[col_trans].sum()
    burn_rate = (burn_rate_numerator / burn_rate_denominator) * 100 if burn_rate_denominator != 0 else np.nan

    years = merged_df['Ano'].values

    # Tendência na Taxa de Queimada (% ao ano)
    annual_burn_rate = (merged_df[col_fire] / merged_df[col_trans]).replace([np.inf, -np.inf], np.nan).fillna(0)

    slope_burn = np.nan
    if len(years) > 1 and not annual_burn_rate.isnull().all() and len(np.unique(years)) > 1:
        valid_indices = ~annual_burn_rate.isnull()
        if valid_indices.sum() > 1:
            slope_burn, _ = np.polyfit(years[valid_indices], annual_burn_rate[valid_indices], 1)
    trend_burn = slope_burn * 100 if not np.isnan(slope_burn) else np.nan

    # Tendência na Conversão (% em relação à média por ano)
    slope_conv = np.nan
    if len(years) > 1 and not merged_df[col_trans].isnull().all() and len(np.unique(years)) > 1:
        valid_indices = ~merged_df[col_trans].isnull()
        if valid_indices.sum() > 1:
            slope_conv, _ = np.polyfit(years[valid_indices], merged_df[col_trans][valid_indices], 1)

    trend_conv_pct = np.nan
    if not np.isnan(slope_conv) and mean_trans != 0:
        trend_conv_pct = (slope_conv / mean_trans) * 100

    return {
        'total_trans': f"{total_trans:.2f}",
        'mean_annual': f"{mean_trans:,.0f} ± {std_trans:,.0f}".replace(',', '.'),
        'burn_rate': f"{burn_rate:.2f}%" if not np.isnan(burn_rate) else "N/A",
        'trend_burn': f"{trend_burn:+.3f}% per year" if not np.isnan(trend_burn) else "N/A",
        'trend_conv': f"{trend_conv_pct:+.2f}% per year" if not np.isnan(trend_conv_pct) else "N/A"
    }

# Executa cálculos
stats_past = get_summary_stats(df_tranPast, df_metrics_past, 'area_transPast_ha', 'area_firePast_ha')
stats_agri = get_summary_stats(df_tranAgr, df_metrics_agri, 'area_transAgr_ha', 'area_fireAgr_ha')

# Tabela final
summary_data = {
    'Metric': [
        'Total Converted Area (Mha)',
        'Mean Annual Transition (ha ± SD)',
        'Average Burning Rate (%)',
        'Annual Trend in Burning Rate (Slope)',
        'Annual Trend in Conversion (Slope %)'
    ],
    'Native to Pasture': [
        stats_past['total_trans'], stats_past['mean_annual'],
        stats_past['burn_rate'], stats_past['trend_burn'], stats_past['trend_conv']
    ],
    'Native to Agriculture': [
        stats_agri['total_trans'], stats_agri['mean_annual'],
        stats_agri['burn_rate'], stats_agri['trend_burn'], stats_agri['trend_conv']
    ]
}

df_summary = pd.DataFrame(summary_data)
print("-" * 75)
print("TABLE 1: STATISTICAL SUMMARY OF LULC TRANSITIONS AND FIRE METRICS")
print("-" * 75)
print(df_summary.to_string(index=False))
print("-" * 75)
save_table(df_summary, "table1-summary-transitions-fire")

"""# Dados Transição e área queimada (Nativo → Pastagem | Nativo → Agricultura) - V2"""

# ======================================================
# 3) MESCLAR DATASETS E PLOTAGEM (1986–2025)
# ======================================================

# --- Mesclar datasets e filtrar período (1986 a 2025) ---
df_area = (pd.merge(df_tranPast[['Ano','area_transPast_ha']],
                    df_tranAgr[['Ano','area_transAgr_ha']],
                    on='Ano', how='outer').fillna(0).sort_values('Ano'))

df_fire = (pd.merge(df_metrics_past[['Ano','area_firePast_ha']],
                    df_metrics_agri[['Ano','area_fireAgr_ha']],
                    on='Ano', how='outer').fillna(0).sort_values('Ano'))

# Filtro estrito para o período de análise (1986 a 2025)
df_area = df_area[(df_area['Ano'] >= 1986) & (df_area['Ano'] <= 2025)]
df_fire = df_fire[(df_fire['Ano'] >= 1986) & (df_fire['Ano'] <= 2025)]

start_year, final_year = 1986, 2025
color_cropland, color_pasture = '#bd73b8', '#d49b00'
fmt_full = FuncFormatter(lambda x, pos: f'{x:,.0f}'.replace(',', '.'))

# --- Plotagem dos gráficos ---

fig, axes = plt.subplots(1, 2, figsize=(16, 6), dpi=100)

# (a) Converted Area
ax = axes[0]
ax.fill_between(df_area['Ano'], 0, df_area['area_transAgr_ha'],
                color=color_cropland, alpha=0.9, label='Agriculture',
                edgecolor='black', linewidth=0.8)

ax.fill_between(df_area['Ano'], df_area['area_transAgr_ha'],
                df_area['area_transAgr_ha'] + df_area['area_transPast_ha'],
                color=color_pasture, alpha=0.9, label='Pasture',
                edgecolor='black', linewidth=0.8)

ax.set_title('(a) Annual area converted from native vegetation', loc='center', fontsize=14, weight='semibold', pad=15)
ax.set_ylabel('Land-use transition area (ha)', fontsize=13, weight='semibold')
ax.yaxis.set_major_formatter(fmt_full)

# (b) Burned Area
ax = axes[1]
ax.fill_between(df_fire['Ano'], 0, df_fire['area_fireAgr_ha'],
                color=color_cropland, alpha=0.9, label='Agriculture',
                edgecolor='black', linewidth=0.8)

ax.fill_between(df_fire['Ano'], df_fire['area_fireAgr_ha'],
                df_fire['area_fireAgr_ha'] + df_fire['area_firePast_ha'],
                color=color_pasture, alpha=0.9, label='Pasture',
                edgecolor='black', linewidth=0.8)

ax.set_title('(b) Annual burned area on land converted from native vegetation', loc='center', fontsize=14, weight='semibold', pad=15)
ax.set_ylabel('Burned area (ha)', fontsize=13, weight='semibold')
ax.yaxis.set_major_formatter(fmt_full)

# Formatação visual dos eixos
xticks = [start_year] + list(range(1990, 2021, 5)) + [final_year]
for ax in axes:
    ax.set_xlabel('Year', fontsize=13, weight='semibold')
    ax.set_xlim(start_year, final_year)
    ax.set_xticks(xticks)
    ax.tick_params(axis='both', labelsize=12)
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.grid(False)

# Legenda centralizada
handles, labels = axes[0].get_legend_handles_labels()
fig.legend(handles, labels, loc='lower center', ncol=2, frameon=False, fontsize=12, bbox_to_anchor=(0.5, 0.02))

plt.tight_layout(rect=[0, 0.08, 1, 0.95])
plt.show()

save_figure(fig, 'f3-annual-conversion-burned-area', bbox_inches='tight')

# ======================================================
# Dashboard data export (not in the notebook): the yearly series behind
# Figure 3, plus the same series split by native vegetation origin.
# ======================================================
from common import save_json

ORIGIN_LABELS = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna',
                 'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
years_out = list(range(start_year, final_year + 1))

def _series(df, col):
    return df.set_index('Ano')[col].reindex(years_out).fillna(0).tolist()

def _by_origin(path, year_col, origin_col, value_col, round_each):
    d = pd.read_csv(path)
    d = d.assign(year=pd.to_numeric(d[year_col], errors='coerce'),
                 value=pd.to_numeric(d[value_col], errors='coerce').fillna(0))
    if round_each:
        d['value'] = d['value'].round()
    d = d.dropna(subset=['year']).astype({'year': 'int64'})
    out = {}
    for code, label in ORIGIN_LABELS.items():
        s = d[d[origin_col] == code].groupby('year')['value'].sum()
        out[label] = s.reindex(years_out).fillna(0).tolist()
    return out

fig3 = {
    'years': years_out,
    'converted': {'pasture': _series(df_area, 'area_transPast_ha'),
                  'agriculture': _series(df_area, 'area_transAgr_ha')},
    'burned': {'pasture': _series(df_fire, 'area_firePast_ha'),
               'agriculture': _series(df_fire, 'area_fireAgr_ha')},
    'converted_by_origin': {
        'pasture': _by_origin(raw('csv-annual-area-cerrado-4origens-ToPasture.csv'), 'Ano', 'Origem', 'Área ha', False),
        'agriculture': _by_origin(raw('csv-annual-area-cerrado-4origens-ToAgriculture.csv'), 'Ano', 'Origem', 'Área ha', False)},
    'burned_by_origin': {
        'pasture': _by_origin(raw('csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv'), 'year_to', 'origin_class', 'area_fire_year_transition_ha', True),
        'agriculture': _by_origin(raw('csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'), 'year_to', 'origin_class', 'area_fire_year_transition_ha', True)},
}
# Figure S2 (b), by five-year period and native vegetation type, both destinations together:
# burned area added up / converted area added up, in %
starts = range(0, len(years_out), 5)
both = lambda key, o, k: sum(sum(fig3[key][t][o][k:k + 5]) for t in ('pasture', 'agriculture'))
fig3['periods'] = {'label': [f'{years_out[k]}–{years_out[k + 4]}' for k in starts],
                   'by_origin': {o: [100 * both('burned_by_origin', o, k) / both('converted_by_origin', o, k) for k in starts] for o in ORIGIN_LABELS.values()}}
save_json(fig3, 'fig3')
