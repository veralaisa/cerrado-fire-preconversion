# -*- coding: utf-8 -*-
"""Figure 6 and Table S3: burned area before and after conversion.

Generates  data/fig6-before-after.json, tables/table-S3-before-after (CSV and Excel)
Reads      data/v3/csv-annual-burned-4origens-*.csv (GEE script 45)
Paper      Sections 2.3 and 3.3; also read by graphical_abstract.py and fig9_tableS4_tests.py

  rate    hectares burned per year / hectares converted (% per year), every fire counted
  change  100 x (rate after / rate before - 1)

Only conversions of 1990-2020, observed in all the years from t = -5 to t = +5, so the
two windows have the same length and the same areas. The conversion year (t = 0) is in
neither window. 95% CI: block bootstrap over conversion years.

  earlier  burned area in each of the 5 years before conversion compared with the mean of the
           earlier years (t = -31 to -6) of the same areas. Only conversion years with at
           least 5 earlier years observed (1995-2020).
  three    burned percentage in the earlier years, the 5 years before and the 5 years after, all
           with the same areas (conversions of 1995-2020). Drawn in Figure 6.

p: two-sided, from the same replicates; Holm within each family (all native vegetation; types).
"""
import os
import sys

import numpy as np
import pandas as pd
from openpyxl.styles import Alignment

from common import MISSING_DATA, TABLES, save_json, save_table
from paper_common import COHORTS, LBL, ORIGINS, TARGETS, annual_missing, boot_index, ci, load_annual, relative
from trends import holm

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

KEEP = (COHORTS >= 1990) & (COHORTS <= 2020)
IDX = boot_index(KEEP.sum())
EARLY = (COHORTS >= 1995) & (COHORTS <= 2020)
EIDX = np.vstack([np.arange(EARLY.sum()), boot_index(EARLY.sum())])  # row 0 = data


def pval(d):
    return min(1, 2 * (min((d <= 0).sum(), (d >= 0).sum()) + 1) / (len(d) + 1))


def earlier(b):
    ha = relative(b)[EARLY]
    ref = ha.loc[:, -31:-6].mean(axis=1).to_numpy()[EIDX].sum(1)

    def row(first, last):
        d = 100 * (ha.loc[:, first:last].mean(axis=1).to_numpy()[EIDX].sum(1) / ref - 1)
        lo, hi = ci(d[1:])
        return {'from': first, 'to': last, 'change': d[0], 'lo': lo, 'hi': hi, 'p': pval(d[1:])}
    return {'years': [row(t, t) for t in range(-5, 0)], 'mean': row(-5, -1)}


def three(b, a):
    ha, area = relative(b)[EARLY], a[EARLY][EIDX].sum(1)
    out, draws = {}, {}
    for k, first, last in [('early', -31, -6), ('pre', -5, -1), ('post', 1, 5)]:
        d = draws[k] = 100 * ha.loc[:, first:last].mean(axis=1).to_numpy()[EIDX].sum(1) / area
        lo, hi = ci(d[1:])
        out[k] = {'rate': d[0], 'lo': lo, 'hi': hi}
    d = 100 * (draws['post'] / draws['pre'] - 1)
    lo, hi = ci(d[1:])
    return {**out, 'change': {'change': d[0], 'lo': lo, 'hi': hi, 'p': pval(d[1:])}}


def compare(b, a):
    ha, area = relative(b)[KEEP], a[KEEP]
    assert not ha.loc[:, -5:5].isna().any().any()

    def rate(first, last):
        y = ha.loc[:, first:last].mean(axis=1).to_numpy()
        return 100 * y.sum() / area.sum(), 100 * y[IDX].sum(1) / area[IDX].sum(1)

    def row(first, last):
        p, d = rate(first, last)
        lo, hi = ci(d)
        return {'from': first, 'to': last, 'rate': p, 'lo': lo, 'hi': hi}

    (p0, d0), (p1, d1) = rate(-5, -1), rate(1, 5)
    lo, hi = ci(100 * (d1 / d0 - 1))
    return {'pre': row(-5, -1), 'post': row(1, 5), 'years': [row(t, t) for t in range(-5, 6)],
            'change': {'change': 100 * (p1 / p0 - 1), 'lo': lo, 'hi': hi, 'p': pval(100 * (d1 / d0 - 1))},
            'area': area.sum(), 'cohorts': [ha.loc[:, a:z].mean(axis=1).to_numpy() for a, z in [(-5, -1), (1, 5)]], 'conv': area,
            'earlier': earlier(b), 'three': three(b, a)}


num = lambda v: f'{v:+.0f}'.replace('-', '−')
ptxt = lambda p: '< 0.001' if p < .001 else f'{p:.3f}' if p < .1 else f'{p:.2f}'
out = {}
for target, _ in TARGETS:
    B, A = load_annual(target)
    parts = {'All': (B.sum(0), A.sum(0)), **{LBL[o]: (B[i], A[i]) for i, o in enumerate(ORIGINS)}}
    out[target.lower()] = {n: compare(b, a) for n, (b, a) in parts.items()}

cells = [(t, n, r) for t, d in out.items() for n, r in d.items()]
for fam in (True, False):  # the families of Figure 6: all native vegetation, vegetation types
    own = [r for _, n, r in cells if (n == 'All') == fam]
    for q in ([r['change'] for r in own], [r['earlier']['mean'] for r in own], [r['three']['change'] for r in own], [y for r in own for y in r['earlier']['years']]):
        for x, v in zip(q, holm([x['p'] for x in q])):
            x['p_holm'], x['significant'] = float(v), bool(v < .05)

name = lambda n: 'All native vegetation' if n == 'All' else n
years = COHORTS[KEEP]
table, summary, yearly, cohort, before = [], [], [], [], []
periods = []
for t, n, r in cells:
    pre, post = r.pop('cohorts')
    area, total, c, e = r.pop('conv'), r.pop('area'), r['change'], r['earlier']['mean']
    fall = int((post < pre).sum())
    key = {'Native vegetation type': name(n), 'Converted to': t.capitalize()}
    w = r['three']
    periods.append({**key, **{f'{l} (% of area per year){x}': w[k][v] for k, l in [('early', 'Earlier years, t = −31 to −6'), ('pre', '5 years before'), ('post', '5 years after')] for v, x in [('rate', ''), ('lo', ', CI low'), ('hi', ', CI high')]},
                    'Before vs earlier years (%)': e['change'], 'After vs before (%)': w['change']['change'], 'After vs before, CI low': w['change']['lo'], 'After vs before, CI high': w['change']['hi'], 'p (Holm), after vs before': w['change']['p_holm']})
    star = lambda q: '*' if q['significant'] else ''
    # same columns as in the manuscript; the confidence intervals are in the spreadsheet
    table.append({**key, 'Five years before (% per year)': f"{r['pre']['rate']:.2f}", 'Five years after (% per year)': f"{r['post']['rate']:.2f}",
                  'Change after conversion (%)': num(c['change']), 'p-value': ptxt(c['p_holm']) + star(c), 'Change before conversion vs. earlier years (%)': num(e['change']) + star(e)})
    summary.append({**key, 'Converted area (ha)': total, 'Burned before (ha per year)': pre.sum(), 'Burned after (ha per year)': post.sum(),
                    **{f'{l} (% of area per year){x}': r[k][v] for k, l in [('pre', '5 years before'), ('post', '5 years after')] for v, x in [('rate', ''), ('lo', ', CI low'), ('hi', ', CI high')]},
                    'Change, after vs before (%)': c['change'], 'CI low': c['lo'], 'CI high': c['hi'], 'p': c['p'], 'p (Holm)': c['p_holm'], 'Conversion years with a decrease (of 31)': fall})
    yearly += [{**key, 'Year relative to conversion (t)': y['from'], 'Burned (% of area per year)': y['rate'], 'CI low': y['lo'], 'CI high': y['hi']} for y in r['years']]
    cohort += [{**key, 'Conversion year': int(y), 'Converted area (ha)': a, '5 years before (% of area per year)': 100 * u / a, '5 years after (% of area per year)': 100 * v / a,
                'Change (%)': 100 * (v / u - 1) if u else np.nan} for y, a, u, v in zip(years, area, pre, post)]
    before += [{**key, 'Years relative to conversion': f"{y['from']}" if y['from'] == y['to'] else 'mean of −5 to −1', 'Change vs mean of t = −31 to −6 (%)': y['change'], 'CI low': y['lo'], 'CI high': y['hi'], 'p': y['p'], 'p (Holm)': y['p_holm']}
               for y in [*r['earlier']['years'], r['earlier']['mean']]]
save_json(out, 'fig6-before-after')
order = [name(n) for _, n, _ in cells]
table.sort(key=lambda q: order.index(q['Native vegetation type']))    # by vegetation type, pasture and then agriculture
save_table(pd.DataFrame(table), 'table-S3-before-after')
notes = pd.DataFrame({'Sheet': ['Summary', 'By relative year', 'By conversion year', 'Before vs earlier years', 'Three periods'], 'Content': [
    'Five years before (t = −5 to −1) and after (t = +1 to +5) conversion, conversions of 1990–2020',
    'Percentage of the converted area burned in each year from t = −5 to t = +5',
    'The same comparison within each of the 31 conversion years',
    'Each of the five years before conversion, and their mean, compared with the mean of the earlier years (t = −31 to −6) of the same areas; conversions of 1995–2020, with at least five earlier years observed',
    'Earlier years, five years before and five years after conversion, all with the same areas, conversions of 1995–2020 (Figure 6)']})
with pd.ExcelWriter(os.path.join(TABLES, 'table-S3-before-after.xlsx'), engine='openpyxl') as w:
    for sheet, d in [('Read me', notes), ('Summary', summary), ('By relative year', yearly), ('By conversion year', cohort), ('Before vs earlier years', before), ('Three periods', periods)]:
        d = pd.DataFrame(d)
        d.to_excel(w, sheet_name=sheet, index=False)
        ws = w.sheets[sheet]
        ws.freeze_panes = 'A2'
        for col, h in zip(ws.columns, d.columns):
            ws.column_dimensions[col[0].column_letter].width = 110 if h == 'Content' else max(12, min(30, len(h) + 2))
            for x in col[1:]:
                x.number_format = '#,##0' if '(ha' in h else '0.000' if h.startswith('p') else '0.00' if isinstance(x.value, float) else 'General'
            col[0].alignment = Alignment(wrap_text=True, vertical='top')
print(pd.DataFrame(table).to_string(index=False))
print(pd.DataFrame(before).query("`Native vegetation type` in ['All native vegetation', 'Forest']").round(3).to_string(index=False))
