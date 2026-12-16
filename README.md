# cerrado-fire-preconversion

> **Article in preparation.** The analyses, data and figures in this repository are shared only so the co-authors can review the results. Please do not use, cite or redistribute them.

Scripts, aggregated data and figures for the paper **"Widespread surge in fire use during the pre-transition window and subsequent dynamics in the Cerrado"** (Chapter 4 of Vera Arruda's PhD thesis, University of Brasília; submitted to the *Journal of Environmental Management*).

We track native vegetation converted to pasture or agriculture in the Brazilian Cerrado, pixel by pixel, and reconstruct fire history before, during and after each conversion.

**Data:** MapBiomas Land Cover Collection 11 and MapBiomas Fire Collection 5.1 (30 m, 1985–2025).

**Dashboard:** https://veralaisa.github.io/cerrado-fire-preconversion/
- *Current version*: the paper figures and tables, drawn by the analysis scripts.
- *Explore*: the same results in alternative chart types and colors.

## Contents

| Folder | What it holds |
|---|---|
| [`gee/`](gee/) | Google Earth Engine scripts that build the transition masks and fire metrics and export the tables |
| [`data/raw/`](data/raw/) | CSV tables exported from Earth Engine |
| [`notebooks/`](notebooks/) | Original Colab notebooks (exported as `.py`) |
| [`analysis/`](analysis/) | The notebooks adapted to read `data/raw/`; they draw every figure and table |
| [`dashboard/`](dashboard/) | Web pages; rebuilt by GitHub Actions on every change to the data or scripts |

## ⚠️ Missing data

Two outputs are not on the dashboard yet because their input files are not in the repository:

| Output | Files to add |
|---|---|
| **Hexagon maps** (relative change in fire frequency, 20-km hexagons) | **Geographic data**, in `data/geo/`: `cerrado_IBGE_2025.geojson`, `estados_cerrado_IBGE_2025.geojson`, `hexagonos_cerrado_20km.geojson` (export with [`gee/15_export-geometrias-geojson.js`](gee/15_export-geometrias-geojson.js)); and `data/raw/csv-period-hex-NatToPast-Fire-Freq-1986-2025-Col11.csv` |
| **Figure 7** (burned area by fire frequency class) | `data/raw/csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11.csv` and `data/raw/csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv` (with the `freq_before_ha` / `freq_after_ha` columns) |

Once the files are pushed, the figures appear on the dashboard automatically.
