# -*- coding: utf-8 -*-
"""Figure 8 of the New version: share of the converted land by number of fires.

Same counts as n3b (five years before and five years after conversion, all
conversions of 1986-2025), shown as % of the converted area instead of
hectares, so pasture and agriculture can be compared. The change has a 95% CI
from a block bootstrap over conversion years; a chi-square on hectares treats
each hectare as an independent observation and is always significant.

The first and last conversion years have fewer than five observed years on one
side. The complete conversions (1990-2020) are printed as a check.
"""
import numpy as np
import pandas as pd

from common import raw, require, save_json, save_table
from panel_common import parse_gee
from paper_common import COHORTS, FREQ_FILES, TARGETS, boot_index, ci, converted

require(*[raw(f) for f in FREQ_FILES.values()])
CLASSES = [('1', 1, 1), ('2', 2, 2), ('3', 3, 3), ('4 or more', 4, 99), ('1 or more', 1, 99), ('2 or more', 2, 99), ('3 or more', 3, 99)]


def by_class(target, col):
    d = pd.read_csv(raw(FREQ_FILES[target]))
    d.index = pd.to_numeric(d['year_to']).astype(int)
    counts = [parse_gee(s) for s in d[col].reindex(COHORTS)]
    return np.array([[sum(v for k, v in c.items() if lo <= int(float(k)) <= hi) for _, lo, hi in CLASSES] for c in counts])


def by_year(b, a, area):
    """Figure S5: % of the land converted in each year that burned at least once in the five years before and after."""
    k = [n for n, *_ in CLASSES].index('1 or more')
    pre, post = 100 * b[:, k] / area, 100 * a[:, k] / area
    post[COHORTS == 2025] = np.nan      # no year observed after conversion
    return {'before': pre, 'after': post}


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
save_json({'classes': [n for n, *_ in CLASSES], 'years': COHORTS.tolist(), **out}, 'fig7-share')
save_table(pd.DataFrame(table), 'tableS7-frequency-share')
