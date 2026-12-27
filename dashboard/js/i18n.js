// Language switch for the whole dashboard (English / Brazilian Portuguese).
//
// How it works
//   * the choice is kept in localStorage and applied on every page;
//   * static text carries data-i18n="key" (or data-i18n-html="key" when it
//     contains links) and is filled by applyStatic();
//   * text built in JavaScript goes through T('English string'), which looks the
//     string up in DICT.pt and falls back to the English original;
//   * changing the language reloads the page, so Plotly charts are rebuilt.

// Image address with the version of the page, so that the browser never shows or downloads an older copy
const PAGE_VERSION = (document.currentScript?.src.match(/\?v=[^&]+/) || [''])[0];
const fresh = (src) => (src ? src + PAGE_VERSION : src);

const LANG_KEY = 'cerrado-fire-lang';

function detectLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
    return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let LANG = detectLang(); // the charts of the paper are drawn with it set to English (explore.js)

function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    location.reload();
}

// Translation of strings produced in JavaScript. Key = the English original.
const DICT = { pt: {
    "Supplement: converted and burned, dual axis": "Suplementar: convertida e queimada, eixo duplo",
    "Candidate supplementary figure: for each native vegetation type, the area converted in each year (bars, left axis) and the area burned in that conversion year (line, right axis). Each panel has its own scales, so compare the shapes of the curves rather than their heights across panels.": "Figura suplementar candidata: para cada fitofisionomia nativa, a área convertida em cada ano (barras, eixo esquerdo) e a área queimada nesse ano de conversão (linha, eixo direito). Cada painel tem escalas próprias, então compare o formato das curvas, não as alturas entre painéis.",
    "Candidate supplementary figure: each point is one conversion year (1986–2025), with the area converted (x) and the area burned in that year (y), by native vegetation type. It tests whether burning grows with the area converted.": "Figura suplementar candidata: cada ponto é um ano de conversão (1986–2025), com a área convertida (x) e a área queimada nesse ano (y), por fitofisionomia nativa. Testa se a queima cresce com a área convertida.",
    "Candidate supplementary figure: burned area as a percentage of the area converted in the same year, by native vegetation type (rows) and conversion year (columns).": "Figura suplementar candidata: área queimada como porcentagem da área convertida no mesmo ano, por fitofisionomia nativa (linhas) e ano de conversão (colunas).",
    "Converted (ha)": "Convertida (ha)",
    "Burned (ha)": "Queimada (ha)",
    "Area converted in the conversion year (ha)": "Área convertida no ano de conversão (ha)",
    "Area burned in the conversion year (ha)": "Área queimada no ano de conversão (ha)",
    "Converted": "Convertida",
    "Burned": "Queimada",
    "As in the paper: increase in burned area in the 5 years before conversion relative to the historical baseline (t ≤ −6), pasture and agriculture joined by a line. * the 95% CI of the increase excludes zero (bootstrap over conversion groups), ns not significant.": "Como no artigo: aumento da área queimada nos 5 anos anteriores à conversão em relação à linha de base histórica (t ≤ −6), com pastagem e agricultura unidas por uma linha. * o IC de 95% do aumento exclui o zero (bootstrap sobre os grupos de conversão), ns = não significativo.",
    "Mean burned area (ha/year) in the historical baseline (t ≤ −6, open circle) and in the 5 years before conversion (t −5 to −1, filled circle), joined by an arrow; one panel per destination, each with its own scale. The % increase is written in the column on the right of each panel (\"ns\": the 95% CI of the increase includes zero).": "Área queimada média (ha/ano) na linha de base histórica (t ≤ −6, círculo vazado) e nos 5 anos anteriores à conversão (t −5 a −1, círculo preenchido), unidas por uma seta; um painel por destino, cada um com sua escala. O aumento em % aparece na coluna à direita de cada painel (\"ns\": o IC de 95% do aumento inclui o zero).",
    "Pre-conversion (t −5 to −1)": "Pré-conversão (t −5 a −1)",
    "Increase": "Aumento",
    "Historical baseline (t ≤ −6)": "Linha de base histórica (t ≤ −6)",
    "Mean burned area (ha/year) in the historical baseline (t ≤ −6, open circle) and in the 5 years before conversion (t −5 to −1, filled circle), joined by an arrow; one panel per destination, each with its own scale. The % increase is written in the column on the right of each panel (\"ns\": not significant, p ≥ 0.05, Welch t-test).": "Área queimada média (ha/ano) na linha de base histórica (t ≤ −6, círculo vazado) e nos 5 anos anteriores à conversão (t −5 a −1, círculo preenchido), unidas por uma seta; um painel por destino, cada um com sua escala. O aumento em % aparece na coluna à direita de cada painel (\"ns\": não significativo, p ≥ 0,05, teste t de Welch).",
    "Absolute burned area (ha/year) in the two windows side by side, per vegetation type, with conversion to pasture and to agriculture in their own panels.": "Área queimada absoluta (ha/ano) nas duas janelas lado a lado, por fitofisionomia, com a conversão em pastagem e em agricultura em painéis próprios.",
    "Compare the two bars of each vegetation type, pasture on the left and agriculture on the right; the label gives the % increase.": "Compare as duas barras de cada fitofisionomia, pastagem à esquerda e agricultura à direita; o rótulo traz o aumento em %.",
    "Light bar = baseline, dark bar = pre-conversion, each labelled with its own mean in ha/year; the increase is in the column on the right.": "Barra clara = linha de base, barra escura = pré-conversão, cada uma com a sua própria média em ha/ano; o aumento fica na coluna à direita.",
    "converted, 1986–2025": "convertidos (1986 a 2025)",
    "burned, 1986–2025": "queimados (1986 a 2025)",
    "converted, 1986\u20132025 total": "convertidos, total de 1986 a 2025",
    "burned in the conversion year": "queimados no ano da conversão",
    "% of maximum": "% do máximo",
    "(a) Annual area converted<br>from native vegetation": "(a) Área convertida por ano<br>a partir de vegetação nativa",
    "(b) Annual burned area on land<br>converted from native vegetation": "(b) Área queimada por ano na terra<br>convertida de vegetação nativa",
    "3-month moving average (paper)": "Média móvel de 3 meses (artigo)",
    "3-yr": "3 anos",
    "5-yr moving average (paper)": "Média móvel de 5 anos (artigo)",
    "Above zero = the month gained share after conversion; below = lost share.": "Acima de zero, o mês ganhou participação depois da conversão; abaixo, perdeu.",
    "Absolute burned area (ha/year) in the historical baseline and in the pre-conversion window, one line per vegetation type. Shows that the percentage increase sits on very different absolute amounts.": "Área queimada absoluta (ha/ano) na linha de base histórica e na janela pré-conversão, uma linha por fitofisionomia. Mostra que o aumento percentual se apoia em quantidades absolutas bem diferentes.",
    "Absolute burned area (ha/year) in the two windows side by side, per vegetation type.": "Área queimada absoluta (ha/ano) nas duas janelas lado a lado, por fitofisionomia.",
    "Absolute burned area by month": "Área queimada absoluta por mês",
    "Agriculture": "Agricultura",
    "As in Figure 5 of the paper: top row conversion to pasture, bottom row conversion to agriculture, one column per native vegetation type (a–h). 5-year centered moving average, band ±½ SD across cohorts; each panel has its own y scale starting at zero, or one scale for all panels (Y scale).": "Como na Figura 5 do artigo: linha de cima, conversão em pastagem; linha de baixo, conversão em agricultura; uma coluna por fitofisionomia (a–h). Média móvel centrada de 5 anos, faixa de ±½ desvio-padrão entre os grupos de conversão; cada painel tem sua própria escala y começando em zero, ou uma escala única para todos (Escala Y).",
    "As in panels A and B of the paper: mean monthly share of the annual burned area before and after conversion, 3-month moving average, band ±0.6 SD across conversion years.": "Como nos painéis A e B do artigo: participação mensal média da área queimada anual antes e depois da conversão, com média móvel de 3 meses e faixa de ±0,6 desvio-padrão entre os anos de conversão.",
    "As in panels C and D: post-conversion minus pre-conversion monthly share, with ±0.6 SD band.": "Como nos painéis C e D: participação mensal pós-conversão menos a pré-conversão, com faixa de ±0,6 desvio-padrão.",
    "As in the paper: (A) conversion to pasture, (B) conversion to agriculture. 5-year centered moving average of the mean burned area per year relative to conversion, band ±½ standard deviation across conversion cohorts. Dashed line: conversion (t = 0); dotted line: start of the 5-year pre-conversion window (t = −5).": "Como no artigo: (A) conversão em pastagem, (B) conversão em agricultura. Média móvel centrada de 5 anos da área queimada média por ano relativo à conversão, com faixa de ±½ desvio-padrão entre os grupos de conversão. Linha tracejada: conversão (t = 0); linha pontilhada: início da janela de 5 anos antes da conversão (t = −5).",
    "As in the paper: (a) area converted from native vegetation each year; (b) area burned in the year of conversion.": "Como no artigo: (a) área convertida de vegetação nativa a cada ano; (b) área queimada no ano da conversão.",
    "As in the paper: (a) converted area and (b) burned area in the conversion year, agriculture at the bottom and pasture stacked on top; the top edge is the total.": "Como no artigo: (a) área convertida e (b) área queimada no ano da conversão, com a agricultura embaixo e a pastagem empilhada em cima; a borda superior é o total.",
    "As in the paper: increase in burned area in the 5 years before conversion relative to the historical baseline (t ≤ −6), pasture and agriculture joined by a line. * p < 0.05 (Welch t-test), ns not significant.": "Como no artigo: aumento da área queimada nos 5 anos anteriores à conversão em relação à linha de base histórica (t ≤ −6), com pastagem e agricultura unidas por uma linha. * p < 0,05 (teste t de Welch), ns = não significativo.",
    "Bars above zero: months with more fire after conversion; below: less.": "Barras acima de zero: meses com mais fogo depois da conversão; abaixo: com menos.",
    "Bars per year": "Barras por ano",
    "Baseline vs pre-conversion bars": "Barras: linha de base vs pré-conversão",
    "Baseline → pre-conversion (ha/year), type · destination": "Linha de base → pré-conversão (ha/ano), fitofisionomia · destino",
    "Before → after arrows, % highlighted": "Setas de antes → depois, com % em destaque",
    "Both curves are scaled to their own maximum: compare where they peak and how fast they fall, not their height.": "As duas curvas são escalonadas pelo próprio máximo: compare onde está o pico e com que rapidez caem, não a altura.",
    "Both destinations on one axis, each scaled to its own maximum (100%), so the shape of the trajectories can be compared regardless of the very different areas. Solid: before conversion; dashed: after.": "Os dois destinos no mesmo eixo, cada um escalonado pelo próprio máximo (100%), para que o formato das trajetórias possa ser comparado apesar das áreas muito diferentes. Linha cheia: antes da conversão; tracejada: depois.",
    "Burned area (ha)": "Área queimada (ha)",
    "Burned area in the 5 years before conversion compared with the historical baseline (6 or more years before).": "Área queimada nos 5 anos anteriores à conversão em comparação com a linha de base histórica (6 anos ou mais antes).",
    "Burned area increase (%)": "Aumento da área queimada (%)",
    "Burned area increase (%): pre-conversion vs. historical baseline": "Aumento da área queimada (%): pré-conversão vs. linha de base histórica",
    "Burned area, all conversion years (ha)": "Área queimada, somando todos os anos de conversão (ha)",
    "By vegetation type (100%)": "Por fitofisionomia (100%)",
    "By vegetation type (lines)": "Por fitofisionomia (linhas)",
    "By vegetation type (stacked)": "Por fitofisionomia (empilhado)",
    "Candidate supplementary figure. One column per native vegetation type, with all native vegetation first, set apart by a vertical rule. Rows: (a) annual converted area and (b) annual burned area in the conversion year, agriculture stacked under pasture; (c) share of the converted area burned in the conversion year, with the 1986–2025 mean as a dashed line. Column headers give the 1986–2025 totals.": "Figura suplementar candidata. Uma coluna por fitofisionomia, com toda a vegetação nativa primeiro, separada por uma linha vertical. Linhas: (a) área convertida por ano e (b) área queimada por ano no ano da conversão, com agricultura empilhada sob a pastagem; (c) proporção da área convertida que queimou no ano da conversão, com a média de 1986–2025 em linha tracejada. Os cabeçalhos das colunas trazem os totais de 1986–2025.",
    "Candidate supplementary figure. One small panel per vegetation type (rows) and destination (columns), each with its own scale. The label in each panel gives the mean burned area (ha/year) in the historical baseline (t ≤ −6) → pre-conversion window (t −5 to −1) → first 5 years after conversion, from the unsmoothed means. Layout inspired by Conciani et al. (forest exposure in Brazil), graphical abstract.": "Figura suplementar candidata. Um painel pequeno por fitofisionomia (linhas) e destino (colunas), cada um com sua escala. O rótulo de cada painel traz a área queimada média (ha/ano) na linha de base histórica (t ≤ −6) → janela pré-conversão (t −5 a −1) → primeiros 5 anos após a conversão, a partir das médias sem suavização. Layout inspirado em Conciani et al. (exposição das florestas no Brasil), resumo gráfico.",
    "Change as diverging bars": "Mudança em barras divergentes",
    "Change post − pre (paper, C/D)": "Mudança pós − pré (artigo, C/D)",
    "Circular calendar": "Calendário circular",
    "Clean dumbbell with the increase written next to each dot (pasture and agriculture), rows sorted by the agriculture increase, all native vegetation on top. \"ns\": not significant (p ≥ 0.05, Welch t-test).": "Dumbbell limpo, com o aumento escrito ao lado de cada ponto (pastagem e agricultura), linhas ordenadas pelo aumento na agricultura e toda a vegetação nativa no topo. \"ns\": não significativo (p ≥ 0,05, teste t de Welch).",
    "Compare the level and trend of each vegetation type in (a) conversion and (b) burning.": "Compare o nível e a tendência de cada fitofisionomia em (a) conversão e (b) queima.",
    "Compare the two bars of each month: before vs after conversion.": "Compare as duas barras de cada mês: antes e depois da conversão.",
    "Compare the two bars of each vegetation type; the label gives the % increase.": "Compare as duas barras de cada fitofisionomia; o rótulo traz o aumento em %.",
    "Compare where each post-conversion curve peaks with the shared pre-conversion curve.": "Compare onde cada curva pós-conversão atinge o pico em relação à curva pré-conversão comum.",
    "Conversion year": "Ano da conversão",
    "Destination": "Destino",
    "Dumbbell (paper)": "Dumbbell (artigo)",
    "Dumbbell with % labels": "Dumbbell com rótulos de %",
    "Each arrow goes from the mean burned area in the baseline (open circle) to the mean in the 5 years before conversion (filled circle); the bold number on the right is the % increase.": "Cada seta vai da área queimada média na linha de base (círculo vazado) até a média nos 5 anos anteriores à conversão (círculo preenchido); o número em negrito à direita é o aumento em %.",
    "Each bar is one year relative to conversion; the tallest bars sit right before t = 0.": "Cada barra é um ano relativo à conversão; as barras mais altas ficam logo antes de t = 0.",
    "Each layer is one vegetation type; the thicker the layer, the more of that type was converted (a) or burned (b).": "Cada camada é uma fitofisionomia; quanto mais espessa a camada, mais daquela fitofisionomia foi convertida (a) ou queimada (b).",
    "Each line goes from the baseline (left) to the last 5 years before conversion (right); steeper lines mean larger increases, written in bold at the end.": "Cada linha vai da linha de base (esquerda) até os últimos 5 anos antes da conversão (direita); linhas mais inclinadas indicam aumentos maiores, escritos em negrito no fim.",
    "Each line joins baseline (left) and pre-conversion (right) burned area; steeper = stronger surge. Note the log axis.": "Cada linha liga a área queimada na linha de base (esquerda) e na pré-conversão (direita); quanto mais inclinada, maior o aumento. Atenção ao eixo log.",
    "Each line shows how the annual burned area is spread across months; a shift of the peak means the fire season moved.": "Cada linha mostra como a área queimada anual se distribui pelos meses; um deslocamento do pico significa que a estação do fogo mudou.",
    "Each line starts at zero: compare the trends of pasture and agriculture in (a) conversion and (b) burning.": "Cada linha parte do zero: compare as tendências de pastagem e agricultura em (a) conversão e (b) queima.",
    "Each row is a conversion year, each column a month; color is that month's share of the year's burned area. Shows whether the seasonal pattern changes over the decades.": "Cada linha é um ano de conversão e cada coluna é um mês; a cor indica a participação daquele mês na área queimada do ano. Mostra se o padrão sazonal muda ao longo das décadas.",
    "Each row is a vegetation type; the further right a dot, the larger the increase in burned area before conversion.": "Cada linha é uma fitofisionomia; quanto mais à direita o ponto, maior o aumento da área queimada antes da conversão.",
    "Each row is one conversion year; look for columns that stay dark (the usual fire months) and changes down the rows.": "Cada linha é um ano de conversão; procure colunas que permanecem escuras (os meses habituais de fogo) e mudanças ao longo das linhas.",
    "Figure 3 · Annual conversion and burned area": "Figura 3 · Conversão anual e área queimada",
    "Figure 4 · Fire trajectories before and after conversion": "Figura 4 · Trajetórias de fogo antes e depois da conversão",
    "Figure 5 · Fire trajectories by native vegetation type": "Figura 5 · Trajetórias de fogo por fitofisionomia",
    "Figure 6 · Pre-conversion fire intensification": "Figura 6 · Intensificação do fogo antes da conversão",
    "Figure 9 · Fire seasonality before and after conversion": "Figura 9 · Sazonalidade do fogo antes e depois da conversão",
    "Grid with values (supplement)": "Grade com valores (suplementar)",
    "Grouped bars pre vs post": "Barras agrupadas: pré vs pós",
    "Heatmap year × month": "Mapa de calor ano × mês",
    "Heights are hectares, not shares: they show both when and how much burned.": "As alturas são hectares, não participações: mostram tanto quando quanto quanto queimou.",
    "Horizontal bars sorted by the increase, one panel per destination.": "Barras horizontais ordenadas pelo aumento, um painel por destino.",
    "Horizontal bars, sorted": "Barras horizontais, ordenadas",
    "In each panel: baseline → <b>pre-conversion</b> → post (ha/year). The bold number is the surge; compare it with the one on its left.": "Em cada painel: linha de base → <b>pré-conversão</b> → pós (ha/ano). O número em negrito é o aumento; compare-o com o número à sua esquerda.",
    "Increase (%) — to agriculture": "Aumento (%) — para agricultura",
    "Increase (%) — to pasture": "Aumento (%) — para pastagem",
    "Land-use transition area (ha)": "Área de transição de uso da terra (ha)",
    "Left of the dashed line = before conversion, right = after. The rise between the dotted line (t = −5) and t = 0 is the pre-conversion fire surge; compare (A) pasture and (B) agriculture.": "À esquerda da linha tracejada é antes da conversão; à direita, depois. A subida entre a linha pontilhada (t = −5) e t = 0 é o aumento de fogo antes da conversão; compare (A) pastagem e (B) agricultura.",
    "Left panel: hectares converted each year; right panel: hectares of that converted land burned in the same year. The purple layer is agriculture, the top edge the total.": "Painel da esquerda: hectares convertidos a cada ano; painel da direita: hectares dessa área convertida que queimaram no mesmo ano. A camada roxa é a agricultura, e a borda superior é o total.",
    "Light bar = baseline, dark bar = pre-conversion; the label gives the % increase in bold and the two means (ha/year).": "Barra clara = linha de base, barra escura = pré-conversão; o rótulo traz o aumento em % em negrito e as duas médias (ha/ano).",
    "Linear": "Linear",
    "Lines": "Linhas",
    "Log": "Log",
    "Lollipop": "Pirulito (lollipop)",
    "Mean annual burned area (ha/year)": "Área queimada média anual (ha/ano)",
    "Mean annual burned area in the years before (t < 0) and after (t > 0) conversion of native vegetation, for the whole biome.": "Área queimada média anual nos anos antes (t < 0) e depois (t > 0) da conversão da vegetação nativa, para todo o bioma.",
    "Mean burned area (ha/year)": "Área queimada média (ha/ano)",
    "Mean burned area (ha/year) in the historical baseline (left) and the pre-conversion window (right), one line per vegetation type, one panel per destination. The % increase is written at the end of each line. Log axis by default, so the slope compares ratios.": "Área queimada média (ha/ano) na linha de base histórica (esquerda) e na janela pré-conversão (direita), uma linha por fitofisionomia e um painel por destino. O aumento em % aparece no fim de cada linha. Eixo log por padrão, de modo que a inclinação compara razões.",
    "Mean burned area (ha/year) in the historical baseline (t ≤ −6, open circle) and in the 5 years before conversion (t −5 to −1, filled circle), joined by an arrow; one panel per destination, each with its own scale. The % increase is written in the column on the right of each panel (\"ns\": not significant, p ≥ 0.05, Welch t-test).": "Área queimada média (ha/ano) na linha de base histórica (t ≤ −6, círculo vazado) e nos 5 anos anteriores à conversão (t −5 a −1, círculo preenchido), unidas por uma seta; um painel por destino, cada um com sua escala. O aumento em % aparece na coluna à direita de cada painel (\"ns\": não significativo, p ≥ 0,05, teste t de Welch).",
    "Mean burned area (ha/year, log scale)": "Área queimada média (ha/ano, escala log)",
    "Mean monthly share before and after conversion, side by side.": "Participação mensal média antes e depois da conversão, lado a lado.",
    "Mean ± ½ SD (paper)": "Média ± ½ desvio-padrão (artigo)",
    "Month": "Mês",
    "Monthly distribution of burned area within converted pixels, before and after conversion.": "Distribuição mensal da área queimada nos pixels convertidos, antes e depois da conversão.",
    "Monthly share difference (post minus pre, %)": "Diferença da participação mensal (pós menos pré, %)",
    "Monthly share of annual burned area (%)": "Participação mensal na área queimada anual (%)",
    "Months around a circle (January at the top, clockwise). Makes the shift of the fire season easy to see, and December connects to January.": "Os meses dispostos em círculo (janeiro no topo, sentido horário). Facilita enxergar o deslocamento da estação do fogo, e dezembro se conecta a janeiro.",
    "None": "Nenhuma",
    "One line per native vegetation type, for one destination.": "Uma linha por fitofisionomia, para um destino.",
    "One row per vegetation type and destination. Open circle: mean burned area in the historical baseline (t ≤ −6); filled circle: mean burned area in the 5 years before conversion (t −5 to −1), both in ha/year on a log axis, so equal distances mean equal ratios. The label gives the % increase (\"ns\": not significant).": "Uma linha por fitofisionomia e destino. Círculo vazado: área queimada média na linha de base histórica (t ≤ −6); círculo preenchido: área queimada média nos 5 anos anteriores à conversão (t −5 a −1), ambos em ha/ano em eixo log, de modo que distâncias iguais significam razões iguais. O rótulo traz o aumento em % (\"ns\": não significativo).",
    "Own scale in (a) and (b)": "Escala própria em (a) e (b)",
    "Own scale in (a) and (b)": "Escala própria em (a) e (b)",
    "Own scale per panel": "Escala própria por painel",
    "Paired bars with change labels": "Barras pareadas com rótulos de mudança",
    "Panel grid (paper)": "Grade de painéis (artigo)",
    "Panel grid by vegetation type (supplement)": "Grade de painéis por fitofisionomia (suplementar)",
    "Pasture": "Pastagem",
    "Pasture vs agriculture": "Pastagem vs agricultura",
    "Pasture vs agriculture (normalized)": "Pastagem vs agricultura (normalizado)",
    "Per destination: light bar = historical baseline, dark bar = pre-conversion window (ha/year), labelled with the absolute and relative change. Each destination has its own scale. Layout inspired by Conciani et al. (forest exposure in Brazil), Box 2b.": "Por destino: barra clara = linha de base histórica, barra escura = janela pré-conversão (ha/ano), com rótulo da mudança absoluta e relativa. Cada destino tem sua escala. Layout inspirado em Conciani et al. (exposição das florestas no Brasil), Box 2b.",
    "Period": "Período",
    "Post minus pre (percentage points)": "Pós menos pré (pontos percentuais)",
    "Post-conversion": "Pós-conversão",
    "Post-conversion seasonality of both destinations and the shared pre-conversion pattern, on one chart.": "Sazonalidade pós-conversão dos dois destinos e o padrão pré-conversão comum, em um único gráfico.",
    "Pre-conversion": "Pré-conversão",
    "Read down a column for one vegetation type: (a) how much was converted, (b) how much of it burned, (c) what fraction burned. Read across a row to compare types.": "Leia uma coluna de cima para baixo para uma fitofisionomia: (a) quanto foi convertido, (b) quanto disso queimou, (c) que fração queimou. Leia na horizontal para comparar as fitofisionomias.",
    "Read down a column to compare pasture (top) and agriculture (bottom) for one vegetation type; pasture panels keep the paper y limits, so compare shapes across columns, not heights.": "Leia a coluna de cima para baixo para comparar pastagem (acima) e agricultura (abaixo) em uma fitofisionomia; os painéis de pastagem mantêm os limites do eixo y do artigo, então compare os formatos entre colunas, não as alturas.",
    "Read each row from the open circle (baseline) to the filled one (last 5 years before conversion): the longer the line, the stronger the surge. On the log axis, one grid step = ten times more.": "Leia cada linha do círculo vazado (linha de base) até o preenchido (últimos 5 anos antes da conversão): quanto mais longa a linha, maior o aumento. No eixo log, um passo da grade equivale a dez vezes mais.",
    "Read the % next to each dot: how much more burned in the 5 years before conversion than in the baseline. \"ns\" = not significant.": "Leia a % ao lado de cada ponto: quanto a mais queimou nos 5 anos anteriores à conversão em relação à linha de base. \"ns\" = não significativo.",
    "Read the width of each layer: the share of that vegetation type in the year total of (a) conversion and (b) burning.": "Leia a largura de cada camada: a participação daquela fitofisionomia no total do ano em (a) conversão e (b) queima.",
    "Rows are sorted: the top row has the largest increase.": "As linhas estão ordenadas: a primeira tem o maior aumento.",
    "Same panels as bars stacked by destination; the bar height is the year total.": "Os mesmos painéis em barras empilhadas por destino; a altura da barra é o total do ano.",
    "Same panels for one destination, split by the native vegetation type converted.": "Os mesmos painéis para um destino, separados pela fitofisionomia convertida.",
    "Same panels with pasture and agriculture as separate lines (not stacked), so each destination can be read from zero.": "Os mesmos painéis com pastagem e agricultura em linhas separadas (não empilhadas), de modo que cada destino possa ser lido a partir do zero.",
    "Same panels, unsmoothed mean burned area for each year relative to conversion. The gap at t = 0 is the conversion year (shown in Figure 3).": "Os mesmos painéis, com a área queimada média sem suavização para cada ano relativo à conversão. A lacuna em t = 0 é o ano da conversão (mostrado na Figura 3).",
    "Same post − pre difference as bars: months gaining share above zero, months losing share below.": "A mesma diferença pós − pré em barras: meses que ganham participação acima de zero, meses que perdem abaixo.",
    "Same scale": "Mesma escala",
    "Same scale along each row": "Mesma escala em cada linha",
    "Same scale in (a) and (b)": "Mesma escala em (a) e (b)",
    "Same scale in (a) and (b)": "Mesma escala em (a) e (b)",
    "Same trajectories as Figure 4, split by the native vegetation type converted.": "As mesmas trajetórias da Figura 4, separadas pela fitofisionomia convertida.",
    "Seasonality lines (paper, A/B)": "Linhas de sazonalidade (artigo, A/B)",
    "Share (%)": "Participação (%)",
    "Share of each native vegetation type in the yearly converted (a) and burned (b) area, for one destination.": "Participação de cada fitofisionomia na área convertida (a) e queimada (b) de cada ano, para um destino.",
    "Slope chart (baseline → pre-conversion)": "Gráfico de inclinação (linha de base → pré-conversão)",
    "Slope chart, pasture | agriculture": "Gráfico de inclinação, pastagem | agricultura",
    "Smoothing": "Suavização",
    "Stacked area (paper)": "Área empilhada (artigo)",
    "Stacked bars": "Barras empilhadas",
    "Stacked bars (paper)": "Barras empilhadas (artigo)",
    "Stacked area": "Área empilhada",
    "As in the paper: (a) converted area and (b) burned area in the conversion year, as bars stacked by destination (agriculture at the bottom, pasture on top); the bar height is the year total.": "Como no artigo: (a) área convertida e (b) área queimada no ano da conversão, em barras empilhadas por destino (agricultura embaixo, pastagem em cima); a altura da barra é o total do ano.",
    "Converted area (a) and burned area (b) in the conversion year, agriculture at the bottom and pasture stacked on top; the top edge is the total.": "Área convertida (a) e área queimada (b) no ano da conversão, agricultura embaixo e pastagem empilhada em cima; a borda superior é o total.",
    "Stems from zero to each value: lighter than bars, keeps the magnitude reading.": "Hastes do zero até cada valor: mais leve que barras, mantendo a leitura da magnitude.",
    "The end of each stem is the % increase; compare the lengths.": "A ponta de cada haste é o aumento em %; compare os comprimentos.",
    "The further from the centre, the larger the share of the year burned in that month.": "Quanto mais distante do centro, maior a participação daquele mês na área queimada do ano.",
    "Total burned area (ha) in each month, summed over all conversion years — not normalized, so it also shows how much more fire there was before conversion.": "Área queimada total (ha) em cada mês, somada sobre todos os anos de conversão — sem normalização, de modo que também mostra o quanto havia mais fogo antes da conversão.",
    "Forest": "A floresta", "Savanna": "A savana", "Grassland": "O campo", "Wetlands": "As áreas úmidas",
    "Four panels: pasture (top) and agriculture (bottom), each in (a) converted and (b) burned area, split by native vegetation type.": "Quatro painéis: pastagem (em cima) e agricultura (embaixo), cada um em (a) área convertida e (b) área queimada, separados por tipo de vegetação nativa.",
    "Four panels: pasture (top) and agriculture (bottom), each in (a) converted and (b) burned area, as the share of each native vegetation type per year.": "Quatro painéis: pastagem (em cima) e agricultura (embaixo), cada um em (a) área convertida e (b) área queimada, como participação de cada tipo de vegetação nativa por ano.",
    "Four panels: pasture (top) and agriculture (bottom), each in (a) converted and (b) burned area, with one line per native vegetation type.": "Quatro painéis: pastagem (em cima) e agricultura (embaixo), cada um em (a) área convertida e (b) área queimada, com uma linha por tipo de vegetação nativa.",
    "Share of yearly total (%)": "Participação no total anual (%)",
    "Candidate supplementary figure (S4): burned area per year divided by the hectares converted by the same group, so the y axis is the share of the transition footprint that burns each year. Same layout as the paper figure: 5-year centred moving average, band ±½ standard deviation across conversion groups.": "Figura suplementar candidata (S4): área queimada por ano dividida pelos hectares convertidos pelo mesmo grupo, de modo que o eixo y é a proporção da área da transição que queima a cada ano. Mesmo layout da figura do artigo: média móvel centrada de 5 anos, faixa de ±½ desvio-padrão entre os grupos de conversão.",
    "Chart type": "Tipo de gráfico",
    "Complementary S4: burned fraction": "Complementar S4: fração queimada",
    "Corrected, as in the paper": "Corrigida, como no artigo",
    "Download PNG": "Baixar PNG",
    "How to read:": "Como ler:",
    "Native vegetation (pre-conversion)": "Vegetação nativa (pré-conversão)",
    "post-conversion": "pós-conversão",
    "Pre": "Pré",
    "Post": "Pós",
    "Burned fraction (% of converted area per year)": "Fração queimada (% da área convertida por ano)",
    "Complementary S5: burned fraction": "Complementar S5: fração queimada",
    "Candidate supplementary figure (S5): the same panel grid in burned fraction (burned area per year divided by the hectares converted by the same group), so every vegetation type sits on a common percentage scale. Same layout as Figure 5: 5-year centred moving average, band ±½ standard deviation across conversion groups.": "Figura suplementar candidata (S5): a mesma grade de painéis em fração queimada (área queimada por ano dividida pelos hectares convertidos pelo mesmo grupo), de modo que todos os tipos de vegetação ficam em uma escala percentual comum. Mesmo layout da Figura 5: média móvel centrada de 5 anos, faixa de ±½ desvio-padrão entre os grupos de conversão.",
    "5 years after conversion": "5 anos depois da conversão",
    "5 years before conversion": "5 anos antes da conversão",
    "Article figure (windows as observed)": "Figura do artigo (janelas como observadas)",
    "As in the paper: burned area by number of fires in the window, 5 years before and after conversion, with the relative change below. The windows have the observed length of each conversion group, so they differ in length across groups.": "Como no artigo: área queimada por número de fogos na janela, 5 anos antes e depois da conversão, com a variação relativa abaixo. As janelas têm o comprimento observado de cada grupo de conversão, por isso diferem entre grupos.",
    "Burned area by number of fires in the window, before and after conversion.": "Área queimada por número de fogos na janela, antes e depois da conversão.",
    "Candidate supplementary figure (S6): the paper dumbbell in burned fraction (burned area per year divided by the hectares converted by the same group). Same reading: increase in the 5 years before conversion relative to the historical baseline (t ≤ −6).": "Figura suplementar candidata (S6): o dumbbell do artigo em fração queimada (área queimada por ano dividida pelos hectares convertidos pelo mesmo grupo). Mesma leitura: aumento nos 5 anos antes da conversão em relação à linha de base histórica (t ≤ −6).",
    "Candidate supplementary figure (S7): the same comparison with windows of equal length (5 years on each side of conversion), so each group contributes the same number of chances to burn. Chi-square falls from 541,731 to 33,368 for pasture and from 449,845 to 42,893 for agriculture.": "Figura suplementar candidata (S7): a mesma comparação com janelas de mesmo comprimento (5 anos de cada lado da conversão), de modo que cada grupo contribui com o mesmo número de chances de queimar. O qui-quadrado cai de 541.731 para 33.368 na pastagem e de 449.845 para 42.893 na agricultura.",
    "Complementary S6: burned fraction": "Complementar S6: fração queimada",
    "Complementary S7 (image)": "Complementar S7 (imagem)",
    "Complementary S7: equal windows": "Complementar S7: janelas iguais",
    "Converted to": "Convertido em",
    "Figure 7 · Burned area by fire frequency class": "Figura 7 · Área queimada por classe de frequência de fogo",
    "Fires in the five-year window": "Fogos na janela de cinco anos",
    "Static version of the complementary figure S7, for the supplement.": "Versão estática da figura complementar S7, para o suplementar.",
    "X axis": "Eixo X",
    "Y axis": "Eixo Y",
    "Y scale": "Escala Y",
    "Years from transition (t = 0)": "Anos a partir da transição (t = 0)",
    "Years relative to transition (t = 0)": "Anos relativos à transição (t = 0)",
} };

function T(s) {
    if (LANG !== 'pt') return s;
    return DICT.pt[s] !== undefined ? DICT.pt[s] : s;
}

// Picks the right field of an object written as {en: '...', pt: '...'}.
function L(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string') return obj;
    return obj[LANG] !== undefined ? obj[LANG] : obj.en;
}

// ----------------------------------------------------------- static page text
const STATIC = {
    en: {
        siteTitle: 'Burned area before and after native vegetation conversion to pasture and agriculture in the Cerrado',
        subtitleIndex: 'Figures and tables of the paper, drawn automatically from the data and scripts in the repository.',
        subtitleExplore: 'Exploratory views of the corrected numbers, drawn in other ways. Change the chart type to compare representations; colors are those of the paper.',
        subtitleNew: 'Figures and tables of the manuscript, with its titles, captions and numbering: conversion and burned area in the conversion year, fire trajectories, burned area before and after conversion, fire frequency, and seasonality. Figures 1 and 8 are maps and are not on this page.',
        subtitleIndexV1: 'The figures of the first version of the manuscript, exactly as submitted to the co-authors. The corrected and complementary versions are under Results.',
        tabCurrent: 'Version 1 (old)',
        tabNew: 'Results',
        tabExplore: 'Explore',
        tabHighlights: 'Highlights',
        subtitleHighlights: 'Graphical abstract, highlights and key messages of the manuscript.',
        tabMethods: 'Methods',
        subtitleMethods: 'Material and methods of the manuscript (Section 2), with the workflow and the conversion years compared.',
        noticeStrong: 'Article in preparation.',
        noticeBody: 'These analyses are shared only so the co-authors can review the results. Please do not use, cite or redistribute the data or figures.',
        contents: 'Contents',
        figures: 'Figures',
        tables: 'Tables',
        aboutTitle: 'About',
        aboutData: 'Data: MapBiomas Land Cover Collection 11 and MapBiomas Fire Collection 5.1 (30 m, 1985\u20132025), Cerrado biome.',
        aboutBuilt: 'Every figure on this page is drawn by the analysis scripts in <a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/analysis">analysis/</a>, reading the tables in <a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/data/raw">data/raw/</a>. The page is rebuilt whenever those files change.',
        aboutExploreTitle: 'About these views',
        aboutExploreBody: 'The numbers come from the same analysis scripts as the paper figures (<a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/analysis">analysis/</a>): each script saves the values behind its figure, and this page only draws them differently. Hover over a chart to read values; use the camera icon on a chart to download it as PNG.',
        sourceLabel: 'Source: ',
        builtLabel: ' · Built ',
        langLabel: 'Language',
    },
    pt: {
        siteTitle: 'Área queimada antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado',
        subtitleIndex: 'Figuras e tabelas do artigo, geradas automaticamente a partir dos dados e dos scripts do repositório.',
        subtitleExplore: 'Visualizações exploratórias dos números corrigidos, desenhadas de outras maneiras. Troque o tipo de gráfico para comparar as representações; as cores são as do artigo.',
        subtitleNew: 'Figuras e tabelas do manuscrito, com os mesmos títulos, legendas e numeração: conversão e área queimada no ano da conversão, trajetórias do fogo, área queimada antes e depois da conversão, frequência e sazonalidade do fogo. As Figuras 1 e 8 são mapas e não estão nesta página.',
        subtitleIndexV1: 'As figuras da primeira versão do manuscrito, exatamente como foram enviadas aos coautores. As versões corrigidas e complementares estão em Resultados.',
        tabCurrent: 'Versão 1 (antiga)',
        tabNew: 'Resultados',
        tabExplore: 'Explorar',
        tabHighlights: 'Highlights',
        subtitleHighlights: 'Graphical abstract, highlights e mensagens-chave do manuscrito.',
        tabMethods: 'Metodologia',
        subtitleMethods: 'Material e métodos do manuscrito (Seção 2), com o fluxograma e os anos de conversão comparados.',
        noticeStrong: 'Artigo em preparação.',
        noticeBody: 'Estas análises estão disponíveis apenas para revisão dos coautores. Não utilize, cite ou redistribua os dados ou as figuras.',
        contents: 'Conteúdo',
        figures: 'Figuras',
        tables: 'Tabelas',
        aboutTitle: 'Sobre',
        aboutData: 'Dados: MapBiomas Cobertura e Uso da Terra Coleção 11 e MapBiomas Fogo Coleção 5.1 (30 m, 1985\u20132025), bioma Cerrado.',
        aboutBuilt: 'Cada figura desta página é gerada pelos scripts de análise em <a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/analysis">analysis/</a>, que leem as tabelas em <a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/data/raw">data/raw/</a>. A página é reconstruída sempre que esses arquivos mudam.',
        aboutExploreTitle: 'Sobre estas visualizações',
        aboutExploreBody: 'Os números vêm dos mesmos scripts de análise que geram as figuras do artigo (<a href="https://github.com/veralaisa/cerrado-fire-preconversion/tree/main/analysis">analysis/</a>): cada script salva os valores por trás da sua figura, e esta página apenas os desenha de outro jeito. Passe o mouse sobre um gráfico para ler os valores; use o ícone de câmera para baixá-lo em PNG.',
        sourceLabel: 'Código-fonte: ',
        builtLabel: ' · Gerado em ',
        langLabel: 'Idioma',
    },
};

const S = (key) => (STATIC[LANG][key] !== undefined ? STATIC[LANG][key] : STATIC.en[key]);

function applyStatic() {
    document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
        node.textContent = S(node.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((node) => {
        node.innerHTML = S(node.dataset.i18nHtml);
    });
    mountLangToggle();
}

function mountLangToggle() {
    const tabs = document.querySelector('.tabs');
    if (!tabs || document.querySelector('.lang-switch')) return;
    const box = document.createElement('div');
    box.className = 'lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', S('langLabel'));
    for (const [code, label] of [['pt', 'PT'], ['en', 'EN']]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.className = code === LANG ? 'active' : '';
        b.setAttribute('aria-pressed', String(code === LANG));
        b.addEventListener('click', () => { if (code !== LANG) setLang(code); });
        box.append(b);
    }
    (document.querySelector('.topbar') || tabs).append(box);
}

document.addEventListener('DOMContentLoaded', applyStatic);
