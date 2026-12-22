# data/v3 — CSVs from the v3 Earth Engine scripts

Exports of the scripts in `gee/v3/` (Google Drive folder `cerrado-estatisticas`). Upload them here with the names unchanged. `analysis/paper_common.py` reads the script-45 files from this folder.

**Script 45** (`gee/v3/45_csv-area-queimada-anual_4origens.js`): burned area in every year, 8 files

- `csv-annual-burned-4origens-NatToPast-Formacao_Florestal-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToPast-Formacao_Savanica-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToPast-Formacao_Campestre-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToPast-Campo_Alagado-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToAgr-Formacao_Florestal-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToAgr-Formacao_Savanica-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToAgr-Formacao_Campestre-Col11-v3.csv`
- `csv-annual-burned-4origens-NatToAgr-Campo_Alagado-Col11-v3.csv`

Columns: `origin_class`, `target_class`, `year_from`, `year_to`, `converted_ha`, `burned_1985_ha` … `burned_2025_ha` (one row per conversion year, 1986–2025).

**Script 54** (`gee/v3/54_hexagonos-4origens_periodo-taxa-geometria-real.js`): hexagon fire rate, 2 files

- `csv-period-hex-NatToPast-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv`
- `csv-period-hex-NatToAgri-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3.csv`

Columns: `id`, `origin_class`, `target_class`, `period`, `converted_ha`, `total_area_fire_year_transition_ha`, `fire_before_ha_yr`, `obs_before_ha_yr`, `fire_after_ha_yr`, `obs_after_ha_yr`, `mean_rate_before`, `mean_rate_after`, `mean_rate_diff`, `mean_rate_norm`.
