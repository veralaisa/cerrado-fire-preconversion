# -*- coding: utf-8 -*-
"""Figure 8: maps of the normalized fire frequency change (NFFC) per hexagon of 15 km².

Generates  figures/figure-8-maps(-1000dpi).png, shown by dashboard/js/explore.js
Reads      data/v3/csv-period-hex-*-Fire-Rate-* (GEE script 54) and the boundaries of data/geo/
Paper      Sections 2.4 and 3.5

NFFC = (after - before) / (after + before), with the annual fire rate of each period: area burned in all years divided by the
area observed in all years, including what never burned. Only the hexagons with at least 15 ha converted are drawn. Those
without fire in both periods have no index and stay white.
Based on the Google Colab notebook notebooks/5_analises_transicoes_freq_hexagono20km.py.
"""
import geopandas as gpd
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import shapely
from matplotlib.cm import ScalarMappable
from matplotlib.colors import BoundaryNorm, LinearSegmentedColormap
from matplotlib.lines import Line2D
from matplotlib.patheffects import withStroke

from common import geo, require, ROOT
from figure_style import PT, WIDTH, save_article_figure

MIN_HA = 15                                                           # converted area that a hexagon needs to be drawn
CITED = {'pasture': 82, 'agriculture': 92}                            # % of the converted area in hexagons with a decrease: dashboard/js/captions.js, Section 3.5
CLASSES = np.linspace(-1, 1, 41)                                      # steps of 0.05: the darkest colors only beyond −0.95 and +0.95
# Teal = decrease, pastel yellow = close to zero, orange = increase; one color at every 0.25
COLORS = ['#1f5a66', '#6fa3aa', '#a5c9c6', '#d8e6cf', '#fbf0c4', '#f9deae', '#f3bd8b', '#e08a5c', '#a63d17']
plt.rcParams.update({k: 'black' for k in ('text.color', 'axes.labelcolor', 'xtick.labelcolor', 'ytick.labelcolor')})     # black letters over the map
LIMIT, STATE = dict(color='black', linewidth=.8), dict(color='#8a8a8a', linewidth=.5)
# States too small for their label: the label goes to this place (longitude, latitude), with a line to the state
AWAY = {'RO': (-60.0, -10.8), 'PA': (-51.9, -7.9), 'PR': (-52.0, -24.9), 'DF': (-49.3, -14.4)}

FILES = {'pasture': 'NatToPast', 'agriculture': 'NatToAgri'}
LAYERS = [geo(f'{n}.zip') for n in ('cerrado_IBGE_2025', 'estados_cerrado_IBGE_2025', 'hexagonos_cerrado_20km')]
TABLES = {t: f'{ROOT}/data/v3/csv-period-hex-{n}-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv' for t, n in FILES.items()}
require(*LAYERS, *TABLES.values())
cerrado, states, grid = (gpd.read_file(p) for p in LAYERS)
cmap = LinearSegmentedColormap.from_list('nffc', COLORS, N=len(CLASSES) - 1)
norm = BoundaryNorm(CLASSES, cmap.N)


def center(state):
    """Center of the largest circle that fits in the state: the point farthest from its borders."""
    largest = max(shapely.get_parts(state), key=lambda p: p.area)
    return shapely.get_coordinates(shapely.maximum_inscribed_circle(largest, tolerance=.02))[0]


def scale_bar(ax, km, lon, lat):
    wide = km / (111.32 * np.cos(np.radians(lat)))
    ax.plot([lon, lon + wide], [lat, lat], color='black', lw=1.5, solid_capstyle='butt')
    ax.text(lon + wide / 2, lat - .25, f'{km} km', ha='center', va='top', fontsize=PT['tick'])


fig = plt.figure(figsize=(WIDTH, 5.35))
x0, y0, x1, y1 = cerrado.total_bounds
labels = []
for i, (target, path) in enumerate(TABLES.items()):
    ax = fig.add_axes([.005 + .5 * i, .16, .49, .79])
    d = pd.read_csv(path, usecols=['id', 'converted_ha', 'mean_rate_norm'])
    d = d[(d.converted_ha >= MIN_HA) & d.mean_rate_norm.notna()]
    fall = 100 * d.converted_ha[d.mean_rate_norm < 0].sum() / d.converted_ha.sum()
    print(f'{target}: {len(d)} hexagons, decrease in {fall:.1f}% of the converted area, median {d.mean_rate_norm.median():.2f}')
    assert d.id.is_unique and d.id.isin(grid.id).all(), f'{target}: hexagons repeated or not in the grid'
    assert round(fall) == CITED[target], f'{target}: review CITED and the text of Figure 8 in captions.js'

    grid.merge(d, on='id').plot(column='mean_rate_norm', ax=ax, cmap=cmap, norm=norm, linewidth=.05, edgecolor='face', zorder=2)
    states.boundary.plot(ax=ax, zorder=3, **STATE)
    cerrado.boundary.plot(ax=ax, zorder=4, **LIMIT)
    for name, shape in zip(states.SIGLA_UF, states.geometry):
        at = center(shape)
        if name in AWAY:
            ax.plot(*zip(at, AWAY[name]), color='black', lw=.6, zorder=5)
        labels.append((ax, ax.text(*AWAY.get(name, at), name, ha='center', va='center', fontsize=PT['small'], zorder=6,
                                   path_effects=[withStroke(linewidth=1.8, foreground='white')])))
    ax.set_xlim(x0 - .5, x1 + .5)
    ax.set_ylim(y0 - .9, y1 + .3)
    ax.axis('off')
    ax.set_title(f"({'ab'[i]}) Native vegetation to {target}", x=.02)
    ax.annotate('N', xy=(x0 + .6, y1 - .6), xytext=(x0 + .6, y1 - 3), ha='center', va='center', fontsize=PT['axisTitle'],
                arrowprops=dict(facecolor='black', width=1.2, headwidth=4.5, headlength=5))
    scale_bar(ax, 250, -45.4, -23.9)

bar = fig.colorbar(ScalarMappable(norm, cmap), cax=fig.add_axes([.3, .125, .4, .022]), orientation='horizontal', ticks=CLASSES[::10])
bar.ax.set_xticklabels(['−1', '−0.5', '0', '0.5', '1'], fontsize=PT['tick'])
bar.ax.minorticks_off()
bar.outline.set_linewidth(.5)
bar.set_label('Normalized Fire Frequency Change (NFFC)', fontsize=PT['axisTitle'], labelpad=3)
for x, side, word in ((-.02, 'right', 'Decrease'), (1.02, 'left', 'Increase')):
    bar.ax.text(x, .5, word, transform=bar.ax.transAxes, ha=side, va='center', fontsize=PT['axisTitle'])
fig.legend(handles=[Line2D([], [], label='Cerrado boundary', **LIMIT), Line2D([], [], label='State boundaries', **{**STATE, 'linewidth': .8})],
           loc='lower center', ncol=2, bbox_to_anchor=(.5, -.005), handlelength=1.8, columnspacing=2)

# no label may touch a boundary
fig.canvas.draw()
lines = shapely.union_all([*states.boundary, *cerrado.boundary])
for ax, t in labels:
    box = shapely.box(*t.get_window_extent().transformed(ax.transData.inverted()).extents)
    if box.intersects(lines):
        print(f'the label {t.get_text()} touches a boundary')
save_article_figure(fig, 'figure-8-maps')
