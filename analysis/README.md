# Analysis scripts

The Colab notebooks from [`notebooks/`](../notebooks/), adapted to run from this repository. Only the input and output paths changed: the scripts read the tables in [`data/raw/`](../data/raw/) instead of Google Drive and save to `build/` instead of Google Drive. The plotting code is unchanged, so the figures match the ones in the paper.

| Script | Notebook | Outputs |
|---|---|---|
| `n1_transitions.py` | `1_analises_transicoes_cerrado.py` | Table 1, Figure 3 |
| `n2_trajectory.py` | `2_analises_transicoes_cerrado_trajetory.py` | Figures 4, 5, 6, Table S1 |
| `n3_frequency.py` | `3_analises_transicoes_cerrado_trajetory_frequency_col11.py` | Figure 7 |
| `n4_monthly.py` | `4_analises_mensal_transicoes_cerrado.py` | Figure 9 |
| `n5_hex_maps.py` | `5_analises_transicoes_freq_hexagono20km.py` | Hexagon maps |

`run_all.py` runs every script, each in its own process, and writes `build/manifest.json`. A script whose input files are not in the repository is marked "waiting for data" on the dashboard instead of failing.

On every push that changes `data/`, `analysis/` or `dashboard/`, GitHub Actions ([`.github/workflows/pages.yml`](../.github/workflows/pages.yml)) runs `run_all.py` and publishes the dashboard on GitHub Pages.

## Run locally

```
pip install -r analysis/requirements.txt
cd analysis
python run_all.py
```

Figures go to `build/figures/` (PNG at 300 dpi and SVG) and tables to `build/tables/`.

## Notes

- `n1_transitions.py`: if `csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv` / `...NatToAgric-FireMetrics-Col11.csv` are absent, it uses the per-origin files (`...4origens-...-FireMetrics-Col11.csv`) summed by year, which give the same yearly totals.
- `n5_hex_maps.py` reads the Cerrado limit, the states and the 20-km hexagons from GeoJSON files in `data/geo/` (exported from Earth Engine with [`gee/15_export-geometrias-geojson.js`](../gee/15_export-geometrias-geojson.js)). The notebook draws the maps twice; only the saved version (color limits −1 to 0.5) is kept.
- `notebooks/3_col10_...py` (Collection 10) is kept as a record and not run.
