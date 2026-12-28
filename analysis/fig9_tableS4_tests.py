# -*- coding: utf-8 -*-
"""Figure 9 (fire seasonality), Table S4 (slopes before conversion) and the statistical tests of every figure.

Generates  data/fig9-seasonality.json, data/tests.json, tables/table-S4-slope-before-conversion.csv, tables/tests-*.csv,
           results/statistical-tests.md (in the repository)
Reads      data/raw/csv-monthly-areaHa-prepos-*.csv, data/v3/csv-annual-burned-4origens-*.csv (GEE script 45),
           build/data/fig3-figS3-conversion.json, build/data/fig6-before-after.json and fig7_frequency.py
Paper      Sections 2.3, 2.5, 3.2 and 3.6

  Figure S3      trend over the conversion years (Figure 3: Table S2, tableS2_conversion_year.py): Mann-Kendall with an AR(1)
                 sieve bootstrap (trends.py), and Sen's slope
  Figures 4, 5   slope of the burned % from t = -5 to t = -1, and year of the peak
  Figure 6       5 years after x 5 years before conversion, all and by native vegetation type
  Figure 7       change in the area by number of fires
  Figure 9       change in the share of each month

Except for the trends, the unit is the conversion year, resampled in blocks of three
(4,000 draws, as in the confidence intervals of the figures). The two-sided p is twice
the smaller share of draws on either side of zero; the smallest possible is 0.0005.
p (Holm) corrects for the number of tests in the same table.
Hectares or pixels are never treated as independent observations.
"""
import json
import os
import sys

import numpy as np
import pandas as pd

from common import DATA, MISSING_DATA, ROOT, raw, save_json, save_table
from fig7_frequency import long as FREQUENCY
from trends import holm, mann_kendall
from paper_common import COHORTS, LBL, MONTH_FILES, ORIGINS, TARGETS, annual_missing, boot_index, load_annual, relative

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

L = lambda en, pt: {'en': en, 'pt': pt}
DEST = {'Pasture': L('Pasture', 'Pastagem'), 'Agriculture': L('Agriculture', 'Agricultura')}
TYPE = {'All': L('All native vegetation', 'Toda a vegetação nativa'), 'Forest': L('Forest', 'Floresta'), 'Savanna': L('Savanna', 'Savana'),
        'Grassland': L('Grassland', 'Campo'), 'Wetlands': L('Wetlands', 'Áreas úmidas')}
H_DEST, H_TYPE, H_P, H_HOLM = L('Converted to', 'Convertido para'), L('Native vegetation', 'Vegetação nativa'), L('p', 'p'), L('p (Holm)', 'p (Holm)')
num = lambda v, d=0: f'{v:+.{d}f}'.replace('-', '−')
rng = lambda e, lo, hi, d=0, u='': f'{num(e, d)}{u} [{num(lo, d)}, {num(hi, d)}]'
ptxt = lambda p: '< 0.001' if p < .001 else f'{p:.3f}' if p < .1 else f'{p:.2f}'


def boot(point, draws):
    """Estimate, 95% CI and two-sided p against zero."""
    d = np.asarray(draws, float)
    d = d[np.isfinite(d)]
    p = min(1, 2 * (min((d <= 0).sum(), (d >= 0).sum()) + 1) / (len(d) + 1))
    return point, *np.percentile(d, [2.5, 97.5]), p


out = {}


def add(fig, title, head, rows, ps, note, adjust=True):
    """rows: lists of cells; the p-value columns are appended here."""
    adj = holm(ps)
    out.setdefault(fig, []).append({
        'title': title, 'head': head + [H_P] + ([H_HOLM] if adjust else []), 'note': note,
        'rows': [r + [ptxt(p)] + ([ptxt(q)] if adjust else []) for r, p, q in zip(rows, ps, adj)],
        'significant': [bool((q if adjust else p) < .05) for p, q in zip(ps, adj)]})


with open(os.path.join(DATA, 'fig3-figS3-conversion.json'), encoding='utf-8') as f:
    F3 = json.load(f)
ANNUAL = {t: load_annual(t) for t, _ in TARGETS}
NAMES = ['All', *[LBL[o] for o in ORIGINS]]
pick = lambda X, name: X.sum(0) if name == 'All' else X[NAMES.index(name) - 1]

# ---------- Figure S3: trends ----------
MK = L('Sen’s slope (median change per year); 95% CI and p of the Mann–Kendall statistic from an AR(1) sieve bootstrap, which accounts for autocorrelation. Hectares are divided by the mean of the 40 years.',
       'Inclinação de Sen (mudança mediana por ano); IC 95% e p da estatística de Mann–Kendall por bootstrap AR(1), que considera a autocorrelação. Os hectares são divididos pela média dos 40 anos.')
SLOPE = L('Slope per year [95% CI]', 'Inclinação por ano [IC 95%]')
WHAT = [('conv', L('Converted area (% of the mean)', 'Área convertida (% da média)')), ('share', L('Burned / converted (percentage points)', 'Queimada / convertida (pontos percentuais)'))]


def series(t, name):
    one = lambda m, t: np.array(F3[m][t.lower()] if name == 'All' else F3[m + '_by_origin'][t.lower()][name], float)
    g = lambda m: one(m, t) if t else sum(one(m, q) for q, _ in TARGETS)          # t = None: both destinations
    c, b = g('converted'), g('burned')
    return {'conv': 100 * c / c.mean(), 'share': 100 * b / c}


rows, ps = [], []
for t, _ in TARGETS:
    for name in NAMES[1:]:
        for key, lab in WHAT:
            e, lo, hi, p = mann_kendall(series(t, name)[key])
            rows.append([DEST[t], TYPE[name], lab, rng(e, lo, hi, 2)])
            ps.append(p)
add('figS3', L('Trend from 1986 to 2025', 'Tendência de 1986 a 2025'), [H_DEST, H_TYPE, L('Series', 'Série'), SLOPE], rows, ps, MK)
rows, ps = [], []
for name in NAMES[1:]:                                                    # the series drawn in Figure S3
    for key, lab in WHAT:
        e, lo, hi, p = mann_kendall(series(None, name)[key])
        rows.append([TYPE[name], lab, rng(e, lo, hi, 2)])
        ps.append(p)
add('figS3', L('Trend from 1986 to 2025, both destinations together', 'Tendência de 1986 a 2025, os dois destinos juntos'), [H_TYPE, L('Series', 'Série'), SLOPE], rows, ps, MK)

# ---------- Figures 4 and 5: is fire rising, and when is the peak ----------
keep = (COHORTS >= 1990) & (COHORTS <= 2020)                             # the fixed group of Figure 6
IDX = np.vstack([np.arange(keep.sum()), boot_index(keep.sum())])          # row 0 = data
for fig, names in [('fig4', ['All']), ('fig5', NAMES[1:])]:
    rows, ps = [], []
    for t, _ in TARGETS:
        B, A = ANNUAL[t]
        for name in names:
            ha, area = relative(pick(B, name))[keep].loc[:, -10:-1].to_numpy(), pick(A, name)[keep]
            r = 100 * ha[IDX].sum(1) / area[IDX].sum(1)[:, None]          # draws x t (-10 to -1)
            x = np.arange(-5, 0)
            sl = (r[:, 5:] * (x - x.mean())).sum(1) / ((x - x.mean()) ** 2).sum()
            e, lo, hi, p = boot(sl[0], sl[1:])
            pk = r[:, 5:].argmax(1) - 5
            share = 100 * (pk[1:] == pk[0]).mean()
            rows.append([DEST[t], *([TYPE[name]] if fig == 'fig5' else []), rng(e, lo, hi, 2), f'{pk[0]}'.replace('-', '−') + f' ({share:.0f}%)'])
            ps.append(p)
    add(fig, L('Is fire rising in the 5 years before conversion?', 'O fogo sobe nos 5 anos antes da conversão?'),
        [H_DEST, *([H_TYPE] if fig == 'fig5' else []), L('Slope from t = −5 to −1, percentage points per year [95% CI]', 'Inclinação de t = −5 a −1, pontos percentuais por ano [IC 95%]'),
         L('Peak year, t = −5 to −1 (% of draws with the same peak)', 'Ano do pico, t = −5 a −1 (% das réplicas com o mesmo pico)')], rows, ps,
        L('Conversions of 1990–2020 (fixed group), observed in all the years from t = −5 to t = −1. p is for the slope.',
          'Conversões de 1990–2020 (grupo fixo), observadas em todos os anos de t = −5 a t = −1. O p é o da inclinação.'))

# ---------- Figure 6: 5 years after x 5 years before, conversions of 1990-2020 ----------
H_CH = L('Change (%) [95% CI]', 'Mudança (%) [IC 95%]')
full = (COHORTS >= 1990) & (COHORTS <= 2020)
FIDX = np.vstack([np.arange(full.sum()), boot_index(full.sum())])


def after_before(t, name):
    ha = relative(pick(ANNUAL[t][0], name))[full]
    pre, post = (ha.loc[:, a:b].sum(axis=1).to_numpy()[FIDX].sum(1) for a, b in [(-5, -1), (1, 5)])
    c = 100 * (post / pre - 1)
    return boot(c[0], c[1:])


for names in [['All'], NAMES[1:]]:
    rows, ps = [], []
    for t, _ in TARGETS:
        for name in names:
            e, lo, hi, p = after_before(t, name)
            rows.append([DEST[t], TYPE[name], rng(e, lo, hi)])
            ps.append(p)
    add('fig6', L('5 years after compared with 5 years before' + (', by native vegetation type' if len(names) > 1 else ''), '5 anos depois comparados com 5 anos antes' + (', por fitofisionomia' if len(names) > 1 else '')), [H_DEST, H_TYPE, H_CH], rows, ps,
        L('Conversions of 1990–2020, observed in all the years of both periods. Block bootstrap over conversion years.', 'Conversões de 1990–2020, observadas em todos os anos dos dois períodos. Bootstrap em blocos de anos de conversão.'))

# ---------- Figure 7: number of fires ----------
CLS = {'2 or more': L('2 or more', '2 ou mais'), '10+': L('10 or more', '10 ou mais')}
rows, ps = [], []
for t, _ in TARGETS:
    for r in FREQUENCY[t.lower()]:
        rows.append([DEST[t], CLS.get(r['name'], r['name']), f"{r['pre']['rate']:.1f}", f"{r['post']['rate']:.1f}", rng(r['change'], r['lo'], r['hi'])])
        ps.append(r['p'])
add('fig7', L('Did the area with each number of years with fire change?', 'A área com cada número de anos com fogo mudou?'),
    [H_DEST, L('Years with fire', 'Anos com fogo'), L('Before (% of the area)', 'Antes (% da área)'), L('After (% of the area)', 'Depois (% da área)'), H_CH], rows, ps,
    L('Conversions of 1990–2020, all the years observed, with the same weight for each conversion year. The chi-square test on hectares is not used: it treats each hectare as independent and is always significant.', 'Conversões de 1990–2020, todos os anos observados, com o mesmo peso para cada ano de conversão. O teste qui-quadrado sobre hectares não é usado: ele trata cada hectare como independente e dá sempre significativo.'))

# ---------- Figure 9: seasonality ----------
MON = [L(e, p) for e, p in zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split())]


# conversions of 1990-2020, as in Figures 4 to 7; all the years observed before and after conversion
mrows, mps, share = [], [], {}
for t, _ in TARGETS:
    d = pd.read_csv(raw(MONTH_FILES[t]))
    d = d[pd.to_numeric(d['year_to'], errors='coerce').between(1990, 2020)].sort_values('year_to')
    sh = []
    for side in ('pre', 'post'):
        m = d[[f'{side}_m{k:02d}' for k in range(1, 13)]].apply(pd.to_numeric, errors='coerce').fillna(0).to_numpy(float)
        tot = m.sum(1, keepdims=True)
        sh.append(np.divide(m, tot, out=np.full_like(m, np.nan), where=tot > 0))
    ok = ~np.isnan(sh[0][:, 0]) & ~np.isnan(sh[1][:, 0])
    i = np.vstack([np.arange(ok.sum()), boot_index(ok.sum())])
    pre, post = (s[ok][i].mean(1) for s in sh)                            # draws x month
    dm = 100 * (post - pre)
    share[t.lower()] = {w: dict(zip(('c', 'lo', 'hi'), (v[0].tolist(), *np.percentile(v[1:], [2.5, 97.5], axis=0).tolist()))) for w, v in [('pre', 100 * pre), ('post', 100 * post), ('delta', dm)]}
    for k in range(12):
        e, lo, hi, p = boot(dm[0, k], dm[1:, k])
        mrows.append([DEST[t], MON[k], f'{100 * pre[0, k]:.1f}', f'{100 * post[0, k]:.1f}', rng(e, lo, hi, 1)])
        mps.append(p)
add('fig9', L('Did the share of each month change?', 'A proporção de cada mês mudou?'), [H_DEST, L('Month', 'Mês'), L('Before (%)', 'Antes (%)'), L('After (%)', 'Depois (%)'),
    L('Difference, percentage points [95% CI]', 'Diferença, pontos percentuais [IC 95%]')], mrows, mps, L('Conversions of 1990–2020. Figure 9 shows an asterisk only for significant changes of at least 2 percentage points.', 'Conversões de 1990–2020. A Figura 9 mostra asterisco só nas mudanças significativas de pelo menos 2 pontos percentuais.'))
save_json({'months': [m['en'] for m in MON], **share}, 'fig9-seasonality')      # Figure 9: means and 95% CI

# ---------- significance ----------
# Significance of every row of the tables: if a result changes, the script stops and the texts of the site and of the paper have to be reviewed.
PATTERN = {'figS3': ['1010011000001000', '10100110'], 'fig4': ['00'], 'fig5': ['10101010'], 'fig6': ['11', '11111111'],
           'fig7': ['1111111111110111111111'], 'fig9': ['111110110111111111011001']}
for fig, tabs in out.items():
    got = [''.join('01'[s] for s in q['significant']) for q in tabs]
    assert got == PATTERN[fig], f'{fig}: significance changed, review the texts and PATTERN: {got}'
save_json(out, 'tests')
en = lambda c: c['en'] if isinstance(c, dict) else c
# Table S4: slopes before conversion, Figures 4 and 5
SLOPES = [[r[0]['en'], v, *r[k:]] for q, k in [(out['fig4'][0], 1), (out['fig5'][0], 2)] for r in q['rows'] for v in ['All native vegetation' if k == 1 else en(r[1])]]
flags = out['fig4'][0]['significant'] + out['fig5'][0]['significant']
rows = []
for (dest, veg, slope, *_, p_holm), sig in zip(SLOPES, flags):       # same columns as in the manuscript
    value, ci = slope.rstrip(']').split(' [')
    rows.append([veg, dest, value, ci.replace(', ', ' to '), p_holm + ('*' if sig else '')])
order = [r[0] for r in rows]
rows.sort(key=lambda r: order.index(r[0]))
save_table(pd.DataFrame(rows, columns=['Native vegetation type', 'Converted to', 'Slope (p.p. per year)', '95% CI', 'p-value (Holm)']), 'table-S4-slope-before-conversion')
for fig, tabs in out.items():
    for k, q in enumerate(tabs):
        df = pd.DataFrame([[en(c) for c in r] for r in q['rows']], columns=[en(h) for h in q['head']])
        save_table(df, f'tests-{fig}-{k + 1}')
        print(f"\n## {fig}: {q['title']['en']}")
        print(df.to_string(index=False))

# The same tables in the repository, to be read on GitHub
lines = ['# Statistical tests', '', 'Written by `analysis/fig9_tableS4_tests.py`. Values in brackets are 95% confidence intervals; bold rows have p (Holm) < 0.05.', '']
for fig, tabs in out.items():
    for q in tabs:
        lines += [f"## {fig.replace('fig', 'Figure ')}. {q['title']['en']}", '', '| ' + ' | '.join(en(h) for h in q['head']) + ' |', '|' + '---|' * len(q['head'])]
        lines += ['| ' + ' | '.join(f'**{en(c)}**' if sig else en(c) for c in r) + ' |' for r, sig in zip(q['rows'], q['significant'])] + ['', en(q['note']), '']
with open(os.path.join(ROOT, 'results', 'statistical-tests.md'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(lines))
