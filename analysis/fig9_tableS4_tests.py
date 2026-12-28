# -*- coding: utf-8 -*-
"""Figure 9 (fire seasonality), Table S4 (slopes before conversion) and the statistical tests of every figure.

Generates  data/fig9-seasonality.json, data/tests.json, tables/table-S4-slope-before-conversion.csv, tables/tests-*.csv
Reads      data/raw/csv-monthly-areaHa-prepos-*.csv, data/v3/csv-annual-burned-4origens-*.csv (GEE script 45),
           build/data/fig3-figS3-conversion.json, build/data/fig6-before-after.json and fig7_frequency.py
Paper      Sections 2.3, 2.5, 3.2 and 3.6

  Figure S3      trend over the conversion years (Figure 3: Table S2, tableS2_conversion_year.py): Mann-Kendall with an AR(1)
                 sieve bootstrap (trends.py), and Sen's slope
  Figures 4, 5   slope of the burned % from t = -5 to t = -1, and year of the peak
  Figure 6       5 years after x 5 years before conversion, all and by native vegetation type
  Figure 7       change in the area by number of fires
  Figure 9       change in the mean date and in the concentration of the fire season,
                 and in the share of each month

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

from common import DATA, MISSING_DATA, raw, save_json, save_table
from fig7_frequency import long as FREQUENCY, two as TWICE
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
CLS = {'At least once': L('At least once', 'Pelo menos uma vez'), '10+': L('10 or more', '10 ou mais')}
rows, ps = [], []
for t, _ in TARGETS:
    for r in FREQUENCY[t.lower()]:
        rows.append([DEST[t], CLS.get(r['name'], r['name']), f"{r['pre']['rate']:.1f}", f"{r['post']['rate']:.1f}", rng(r['change'], r['lo'], r['hi'])])
        ps.append(r['p'])
add('fig7', L('Did the area with each number of years with fire change?', 'A área com cada número de anos com fogo mudou?'),
    [H_DEST, L('Years with fire', 'Anos com fogo'), L('Before (% of the area)', 'Antes (% da área)'), L('After (% of the area)', 'Depois (% da área)'), H_CH], rows, ps,
    L('Conversions of 1990–2020, all the years observed, with the same weight for each conversion year. The chi-square test on hectares is not used: it treats each hectare as independent and is always significant.', 'Conversões de 1990–2020, todos os anos observados, com o mesmo peso para cada ano de conversão. O teste qui-quadrado sobre hectares não é usado: ele trata cada hectare como independente e dá sempre significativo.'))

# ---------- Figure 9: seasonality ----------
ANG = 2 * np.pi * (np.arange(12) + .5) / 12
MON = [L(e, p) for e, p in zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split())]


def date(day):
    d = pd.Timestamp('2001-01-01') + pd.Timedelta(days=float(day))
    return L(f"{d.day} {MON[d.month - 1]['en']}", f"{d.day} {MON[d.month - 1]['pt'].lower()}")


# conversions of 1990-2020, as in Figures 4 to 7; all the years observed before and after conversion
rows, ps, mrows, mps, share = [], [], [], [], {}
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
    z0, z1 = pre @ np.exp(1j * ANG), post @ np.exp(1j * ANG)
    shift, conc = np.angle(z1 / z0) * 365 / (2 * np.pi), np.abs(z1) - np.abs(z0)
    mean_day = lambda z: (np.angle(z[0]) % (2 * np.pi)) * 365 / (2 * np.pi)
    e, lo, hi, p = boot(shift[0], shift[1:])
    rows.append([DEST[t], L('Mean date of fire (days)', 'Data média do fogo (dias)'), date(mean_day(z0)), date(mean_day(z1)), rng(e, lo, hi)])
    ps.append(p)
    e, lo, hi, p = boot(conc[0], conc[1:])
    rows.append([DEST[t], L('Concentration of the season (0 to 1)', 'Concentração da estação (0 a 1)'), f'{abs(z0[0]):.2f}', f'{abs(z1[0]):.2f}', rng(e, lo, hi, 2)])
    ps.append(p)
    dm = 100 * (post - pre)
    share[t.lower()] = {w: dict(zip(('c', 'lo', 'hi'), (v[0].tolist(), *np.percentile(v[1:], [2.5, 97.5], axis=0).tolist()))) for w, v in [('pre', 100 * pre), ('post', 100 * post), ('delta', dm)]}
    for k in range(12):
        e, lo, hi, p = boot(dm[0, k], dm[1:, k])
        mrows.append([DEST[t], MON[k], f'{100 * pre[0, k]:.1f}', f'{100 * post[0, k]:.1f}', rng(e, lo, hi, 1)])
        mps.append(p)
H_B, H_A = L('Before', 'Antes'), L('After', 'Depois')
add('fig9', L('Did the fire season change?', 'A estação do fogo mudou?'), [H_DEST, L('Measure', 'Medida'), H_B, H_A, L('Change [95% CI]', 'Mudança [IC 95%]')], rows, ps,
    L('Conversions of 1990–2020, all the years observed. Circular statistics of the monthly shares; concentration 0 = fire spread over the year, 1 = all in one month. Mean of the conversion years with fire in both periods.',
      'Conversões de 1990–2020, todos os anos observados. Estatística circular das proporções mensais; concentração 0 = fogo espalhado no ano, 1 = tudo em um mês. Média dos anos de conversão com fogo nos dois períodos.'))
add('fig9', L('Did the share of each month change?', 'A proporção de cada mês mudou?'), [H_DEST, L('Month', 'Mês'), L('Before (%)', 'Antes (%)'), L('After (%)', 'Depois (%)'),
    L('Difference, percentage points [95% CI]', 'Diferença, pontos percentuais [IC 95%]')], mrows, mps, L('Conversions of 1990–2020. Figure 9 shows an asterisk only for significant changes of at least 2 percentage points.', 'Conversões de 1990–2020. A Figura 9 mostra asterisco só nas mudanças significativas de pelo menos 2 pontos percentuais.'))
save_json({'months': [m['en'] for m in MON], **share}, 'fig9-seasonality')      # Figure 9: means and 95% CI

# ---------- interpreted summary ----------
# mark: 1 significant, 0 not significant, i = how to read. PATTERN is the significance of every
# row of the tables: if a result changes, the script stops and the text has to be reviewed.
with open(os.path.join(DATA, 'fig6-before-after.json'), encoding='utf-8') as f:     # Figure 6, three periods with the same areas
    PERIODS3 = json.load(f)
fall = lambda t, name: round(-PERIODS3[t][name]['three']['change']['change'])
twice = lambda t: [f"{TWICE[t][w]['rate']:.1f}" for w in ('pre', 'post')] + [f"{-TWICE[t]['change']:.0f}"]      # burned two or more times: before, after, decrease
PATTERN = {'figS3': ['1010011000001000', '10100110'], 'fig4': ['00'], 'fig5': ['10101010'], 'fig6': ['11', '11111111'],
           'fig7': ['1111111111110111111111'], 'fig9': ['1111', '111110110111111111011001']}
def stat(fig, table, row, en, pt):
    """Slope, interval and corrected p of one row, as written in a paper."""
    c = out[fig][table]['rows'][row]
    e, ic = c[-3].split(' ', 1)
    ph = c[-1] if c[-1].startswith('<') else '= ' + c[-1]
    return (f'{e}{en} [{ic[1:-1]}], p {ph}', f'{e}{pt} [{ic[1:-1]}], p {ph}')


YM, YP = ('% of the mean per year', '% da média por ano'), (' p.p. per year', ' p.p. por ano')
fs = [stat('figS3', 1, r, *(YP if r % 2 else YM)) for r in range(8)]
CAPTION = 'Trends (1986–2025) were estimated with Sen’s slope and tested with the Mann–Kendall statistic; confidence intervals and p-values were obtained from an AR(1) sieve bootstrap that accounts for autocorrelation (Noguchi et al. 2011). Asterisks indicate p < 0.05 after Holm correction.'
HOW = lambda more: L('Sen’s slope [95% CI] and Mann–Kendall statistic, with an AR(1) sieve bootstrap that accounts for autocorrelation (Noguchi et al. 2011); p corrected with the Holm method.' + more[0],
                     'Inclinação de Sen [IC 95%] e estatística de Mann–Kendall, com bootstrap AR(1) que considera a autocorrelação (Noguchi et al. 2011); p corrigido pelo método de Holm.' + more[1])
SUMMARY = {
    'figS3': [(1, L(f'Converted area declined in Forest ({fs[0][0]}), Savanna ({fs[2][0]}) and Wetlands ({fs[6][0]}).', f'A área convertida diminuiu na Floresta ({fs[0][1]}), na Savana ({fs[2][1]}) e nas Áreas úmidas ({fs[6][1]}).')),
              (1, L(f'The proportion burned in the conversion year declined only in Grassland ({fs[5][0]}).', f'A proporção queimada no ano da conversão diminuiu só no Campo ({fs[5][1]}).')),
              (0, L(f'No significant trend in the converted area of Grassland ({fs[4][0]}) or in the proportion burned in Forest, Savanna and Wetlands.', f'Sem tendência significativa na área convertida de Campo ({fs[4][1]}) nem na proporção queimada na Floresta, na Savana e nas Áreas úmidas.')),
              (None, HOW((f' Sentence for the caption: “{CAPTION}” Sentence for the Results: “Converted area declined significantly in forest, savanna and wetlands. The proportion burned in the conversion year declined significantly in grassland, and no significant trend was detected in the other vegetation types (Figure S3).”', f' Frase para a legenda: “{CAPTION}” Frase para os Resultados: “Converted area declined significantly in forest, savanna and wetlands. The proportion burned in the conversion year declined significantly in grassland, and no significant trend was detected in the other vegetation types (Figure S3).”')))],
    'fig4': [(0, L(f"In the five years before conversion, burned area had no steady rise or fall: slope of {out['fig4'][0]['rows'][0][1]} p.p. per year in pasture and {out['fig4'][0]['rows'][1][1]} in agriculture.", f"Nos cinco anos antes da conversão, a área queimada não teve subida nem queda contínua: inclinação de {out['fig4'][0]['rows'][0][1]} p.p. por ano na pastagem e {out['fig4'][0]['rows'][1][1]} na agricultura.")),
             (None, L('Slopes from t = −5 to t = −1, conversions of 1990–2020 (by vegetation type: Table S4). The decrease after conversion is tested in Figure 6, and the period length in Figure S2, in Methods.', 'Inclinações de t = −5 a t = −1, conversões de 1990–2020 (por fitofisionomia: Tabela S4). A queda depois da conversão é testada na Figura 6, e o tamanho do período, na Figura S2, na Metodologia.'))],
    'fig5': [(1, L('Forest: fire rises before conversion to pasture and to agriculture.', 'Floresta: o fogo sobe antes da conversão para pastagem e para agricultura.')),
             (1, L('Grassland: the opposite, fire decreases before conversion to pasture and to agriculture.', 'Campo: o contrário, o fogo diminui antes da conversão para pastagem e para agricultura.')),
             (0, L('Savanna and Wetlands: no steady rise or fall. Savanna to agriculture has a peak 2 years before, not a continuous rise.', 'Savana e Áreas úmidas: sem subida ou queda contínua. A Savana para agricultura tem um pico 2 anos antes, não uma subida contínua.'))],
    'fig6': [(1, L('Before conversion: in Forest, fire in the last five years was above that of the earlier years (+104% before pasture, +211% before agriculture).', 'Antes da conversão: na Floresta, o fogo dos últimos cinco anos foi maior que o dos anos anteriores (+104% antes da pastagem, +211% antes da agricultura).')),
             (1, L(f"All native vegetation: burned area falls after conversion, by {fall('pasture', 'All')}% in pasture and {fall('agriculture', 'All')}% in agriculture.", f"Toda a vegetação nativa: a área queimada cai depois da conversão, {fall('pasture', 'All')}% na pastagem e {fall('agriculture', 'All')}% na agricultura.")),
             (1, L('Every native vegetation type burns less in the 5 years after conversion than in the 5 years before, in both destinations.', 'Todas as fitofisionomias queimam menos nos 5 anos depois da conversão do que nos 5 anos antes, nos dois destinos.')),
             (1, L(f"Pasture: the largest decreases are in Grassland (−{fall('pasture', 'Grassland')}%) and Savanna (−{fall('pasture', 'Savanna')}%), and the smallest is in Forest (−{fall('pasture', 'Forest')}%).", f"Pastagem: as maiores quedas são no Campo (−{fall('pasture', 'Grassland')}%) e na Savana (−{fall('pasture', 'Savanna')}%), e a menor é na Floresta (−{fall('pasture', 'Forest')}%).")),
             (1, L(f"Agriculture: the largest decrease is in Savanna (−{fall('agriculture', 'Savanna')}%), and the smallest is in Wetlands (−{fall('agriculture', 'Wetlands')}%).", f"Agricultura: a maior queda é na Savana (−{fall('agriculture', 'Savanna')}%), e a menor é nas Áreas úmidas (−{fall('agriculture', 'Wetlands')}%).")),
             (None, L('Values of Figure 6, conversions of 1995–2020. With all 31 conversion years (1990–2020), the decreases are 53% in pasture and 77% in agriculture (test tables and Table S3).', 'Valores da Figura 6, conversões de 1995–2020. Com todos os 31 anos de conversão (1990–2020), as quedas são de 53% na pastagem e 77% na agricultura (tabelas dos testes e Tabela S3).'))],
    'fig7': [(1, L('Pasture: all the frequency classes decreased after conversion, by 41 to 89%. '
                   + 'The area burned two or more times goes from {}% to {}% (−{}%).'.format(*twice('pasture')), 'Pastagem: todas as classes de frequência diminuíram depois da conversão, de 41 a 89%. '
                   + 'A área queimada duas vezes ou mais passa de {}% para {}% (−{}%).'.format(*[q.replace('.', ',') for q in twice('pasture')]))),
             (1, L('Agriculture: the classes with 2 or more years with fire decreased by 68 to 92%. '
                   + 'The area burned two or more times goes from {}% to {}% (−{}%).'.format(*twice('agriculture')), 'Agricultura: as classes com 2 ou mais anos com fogo diminuíram de 68 a 92%. '
                   + 'A área queimada duas vezes ou mais passa de {}% para {}% (−{}%).'.format(*[q.replace('.', ',') for q in twice('agriculture')]))),
             (0, L('Agriculture, areas with a single year with fire: the decrease (−23%) is not significant.', 'Agricultura, áreas com um só ano com fogo: a queda (−23%) não é significativa.'))],
    'fig9': [(1, L('Pasture: the mean date of fire is 14 days later. The share of July and August decreases and that of October and November increases.', 'Pastagem: a data média do fogo fica 14 dias mais tarde. A proporção de julho e agosto diminui, e a de outubro e novembro aumenta.')),
             (1, L('Agriculture: 13 days earlier, with fire more spread over the year. The share of April to June increases and that of August and September decreases.', 'Agricultura: 13 dias mais cedo, com o fogo mais espalhado pelo ano. A proporção de abril a junho aumenta, e a de agosto e setembro diminui.')),
             (0, L('No change in June and September (pasture) or in July, October and November (agriculture).', 'Sem mudança em junho e setembro (pastagem) nem em julho, outubro e novembro (agricultura).'))],
}
for fig, tabs in out.items():
    got = [''.join('01'[s] for s in q['significant']) for q in tabs]
    assert got == PATTERN[fig], f'{fig}: significance changed, review SUMMARY and PATTERN: {got}'
save_json({**out, 'summary': {fig: [{'significant': m if m is None else bool(m), **t} for m, t in rows] for fig, rows in SUMMARY.items()}}, 'tests')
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
