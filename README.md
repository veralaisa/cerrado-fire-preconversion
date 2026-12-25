# cerrado-fire-preconversion

> **Article in preparation.** The analyses, data and figures in this repository are shared only so the co-authors can review the results. Please do not use, cite or redistribute them.

Scripts, aggregated data and figures for the paper **"Widespread surge in fire use during the pre-transition window and subsequent dynamics in the Cerrado"** (Chapter 4 of Vera Arruda's PhD thesis, University of Brasília; to be submitted to the *Journal of Environmental Management*).

We track native vegetation converted to pasture or agriculture in the Brazilian Cerrado, pixel by pixel, and reconstruct fire history before, during and after each conversion.

**Data:** MapBiomas Land Cover Collection 11 and MapBiomas Fire Collection 5.1 (30 m, 1985–2025).

**Dashboard:** https://veralaisa.github.io/cerrado-fire-preconversion/
- *Version 1 (old)*: the figures and tables of the first version of the manuscript, drawn by the analysis scripts.
- *Results* (home page): the figures redrawn with every fire counted, comparing the five years before and after conversion, plus supplementary figures.
- *Fixed groups*: the 31 conversion years (1990–2020) observed five years before and after conversion, and the test of how many years are needed to detect a change in fire.
- *Methods*: Materials and methods text for the paper, with the updated workflow.

## Contents

| Folder | What it holds |
|---|---|
| [`gee/`](gee/) | Google Earth Engine scripts that build the transition masks and fire metrics and export the tables |
| [`data/raw/`](data/raw/) | CSV tables exported from Earth Engine |
| [`notebooks/`](notebooks/) | Original Colab notebooks (exported as `.py`) |
| [`analysis/`](analysis/) | The notebooks adapted to read `data/raw/`; they draw every figure and table |
| [`dashboard/`](dashboard/) | Web pages; rebuilt by GitHub Actions on every change to the data or scripts |

## ⚠️ Missing data

One output cannot be drawn yet because its input files are not in the repository:

| Output | Files to add |
|---|---|
| **Hexagon maps** (relative change in fire frequency, 20-km hexagons) | **Geographic data**, in `data/geo/`: `cerrado_IBGE_2025.geojson`, `estados_cerrado_IBGE_2025.geojson`, `hexagonos_cerrado_20km.geojson` (export with [`gee/15_export-geometrias-geojson.js`](gee/15_export-geometrias-geojson.js)); and `data/raw/csv-period-hex-NatToPast-Fire-Freq-1986-2025-Col11.csv` |

Once the files are pushed, GitHub Actions draws the maps. They are currently switched off on the dashboard: to show them, also remove their entry from `INACTIVE` in [`dashboard/js/app.js`](dashboard/js/app.js).
