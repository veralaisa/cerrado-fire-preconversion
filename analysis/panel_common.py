# -*- coding: utf-8 -*-
"""Names, colors and tables of data/raw/ shared by the scripts. It writes nothing.

  conversion year   all the pixels that changed from native vegetation to pasture or agriculture in the same calendar year
  relative year t   years counted from the conversion year (t = 0)

Reads  data/raw/csv-annual-area-cerrado-4origens-*.csv (converted area and nearest-fire metrics)
"""
import re

import pandas as pd

from common import raw

LBL = {'Formacao_Florestal': 'Forest', 'Formacao_Savanica': 'Savanna',
       'Formacao_Campestre': 'Grassland', 'Campo_Alagado': 'Wetlands'}
C_NAT, C_PAST, C_AGRI = '#3d5a35', '#d4a328', '#b574b1'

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
