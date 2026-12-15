# Fase 1: Processamento Earth Engine

Scripts de exportação de transições de cobertura no Cerrado (MapBiomas Cobertura e Uso Col. 11) e dados de fogo integrados (MapBiomas Fogo Col. 5.1).

## Status

Backup dos scripts originais do Google Earth Engine para acesso da comunidade científica.

## Scripts

| Script | Descrição | Entrada | Saída |
|--------|-----------|---------|-------|
| `01_export-transicoes-4origens-agricultura-col11.js` | Transições ano a ano para agricultura (multi-classes) | LULC Col. 11, limite Cerrado | 160 imagens de máscara de transição (assets GEE) |
| `02_export-transicoes-4origens-pastagem-col11.js` | Transições ano a ano para pastagem (classe 15) | LULC Col. 11, limite Cerrado | 160 imagens de máscara de transição (assets GEE) |

## Como usar

1. Copie o código do script desejado.
2. Cole no [Google Earth Engine Editor](https://code.earthengine.google.com/).
3. Ajuste os `CONFIG.EXPORT_PATH` se precisar de um diretório diferente.
4. Execute (*Run*) no Earth Engine.
5. Monitore as tasks em **Tasks** → **RUN**.

## Referências

- **MapBiomas Brazil Collection 11**: `projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3`
- **IBGE Biomas**: `projects/ee-ipam/assets/IBGE/IBGE_Biomas`
- **Área de estudo**: Bioma Cerrado (limite do IBGE)
- **Resolução**: 30 m (resolução MapBiomas)
- **Período**: 1985–2025 (transições ano a ano)

## Origens de vegetação nativa

Os scripts identificam transições partindo de 4 formações naturais:

1. **Formação Florestal** (codes 3, 5, 6, 49): floresta, floresta aluvial, floresta de transição, floresta plantada
2. **Formação Savânica** (codes 4, 7): cerrado, cerradão
3. **Formação Campestre** (codes 12, 32, 50, 77): campo, campo sujo, campo rupestre, pastagem natural
4. **Campo Alagado** (codes 11, 84): área pantanosa, várzea

## Destinos

- **Agricultura** (script 01): classes 18, 19, 39, 20, 40, 62, 41, 36, 46, 47, 35, 48
  - Inclui: lavoura temporária, lavoura perene, silvicultura, mosaico agrícola, etc.
- **Pastagem** (script 02): classe 15 (pastagem antropogênica)

## Formato de saída

Cada imagem exportada para assets contém:

- **Banda**: `transition` (byte, 0–1: máscara de transição)
- **Metadados**:
  - `year_from`, `year_to`: anos da transição
  - `origin_class`: formação de origem
  - `transition`: tipo (to_agriculture | to_pasture)
  - `target_class`: classe de destino
  - `target_codes` / `target_code`: códigos MapBiomas do destino
  - `system:time_start`: timestamp do ano de chegada (1º de janeiro)

## Próximos passos

Fase 2: Processar imagens de máscara em estatísticas agregadas (áreas, frequências, fenologia) → `data/processed/` (CSV).

---

**Coleções usadas:**
- MapBiomas Brazil Collection 11.0 (LULC, 1985–2025)
- IBGE Biomas (limite administrativo)

**Data de criação:** 2026-12
