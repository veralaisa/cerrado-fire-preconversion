# -*- coding: utf-8 -*-
"""Figure 8 of the New version: share of the converted land by number of fires.

Same counts as n3b (five years before and five years after conversion, all
conversions of 1986-2025), shown as % of the converted area instead of
hectares, so pasture and agriculture can be compared. The change has a 95% CI
from a block bootstrap over conversion years; a chi-square on hectares treats
each hectare as an independent observation and is always significant.

The first and last conversion years have fewer than five observed years on one
side. The complete conversions (1990-2020) are printed as a check.

long: option of the figure with every observed year before and after conversion. A conversion of
year y has y - 1985 years observed before and 2025 - y after, so only the fixed group (1990-2020)
is used and each conversion year has the same weight: before and after then have the same set of
window lengths (5 to 35 years, mean 20). Weighting by area would favor the early conversions,
which have few years before and many after.
"""
import numpy as np
import pandas as pd

from common import raw, require, save_json, save_table
from panel_common import parse_gee
from trends import holm
from paper_common import COHORTS, FREQ_FILES, TARGETS, boot_index, ci, converted

require(*[raw(f) for f in FREQ_FILES.values()])
CLASSES = [('1', 1, 1), ('2', 2, 2), ('3', 3, 3), ('4 or more', 4, 99), ('1 or more', 1, 99), ('2 or more', 2, 99), ('3 or more', 3, 99)]


LONG = [('At least once', 1, 99), ('1', 1, 1), ('2–3', 2, 3), ('4–5', 4, 5), ('6–10', 6, 10), ('More than 10', 11, 99)]
FINE = [*[(str(k), k, k) for k in range(1, 10)], ('10+', 10, 99)]     # the classes of the first version of the figure
FIXED = (COHORTS >= 1990) & (COHORTS <= 2020)


def by_class(target, col, classes=CLASSES):
    d = pd.read_csv(raw(FREQ_FILES[target]))
    d.index = pd.to_numeric(d['year_to']).astype(int)
    counts = [parse_gee(s) for s in d[col].reindex(COHORTS)]
    return np.array([[sum(v for k, v in c.items() if lo <= int(float(k)) <= hi) for _, lo, hi in classes] for c in counts])


def by_year(b, a, area):
    """Figure S5: % of the land converted in each year that burned at least once in the five years before and after."""
    k = [n for n, *_ in CLASSES].index('1 or more')
    pre, post = 100 * b[:, k] / area, 100 * a[:, k] / area
    post[COHORTS == 2025] = np.nan      # no year observed after conversion
    return {'before': pre, 'after': post}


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


out, table = {}, []
for target, _ in TARGETS:
    b, a, area = by_class(target, 'freq_before_5_year_ha'), by_class(target, 'freq_after_5_year_ha'), converted(target).to_numpy()
    for label, keep in [('all', COHORTS > 0), ('1990-2020', (COHORTS >= 1990) & (COHORTS <= 2020))]:
        B, A, W = b[keep], a[keep], area[keep].sum()
        idx = boot_index(keep.sum())
        change = 100 * (A.sum(0) / B.sum(0) - 1)
        lo, hi = ci(100 * (A[idx].sum(1) / B[idx].sum(1) - 1))
        before, after = 100 * B.sum(0) / W, 100 * A.sum(0) / W
        print(target, label, [f'{n}: {x:.1f} -> {y:.1f}% ({c:+.0f} [{l:+.0f}, {h:+.0f}])' for (n, *_), x, y, c, l, h in zip(CLASSES, before, after, change, lo, hi)])
        if label == 'all':
            out[target.lower()] = {'before': before, 'after': after, 'change': change, 'lo': lo, 'hi': hi, 'by_year': by_year(b, a, area)}
            table += [{'Converted to': target, 'Fires in the five years': n, 'Before (% of converted area)': f'{x:.1f}', 'After (% of converted area)': f'{y:.1f}',
                       'Change [95% CI] (%)': f'{c:+.0f} [{l:+.0f}, {h:+.0f}]'.replace('-', '−')} for (n, *_), x, y, c, l, h in zip(CLASSES, before, after, change, lo, hi)]
long = {t.lower(): long_window(t, converted(t).to_numpy()) for t, _ in TARGETS}
fine = {t.lower(): long_window(t, converted(t).to_numpy(), FINE) for t, _ in TARGETS}
families = [[r for rows in d.values() for r in rows] for d in (long, fine)]
for r, v in [q for tests in families for q in zip(tests, holm([r['p'] for r in tests]))]:
    r['p_holm'], r['significant'] = float(v), bool(v < .05)
    print(r['name'], f"{r['pre']['rate']:.1f} -> {r['post']['rate']:.1f}% ({r['change']:+.0f} [{r['lo']:+.0f}, {r['hi']:+.0f}]), p Holm {v:.3f}")
save_json({'long': long, 'fine': fine, 'classes': [n for n, *_ in CLASSES], 'years': COHORTS.tolist(), **out}, 'fig7-share')
save_table(pd.DataFrame(table), 'tableS7-frequency-share')
