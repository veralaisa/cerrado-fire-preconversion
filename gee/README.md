# Phase 0: Earth Engine Processing

Google Earth Engine scripts for automated export of land-cover transitions and fire integration in the Cerrado biome.

**MapBiomas Brazil Collection 11** (LULC, 1985–2025) × **MapBiomas Fire Collection 5.1** (annual & monthly burned area)

---

## Status

**v1.0 Frozen**: Backup of original Google Earth Engine scripts. Adjust methodology as needed → v2.x.

---

## Scripts Overview

### **Transition Masks (Scripts 01–02)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 01 | `export-transicoes-4origens-agricultura-col11.js` | 160 GEE assets | Pixel-level masks: 4 origins → agriculture, one per year (1985–2024) |
| 02 | `export-transicoes-4origens-pastagem-col11.js` | 160 GEE assets | Pixel-level masks: 4 origins → pasture, one per year (1985–2024) |

**Output per year:** 4 images (one per origin)  
**Bands:** `transition` (byte: 0–1 mask)  
**Metadata:** `year_from`, `year_to`, `origin_class`, `transition`, `target_class`, `target_codes`

---

### **Annual Area Aggregation (Scripts 03–04)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 03 | `toDrive-area-anual-trans-4-origens-agricultura-col11.js` | CSV → Drive | Sum area (ha) per origin per year |
| 04 | `toDrive-area-anual-trans-4-origens-pastagem-col11.js` | CSV → Drive | Sum area (ha) per origin per year |

**Columns:** `Dado`, `Ano`, `Origem`, `Área km²`, `Área ha`  
**Rows:** 4 origins × 40 years = 160 lines per file

---

### **Per-Pixel Fire Metrics (Scripts 05–06)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 05 | `export-4origens-agricultura-fogo-metrics-col11.js` | GEE assets | Fire metrics per pixel (nearest year before/after, frequency before/after, fire during) |
| 06 | `export-4origens-pastagem-fogo-metrics-col11.js` | GEE assets | Same for pasture transitions |

**Bands (per transition):**
- `nearest_before_year` (int16): closest year with fire before transition
- `nearest_after_year` (int16): closest year with fire after transition
- `fire_during` (byte): pixel burned in transition year? (0–1)
- `freq_before` (byte): count of years with fire before transition
- `freq_after` (byte): count of years with fire after transition

**Metadata:** `year_from`, `year_to`, `origin_class`, `transition`

---

### **Fire Area Aggregation (Scripts 07–08)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 07 | `toDrive-area-4origens-trans-agri-fogo-col11.js` | CSV → Drive | Fire area in transition year + nearest years before/after (mapped by hectare) |
| 08 | `toDrive-area-4origens-trans-past-fogo-col11.js` | CSV → Drive | Same for pasture |

**Columns:** `origin_class`, `year_from`, `year_to`, `area_fire_year_transition_ha`, `nearest_year_before_ha`, `nearest_year_after_ha`

---

### **Hexagon-Level Fire Frequency (Scripts 09–10)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 09 | `toDrive-area-anual-trans-agri-fogo-ano-hexag-col11.js` | CSV → Drive | Period-consolidated (1986–2025): mean fire frequency before/after per 20-km hexagon |
| 10 | `toDrive-area-anual-trans-past-fogo-ano-hexag-col11.js` | CSV → Drive | Same for pasture |

**Columns:** `id`, `origin_class`, `period`, `total_area_fire_year_transition_ha`, `mean_freq_before`, `mean_freq_after`, `mean_freq_diff`, `mean_freq_norm`

**mean_freq_norm:** (freq_after − freq_before) / (freq_after + freq_before)

---

### **Monthly Fire Phenology (Scripts 11–14)**

| # | Name | Output | Function |
|---|------|--------|----------|
| 11 | `export-nat-agricultura-fogo-mensal-metrics.js` | GEE assets | Count of months with fire (pré/post) per pixel, aggregated across all years |
| 12 | `export-nat-pastagem-fogo-mensal-metrics.js` | GEE assets | Same for pasture |
| 13 | `toDrive-area-mensal-trans-agric-fogo.js` | CSV → Drive | Area (ha) burned per month pre/post transition |
| 14 | `toDrive-area-mensal-trans-past-fogo.js` | CSV → Drive | Same for pasture |

**Bands (11–12):** `pre_m01` to `pre_m12`, `post_m01` to `post_m12` (count of years, 0–40)

**Columns (13–14):** `year_to`, `pre_m01` to `pre_m12`, `post_m01` to `post_m12` (hectares)

---

## Native Vegetation Origins

All scripts identify transitions from 4 formations:

1. **Forest Formation** (codes 3, 5, 6, 49)  
   Forest, alluvial forest, transition forest, planted forest

2. **Savanna Formation** (codes 4, 7)  
   Cerrado, cerradão

3. **Grassland Formation** (codes 12, 32, 50, 77)  
   Grassland, shrubby grassland, rocky grassland, natural pasture

4. **Flooded Grassland** (codes 11, 84)  
   Marsh, floodplain

---

## Land-Use Destinations

- **Agriculture** (scripts 01, 03, 05, 07, 09, 11, 13): 12 MapBiomas classes
  - Codes: 18, 19, 39, 20, 40, 62, 41, 36, 46, 47, 35, 48
  - Includes: annual crops, perennial crops, silviculture, agricultural mosaic

- **Pasture** (scripts 02, 04, 06, 08, 10, 12, 14): 1 MapBiomas class
  - Code: 15 (anthropogenic pasture)

---

## How to Use

### Prerequisites
- Google Earth Engine account with write access to your user folder
- Existing asset directories (or create them in script)

### Steps

1. **Copy script code** from desired `.js` file
2. **Open** [Google Earth Engine Editor](https://code.earthengine.google.com/)
3. **Paste** code into editor
4. **Adjust CONFIG** (asset paths, export folders) if needed
5. **Run** script
6. **Monitor tasks** in **Tasks → RUN** panel

### Recommended Order

**For initial run:**
1. Scripts 01–02 (create transition masks; ~2h each)
2. Scripts 03–04 (validate areas; ~30 min)
3. Scripts 05–06 (create fire metrics; ~1h each)
4. Scripts 07–10 (aggregate statistics; ~1–2h total)
5. Scripts 11–14 (phenology; ~2h, monitor memory)

**For updates:**
- Re-run any single script independently (overwrites existing assets)

---

## Output Storage

| Output Type | Location | Access | Notes |
|-------------|----------|--------|-------|
| GEE Assets (scripts 01, 02, 05, 06, 11, 12) | User GEE folder | Earth Engine only | Rasters; not for long-term storage |
| CSVs (scripts 03–04, 07–14) | Google Drive `cerrado-estatisticas/` | Download & version | Main outputs for analysis |

---

## References

**Datasets:**
- MapBiomas Brazil Collection 11.0 (LULC): `projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3`
- MapBiomas Fire Collection 5.1 (annual): `projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1`
- MapBiomas Fire Collection 5.1 (monthly): `projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_monthly_burned_v1`
- IBGE Biomes (vector): `projects/ee-ipam/assets/IBGE/IBGE_Biomas`

**Study Area:**
- Biome: Cerrado (IBGE limit)
- Resolution: 30 m (MapBiomas native)
- Period: 1985–2025
- Transitions: 1985–1986 through 2024–2025 (40 annual pairs)

---

## Next Steps

**Phase 1:** Centralize CONFIG parameters, refactor for parameterization, enable batch re-runs.

**Phase 2:** Process CSVs → `data/processed/` via Colab notebooks (validation, aggregation, feature engineering).

**Phase 3:** Statistical & visual analysis in Python package + interactive notebooks.

---

## Tips & Troubleshooting

| Issue | Solution |
|-------|----------|
| "Asset not found" error | Check CONFIG asset paths; create ImageCollections if needed |
| Task times out | Reduce `maxPixels`, increase `tileScale`, or split by region |
| Export fails mid-task | Check Drive quota; rerun script (overwrites) |
| Memory exceeded (scripts 11–14) | Set `USE_SUBSET = true` for trial run first |

---

**Repository:** [cerrado-fire-preconversion](https://github.com/veralaisa/cerrado-fire-preconversion)  
**Version:** v1.0 (Phase 0)  
**Last updated:** 2026-12-15

---

## Utility: geometries for the maps

`15_export-geometrias-geojson.js` exports the Cerrado limit, the states and the 20-km hexagons as GeoJSON to Google Drive. Put the three files in `data/geo/` so the dashboard can draw the hexagon maps (`analysis/n5_hex_maps.py`). This script is not part of the v1.0 processing chain.

---

## v3 scripts (`gee/v3/`)

The folder `gee/v3/` holds the full v3 chain of Earth Engine scripts, with their own numbering (first digit = stage) and a README in Portuguese with the run order and status of each script. Stages: 10–15 transition masks, 20–23 annual converted area, 30–33 per-pixel fire metrics, 40–41 trajectory CSVs, 45 burned area in every year, 54 hexagon fire rate. Scripts 20–41 are unchanged copies of v2; 10–15 only gained a version header (and a `bounds()` syntax fix in 10–11), with no re-export. Scripts 45 and 54 are new; "script 45" in `analysis/paper_*.py` points to `gee/v3/45_*`. They read the transition masks and fire metrics and only write new CSVs to Drive (suffix `-v3`); no asset is created or changed.

| # | Name | Output | Function |
|---|------|--------|----------|
| 45 | `45_csv-area-queimada-anual_4origens.js` | 8 CSVs → Drive (`csv-annual-burned-4origens-{NatToPast\|NatToAgr}-{origin}-Col11-v3`) | Burned area in **every** year 1985–2025 per origin, destination and conversion year (one row per conversion year: `converted_ha`, `burned_1985_ha` … `burned_2025_ha`). Each pixel counts in every year it burned, replacing the "nearest fire" reading of scripts 07–08 as the source of Figures 4–6. Modes: `CONSOLE` (quick check), `TESTE` (2005 only, with a reference table in the header), `COMPLETO`. |
| 54 | `54_hexagonos-4origens_periodo-taxa-geometria-real.js` | 2 CSVs → Drive (`csv-period-hex-{NatToPast\|NatToAgri}-Vegetacao_Nativa_Geral-Fire-Rate-Col11-v3`) | Hexagon maps for 1986–2025, replacing scripts 09–10: reduces over the real hexagon geometry (not its bounding box, which inflated areas by ~33%), uses the annual fire rate (years with fire ÷ years observed, before and after) instead of fire counts, and keeps converted pixels that never burned as 0. Output: `mean_rate_before`, `mean_rate_after`, `mean_rate_diff`, `mean_rate_norm`. |
