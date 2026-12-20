# -*- coding: utf-8 -*-
"""Step B - Figures 4, 5 and 6 with the zero correction.

Identical to the published figures except for one thing: a relative year that
the 1985-2025 series does not cover is left out of the average instead of
entering it as a year with zero burned area. Only 1 conversion group is
observed at t = -40 and 40 at t = -1, so the zeros deflated the deep baseline
and inflated the reported increase.

Same data, same windows, still hectares.
"""
from common import raw, require, save_figure, save_table, save_json
from panel_common import LBL, BASELINE, PRE, panel, col_stats
from panel_figures import fig_trajectory, fig_by_vegetation, fig_increase, increase_table

require(*[raw(f) for f in
          ['csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv',
           'csv-annual-area-cerrado-4origens-ToPasture.csv',
           'csv-annual-area-cerrado-4origens-ToAgriculture.csv']])

save_figure(fig_trajectory('ha', "Fire trajectories associated with native vegetation conversion "
                                 "to pasture and agriculture"),
            'fB4-burned-area-trajectory-corrected', bbox_inches='tight')
save_figure(fig_by_vegetation('ha', "Fire trajectories associated with native vegetation conversion "
                                    "by vegetation type"),
            'fB5-burned-area-by-vegetation-corrected', bbox_inches='tight', facecolor='white')

inc = increase_table('ha')
save_figure(fig_increase(inc, "Pre-conversion fire intensification relative to historical baseline",
                         'Burned Area Increase (%): Pre-conversion vs. Historical Baseline',
                         "Note: relative years outside the 1985–2025 series are excluded from the "
                         "average.\nHistorical baseline t ≤ −6; pre-conversion window t = −5 to −1. "
                         "Significance: 95% CI excludes zero (bootstrap over conversion groups)."),
            'fB6-burned-area-increase-corrected', bbox_inches='tight')

tbl = inc.assign(**{
    'Native Vegetation Class': lambda d: d.LULC.replace(
        {'BIOME (Mean)': 'Cerrado (Native Vegetation Aggregate)'}),
    'Converted To': lambda d: d.Target,
    'Historical Baseline Burned Area (ha/year)': lambda d: d.Baseline.round(0).astype(int),
    'Pre-conversion Burned Area (ha/year)': lambda d: d.Pre.round(0).astype(int),
    'Relative Fire Increase (%)': lambda d: d.Increase.round(0).astype(int),
    '95% CI': lambda d: ['[%.0f, %.0f]' % (a, b) for a, b in zip(d.CI_lo, d.CI_hi)],
    'Conversion groups (n)': lambda d: d.Groups,
})[['Native Vegetation Class', 'Converted To', 'Historical Baseline Burned Area (ha/year)',
    'Pre-conversion Burned Area (ha/year)', 'Relative Fire Increase (%)', '95% CI',
    'Conversion groups (n)']]
save_table(tbl, 'tableSB-corrected-intensification')
print(tbl.to_string(index=False))

# Data for the New version tab: same shape as fig4-6.json, corrected numbers.
traj = {}
for target in ['Pasture', 'Agriculture']:
    traj[target.lower()] = {}
    for origin, key in [(None, 'All')] + list(LBL.items()):
        m, s = col_stats(panel(target, origin, metric='ha'))
        pre, post = m[m.index < 0], m[m.index > 0]
        sp, sq = s[s.index < 0], s[s.index > 0]
        traj[target.lower()][key if origin is None else LBL[origin]] = {
            't_pre': pre.index.tolist(), 'pre_m': pre.tolist(), 'pre_sd': sp.tolist(),
            't_post': post.index.tolist(), 'post_m': post.tolist(), 'post_sd': sq.tolist()}
save_json({'trajectories': traj,
           'increase': inc.rename(columns={'Increase': 'Increase'}).to_dict(orient='records'),
           'table_s1': tbl.to_dict(orient='records')}, 'fig4-6-corrected')
