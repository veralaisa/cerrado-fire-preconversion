# -*- coding: utf-8 -*-
"""Statistical tests shown as an option under each figure of the New version.

  Figures 3, S1  trend over the conversion years: Mann-Kendall with the Hamed-Rao
                 correction for autocorrelation, and Sen's slope
  Figures 4, 5   slope of the burned % from t = -5 to t = -1, and year of the peak
  Figure 6       change from the year-corrected baseline (all and by native vegetation type), with a check on t = -10 to -6, and 5 years after x 5 years before
  Figure S3      segmented regression close to conversion, with placebo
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
from scipy import stats

from common import DATA, MISSING_DATA, raw, save_json, save_table
from n2i_did_baseline import did
from n3c_frequency_share import CLASSES, by_class
from paper_common import COHORTS, LBL, MAIN, MONTH_FILES, ORIGINS, TARGETS, annual_missing, boot_index, converted, load_annual, relative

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


def holm(ps):
    ps = np.asarray(ps, float)
    o = np.argsort(ps)
    out = np.empty(len(ps))
    out[o] = np.minimum(1, np.maximum.accumulate(ps[o] * (len(ps) - np.arange(len(ps)))))
    return out


def mann_kendall(y):
    """Two-sided p with the variance corrected for autocorrelation (Hamed & Rao 1998), and Sen's slope."""
    y = np.asarray(y, float)
    n, x = len(y), np.arange(len(y))
    s = np.sign(y[None, :] - y[:, None])[np.triu_indices(n, 1)].sum()
    slope, _, lo, hi = stats.theilslopes(y, x)
    r = stats.rankdata(y - slope * x)
    r = r - r.mean()
    k = np.arange(1, n - 1)
    rho = np.array([(r[:-i] * r[i:]).sum() for i in k]) / (r ** 2).sum()
    rho[np.abs(rho) < 1.96 / np.sqrt(n)] = 0
    f = max(1, 1 + 2 / (n * (n - 1) * (n - 2)) * ((n - k) * (n - k - 1) * (n - k - 2) * rho).sum())   # never below the usual variance
    z = (s - np.sign(s)) / np.sqrt(n * (n - 1) * (2 * n + 5) / 18 * f)
    return slope, lo, hi, 2 * stats.norm.sf(abs(z))


out = {}


def add(fig, title, head, rows, ps, note, adjust=True):
    """rows: lists of cells; the p-value columns are appended here."""
    adj = holm(ps)
    out.setdefault(fig, []).append({
        'title': title, 'head': head + [H_P] + ([H_HOLM] if adjust else []), 'note': note,
        'rows': [r + [ptxt(p)] + ([ptxt(q)] if adjust else []) for r, p, q in zip(rows, ps, adj)],
        'significant': [bool((q if adjust else p) < .05) for p, q in zip(ps, adj)]})


with open(os.path.join(DATA, 'fig3.json'), encoding='utf-8') as f:
    F3 = json.load(f)
ANNUAL = {t: load_annual(t) for t, _ in TARGETS}
NAMES = ['All', *[LBL[o] for o in ORIGINS]]
pick = lambda X, name: X.sum(0) if name == 'All' else X[NAMES.index(name) - 1]

# ---------- Figures 3 and S1: trends ----------
MK = L('Mann–Kendall test with correction for autocorrelation; the slope is the median change per year (Sen). Hectares are divided by the mean of the 40 years.',
       'Teste de Mann–Kendall com correção de autocorrelação; a inclinação é a mudança mediana por ano (Sen). Os hectares são divididos pela média dos 40 anos.')
SLOPE = L('Slope per year [95% CI]', 'Inclinação por ano [IC 95%]')
WHAT = [('conv', L('Converted area (% of the mean)', 'Área convertida (% da média)')), ('burn', L('Burned in the conversion year (% of the mean)', 'Queimada no ano da conversão (% da média)')),
        ('share', L('Burned / converted (percentage points)', 'Queimada / convertida (pontos percentuais)'))]


def series(t, name):
    one = lambda m, t: np.array(F3[m][t.lower()] if name == 'All' else F3[m + '_by_origin'][t.lower()][name], float)
    g = lambda m: one(m, t) if t else sum(one(m, q) for q, _ in TARGETS)          # t = None: both destinations
    c, b = g('converted'), g('burned')
    return {'conv': 100 * c / c.mean(), 'burn': 100 * b / b.mean(), 'share': 100 * b / c}


for fig, names in [('fig3', ['All']), ('fig3s', NAMES[1:])]:
    rows, ps = [], []
    for t, _ in TARGETS:
        for name in names:
            for key, lab in WHAT if fig == 'fig3' else WHAT[::2]:
                e, lo, hi, p = mann_kendall(series(t, name)[key])
                rows.append([DEST[t], *([TYPE[name]] if fig == 'fig3s' else []), lab, rng(e, lo, hi, 2)])
                ps.append(p)
    add(fig, L('Trend from 1986 to 2025', 'Tendência de 1986 a 2025'), [H_DEST, *([H_TYPE] if fig == 'fig3s' else []), L('Series', 'Série'), SLOPE], rows, ps, MK)

rows, ps = [], []
for name in NAMES[1:]:                                                    # the series drawn in Figure S1
    for key, lab in WHAT[::2]:
        e, lo, hi, p = mann_kendall(series(None, name)[key])
        rows.append([TYPE[name], lab, rng(e, lo, hi, 2)])
        ps.append(p)
add('fig3s', L('Trend from 1986 to 2025, both destinations together', 'Tendência de 1986 a 2025, os dois destinos juntos'), [H_TYPE, L('Series', 'Série'), SLOPE], rows, ps, MK)

# ---------- Figures 4 and 5: is fire rising, and when is the peak ----------
keep = (COHORTS >= MAIN[0]) & (COHORTS <= MAIN[1])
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
            pk = r.argmax(1) - 10
            share = 100 * (pk[1:] == pk[0]).mean()
            rows.append([DEST[t], *([TYPE[name]] if fig == 'fig5' else []), rng(e, lo, hi, 2), f'{pk[0]}'.replace('-', '−') + f' ({share:.0f}%)'])
            ps.append(p)
    add(fig, L('Is fire rising in the 5 years before conversion?', 'O fogo sobe nos 5 anos antes da conversão?'),
        [H_DEST, *([H_TYPE] if fig == 'fig5' else []), L('Slope from t = −5 to −1, percentage points per year [95% CI]', 'Inclinação de t = −5 a −1, pontos percentuais por ano [IC 95%]'),
         L('Peak year, t = −10 to −1 (% of draws with the same peak)', 'Ano do pico, t = −10 a −1 (% das réplicas com o mesmo pico)')], rows, ps,
        L('Conversions of 1995–2015, observed in all the years of the test. p is for the slope. The observed values are used, without a baseline, so differences between calendar years remain.',
          'Conversões de 1995–2015, observadas em todos os anos do teste. O p é o da inclinação. São os valores observados, sem linha de base, então as diferenças entre anos do calendário permanecem.'))

# ---------- Figure 6: change from the year-corrected baseline ----------
WINS = [((-10, -6), L('10 to 6 years before (check)', '10 a 6 anos antes (verificação)')), ((-5, -1), L('5 years before', '5 anos antes')),
        ((-3, -1), L('3 years before', '3 anos antes')), ((1, 5), L('5 years after', '5 anos depois'))]
H_CH = L('Change (%) [95% CI]', 'Mudança (%) [IC 95%]')
S = {t: did(*ANNUAL[t], [w for w, _ in WINS]) for t, _ in TARGETS}


def did_change(t, name, w):
    s = S[t][w, :2]
    s = s.sum(1) if name == 'All' else s[:, NAMES.index(name) - 1]
    with np.errstate(divide='ignore', invalid='ignore'):
        c = 100 * (s[0] / s[1] - 1)
    return boot(c[0], c[1:])


rows, ps = [], []
for t, _ in TARGETS:
    for w, (_, lab) in enumerate(WINS):
        e, lo, hi, p = did_change(t, 'All', w)
        rows.append([DEST[t], lab, rng(e, lo, hi, 1)])
        ps.append(p)
add('fig6', L('Is the change from the baseline different from zero?', 'A mudança em relação à linha de base é diferente de zero?'), [H_DEST, L('Period', 'Período'), H_CH], rows, ps,
    L('Baseline: same areas, corrected for the calendar year. The first row of each destination is a check: 10 to 6 years before conversion the change should be close to zero. It is a weak check, because these years are also part of the baseline.',
      'Linha de base: mesmas áreas, corrigidas pelo ano do calendário. A primeira linha de cada destino é uma verificação: de 10 a 6 anos antes da conversão, a mudança deve ficar perto de zero. É uma verificação fraca, porque esses anos também fazem parte da linha de base.'))
rows, ps = [], []
for w in (1, 3):
    for t, _ in TARGETS:
        for name in NAMES[1:]:
            e, lo, hi, p = did_change(t, name, w)
            rows.append([WINS[w][1], DEST[t], TYPE[name], rng(e, lo, hi)])
            ps.append(p)
add('fig6', L('Change from the baseline, by native vegetation type', 'Mudança em relação à linha de base, por fitofisionomia'), [L('Period', 'Período'), H_DEST, H_TYPE, H_CH], rows, ps,
    L('Baseline: same areas, corrected for the calendar year.', 'Linha de base: mesmas áreas, corrigidas pelo ano do calendário.'))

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
    add('fig6', L('5 years after compared with 5 years before, without baseline' + (', by native vegetation type' if len(names) > 1 else ''), '5 anos depois comparados com 5 anos antes, sem linha de base' + (', por fitofisionomia' if len(names) > 1 else '')), [H_DEST, H_TYPE, H_CH], rows, ps,
        L('Conversions of 1990–2020, observed in all the years of both windows.', 'Conversões de 1990–2020, observadas em todos os anos das duas janelas.'))

# ---------- Figure S3: segmented regression close to conversion (n2k) ----------
with open(os.path.join(DATA, 'fig6-event-study.json'), encoding='utf-8') as f:
    ES = json.load(f)
PARTS = [('before', L('Yearly change before conversion', 'Mudança por ano antes da conversão')), ('jump', L('Change at conversion', 'Mudança na conversão')),
         ('after', L('Yearly change after conversion', 'Mudança por ano depois da conversão'))]
for typed, names in [(False, ['All']), (True, NAMES[1:])]:
    rows, ps = [], []
    for key, lab in PARTS:
        for t, _ in TARGETS:
            for name in names:
                r, q = (x[key] for x in (ES[t.lower()][name], ES[t.lower()][name]['placebo']))
                rows.append([lab, DEST[t], *([TYPE[name]] if typed else []), rng(q['change'], q['lo'], q['hi'], 1), rng(r['change'], r['lo'], r['hi'], 1)])
                ps.append(r['p'])
    add('fig6s', L('Segmented regression, 5 years before to 5 years after' + (', by native vegetation type' if typed else ''), 'Regressão segmentada, de 5 anos antes a 5 anos depois' + (', por fitofisionomia' if typed else '')),
        [L('Part', 'Parte'), H_DEST, *([H_TYPE] if typed else []), L('Placebo (%) [95% CI]', 'Placebo (%) [IC 95%]'), H_CH], rows, ps,
        L('Conversions of 1990–2012, compared with areas of the same type and new use converted 11 to 20 years later. Placebo: the same model with a false conversion 11 years earlier; it should be close to zero. The conversion year is left out.',
          'Conversões de 1990–2012, comparadas com áreas da mesma fitofisionomia e do mesmo novo uso convertidas 11 a 20 anos depois. Placebo: o mesmo modelo com uma conversão falsa 11 anos antes; deve ficar perto de zero. O ano da conversão fica de fora.'))

# ---------- Figure 7: number of fires ----------
AIDX = np.vstack([np.arange(len(COHORTS)), boot_index(len(COHORTS))])
CLS = {'1': '1', '2': '2', '3': '3', '4 or more': L('4 or more', '4 ou mais'), '1 or more': L('1 or more', '1 ou mais')}
rows, ps = [], []
for t, _ in TARGETS:
    b, a, W = by_class(t, 'freq_before_5_year_ha'), by_class(t, 'freq_after_5_year_ha'), converted(t).to_numpy()
    for k, (n, *_) in enumerate(CLASSES):
        if n in CLS:
            w = W[AIDX].sum(1)
            d = 100 * (a[AIDX, k].sum(1) - b[AIDX, k].sum(1)) / w
            e, lo, hi, p = boot(d[0], d[1:])
            rows.append([DEST[t], CLS[n], f'{100 * b[:, k].sum() / W.sum():.1f}', f'{100 * a[:, k].sum() / W.sum():.1f}', rng(e, lo, hi, 1)])
            ps.append(p)
add('fig7', L('Did the area with each number of fires change?', 'A área com cada número de fogos mudou?'),
    [H_DEST, L('Fires in 5 years', 'Fogos em 5 anos'), L('Before (% of the area)', 'Antes (% da área)'), L('After (% of the area)', 'Depois (% da área)'),
     L('Difference, percentage points [95% CI]', 'Diferença, pontos percentuais [IC 95%]')], rows, ps,
    L('The chi-square test on hectares is not used: it treats each hectare as independent and is always significant.', 'O teste qui-quadrado sobre hectares não é usado: ele trata cada hectare como independente e dá sempre significativo.'))

# ---------- Figure 9: seasonality ----------
ANG = 2 * np.pi * (np.arange(12) + .5) / 12
MON = [L(e, p) for e, p in zip('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(), 'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split())]


def date(day):
    d = pd.Timestamp('2001-01-01') + pd.Timedelta(days=float(day))
    return L(f"{d.day} {MON[d.month - 1]['en']}", f"{d.day} {MON[d.month - 1]['pt'].lower()}")


rows, ps, mrows, mps = [], [], [], []
for t, _ in TARGETS:
    d = pd.read_csv(raw(MONTH_FILES[t]))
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
    for k in range(12):
        e, lo, hi, p = boot(dm[0, k], dm[1:, k])
        mrows.append([DEST[t], MON[k], f'{100 * pre[0, k]:.1f}', f'{100 * post[0, k]:.1f}', rng(e, lo, hi, 1)])
        mps.append(p)
H_B, H_A = L('Before', 'Antes'), L('After', 'Depois')
add('fig9', L('Did the fire season change?', 'A estação do fogo mudou?'), [H_DEST, L('Measure', 'Medida'), H_B, H_A, L('Change [95% CI]', 'Mudança [IC 95%]')], rows, ps,
    L('Circular statistics of the monthly shares; concentration 0 = fire spread over the year, 1 = all in one month. Mean of the conversion years with fire in both periods.',
      'Estatística circular das proporções mensais; concentração 0 = fogo espalhado no ano, 1 = tudo em um mês. Média dos anos de conversão com fogo nos dois períodos.'))
add('fig9', L('Did the share of each month change?', 'A proporção de cada mês mudou?'), [H_DEST, L('Month', 'Mês'), L('Before (%)', 'Antes (%)'), L('After (%)', 'Depois (%)'),
    L('Difference, percentage points [95% CI]', 'Diferença, pontos percentuais [IC 95%]')], mrows, mps, L('', ''))

# ---------- interpreted summary ----------
# mark: 1 significant, 0 not significant, i = how to read. PATTERN is the significance of every
# row of the tables: if a result changes, the script stops and the text has to be reviewed.
PATTERN = {'fig3': ['110110'], 'fig3s': ['1010010010101100', '10100110'], 'fig4': ['10'], 'fig5': ['10101000'], 'fig6': ['01110111', '1011111001110110', '11', '11111111'],
           'fig6s': ['111110', '101010001111110011000000'], 'fig7': ['1111111111'], 'fig9': ['1111', '111110110111111111011001']}
def stat(fig, table, row, en, pt):
    """Slope, interval and corrected p of one row, as written in a paper."""
    c = out[fig][table]['rows'][row]
    e, ic = c[-3].split(' ', 1)
    ph = c[-1] if c[-1].startswith('<') else '= ' + c[-1]
    return (f'{e}{en} [{ic[1:-1]}], p {ph}', f'{e}{pt} [{ic[1:-1]}], p {ph}')


YM, YP = ('% of the mean per year', '% da média por ano'), (' p.p. per year', ' p.p. por ano')
f3 = [stat('fig3', 0, r, *(YP if r % 3 == 2 else YM)) for r in range(6)]
fs = [stat('fig3s', 1, r, *(YP if r % 2 else YM)) for r in range(8)]
CAPTION = 'Trends (1986–2025) were assessed with the Mann–Kendall test corrected for autocorrelation (Hamed and Rao 1998) and Sen’s slope; asterisks indicate p < 0.05 after Holm correction.'
HOW = lambda more: L('Mann–Kendall test corrected for autocorrelation (Hamed and Rao 1998); Sen’s slope [95% CI]; p corrected with the Holm method.' + more[0],
                     'Teste de Mann–Kendall corrigido para autocorrelação (Hamed e Rao 1998); inclinação de Sen [IC 95%]; p corrigido pelo método de Holm.' + more[1])
SUMMARY = {
    'fig3': [(1, L(f'Converted area declined from 1986 to 2025 for pasture ({f3[0][0]}) and agriculture ({f3[3][0]}).', f'A área convertida diminuiu de 1986 a 2025 para pastagem ({f3[0][1]}) e para agricultura ({f3[3][1]}).')),
             (1, L(f'Area burned in the conversion year also declined, for pasture ({f3[1][0]}) and agriculture ({f3[4][0]}).', f'A área queimada no ano da conversão também diminuiu, para pastagem ({f3[1][1]}) e para agricultura ({f3[4][1]}).')),
             (0, L(f'The proportion of the converted area that burned in the conversion year had no significant trend, for pasture ({f3[2][0]}) or agriculture ({f3[5][0]}). The decline in burned area therefore followed the decline in conversion.', f'A proporção da área convertida que queimou no ano da conversão não teve tendência significativa, para pastagem ({f3[2][1]}) nem para agricultura ({f3[5][1]}). A queda da área queimada acompanhou, portanto, a queda da conversão.')),
             (None, HOW((f' Sentence for the caption: “{CAPTION}”', f' Frase para a legenda: “{CAPTION}”')))],
    'fig3s': [(1, L(f'Converted area declined in Forest ({fs[0][0]}), Savanna ({fs[2][0]}) and Wetlands ({fs[6][0]}).', f'A área convertida diminuiu na Floresta ({fs[0][1]}), na Savana ({fs[2][1]}) e nas Áreas úmidas ({fs[6][1]}).')),
              (1, L(f'The proportion burned in the conversion year declined only in Grassland ({fs[5][0]}).', f'A proporção queimada no ano da conversão diminuiu só no Campo ({fs[5][1]}).')),
              (0, L(f'No significant trend in the converted area of Grassland ({fs[4][0]}) or in the proportion burned in Forest, Savanna and Wetlands.', f'Sem tendência significativa na área convertida de Campo ({fs[4][1]}) nem na proporção queimada na Floresta, na Savana e nas Áreas úmidas.')),
              (None, L('By destination, two results differ: converted area of Grassland declined for agriculture but not for pasture, and the decline in Wetlands is not significant in either destination alone. See “Summary and tables”.', 'Por destino, dois resultados mudam: a área convertida de Campo diminuiu para agricultura, mas não para pastagem, e a queda nas Áreas úmidas não é significativa em cada destino separado. Veja “Resumo e tabelas”.')),
              (None, HOW((f' Sentence for the caption: “{CAPTION}” Sentence for the Results: “Converted area declined significantly in forest, savanna and wetland, whereas the proportion burned in the conversion year declined only in grassland (Figure S1).”', f' Frase para a legenda: “{CAPTION}” Frase para os Resultados: “Converted area declined significantly in forest, savanna and wetland, whereas the proportion burned in the conversion year declined only in grassland (Figure S1).”')))],
    'fig4': [(1, L('Pasture: fire rises year by year in the 5 years before conversion, with the peak 1 year before.', 'Pastagem: o fogo sobe ano a ano nos 5 anos antes da conversão, com pico 1 ano antes.')),
             (0, L('Agriculture: the rise is not a steady line, because fire peaks 2 years before and drops 1 year before. The peak itself is stable: it falls in the same year in all the replicates.', 'Agricultura: a subida não é uma linha contínua, porque o fogo tem o pico 2 anos antes e cai 1 ano antes. O pico em si é estável: cai no mesmo ano em todas as réplicas.')),
             (None, L('This test does not remove differences between calendar years. The test that does is in Figure S3, and there the rise is significant in both.', 'Este teste não desconta as diferenças entre anos do calendário. O que desconta está na Figura S3, e nele o aumento é significativo nos dois destinos.'))],
    'fig5': [(1, L('Forest: fire rises before conversion to pasture and to agriculture.', 'Floresta: o fogo sobe antes da conversão para pastagem e para agricultura.')),
             (1, L('Grassland to pasture: the opposite, fire decreases before conversion.', 'Campo para pastagem: o contrário, o fogo diminui antes da conversão.')),
             (0, L('Savanna, Wetlands, and Grassland to agriculture: no steady rise or fall. Savanna to agriculture has a peak 2 years before, not a continuous rise.', 'Savana, Áreas úmidas e Campo para agricultura: sem subida ou queda contínua. A Savana para agricultura tem um pico 2 anos antes, não uma subida contínua.'))],
    'fig6': [(1, L('All native vegetation: in the 5 years before conversion, fire is above the baseline (+6% before pasture and +10% before agriculture).', 'Toda a vegetação nativa: nos 5 anos antes da conversão, o fogo fica acima da linha de base (+6% antes da pastagem e +10% antes da agricultura).')),
             (1, L('After conversion, fire falls: 53% in pasture and 77% in agriculture, compared with the 5 years before.', 'Depois da conversão, o fogo cai: 53% na pastagem e 77% na agricultura, em comparação com os 5 anos antes.')),
             (1, L('Forest burns more than the baseline in the 5 years before conversion: +54% before pasture and +201% before agriculture.', 'A Floresta queima mais que a linha de base nos 5 anos antes da conversão: +54% antes da pastagem e +201% antes da agricultura.')),
             (1, L('Savanna to agriculture: 11% above the baseline in the 5 years before.', 'Savana para agricultura: 11% acima da linha de base nos 5 anos antes.')),
             (1, L('Grassland (both destinations) and Wetlands to pasture: less fire than the baseline before conversion.', 'Campo (nos dois destinos) e Áreas úmidas para pastagem: menos fogo que a linha de base antes da conversão.')),
             (0, L('Savanna to pasture and Wetlands to agriculture: no change before conversion.', 'Savana para pastagem e Áreas úmidas para agricultura: sem mudança antes da conversão.')),
             (1, L('Every type burns less in the 5 years after than in the 5 years before.', 'Todas as fitofisionomias queimam menos nos 5 anos depois do que nos 5 anos antes.')),
             (0, L('Wetlands to agriculture: the decrease from the baseline after conversion (−31%) is not significant after the correction for multiple tests.', 'Áreas úmidas para agricultura: a queda em relação à linha de base depois da conversão (−31%) não é significativa depois da correção para vários testes.')),
             (0, L('Forest after conversion is not different from the baseline: fire returns to the level it had before the increase.', 'A Floresta, depois da conversão, não difere da linha de base: o fogo volta ao nível que tinha antes do aumento.'))],
    'fig6s': [(1, L('Fire increases before conversion: about 5% per year in pasture and in agriculture. The result is the same in direction with the baseline (+6% and +10% in the 5 years before).', 'O fogo aumenta antes da conversão: cerca de 5% por ano na pastagem e na agricultura. Com a linha de base, o resultado vai na mesma direção (+6% e +10% nos 5 anos antes).')),
              (1, L('Forest has the clearest increase before conversion: 33% per year before pasture and 82% per year before agriculture.', 'A Floresta tem o aumento mais claro antes da conversão: 33% por ano antes da pastagem e 82% por ano antes da agricultura.')),
              (1, L('Grassland to pasture: the opposite, fire decreases 5% per year before conversion.', 'Campo para pastagem: o contrário, o fogo diminui 5% por ano antes da conversão.')),
              (0, L('Savanna to agriculture: the yearly rise (+4%) is not significant after the correction for multiple tests, because fire has a peak 2 years before and not a continuous rise. Savanna to pasture and Wetlands: no trend before conversion.', 'Savana para agricultura: a subida por ano (+4%) não é significativa depois da correção para vários testes, porque o fogo tem um pico 2 anos antes, e não uma subida contínua. Savana para pastagem e Áreas úmidas: sem tendência antes da conversão.')),
              (1, L('Fire drops at conversion: 53% in pasture and 83% in agriculture, compared with the previous trend.', 'O fogo cai na conversão: 53% na pastagem e 83% na agricultura, em relação à tendência anterior.')),
              (1, L('In pasture, it keeps decreasing after conversion (8% per year).', 'Na pastagem, continua caindo depois da conversão (8% por ano).')),
              (0, L('In agriculture, there is no trend after conversion: fire stays low.', 'Na agricultura, não há tendência depois da conversão: o fogo continua baixo.')),
              (None, L('Placebo with a false conversion: no change, as expected. This supports the increase as linked to the real conversion.', 'Placebo com uma conversão falsa: sem mudança, como esperado. Isso apoia que o aumento está ligado à conversão real.'))],
    'fig7': [(1, L('All the frequency classes decreased after conversion, in pasture and in agriculture: the areas burn less often.', 'Todas as classes de frequência diminuíram depois da conversão, na pastagem e na agricultura: as áreas queimam menos vezes.')),
             (1, L('The largest change is in agriculture: the area burned at least once in 5 years goes from 51.0% to 12.6%. In pasture, from 17.0% to 8.2%.', 'A maior mudança é na agricultura: a área queimada pelo menos uma vez em 5 anos passa de 51.0% para 12.6%. Na pastagem, de 17.0% para 8.2%.'))],
    'fig9': [(1, L('Pasture: the mean date of fire is 14 days later. The share of July and August decreases and that of October and November increases.', 'Pastagem: a data média do fogo fica 14 dias mais tarde. A proporção de julho e agosto diminui, e a de outubro e novembro aumenta.')),
             (1, L('Agriculture: 14 days earlier, with fire more spread over the year. The share of April to June increases and that of August and September decreases.', 'Agricultura: 14 dias mais cedo, com o fogo mais espalhado pelo ano. A proporção de abril a junho aumenta, e a de agosto e setembro diminui.')),
             (0, L('No change in June and September (pasture) or in July, October and November (agriculture).', 'Sem mudança em junho e setembro (pastagem) nem em julho, outubro e novembro (agricultura).'))],
}
for fig, tabs in out.items():
    got = [''.join('01'[s] for s in q['significant']) for q in tabs]
    assert got == PATTERN[fig], f'{fig}: significance changed, review SUMMARY and PATTERN: {got}'
save_json({**out, 'summary': {fig: [{'significant': m if m is None else bool(m), **t} for m, t in rows] for fig, rows in SUMMARY.items()}}, 'tests')
en = lambda c: c['en'] if isinstance(c, dict) else c
for fig, tabs in out.items():
    for k, q in enumerate(tabs):
        df = pd.DataFrame([[en(c) for c in r] for r in q['rows']], columns=[en(h) for h in q['head']])
        save_table(df, f'tests-{fig}-{k + 1}')
        print(f"\n## {fig}: {q['title']['en']}")
        print(df.to_string(index=False))
