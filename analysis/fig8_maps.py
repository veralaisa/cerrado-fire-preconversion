# -*- coding: utf-8 -*-
"""Figure 8: maps of the normalized fire frequency change per hexagon of 15 km², in three versions.

  classes   annual fire rate, as in `rate`, in classes of 0.25 from −1 to +1 with softer colors (proposed)
  rate      annual fire rate (GEE script 54, data/v3): years with fire divided by the years observed, before and after
  previous  mean number of years with fire among the pixels that burned (GEE scripts 50 and 51, data/raw): the map made in
            Google Colab

Generates  figures/figure-8-maps-{classes,rate,previous}(-1000dpi).png, shown by dashboard/js/explore.js
Reads      data/v3/csv-period-hex-*-Fire-Rate-*, data/raw/csv-period-hex-*-Fire-Freq-* and data/geo/
Paper      Sections 2.4 and 3.5

The drawing is that of the Colab notebook (notebooks/5_analises_transicoes_freq_hexagono20km.py): colors, limits (−1 to 0.5,
the version the notebook saves), states, north arrow and scale bar. The panel letters
changed to (a, b), as in the caption, and `classes` has its own colors. python fig8_maps.py classes draws only that version.
"""
import glob
import json
import os
import sys

import numpy as np
import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
from matplotlib.colors import BoundaryNorm, LinearSegmentedColormap, ListedColormap, TwoSlopeNorm
import matplotlib.gridspec as gridspec
import matplotlib.patches as mpatches
import matplotlib.patheffects as path_effects
from PIL import Image

from common import FIGURES, MISSING_DATA, ROOT, geo, raw

with open(os.path.join(ROOT, 'dashboard', 'figure-style.json'), encoding='utf-8') as f:
    STYLE = json.load(f)
INCHES = STYLE['widthMm'] / 25.4                      # printed width of the figures of the article


def layer(name):
    """Layer of data/geo/, in any format read by geopandas (.gpkg, .geojson, .shp or .zip)."""
    found = [p for e in ('.gpkg', '.geojson', '.shp', '.zip') for p in glob.glob(geo(name + e))]
    if not found:
        print(f"MISSING DATA: data/geo/{name}")
        sys.exit(MISSING_DATA)
    return gpd.read_file(found[0]).to_crs(4326)


gdf_cerrado = layer('cerrado_IBGE_2025')
gdf_estados = layer('estados_cerrado_IBGE_2025')
gdf_grid = layer('hexagonos_cerrado_20km')
gdf_grid["id"] = gdf_grid["id"].astype(int)
gdf_grid = gdf_grid.sort_values("id").reset_index(drop=True)

# Version: file of each land use, column drawn
RATE = (os.path.join(ROOT, 'data', 'v3', 'csv-period-hex-{}-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv'), 'mean_rate_norm')
VERSIONS = {'classes': RATE, 'rate': RATE, 'previous': (raw('csv-period-hex-{}-Fire-Freq-1986-2025-Col11.csv'), 'mean_freq_norm')}
# Version `classes`: eight classes of 0.25, blue = decrease, red = increase
CLASSES = np.linspace(-1, 1, 9)
SOFT = ['#4f8abd', '#86b2d6', '#b7d2e8', '#e0ebf4', '#fbe6da', '#f6c3a8', '#e6917a', '#c65a52']
# Decrease (% of the hexagons drawn) in the annual rate, cited in dashboard/js/captions.js
CITED = {'Pasture': 77, 'Agriculture': 76}
LAND_USES = {'Pasture': 'NatToPast', 'Agriculture': 'NatToAgri'}

# ⚙️ Funções auxiliares para o mapa (seta norte, escala e formatação)
def add_north_arrow(ax,x=0.05,y=0.95,size=12):
    ax.annotate('N',xy=(x,y),xytext=(x,y-0.08),
                arrowprops=dict(facecolor='black',width=2,headwidth=5),
                ha='center',va='center',fontsize=size,xycoords=ax.transAxes)

def add_scalebar(ax,length_km=100,loc=(0.8,0.1),lw=2):
    x0,x1=ax.get_xlim(); y0,y1=ax.get_ylim()
    lat=(y0+y1)/2; deg=length_km/(111.32*np.cos(np.radians(lat)))
    sx=x0+loc[0]*(x1-x0); sy=y0+loc[1]*(y1-y0)
    ax.hlines(sy,sx,sx+deg,color='black',lw=lw)
    ax.text(sx+deg/2,sy-(y1-y0)*0.02,f'{length_km} km',ha='center',va='top',fontsize=8)

limits = {'Pasture': {'vmin': -1, 'vmax': 0.5},
          'Agriculture': {'vmin': -1, 'vmax': 0.5}}
bounds = gdf_cerrado.total_bounds
xlim, ylim = (bounds[0]-0.5, bounds[2]+0.5), (bounds[1]-0.5, bounds[3]+0.5)


def save(fig, name):
    """PNG of the page and PNG of the article (190 mm at 1000 dpi). The whole drawing is scaled to the printed width."""
    fig.canvas.draw()
    wide = fig.get_tightbbox().width + 2 * plt.rcParams['savefig.pad_inches']
    for suffix, dpi in (('', 250), ('-1000dpi', STYLE['dpi'])):
        path, pixels = os.path.join(FIGURES, name + suffix + '.png'), round(INCHES * dpi)
        fig.savefig(path, dpi=pixels / wide, bbox_inches='tight', facecolor='white')
        with Image.open(path) as im:
            assert abs(im.width - pixels) <= 2, (name, im.size)
            page = Image.new('RGB', (pixels, im.height), 'white')          # rounding of the width: 1 or 2 pixels
            page.paste(im.convert('RGB'))
        page.save(path, dpi=(dpi, dpi))
    print('saved figure', name, page.size)


def draw(version, dfs, column):
    fig = plt.figure(figsize=(12.5, 9))
    gs = gridspec.GridSpec(1, 2, wspace=0.08, bottom=0.22, top=0.92, left=0.05, right=0.95)

    ax1, ax2 = fig.add_subplot(gs[0, 0]), fig.add_subplot(gs[0, 1])
    axes, labels, panel_letters = [ax1, ax2], ['Pasture', 'Agriculture'], ['(a)', '(b)']
    titles = ['Relative Change in Fire Frequency:\nNative Vegetation Converted to Pasture',
              'Relative Change in Fire Frequency:\nNative Vegetation Converted to Agriculture']

    for i, ax in enumerate(axes):
        label, lim = labels[i], limits[labels[i]]
        ax.set_xlim(xlim); ax.set_ylim(ylim)

        # Fundo
        gdf_cerrado.plot(ax=ax, color='#ffffff', edgecolor='none', zorder=1)

        colors_custom = ["#0f2bb8","#2166ac", "#67a9cf", "#d1e5f0", "#ffc5a3", "#ef8a62", "#b2182b", "#800101"]
        cmap_no_white = LinearSegmentedColormap.from_list("RdBu_no_white", colors_custom)
        norm = TwoSlopeNorm(vmin=lim['vmin'], vcenter=0, vmax=lim['vmax'])

        if version == 'classes':
            lim = {'vmin': -1, 'vmax': 1}
            cmap_no_white, norm = ListedColormap(SOFT), BoundaryNorm(CLASSES, len(SOFT))

        # Merge dos dados
        gdf_merged = gdf_grid.merge(dfs[label].query(f"{column} != 0").dropna(subset=[column]), on='id', how='inner')

        # PLOT DOS HEXÁGONOS EM UMA VARIÁVEL (collection)
        collection = gdf_merged.plot(column=column, ax=ax, cmap=cmap_no_white, norm=norm, linewidth=0.05, edgecolor='face', zorder=2 )

        # Estados e rotulos
        gdf_estados.boundary.plot(ax=ax, color='#4F4F4F', linewidth=0.5, zorder=4)
        for _, row in gdf_estados.iterrows():
            centroid = row.geometry.representative_point().coords[0]
            txt = ax.text(centroid[0], centroid[1], row['SIGLA_UF'], fontsize=8, color='#333333', ha='center',
                          va='center', fontweight='bold', zorder=5)
            txt.set_path_effects([path_effects.withStroke(linewidth=2, foreground="white")])

        # Moldura e Títulos
        gdf_cerrado.boundary.plot(ax=ax, color='black', linewidth=0.7, zorder=3)
        ax.set_title(titles[i], fontsize=14, fontweight='bold', pad=20)
        x_pos = -0.02 if i == 0 else -0.04
        ax.text(x_pos, 1.08, panel_letters[i], transform=ax.transAxes,
                fontsize=18, fontweight='bold', va='top', ha='left')
        add_north_arrow(ax, x=0.06, y=0.95, size=11)
        add_scalebar(ax, length_km=250, loc=(0.7, 0.05))
        ax.axis('off')

        # PASSE A COLEÇÃO DOS HEXÁGONOS DIRETO PARA O SCALARMAPPABLE
        mappable = collection.collections[1]

        cax = ax.inset_axes([0.1, -0.04, 0.8, 0.03])
        cbar = fig.colorbar(mappable, cax=cax, orientation='horizontal')
        cbar.set_ticks([lim['vmin'], 0, lim['vmax']])
        cbar.ax.set_xticklabels([f'{lim["vmin"]}\n(Decrease)', '0', f'{lim["vmax"]}\n(Increase)'], fontsize=11, fontweight='bold')
        if version == 'classes':
            cbar.set_ticks(CLASSES[::2], labels=['-1\n(Decrease)', '-0.5', '0', '0.5', '1\n(Increase)'])
        cbar.set_label('Normalized Fire Frequency Change', fontsize=13, fontweight='bold', labelpad=8)

        # Legenda Bioma
        patch = mpatches.Patch(facecolor='white', edgecolor='black',
                               linewidth=1, label='Cerrado Biome Boundary')
        ax.legend(handles=[patch], loc='lower left',
                  bbox_to_anchor=(0.05, 0), fontsize=10, frameon=False)

    # Linha Divisória
    fig.add_artist(plt.Line2D([0.5, 0.5], [0.08, 1], transform=fig.transFigure, color='black', lw=1.0))
    save(fig, 'figure-8-maps-' + version)
    plt.close(fig)


for version, (path, column) in VERSIONS.items():
    if sys.argv[1:] and version not in sys.argv[1:]:
        continue
    files = {label: path.format(name) for label, name in LAND_USES.items()}
    missing = [os.path.basename(f) for f in files.values() if not os.path.exists(f)]
    if missing:
        print(f"version {version} not drawn, MISSING DATA: " + ", ".join(missing))
        continue
    dfs = {label: pd.read_csv(f, usecols=['id', column]) for label, f in files.items()}
    for label, df in dfs.items():
        drawn = df[df[column].notna() & (df[column] != 0)]
        assert drawn.id.is_unique and drawn.id.isin(gdf_grid.id).all(), f"{version}, {label}: hexagons repeated or not in the grid"
        fall = 100 * (drawn[column] < 0).mean()
        print(f"{version}, {label}: {len(drawn)} hexagons, decrease in {fall:.1f}%")
        assert version != 'rate' or round(fall) == CITED[label], 'review the text of Figure 8 in captions.js'
    draw(version, dfs, column)
