# -*- coding: utf-8 -*-
"""Step C - the same trajectories as burned fraction instead of hectares.

The hectares burned on a conversion group are divided by the hectares that
group converted. The denominator is the area of that fixed set of pixels, so
it does not change along the t axis: what changes is what the land was at the
time. The y axis then reads as the share of the transition footprint that
burns per year, which is comparable across groups of very different size
(1987 converted 2.26 Mha to pasture, 2024 converted 0.56 Mha) and across
vegetation types.

Candidate replacements for Figures 4, 5 and 6.
"""
from common import raw, require, save_figure, save_table, save_json
from panel_common import (LBL, BASELINE, PRE, BAL_BASE, BAL_PRE, BAL_POST,
                          panel, col_stats, window_mean)
from panel_figures import fig_trajectory, fig_by_vegetation, fig_increase, increase_table

require(*[raw(f) for f in
          ['csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-ToPasture.csv',
           'csv-annual-area-cerrado-4origens-ToAgriculture.csv']])

save_figure(fig_trajectory('frac', "Share of the transition footprint that burns, "
                                   "before and after conversion"),
            'fC4-burned-fraction-trajectory', bbox_inches='tight')
save_figure(fig_by_vegetation('frac', "Share of the transition footprint that burns, "
                                      "by native vegetation type"),
            'fC5-burned-fraction-by-vegetation', bbox_inches='tight', facecolor='white')

inc = increase_table('frac')
save_figure(fig_increase(inc, "Pre-conversion fire intensification, burned fraction",
                         'Increase in the burned fraction (%): pre-conversion vs. historical baseline',
                         "Note: burned area divided by the area each conversion group converted "
                         "(a fixed set of pixels).\nHistorical baseline t ≤ −6; pre-conversion window "
                         "t = −5 to −1. Significance: 95% CI excludes zero (bootstrap over groups)."),
            'fC6-burned-fraction-increase', bbox_inches='tight')

tbl = inc.assign(**{
    'Native Vegetation Class': lambda d: d.LULC.replace(
        {'BIOME (Mean)': 'Cerrado (Native Vegetation Aggregate)'}),
    'Converted To': lambda d: d.Target,
    'Baseline burned fraction (% yr-1)': lambda d: (d.Baseline * 100).round(2),
    'Pre-conversion burned fraction (% yr-1)': lambda d: (d.Pre * 100).round(2),
    'Relative increase (%)': lambda d: d.Increase.round(0).astype(int),
    '95% CI': lambda d: ['[%.0f, %.0f]' % (a, b) for a, b in zip(d.CI_lo, d.CI_hi)],
    'Conversion groups (n)': lambda d: d.Groups,
})[['Native Vegetation Class', 'Converted To', 'Baseline burned fraction (% yr-1)',
    'Pre-conversion burned fraction (% yr-1)', 'Relative increase (%)', '95% CI',
    'Conversion groups (n)']]
save_table(tbl, 'tableSC-burned-fraction-intensification')
print(tbl.to_string(index=False))

# ------------------------------------------- data for the dashboard narrative
coverage, ladder = {}, []
for target in ['Pasture', 'Agriculture']:
    M_ha, M_fr = panel(target, metric='ha'), panel(target)
    coverage[target.lower()] = {'t': list(range(-40, 41)),
                                'n': M_ha.notna().sum().tolist(), 'n_total': int(len(M_ha))}
    cols = [c for c in M_fr.columns if BAL_BASE[0] <= c <= BAL_POST[1]]
    M_bal = M_fr.loc[M_fr[cols].notna().all(axis=1)]
    for sid, b, p, n in [
            ('B', window_mean(M_ha, BASELINE), window_mean(M_ha, PRE), len(M_ha)),
            ('C', window_mean(M_fr, BASELINE), window_mean(M_fr, PRE), len(M_fr)),
            ('D', window_mean(M_bal, BAL_BASE), window_mean(M_bal, BAL_PRE), len(M_bal))]:
        ladder.append({'target': target, 'id': sid, 'groups': int(n),
                       'baseline': b, 'pre': p, 'increase': (p / b - 1) * 100})

traj = {}
for target in ['Pasture', 'Agriculture']:
    traj[target.lower()] = {}
    for origin, key in [(None, 'All')] + [(k, v) for k, v in LBL.items()]:
        m, s = col_stats(panel(target, origin))
        traj[target.lower()][key] = {'t': m.index.tolist(),
                                     'mean': (m * 100).tolist(), 'sd': (s * 100).tolist()}
save_json({'trajectories': traj, 'increase': inc.to_dict(orient='records'),
           'table': tbl.to_dict(orient='records'),
           'coverage': coverage, 'ladder': ladder}, 'figC')
