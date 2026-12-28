# Analysis scripts

Python scripts that read the tables of [`data/`](../data/) and write the results to `build/`. `run_all.py` runs them in order and writes `build/manifest.json` for the website. The table "figure or table | script | input data" is in the [main README](../README.md#figures-and-tables).

| Script | Generates |
|---|---|
| `fig3_figS3_conversion.py` | Figures 3 and S3 |
| `fig4_fig5_trajectories.py` | Figures 4 and 5 |
| `fig6_tableS3_before_after.py` | Figure 6, Table S3 |
| `fig7_frequency.py` | Figure 7 |
| `fig9_tableS4_tests.py` | Figure 9, Table S4 and the statistical tests of every figure |
| `tableS2_conversion_year.py` | Table S2 |
| `fig2_figS1_workflow.py` | Figures 2 and S1 |
| `figS2_windows.py` | Figure S2 |
| `figS4_variability.py` | Figure S4 |
| `supplementary_period_length.py` | Values quoted in the Supplementary methods |
| `graphical_abstract.py` | Graphical abstract |

**Shared modules**

| Module | Contents |
|---|---|
| `common.py` | folders, reading and saving of files |
| `panel_common.py`, `paper_common.py` | names, colors, reading of the tables, block bootstrap |
| `trends.py` | trend test and Holm correction |
| `did_baseline.py`, `same_year.py` | complementary check of Figure S2 |
| `figure_style.py` | style of the images (190 mm, 1000 dpi), shared with the website by `dashboard/figure-style.json` |

**Run separately**

| Script | Purpose |
|---|---|
| `paper_validate.py` | compares the tables of `data/v3` with those of `data/raw` (result in [`data/v3/README.md`](../data/v3/README.md)) |
| `check_trend_test.py` | checks the error rate of the trend test with simulated series |
| `n5_hex_maps.py` | maps of Figure 8 in two versions, annual fire rate (`data/v3`) and previous index, with the drawing of the Colab notebook; needs the files of `data/geo/` |

A script without its input files is recorded as "missing" and does not stop the others.
