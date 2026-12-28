# Data

Tables exported from Google Earth Engine by the scripts of [`gee/`](../gee/), from MapBiomas Collection 11 (land cover) and MapBiomas Fire Collection 5.1, for the Cerrado, 30 m, 1985–2025. File names are those of the exports. Areas are in hectares (ha) unless noted.

- **Conversion year** (`year_to`, `Ano`): second year of the pair in which a pixel changed from native vegetation to pasture or agriculture (1986–2025).
- **Native vegetation types** (`origin_class`, `Origem`): `Formacao_Florestal` = forest, `Formacao_Savanica` = savanna, `Formacao_Campestre` = grassland, `Campo_Alagado` = wetlands, `Vegetacao_Nativa_Geral` = all native vegetation.
- **Land uses:** `NatToPast`, `NatToPasture`, `ToPasture` = pasture; `NatToAgr`, `NatToAgri`, `NatToAgric`, `ToAgriculture` = agriculture.

## `raw/`

| File | GEE script | Rows | Used by (`analysis/`) |
|---|---|---|---|
| `csv-annual-area-cerrado-NatToAgriculture-Col11.csv`, `…-NatToPasture-Col11.csv` | 20, 21 | 40 | `fig3_figS3_conversion.py` |
| `csv-annual-area-cerrado-4origens-ToAgriculture.csv`, `…-ToPasture.csv` | 22, 23 | 160 | `fig3_figS3_conversion.py`, `fig7_frequency.py`, `fig9_tableS4_tests.py` |
| `csv-annual-area-cerrado-NatToAgric-FireMetrics-Col11.csv`, `…-NatToPasture-FireMetrics-Col11.csv` | 40, 41 | 40 | `fig3_figS3_conversion.py`, `fig7_frequency.py` |
| `csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv`, `…-NatToPast-FireMetrics-Col11.csv` | 42, 43 | 160 | `fig3_figS3_conversion.py`, `paper_validate.py` |
| `csv-monthly-areaHa-prepos-NatToAgric.csv`, `…-NatToPast.csv` | 48, 49 | 40 | `fig9_tableS4_tests.py` |
| `csv-period-hex-NatToAgri-Fire-Freq-1986-2025-Col11.csv`, `…-NatToPast-…` | [TO BE COMPLETED] ¹ | 138,634 | none: index of the Colab notebook, replaced by the annual fire rate of `v3/` |

¹ Same columns as the exports of scripts 50 and 51, but another file name and all native vegetation together.

**Annual converted area** (20–23)

| Column | Unit | Meaning |
|---|---|---|
| `Dado` | – | name of the data set |
| `Ano` | year | conversion year |
| `Origem` | – | native vegetation type (only in the `4origens` files) |
| `Área km²` | km² | converted area |
| `Área ha` | ha | converted area |

**FireMetrics** (40–43)

| Column | Unit | Meaning |
|---|---|---|
| `origin_class`, `year_from` | –, year | native vegetation type and year before conversion (only in the `4origens` files) |
| `year_to` | year | conversion year |
| `area_fire_year_transition_ha` | ha | converted area that burned in the conversion year |
| `freq_before_ha`, `freq_after_ha` | `{number of years with fire = ha}` | area by number of years with fire, in all the years observed before and after conversion (not in the `4origens` files) |
| `freq_before_5_year_ha`, `freq_after_5_year_ha` | `{number of years with fire = ha}` | same, in the five years before and after conversion (not in the `4origens` files) |
| `nearest_year_before_ha`, `nearest_year_after_ha` | `{calendar year = ha}` | area by year of the last fire before and of the first fire after conversion; each pixel counts once |

**Monthly burned area** (48, 49)

| Column | Unit | Meaning |
|---|---|---|
| `year_to` | year | conversion year |
| `pre_m01` … `pre_m12` | ha | area burned in each month (01 = January), added up over the years observed before conversion |
| `post_m01` … `post_m12` | ha | same, after conversion |

**Hexagons, previous index**

| Column | Unit | Meaning |
|---|---|---|
| `id`, `origin_class`, `period` | – | hexagon, native vegetation type, period |
| `total_area_fire_year_transition_ha` | ha | converted area that burned in the conversion year |
| `mean_freq_before`, `mean_freq_after` | years with fire | mean number of years with fire before and after conversion |
| `mean_freq_diff` | years with fire | after − before |
| `mean_freq_norm` | −1 to 1 | (after − before) / (after + before) |

## `v3/`

Burned area in **every** year (script 45, source of Figures 4–6, S1, S2, S4 and Tables S2–S4) and fire rate by hexagon (script 54, source of Figure 8). Columns, units and validation: [`v3/README.md`](v3/README.md).

## `geo/`

Boundaries of the maps of Figure 8 (`fig8_maps.py`), in WGS 84 (EPSG:4326). Each ZIP has one GeoJSON file, made from the Earth Engine assets of the same name (`projects/ee-veraarruda/assets/doutorado/`), exported with [`gee/60_exportar-geometrias-geojson.js`](../gee/60_exportar-geometrias-geojson.js).

| File | Contents | Changes from the asset |
|---|---|---|
| `cerrado_IBGE_2025.zip` | limit of the Cerrado (IBGE 2025) | simplified (0.0005°, about 55 m) |
| `estados_cerrado_IBGE_2025.zip` | 13 states with Cerrado; `SIGLA_UF` = abbreviation | simplified (0.0005°, about 55 m) |
| `hexagonos_cerrado_20km.zip` | 138,634 hexagonal cells of 15 km²; `id` = the same of the hexagon CSVs | coordinates with 5 decimals (about 1 m); lines left by the clipping removed from 15 cells of the border |
