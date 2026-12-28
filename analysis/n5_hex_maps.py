# -*- coding: utf-8 -*-
"""Figure 8, current map (previous index): local copy of the Google Colab notebook. Not run by run_all.py.

The map of the paper is made in Colab (notebooks/5_analises_transicoes_freq_hexagono20km.py) and is pending: it will be
redrawn with the fire rates of data/v3/ (GEE script 54). This script needs files that are not in the repository.

Output: Figure f5-maps-fire-frequency-change-v2 (maps of normalized fire
frequency change per hexagon of 15 km²).
Generated from ../notebooks/5_analises_transicoes_freq_hexagono20km.py.
Changes: geometries are read from GeoJSON files in data/geo/ (exported from the
Earth Engine assets the notebook downloads with geemap), CSVs from data/raw/.
The notebook draws the maps twice; only the second version (limits -1 to 0.5),
which is the one it saves, is kept here. Plotting code is unchanged.
"""
from common import raw, geo, require, save_figure
require(geo('cerrado_IBGE_2025.geojson'), geo('estados_cerrado_IBGE_2025.geojson'),
        geo('hexagonos_cerrado_20km.geojson'),
        raw('csv-period-hex-NatToPast-Fire-Freq-1986-2025-Col11.csv'),
        raw('csv-period-hex-NatToAgri-Fire-Freq-1986-2025-Col11.csv'))

import os
import numpy as np
import pandas as pd
import geopandas as gpd
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter, MaxNLocator
from matplotlib.colors import TwoSlopeNorm, LinearSegmentedColormap
import matplotlib.gridspec as gridspec
import matplotlib.patches as mpatches
import matplotlib.patheffects as path_effects
from matplotlib.cm import ScalarMappable

# 🗺️ Limite do Cerrado  (Earth Engine asset projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025)
gdf_cerrado = gpd.read_file(geo('cerrado_IBGE_2025.geojson')).to_crs(4326)

# 🗺️ Estados do Cerrado  (projects/ee-veraarruda/assets/doutorado/estados_cerrado_IBGE_2025)
gdf_estados = gpd.read_file(geo('estados_cerrado_IBGE_2025.geojson')).to_crs(4326)

# 🗺️ Grid hexagonal, células de 15 km²  (projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km)
gdf_grid = gpd.read_file(geo('hexagonos_cerrado_20km.geojson'))

# 🔢 ID e ordenação
gdf_grid["id"] = gdf_grid["id"].astype(int)
gdf_grid = gdf_grid.sort_values("id").reset_index(drop=True)

print("✅ Grid carregado e ordenado | tipo id:", gdf_grid["id"].dtype)

"""# 1. Mapa Frequência - Nativa - Pastagem"""

# 📁 Configuração de caminhos e arquivos
folder_path = os.path.dirname(raw(''))
csv_files = {
    'Pasture': 'csv-period-hex-NatToPast-Fire-Freq-1986-2025-Col11.csv',
    'Agriculture': 'csv-period-hex-NatToAgri-Fire-Freq-1986-2025-Col11.csv',
}

# 📊 Leitura dos CSVs
dfs = {}

for label, f in csv_files.items():
    p = os.path.join(folder_path, f)

    if os.path.exists(p):
        df_temp = pd.read_csv(p)
        dfs[label] = df_temp

        print(f"\n📄 {label} | {f}")
        print("Colunas:", df_temp.columns.tolist())
        print("Tipo id:", df_temp["id"].dtype)
        print("Primeiros id:", df_temp["id"].head(10).tolist())
        print("Linhas:", len(df_temp))

    else:
        print(f"❌ Arquivo não encontrado: {p}")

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

def deg_fmt(x,pos): x=0 if abs(x)<1e-8 else x; return f'{x:.0f}°'
lon_formatter=FuncFormatter(deg_fmt); lat_formatter=FuncFormatter(deg_fmt)

limits = {'Pasture': {'vmin': -1, 'vmax': 0.5},
          'Agriculture': {'vmin': -1, 'vmax': 0.5}}
bounds = gdf_cerrado.to_crs(4326).total_bounds
xlim, ylim = (bounds[0]-0.5, bounds[2]+0.5), (bounds[1]-0.5, bounds[3]+0.5)

fig = plt.figure(figsize=(12.5, 9))
gs = gridspec.GridSpec(1, 2, wspace=0.08, bottom=0.22, top=0.92, left=0.05, right=0.95)

ax1, ax2 = fig.add_subplot(gs[0, 0]), fig.add_subplot(gs[0, 1])
axes, labels, panel_letters = [ax1, ax2], ['Pasture', 'Agriculture'], ['(A)', '(B)']
titles = ['Relative Change in Fire Frequency:\nNative Vegetation Converted to Pasture',
          'Relative Change in Fire Frequency:\nNative Vegetation Converted to Agriculture']

for i, ax in enumerate(axes):
    label, lim = labels[i], limits[labels[i]]
    ax.set_xlim(xlim); ax.set_ylim(ylim)

    # Fundo
    gdf_cerrado.to_crs(4326).plot(ax=ax, color='#ffffff', edgecolor='none', zorder=1)

    colors_custom = ["#0f2bb8","#2166ac", "#67a9cf", "#d1e5f0", "#ffc5a3", "#ef8a62", "#b2182b", "#800101"]
    cmap_no_white = LinearSegmentedColormap.from_list("RdBu_no_white", colors_custom)
    norm = TwoSlopeNorm(vmin=lim['vmin'], vcenter=0, vmax=lim['vmax'])

    # Merge dos dados
    gdf_merged = gdf_grid.merge(dfs[label].query("mean_freq_norm != 0").dropna(subset=['mean_freq_norm']), on='id', how='inner')

    # PLOT DOS HEXÁGONOS EM UMA VARIÁVEL (collection)
    collection = gdf_merged.plot(column='mean_freq_norm', ax=ax, cmap=cmap_no_white, norm=norm, linewidth=0.05, edgecolor='face', zorder=2 )

    # Estados e rotulos
    gdf_estados.to_crs(4326).boundary.plot(ax=ax, color='#4F4F4F', linewidth=0.5, zorder=4)
    for _, row in gdf_estados.to_crs(4326).iterrows():
        centroid = row.geometry.representative_point().coords[0]
        txt = ax.text(centroid[0], centroid[1], row['SIGLA_UF'], fontsize=8, color='#333333', ha='center',
                      va='center', fontweight='bold', zorder=5)
        txt.set_path_effects([path_effects.withStroke(linewidth=2, foreground="white")])

    # Moldura e Títulos
    gdf_cerrado.to_crs(4326).boundary.plot(ax=ax, color='black', linewidth=0.7, zorder=3)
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
    cbar.set_label('Normalized Fire Frequency Change', fontsize=13, fontweight='bold', labelpad=8)

    # Legenda Bioma
    patch = mpatches.Patch(facecolor='white', edgecolor='black',
                           linewidth=1, label='Cerrado Biome Boundary')
    ax.legend(handles=[patch], loc='lower left',
              bbox_to_anchor=(0.05, 0), fontsize=10, frameon=False)

# Linha Divisória
fig.add_artist(plt.Line2D([0.5, 0.5], [0.08, 1], transform=fig.transFigure, color='black', lw=1.0))
plt.show()


save_figure(fig, "f5-maps-fire-frequency-change-v2", bbox_inches="tight", facecolor="white")
