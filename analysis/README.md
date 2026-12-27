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

Scripts 1, 2 and 4 end with a short block (marked "Dashboard data export") that saves the values behind their figures to `build/data/*.json` for the Explore page. It runs after the figures are saved and does not change them.

On every push that changes `data/`, `analysis/` or `dashboard/`, GitHub Actions ([`.github/workflows/pages.yml`](../.github/workflows/pages.yml)) runs `run_all.py` and publishes the dashboard on GitHub Pages.

## Run locally

```
pip install -r analysis/requirements.txt
cd analysis
python run_all.py
```

Figures go to `build/figures/` (PNG for the page and for download; article figures are 190 mm wide at 1000 dpi, 7480 px, with the style of `dashboard/figure-style.json`), tables to `build/tables/`.

## Notes

- `n1_transitions.py`: if `csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv` / `...NatToAgric-FireMetrics-Col11.csv` are absent, it uses the per-origin files (`...4origens-...-FireMetrics-Col11.csv`) summed by year, which give the same yearly totals.
- `n5_hex_maps.py` reads the Cerrado limit, the states and the 20-km hexagons from GeoJSON files in `data/geo/` (exported from Earth Engine with [`gee/15_export-geometrias-geojson.js`](../gee/15_export-geometrias-geojson.js)). The notebook draws the maps twice; only the saved version (color limits −1 to 0.5) is kept.
- **Missing geographic data:** the hexagon maps need the GeoJSON files in `data/geo/` (see the main README). Until they are added, the map is shown as "waiting for data".
- `notebooks/3_col10_...py` (Collection 10) is kept as a record only.

Figure numbers: the table above and the older scripts (`n2_*`, `n2b_*` … `n2k_*`, `paper_*`) use the numbering of the first manuscript. In the current one, the conversion years analyzed are Figure S1, the periods of 3 to 15 years Figure S2, the conversion by vegetation type Figure S3, and the variation among conversion years Figure S4; Tables 1, 2, S1 and S2 became Tables S1 to S4. File and card ids (`fig3` … `fig9`) keep the first numbering.
