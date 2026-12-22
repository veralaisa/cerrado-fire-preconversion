# v3 — scripts GEE de transições e trajetórias de fogo (Cerrado)

Esta pasta reúne todos os scripts da v2 (base do manuscrito v1) e os novos, numerados por etapa, na ordem do pipeline.
O primeiro dígito é a etapa; o número indica a ordem de execução.

## O que rodar agora

| Rodar? | Arquivo | Por quê |
|---|---|---|
| **RODAR 1º** | `46_csv-area-queimada-anual_primeira-conversao.js` | Igual ao 45, só com a primeira conversão de cada pixel e conversão que permanece. Começar em `MODO = 'CONSOLE'`, depois `'TESTE'`, depois `'COMPLETO'` (8 tasks). Ainda não rodado. |
| **RODAR 2º** | `47_csv-area-queimada-anual_nativa-nunca-convertida.js` | Controle: fogo por ano na vegetação nativa que nunca foi convertida (4 tasks). Ainda não rodado. |
| Já rodado | `45`, `54` | CSVs em `data/v3/`. Consideram qualquer conversão, não só a primeira. |
| Não rodar | `10`–`15` | Assets de transição já existem. |
| Não rodar | `20`–`23` | Só revisar o código (B1). |
| Não rodar | `30`–`33` | Assets de métricas já existem; só revisar o código (B2). Gravam com `overwrite: true`. |
| Não rodar | `40`, `41` | Os CSVs já existem e continuam válidos para a Figura 7 (`freq_*`). |

**Regra de organização**
- Os arquivos `20` a `41` são cópias da v2. Não foram editados.
- Os arquivos `10` a `15` têm cabeçalho de registro (v3) e, nos `10` e `11`, correção de sintaxe (`bounds()`). Lógica e assets não mudaram; nada foi reexportado.
- O arquivo `45` é novo (2026-12-21).
- Os arquivos `46` e `47` são novos (2026-12-22): primeira conversão estável e controle não convertido.
- O arquivo `54` (antigo `01`) é novo, renomeado em 2026-12-21 para ficar na etapa a que pertence.
- Removidos da v3 em 2026-12-21: `42`, `43` (substituídos pelo `45`), `50`–`53` (substituídos pelo `54`) e `44` (teste cumprido). As cópias de `42`, `43` e `50`–`53` continuam nas pastas `v2_*`, para a versão do manuscrito seguir reproduzível. O `44` está no histórico do git.

## Ordem do pipeline

| Etapa | Arquivo | Papel | Status |
|---|---|---|---|
| 1 Transições | `10`, `11` | Máscara de transição, Nativa geral → Agricultura / Pastagem | Revisado (correção `bounds()`; máscara `cerrado_IBGE_2025`, diferente de 12–15) |
| 1 Transições | `12`, `13` | Máscara de transição, 4 origens → Pastagem / Agricultura | Mantido (v2) |
| 1 Transições | `14` | Raster acumulado da transição nativa | Mantido (v2) |
| 1 Transições | `15` | Visualização das transições (interface) | Mantido (v2) |
| 2 Área anual | `20`, `21` | Área anual convertida, Nativa geral | Mantido (v2) — denominador |
| 2 Área anual | `22`, `23` | Área anual convertida, 4 origens | Mantido (v2) — denominador |
| 3 Métricas por pixel | `30`, `31` | Métricas de fogo por pixel, Nativa geral | Mantido (v2). Bandas `freq_*` não normalizadas |
| 3 Métricas por pixel | `32`, `33` | Métricas de fogo por pixel, 4 origens | Mantido (v2). Bandas `freq_*` não normalizadas |
| 4 Trajetórias (CSV) | `40`, `41` | Área por ano do fogo mais próximo, Nativa geral | Mantido (v2). Usar só as colunas `freq_*` (Figura 7) |
| 4 Trajetórias (CSV) | `45_csv-area-queimada-anual_4origens.js` | Área queimada em todos os anos, 4 origens × 2 destinos | Rodado; CSVs em `data/v3/` |
| 4 Trajetórias (CSV) | `46_csv-area-queimada-anual_primeira-conversao.js` | Como o 45, só primeira conversão estável | Novo; rodar o teste |
| 4 Trajetórias (CSV) | `47_csv-area-queimada-anual_nativa-nunca-convertida.js` | Controle: nativa nunca convertida | Novo; rodar o teste |
| 5 Hexágonos (v3) | `54_hexagonos-4origens_periodo-taxa-geometria-real.js` | Geometria real, taxa por ano observado, inclui pixels sem fogo; nativa geral e 4 origens | Rodado; CSVs em `data/v3/` |

## Ordem de execução
1. `10`–`15` (transições). Os assets já existem; não precisa reexportar, salvo mudança na legenda.
2. `20`–`23` (área anual). Denominador para a checagem de soma.
3. `30`–`33` (métricas por pixel). Assets já existem; não reexportar para a v1.
4. `45` (área queimada anual), sobre os assets de `12`–`13`. Teste primeiro.
5. `54` (hexágonos), sobre os assets de `12`–`13` e `32`–`33`. Saída com sufixo `-v3`. Não depende do `45`.

## Cuidado com assets
Os scripts `10`–`13` e `30`–`33` gravam com `overwrite: true` nos mesmos IDs usados pela v1. Para uma nova versão, usar sempre assets com sufixo `_v2` ou `_v3`.

## Versões no git
- O commit `7228055` é a base da v2 (manuscrito v1).
- Sugestão: criar a tag `manuscrito-v1` apontando para `7228055`, para o paper citar a versão exata.
