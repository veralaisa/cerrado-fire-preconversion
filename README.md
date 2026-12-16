# cerrado-fire-preconversion

Scripts, aggregated data and figures for the paper **"Widespread surge in fire use during the pre-transition window and subsequent dynamics in the Cerrado"** (Chapter 4 of Vera Arruda's PhD thesis, University of Brasília; submitted to the *Journal of Environmental Management*).

We track native vegetation converted to pasture or agriculture in the Brazilian Cerrado, pixel by pixel, and reconstruct fire history before, during and after each conversion.

**Data:** MapBiomas Land Cover Collection 11 and MapBiomas Fire Collection 5.1 (30 m, 1985–2025).

**Dashboard:** https://veralaisa.github.io/cerrado-fire-preconversion/

## Contents

| Folder | What it holds |
|---|---|
| [`gee/`](gee/) | Google Earth Engine scripts that build the transition masks and fire metrics and export the tables |
| [`data/raw/`](data/raw/) | CSV tables exported from Earth Engine |
| [`notebooks/`](notebooks/) | Original Colab notebooks (exported as `.py`) |
| [`analysis/`](analysis/) | The notebooks adapted to read `data/raw/`; they draw every figure and table |
| [`dashboard/`](dashboard/) | Web page that shows the figures; rebuilt by GitHub Actions on every change to the data or scripts |
