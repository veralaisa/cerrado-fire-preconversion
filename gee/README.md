# Google Earth Engine scripts

They identify the conversion of native vegetation in the Cerrado, year by year, combine it with burned area, and export the tables of [`data/`](../data/). The number gives the stage and the order. Comments in the code are in Portuguese.

## Order, inputs and outputs

| Stage | Script | Input | Output | Used in |
|---|---|---|---|---|
| 1. Conversion masks | `10`, `11` all native vegetation → agriculture, pasture | land cover | assets `transicoes-nativa-{agricultura, pastagem}-col11` | 20, 21, 30, 31 |
| | `12`, `13` four vegetation types → pasture, agriculture | land cover | assets `transicoes-4origens-{pastagem, agricultura}-col11` | 22, 23, 32–35, 45, 54 |
| | `14` accumulated conversion, 1985–2025 | land cover | raster in Google Drive | maps and inspection only |
| 2. Annual converted area | `20`, `21` all native vegetation | 10, 11 | CSV, `data/raw` | Figure 3 |
| | `22`, `23` by vegetation type | 13, 12 | CSV, `data/raw` | Figures S3, 7, 9 |
| 3. Fire metrics by pixel | `30`, `31` all native vegetation | 10, 11, annual fire | assets `transicoes-nativa-{agricultura, pastagem}-fogo-metricas-col11` | 40, 41 |
| | `32`, `33` by vegetation type | 13, 12, annual fire | assets `transicoes-4origens-{agricultura, pastagem}-fogo-metricas-col11` | 42, 43, 50, 51, 54 |
| | `34`, `35` months with fire | 13, 12, monthly fire | assets `transicoes-nativa-{agricultura, pastagem}-fogo-mensal-col11` | 48, 49 |
| 4. Fire tables | `40`, `41` fire frequency, all native vegetation | 30, 31 | CSV, `data/raw` | Figures 3, 7 |
| | `42`, `43` nearest fire, by vegetation type | 32, 33 | CSV, `data/raw` | Figure S3 (conversion year), validation |
| | `45` burned area in every year | 12, 13, annual fire | 8 CSVs, `data/v3` | Figures 4–6, S1, S2, S4; Tables S2–S4 |
| | `48`, `49` burned area by month | 34, 35 | CSV, `data/raw` | Figure 9 |
| 5. Hexagons | `50`, `51` number of years with fire (previous index) | 32, 33 | CSV | replaced by 54 |
| | `54` fire rate before and after conversion | 12, 13, 32, 33 | 2 CSVs, `data/v3` | new map of Figure 8 (pending) |
| 6. Boundaries | `60` Cerrado, states and hexagons | assets | GeoJSON, `data/geo` | maps |

In each pair written "agriculture, pasture", the first script is the first land use. All CSVs go to the Google Drive folder `cerrado-estatisticas`, except the rasters of script 14 (`cerrado-rasters-transicao`).

## Inputs

| Data | Asset |
|---|---|
| Land cover, MapBiomas Collection 11 | `projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3` |
| Annual burned area, MapBiomas Fire Collection 5.1 | `projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1` |
| Monthly burned area, MapBiomas Fire Collection 5.1 | `projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_monthly_burned_v1` |
| Biomes (IBGE) | `projects/ee-ipam/assets/IBGE/IBGE_Biomas` |
| Cerrado, states, hexagons | `projects/ee-veraarruda/assets/doutorado/{cerrado_IBGE_2025, estados_cerrado_IBGE_2025, hexagonos_cerrado_20km}` |

The hexagons have 15 km² of area (138,634 cells; smaller where the limit of the Cerrado cuts them). The "20km" in the name of the asset is not the size of the cell.

The conversion masks and fire metrics are public, in `projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/`, so stages 2, 4 and 5 can be run without repeating stages 1 and 3.

## Classes (MapBiomas codes)

| Group | Codes |
|---|---|
| Forest | 3, 5, 6, 49 |
| Savanna | 4, 7 |
| Grassland | 12, 32, 50, 77 |
| Wetlands | 11, 84 |
| Agriculture | 18, 19, 39, 20, 40, 62, 41, 36, 46, 47, 35, 48 |
| Pasture | 15 |

## Before running

- Open the [Code Editor](https://code.earthengine.google.com/), paste the script and start the exports in the **Tasks** tab.
- Scripts 10–13 and 30–35 write assets: change the output path to your own folder. Scripts 10–13 and 32–35 use `overwrite: true` and replace assets with the same name.
- Script 45 has three modes (`CONSOLE`, `TESTE`, `COMPLETO`) and script 54 has `TESTE`; run the tests first.
- The masks of scripts 10 and 11 use the boundary `cerrado_IBGE_2025`; those of 12 and 13 use `IBGE_Biomas`.
- Area of each hexagon: [TO BE COMPLETED]. Script 54 with `TESTE = true` prints it in the Console.
