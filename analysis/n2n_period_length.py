# -*- coding: utf-8 -*-
"""How many years are needed to say that fire increases before conversion (Figure S5, Table S11).

  rise   burned area in the last 3 years before conversion (t = -3 to -1) compared with the
         earlier years of the same period (t = -n to -4), for periods of n = 5, 7, 10 and 15
         years. With n = 3 there is no earlier year left, so the last 2 years are compared
         with t = -3.
  drop   the n years after conversion compared with the n years before (n2m_windows.py).

The rise is corrected for the calendar year: each period is divided by the proportion burned
in the same calendar years in areas of the same type and destination converted 11 to 20 years
later. Only conversions with the n years observed and with such areas (up to 2012).

  placebo      the same test with a false conversion 11 years before the real one: no change
               is expected
  same groups  every length in the same 13 conversion years (2000-2012), so that only the
               length differs
  other cuts   last 2 and last 4 years instead of 3 (printed only)

95% CI and p: block bootstrap over conversion years; Holm within each family.
"""
import json
import os
import sys

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from common import DATA, MISSING_DATA, save_figure, save_json, save_table
from paper_common import C_NAT, COHORTS, LBL, ORIGINS, TARGETS, YEARS, annual_missing, load_annual
from trends import holm

if annual_missing():
    print('MISSING DATA: data/v3 (script 45)')
    sys.exit(MISSING_DATA)

from same_year import DRAWS

LENGTHS = (3, 5, 7, 10, 15)
NAMES = ['All native vegetation', *[LBL[o] for o in ORIGINS]]
num = lambda v: f'{v:+.0f}'.replace('-', '−')
cell = lambda q: f"{num(q['change'])} [{num(q['lo'])}, {num(q['hi'])}]" + ('*' if q.get('significant') else '')


def rise(B, A, groups, n, late=None, shift=0, near=11, far=20):
    """Change (%) from the earlier to the last years of the period: draws x (all, 4 types)."""
    late = late or (3 if n > 3 else 2)
    T = np.arange(-n, 0)
    obs, exp = np.zeros((2, len(DRAWS), len(B), 2))
    for g in groups:
        i, y = g - COHORTS[0], g - shift + T - YEARS[0]
        later = (COHORTS - (g - shift) >= near) & (COHORTS - (g - shift) <= far) & (COHORTS != g)
        w = DRAWS * later
        N, D = np.einsum('dc,oct->dot', w, B[:, :, y]), np.einsum('dc,oc->do', w, A)[:, :, None]
        rate = np.divide(N, D, out=np.full_like(N, np.nan), where=D > 0)
        ok = np.isfinite(rate).all(2)                                        # draws without areas to compare
        for k, sel in enumerate([T < -late, T >= -late]):
            obs[:, :, k] += DRAWS[:, [i]] * ok * B[:, i][:, y[sel]].mean(1)
            exp[:, :, k] += DRAWS[:, [i]] * ok * np.nan_to_num(rate[:, :, sel].mean(2)) * A[:, i]
    obs, exp = (np.concatenate([q.sum(1, keepdims=True), q], 1) for q in (obs, exp))
    with np.errstate(divide='ignore', invalid='ignore'):
        r = obs / exp
        return 100 * (r[:, :, 1] / r[:, :, 0] - 1)


def est(d):
    b = d[1:][np.isfinite(d[1:])]
    lo, hi = np.percentile(b, [2.5, 97.5])
    return {'change': float(d[0]), 'lo': float(lo), 'hi': float(hi), 'p': float(min(1, 2 * (min((b <= 0).sum(), (b >= 0).sum()) + 1) / (len(b) + 1)))}


rows = []
for target, _ in TARGETS:
    B, A = load_annual(target)
    for n in LENGTHS:
        own, fake = range(1985 + n, 2013), range(1996 + n, 2022)
        runs = {'rise': rise(B, A, own, n), 'same': rise(B, A, range(2000, 2013), n), 'placebo': rise(B, A, fake, n, shift=11)}
        for k, name in enumerate(NAMES):
            rows.append({'target': target, 'type': name, 'years': n, 'first': own[0], 'last': own[-1], 'n': len(own), **{r: est(d[:, k]) for r, d in runs.items()}})
    for late in (2, 4):
        print(target, f'last {late} years:', ' '.join(f'{n}: {cell(est(rise(B, A, range(1985 + n, 2013), n, late)[:, 0]))}' for n in LENGTHS if n > late and n > 3))
for r in ('rise', 'same', 'placebo'):
    for fam in (True, False):
        q = [x[r] for x in rows if (x['type'] == NAMES[0]) == fam]
        for x, p in zip(q, holm([x['p'] for x in q])):
            x['p_holm'], x['significant'] = float(p), bool(p < .05)
with open(os.path.join(DATA, 'window-choice.json'), encoding='utf-8') as f:
    WIN = {(r['window'], r['target']): r for r in json.load(f)['windows']}
parse = lambda s: [float(v) for v in s.replace('−', '-').replace('[', '').replace(']', '').replace(',', '').split()]

# ---------- Figure S5 ----------
fig, axes = plt.subplots(1, 2, figsize=(11, 4.9))
for j, (target, color) in enumerate(TARGETS):
    R = [r for r in rows if r['target'] == target and r['type'] == NAMES[0]]
    x = np.arange(len(LENGTHS))
    for ax, vals, dx, kw in [(axes[0], [r['rise'] for r in R], -.21 + .28 * j, dict(fmt='o', ms=7, color=color, label=f'To {target.lower()}')),
                             (axes[0], [r['placebo'] for r in R], -.07 + .28 * j, dict(fmt='o', ms=5.5, color=color, mfc='white', alpha=.75, label=f'Placebo, to {target.lower()}')),
                             (axes[1], [dict(zip(['change', 'lo', 'hi'], parse(WIN[n, target]['change']))) for n in LENGTHS], -.1 + .2 * j, dict(fmt='o', ms=7, color=color))]:
        v, lo, hi = (np.array([q[k] for q in vals]) for k in ('change', 'lo', 'hi'))
        ax.errorbar(x + dx, v, [v - lo, hi - v], lw=1.4, capsize=2.5, **kw)
        if ax is axes[0] and 'mfc' not in kw:
            for a, q in zip(x + dx, vals):
                if q['significant']:
                    ax.text(a, q['hi'] + .8, '*', ha='center', va='bottom', fontsize=14, weight='bold')
for ax, title, lab in [(axes[0], '(A) Before conversion', 'Change in the last three years before\nconversion vs earlier years (%)'), (axes[1], '(B) After conversion', 'Change after vs before conversion (%)')]:
    ax.axhline(0, color='black', lw=1)
    ax.set_xticks(range(len(LENGTHS)), LENGTHS)
    ax.set_xlabel('Length of the period (years on each side of conversion)' if ax is axes[1] else 'Length of the period before conversion (years)', fontsize=10.5)
    ax.set_ylabel(lab, fontsize=10.5)
    ax.set_title(title, fontsize=11.5, weight='bold')
    ax.tick_params(labelsize=10)
    ax.grid(axis='y', color='#eee', lw=.7)
axes[1].set_ylim(-100, 5)
axes[0].set_ylim(top=36)
fig.legend(*axes[0].get_legend_handles_labels(), loc='lower center', ncol=4, fontsize=10)
fig.tight_layout(rect=[0, .07, 1, 1], w_pad=3)
save_figure(fig, 'fS-period-length', bbox_inches='tight', facecolor='white')

for r in rows:
    for k in ('rise', 'same', 'placebo'):
        r[k]['text'] = cell(r[k])
save_json({'rows': rows}, 'period-length')
tab = pd.DataFrame([{'Native vegetation': r['type'], 'Converted to': r['target'], 'Period (years)': r['years'], 'Conversion years': f"{r['first']}–{r['last']} ({r['n']})",
                     'Change before conversion (%) [95% CI]': cell(r['rise']), 'Same 13 conversion years (2000–2012)': cell(r['same']), 'Placebo': cell(r['placebo'])} for r in rows])
save_table(tab, 'tableS11-period-length')
print(tab.to_string(index=False))
# the text of the Fixed groups and Methodology pages depends on this
sig = {(r['target'], r['years']): (r['rise']['significant'], r['placebo']['significant']) for r in rows if r['type'] == NAMES[0]}
assert sig == {(t, n): (n != 3, False) for t, _ in TARGETS for n in LENGTHS}, f'review the text: {sig}'
