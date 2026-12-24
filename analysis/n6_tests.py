# -*- coding: utf-8 -*-
"""Statistical tests shown as an option under each figure of the New version.

  Figures 3, S1  trend over the conversion years: Mann-Kendall with the Hamed-Rao
                 correction for autocorrelation, and Sen's slope
  Figures 4, 5   slope of the burned % from t = -5 to t = -1, and year of the peak
  Figure 6       change from the year-corrected baseline, with a check on t = -10 to -6
  Figure S3      the same by native vegetation type, and 5 years after x 5 years before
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
    g = lambda m: np.array(F3[m][t.lower()] if name == 'All' else F3[m + '_by_origin'][t.lower()][name], float)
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

# ---------- Figures 6 and S3: change from the year-corrected baseline ----------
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
add('fig6s', L('Change from the baseline, by native vegetation type', 'Mudança em relação à linha de base, por fitofisionomia'), [L('Period', 'Período'), H_DEST, H_TYPE, H_CH], rows, ps,
    L('Baseline: same areas, corrected for the calendar year.', 'Linha de base: mesmas áreas, corrigidas pelo ano do calendário.'))

full = (COHORTS >= 1990) & (COHORTS <= 2020)
FIDX = np.vstack([np.arange(full.sum()), boot_index(full.sum())])


def after_before(t, name):
    ha = relative(pick(ANNUAL[t][0], name))[full]
    pre, post = (ha.loc[:, a:b].sum(axis=1).to_numpy()[FIDX].sum(1) for a, b in [(-5, -1), (1, 5)])
    c = 100 * (post / pre - 1)
    return boot(c[0], c[1:])


for fig, names in [('fig6', ['All']), ('fig6s', NAMES[1:])]:
    rows, ps = [], []
    for t, _ in TARGETS:
        for name in names:
            e, lo, hi, p = after_before(t, name)
            rows.append([DEST[t], TYPE[name], rng(e, lo, hi)])
            ps.append(p)
    add(fig, L('5 years after compared with 5 years before, without baseline', '5 anos depois comparados com 5 anos antes, sem linha de base'), [H_DEST, H_TYPE, H_CH], rows, ps,
        L('Conversions of 1990–2020, observed in all the years of both windows.', 'Conversões de 1990–2020, observadas em todos os anos das duas janelas.'))

# ---------- Figures 6 and S3: segmented regression close to conversion (n2k) ----------
with open(os.path.join(DATA, 'fig6-event-study.json'), encoding='utf-8') as f:
    ES = json.load(f)
PARTS = [('before', L('Yearly change before conversion', 'Mudança por ano antes da conversão')), ('jump', L('Change at conversion', 'Mudança na conversão')),
         ('after', L('Yearly change after conversion', 'Mudança por ano depois da conversão'))]
for fig, names in [('fig6', ['All']), ('fig6s', NAMES[1:])]:
    rows, ps = [], []
    for key, lab in PARTS:
        for t, _ in TARGETS:
            for name in names:
                r, q = (x[key] for x in (ES[t.lower()][name], ES[t.lower()][name]['placebo']))
                rows.append([lab, DEST[t], *([TYPE[name]] if fig == 'fig6s' else []), rng(q['change'], q['lo'], q['hi'], 1), rng(r['change'], r['lo'], r['hi'], 1)])
                ps.append(r['p'])
    add(fig, L('Segmented regression, 5 years before to 5 years after', 'Regressão segmentada, de 5 anos antes a 5 anos depois'),
        [L('Part', 'Parte'), H_DEST, *([H_TYPE] if fig == 'fig6s' else []), L('Placebo (%) [95% CI]', 'Placebo (%) [IC 95%]'), H_CH], rows, ps,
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

save_json(out, 'tests')
en = lambda c: c['en'] if isinstance(c, dict) else c
for fig, tabs in out.items():
    for k, q in enumerate(tabs):
        df = pd.DataFrame([[en(c) for c in r] for r in q['rows']], columns=[en(h) for h in q['head']])
        save_table(df, f'tests-{fig}-{k + 1}')
        print(f"\n## {fig}: {q['title']['en']}")
        print(df.to_string(index=False))
