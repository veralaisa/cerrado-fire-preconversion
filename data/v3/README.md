# data/v3

CSV exports of the v3 Earth Engine scripts ([`gee/v3/`](../../gee/v3)). Upload files here with the names unchanged, as they come from the Google Drive folder `cerrado-estatisticas`.

## 1. Files

| GEE script | File | Rows | Status |
|---|---|---|---|
| 45 | `csv-annual-burned-4origens-NatToPast-{origin}-Col11-v3.csv` (4 files) | 40 | received |
| 45 | `csv-annual-burned-4origens-NatToAgr-{origin}-Col11-v3.csv` (4 files) | 40 | received |
| 54 | `csv-period-hex-NatToAgri-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv` | 71,671 | received |
| 54 | `csv-period-hex-NatToPast-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv` | – | **missing** |

`{origin}`: `Formacao_Florestal`, `Formacao_Savanica`, `Formacao_Campestre`, `Campo_Alagado`.

## 2. Contents

**Script 45: burned area in every year.** One row per conversion year (1986–2025). A pixel counts in every year it burned.

| Column | Meaning |
|---|---|
| `origin_class`, `target_class` | native vegetation type, destination |
| `year_from`, `year_to` | pair of years of the conversion; `year_to` is the conversion year |
| `converted_ha` | area converted in that pair of years (ha) |
| `burned_1985_ha` … `burned_2025_ha` | area of that conversion group burned in each calendar year (ha) |

Relative year: `t = calendar year − year_to`. Burned share: `burned_YEAR_ha / converted_ha`.

**Script 54: fire rate per hexagon, 1986–2025.** One row per hexagon with conversion.

| Column | Meaning |
|---|---|
| `id`, `origin_class`, `target_class`, `period` | hexagon, origin (all native vegetation), destination, period |
| `converted_ha` | area converted in the hexagon (ha) |
| `total_area_fire_year_transition_ha` | converted area that burned in the conversion year (ha) |
| `fire_before_ha_yr`, `obs_before_ha_yr` | area × years with fire, and area × years observed, before conversion |
| `fire_after_ha_yr`, `obs_after_ha_yr` | same, after conversion |
| `mean_rate_before`, `mean_rate_after` | fire ÷ observed: share of the converted area burned per year |
| `mean_rate_diff` | after − before |
| `mean_rate_norm` | (after − before) ÷ (after + before) |

`mean_rate_after` is empty when all the conversion happened in 2025 (no later year); `mean_rate_norm` is also empty when there was no fire before or after.

## 3. Used by

- `analysis/paper_common.py` reads the script-45 files from this folder, for the proposed article figures (`paper_main.py`, `paper_supp.py`).
- The script-54 files are not read by any script yet.

## 4. Validation

`python analysis/paper_validate.py` compares the script-45 files with the exports already in `data/raw/`. Result on 2026-12-22:

| Check | Pasture | Agriculture |
|---|---|---|
| Converted area = area CSVs | OK | OK |
| Fire at t = −1, 0, +1 = nearest-fire CSVs | OK | OK |
| Fire in every year ≥ nearest fire | OK | OK |
| All fires, 6+ years before | 1 of 40 groups over the 60 ha tolerance | OK |
| All fires, 5 years before | OK | OK |
| All fires, conversion year | OK | OK |
| All fires, 5 years after | OK | OK |
| All fires, 6+ years after | 1 of 40 groups over the 60 ha tolerance | OK |

The two flagged differences are 63.5 ha of 1,011,786 ha (2024 group, 0.006%) and 63.8 ha of 707,087 ha (1988 group, 0.009%). They are consistent with rounding: the fire-count CSVs store whole hectares per number of fires, and the check multiplies them by the count. The script still exits with an error because its tolerance is absolute (60 ha).

The script-54 file has not been validated.
