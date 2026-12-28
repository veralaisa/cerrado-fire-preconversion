# Fire dynamics along the transition from native vegetation to pasture and agriculture in the Brazilian Cerrado

> **Article in preparation.** The analyses, data and figures in this repository are shared only so the co-authors can review the results. Please do not use, cite or redistribute them.

Code, aggregated data and figures of the paper, to be submitted to the *Journal of Environmental Management* (Chapter 4 of Vera Arruda's PhD thesis, University of Brasília).

**Website with the figures, tables and methods:** https://veralaisa.github.io/cerrado-fire-preconversion/

## Graphical abstract

[![Graphical abstract: fire dynamics along the transition from native vegetation to pasture and agriculture in the Cerrado](https://veralaisa.github.io/cerrado-fire-preconversion/figures/graphical-abstract-en.png)](https://veralaisa.github.io/cerrado-fire-preconversion/highlights.html)

## Summary

We identified, pixel by pixel (30 m), the native vegetation of the Cerrado converted to pasture or agriculture from 1986 to 2025, and reconstructed its fire history from 1985 to 2025. Each year is expressed relative to conversion (*t* = 0 is the conversion year). The main comparison uses the five years before and the five years after conversion, in the same areas, for the conversions of 1990–2020.

## Main results

| | Pasture | Agriculture | Where |
|---|---|---|---|
| Native vegetation converted, 1986–2025 | 49.97 Mha | 5.21 Mha | Table S2 |
| Converted area that burned in the conversion year | 3.02% | 4.63% | Table S2 |
| Burned area in the five years before conversion (% of the converted area per year) | 4.7% | 15.6% | Figure 6, Table S3 |
| Burned area in the five years after conversion (% of the converted area per year) | 2.2% | 3.6% | Figure 6, Table S3 |
| Change after conversion [95% CI] | −53% [−59, −47] | −77% [−82, −71] | Table S3 |
| Forest: five years before conversion vs. earlier years [95% CI] | +104% [69, 143] | +211% [139, 286] | Table S3 |
| Converted area that burned in two or more years, before → after conversion | 21.4% → 6.5% | 55.7% → 9.4% | Figure 7 |
| Largest increase in the share of burned area | Oct–Nov: 19% → 33% | Apr–Jun: 6% → 24% | Figure 9 |

Before conversion, burned area increased consistently for both land uses only in forest. The decrease after conversion reflects the replacement of native vegetation, not ecological recovery.

## Repository structure

| Folder | Contents |
|---|---|
| [`gee/`](gee/) | Google Earth Engine scripts: conversion masks, fire metrics and export of the tables |
| [`data/`](data/) | Tables exported from Earth Engine (CSV), the input of all the analyses |
| [`analysis/`](analysis/) | Python scripts: statistics, tables and figures |
| [`notebooks/`](notebooks/) | Google Colab notebook of the map of Figure 8 |
| [`dashboard/`](dashboard/) | Website; its JavaScript draws the charts from the results of `analysis/` |

## Figures and tables

`data/v3/annual` stands for the eight files `data/v3/csv-annual-burned-4origens-*.csv`. Columns and units are in [`data/README.md`](data/README.md).

| Item | Script (`analysis/`) | Input data |
|---|---|---|
| Figure 1. Study area | Not generated here: map made in ArcGIS. **Pending: to be redrawn** | [TO BE COMPLETED] |
| Figure 2. Methodological workflow | [`fig2_figS1_workflow.py`](analysis/fig2_figS1_workflow.py) | none (diagram) |
| Figure 3. Annual conversion and burned area | [`fig3_figS3_conversion.py`](analysis/fig3_figS3_conversion.py) ¹ | `data/raw`: annual converted area and FireMetrics |
| Figure 4. Fire trajectories | [`fig4_fig5_trajectories.py`](analysis/fig4_fig5_trajectories.py) ¹ | `data/v3/annual` |
| Figure 5. Trajectories by native vegetation type | [`fig4_fig5_trajectories.py`](analysis/fig4_fig5_trajectories.py) ¹ | `data/v3/annual` |
| Figure 6. Burned area before and after conversion | [`fig6_tableS3_before_after.py`](analysis/fig6_tableS3_before_after.py) ¹ | `data/v3/annual` |
| Figure 7. Fire frequency | [`fig7_frequency.py`](analysis/fig7_frequency.py) ¹ | `data/raw`: `NatToPasture-FireMetrics`, `NatToAgric-FireMetrics` |
| Figure 8. Maps of fire frequency change | [`fig8_maps.py`](analysis/fig8_maps.py), with the drawing of the Google Colab notebook [`notebooks/5_analises_transicoes_freq_hexagono20km.py`](notebooks/5_analises_transicoes_freq_hexagono20km.py). Three versions: annual fire rate with softer colors (proposed), annual fire rate and previous index with the colors of the notebook | Annual rate: `data/v3/csv-period-hex-*-Fire-Rate-*`. Previous index: `data/raw/csv-period-hex-*-Fire-Freq-*`. Boundaries: `data/geo` |
| Figure 9. Fire seasonality | [`fig9_tableS4_tests.py`](analysis/fig9_tableS4_tests.py) ¹ | `data/raw/csv-monthly-areaHa-prepos-*` |
| Figure S1. Conversion years compared | [`fig2_figS1_workflow.py`](analysis/fig2_figS1_workflow.py) | `data/v3/annual` (areas of panel b) |
| Figure S2. Windows of 3 to 15 years | [`figS2_windows.py`](analysis/figS2_windows.py) ¹ | `data/v3/annual` |
| Figure S3. Conversion by native vegetation type | [`fig3_figS3_conversion.py`](analysis/fig3_figS3_conversion.py) ¹ | `data/raw`: `4origens` files |
| Figure S4. Variability among conversion years | [`figS4_variability.py`](analysis/figS4_variability.py) | `data/v3/annual` |
| Table S1. Land-use and land-cover classes | none: text in [`dashboard/js/results.js`](dashboard/js/results.js) | MapBiomas legend |
| Table S2. Conversion and fire in the conversion year | [`tableS2_conversion_year.py`](analysis/tableS2_conversion_year.py) | `data/v3/annual` |
| Table S3. Five years before and after conversion | [`fig6_tableS3_before_after.py`](analysis/fig6_tableS3_before_after.py) | `data/v3/annual` |
| Table S4. Slope before conversion | [`fig9_tableS4_tests.py`](analysis/fig9_tableS4_tests.py) | `data/v3/annual` |
| Graphical abstract | [`graphical_abstract.py`](analysis/graphical_abstract.py) | results of Figures 6, 7 and 9; `data/v3/annual` |

¹ The script writes the values to `build/data/*.json`; the chart is drawn by [`dashboard/js/explore.js`](dashboard/js/explore.js), and its PNG (190 mm, 1000 dpi) is saved from the website.

## Data and versions

| Data | Version | Use |
|---|---|---|
| MapBiomas land use and land cover | Collection 11, 30 m, 1985–2025 | native vegetation, pasture and agriculture in each year |
| MapBiomas Fire | Collection 5.1, 30 m, 1985–2025 | annual and monthly burned area |
| Cerrado boundary | IBGE | study area |

The Earth Engine assets of this study are public; their paths are in [`gee/README.md`](gee/README.md). The tables in `data/` are enough to reproduce every result except the maps.

## How to reproduce

1. **From the tables (Python 3.12).** The figures use the Montserrat font.

   ```
   pip install -r analysis/requirements.txt
   cd analysis
   python run_all.py
   ```

   Results go to `build/` (`data/`, `tables/`, `figures/`). To see the website, copy the contents of `dashboard/` and `build/` to one folder and serve it, for example with `python -m http.server`.

2. **From MapBiomas (Earth Engine).** Run the scripts of [`gee/`](gee/) in the order of its README and save the exported CSVs in `data/`.

On every change to `data/`, `analysis/` or `dashboard/` in the `main` branch, GitHub Actions repeats step 1 and publishes the website.

## Limitations

- Only converted areas were analyzed; there is no comparison with native vegetation that was not converted. Changes associated with conversion are therefore not separated from calendar-year variation in fire.
- The five-year comparisons cover the conversions of 1990–2020 and only direct conversions to pasture or agriculture.
- Burned-area maps show where and when fire occurred, not its cause. The order of fire and clearing within the conversion year is unknown, so that year is left out of the comparisons.
- MapBiomas land-cover and burned-area maps contain classification errors, mainly in heterogeneous transition zones and small burned patches.

## How to cite

[TO BE COMPLETED]

## License

All rights reserved until the article is published; see [`LICENSE`](LICENSE). After publication, the authors intend to release the code under the MIT License and the derived data and figures under CC BY 4.0.

MapBiomas and IBGE data follow the terms of their providers.

## Contact

[TO BE COMPLETED]
