# -*- coding: utf-8 -*-
"""Figure 7: share of the converted area by number of years with fire, before and after conversion.

Generates  data/fig7-frequency.json, drawn by dashboard/js/explore.js; `long` is also read by fig9_tableS4_tests.py;
           `two_or_more` is the text in the corner of (a, b) and panel 3 of graphical_abstract.py
Reads      data/raw/csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv and NatToAgric-FireMetrics
Paper      Sections 2.4 and 3.4

Every year observed before and after conversion is used. A conversion of year y has y - 1985 years observed
before and 2025 - y after, so only the conversions of 1990-2020 enter and each conversion year has the same
weight: before and after then have the same set of period lengths (5 to 35 years, mean 20). Weighting by area
would favor the early conversions, which have few years before and many after.
95% CI and p: block bootstrap over conversion years. A chi-square on hectares would treat each hectare as an
independent observation and is not used.
"""
import numpy as np
import pandas as pd

from common import raw, require, save_json
from panel_common import parse_gee
from trends import holm
from paper_common import COHORTS, FREQ_FILES, TARGETS, boot_index, ci, converted

require(*[raw(f) for f in FREQ_FILES.values()])
LONG = [('At least once', 1, 99), *[(str(k), k, k) for k in range(1, 10)], ('10+', 10, 99)]
TWO = [('2 or more', 2, 99)]                                          # overlaps the classes of LONG, so it is kept apart from them
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)


def by_class(target, col, classes):
    d = pd.read_csv(raw(FREQ_FILES[target]))
    d.index = pd.to_numeric(d['year_to']).astype(int)
    counts = [parse_gee(s) for s in d[col].reindex(COHORTS)]
    return np.array([[sum(v for k, v in c.items() if lo <= int(float(k)) <= hi) for _, lo, hi in classes] for c in counts])


def long_window(target, area, classes=LONG):
    share = [100 * by_class(target, c, classes)[FIXED] / area[FIXED][:, None] for c in ('freq_before_ha', 'freq_after_ha')]
    idx = boot_index(FIXED.sum())
    (b, bb), (a, ab) = [(s.mean(0), s[idx].mean(1)) for s in share]
    rows = []
    for k, (n, *_) in enumerate(classes):
        d = ab[:, k] - bb[:, k]
        rate = lambda v, r: dict(zip(('rate', 'lo', 'hi'), (v[k], *ci(r[:, k]))))
        lo, hi = ci(100 * (ab[:, k] / bb[:, k] - 1))
        rows.append({'name': n, 'pre': rate(b, bb), 'post': rate(a, ab), 'change': 100 * (a[k] / b[k] - 1), 'lo': lo, 'hi': hi,
                     'p': min(1, 2 * (min((d <= 0).sum(), (d >= 0).sum()) + 1) / (len(d) + 1))})
    return rows


long = {t.lower(): long_window(t, converted(t).to_numpy()) for t, _ in TARGETS}
tests = [r for rows in long.values() for r in rows]
for r, v in zip(tests, holm([r['p'] for r in tests])):
    r['p_holm'], r['significant'] = float(v), bool(v < .05)
    print(r['name'], f"{r['pre']['rate']:.1f} -> {r['post']['rate']:.1f}% ({r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]), p Holm {v:.3f}")
# 2 or more years with fire: same method, outside the Holm correction above, so that no other value changes.
# Its own p is multiplied by the number of all tests (Bonferroni), which is stricter than Holm
two = {t.lower(): long_window(t, converted(t).to_numpy(), TWO)[0] for t, _ in TARGETS}
for t, r in two.items():
    r['p_corrected'] = min(1, r['p'] * (len(tests) + len(two)))
    r['significant'] = r['p_corrected'] < .05
    print(t, r['name'], f"{r['pre']['rate']:.1f} -> {r['post']['rate']:.1f}% ({r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]), p {r['p']:.4f}, corrected {r['p_corrected']:.3f}")
save_json({'long': long, 'two_or_more': two}, 'fig7-frequency')
