# -*- coding: utf-8 -*-
"""Figure 3 (annual conversion and burned area) and Figure S3 (by native vegetation type).

Generates  data/fig3-figS3-conversion.json, drawn by dashboard/js/explore.js
Reads      data/raw/: converted area (NatToPasture, NatToAgriculture, 4origens-ToPasture, 4origens-ToAgriculture)
           and burned area in the conversion year (the four FireMetrics files)
Paper      Sections 2.3 and 3.1; trends in Table S2 and in fig9_tableS4_tests.py
"""
import os

import pandas as pd

from common import raw, require, save_json

# Fire in the conversion year: files of all native vegetation or, when absent, the files by origin.
# Both are summed by year, and each pixel has a single origin, so the yearly totals are the same.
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

# Yearly totals, summed over the four native vegetation types

# Area converted to pasture
df_tranPast = (
    pd.read_csv(raw('csv-annual-area-cerrado-NatToPasture-Col11.csv'))
      .rename(columns={'Área ha': 'area_transPast_ha'})
      .assign(Ano=lambda d: pd.to_numeric(d['Ano'], errors='coerce'),
              area_transPast_ha=lambda d: pd.to_numeric(d['area_transPast_ha'], errors='coerce'))
      .dropna(subset=['Ano', 'area_transPast_ha'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_transPast_ha'].sum()
)

# Burned in the conversion year, pasture
df_metrics_past = (
    pd.read_csv(metrics_csv_past)
      .assign(Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
              area_firePast_ha=lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round().astype(int))
      .dropna(subset=['Ano'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_firePast_ha'].sum()
)

# Area converted to agriculture
df_tranAgr = (
    pd.read_csv(raw('csv-annual-area-cerrado-NatToAgriculture-Col11.csv'))
      .rename(columns={'Área ha': 'area_transAgr_ha'})
      .assign(Ano=lambda d: pd.to_numeric(d['Ano'], errors='coerce'),
              area_transAgr_ha=lambda d: pd.to_numeric(d['area_transAgr_ha'], errors='coerce'))
      .dropna(subset=['Ano', 'area_transAgr_ha'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_transAgr_ha'].sum()
)

# Burned in the conversion year, agriculture
df_metrics_agri = (
    pd.read_csv(metrics_csv_agri)
      .assign(Ano=lambda d: pd.to_numeric(d['year_to'], errors='coerce'),
              area_fireAgr_ha=lambda d: pd.to_numeric(d['area_fire_year_transition_ha'], errors='coerce').fillna(0).round().astype(int))
      .dropna(subset=['Ano'])
      .astype({'Ano': 'int64'})
      .groupby('Ano', as_index=False)['area_fireAgr_ha'].sum()
)

df_area = (pd.merge(df_tranPast[['Ano','area_transPast_ha']],
                    df_tranAgr[['Ano','area_transAgr_ha']],
                    on='Ano', how='outer').fillna(0).sort_values('Ano'))

df_fire = (pd.merge(df_metrics_past[['Ano','area_firePast_ha']],
                    df_metrics_agri[['Ano','area_fireAgr_ha']],
                    on='Ano', how='outer').fillna(0).sort_values('Ano'))

df_area = df_area[(df_area['Ano'] >= 1986) & (df_area['Ano'] <= 2025)]
df_fire = df_fire[(df_fire['Ano'] >= 1986) & (df_fire['Ano'] <= 2025)]

start_year, final_year = 1986, 2025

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
# By five-year period and native vegetation type, both destinations together:
# burned area added up / converted area added up, in %
starts = range(0, len(years_out), 5)
both = lambda key, o, k: sum(sum(fig3[key][t][o][k:k + 5]) for t in ('pasture', 'agriculture'))
fig3['periods'] = {'label': [f'{years_out[k]}–{years_out[k + 4]}' for k in starts],
                   'by_origin': {o: [100 * both('burned_by_origin', o, k) / both('converted_by_origin', o, k) for k in starts] for o in ORIGIN_LABELS.values()}}
save_json(fig3, 'fig3-figS3-conversion')
