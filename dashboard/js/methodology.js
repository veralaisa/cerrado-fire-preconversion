// Methods page: paper-ready text (English) with the updated diagrams, and a
// bilingual list of what changed from the previous text. Diagrams are drawn by
// analysis/n0_workflow.py; every statement follows the scripts in analysis/ and gee/v3/.

const REPO_M = 'https://github.com/veralaisa/cerrado-fire-preconversion';
const node = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
};

const CLASSES = [
    ['Native vegetation', 'Forest', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
    ['', 'Savanna', 'Savanna Formation (4), Flooded Savanna (7)'],
    ['', 'Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Rocky Outcrop (50), Salt Marsh (77)'],
    ['', 'Wetlands', 'Wetland (11), Herbaceous Sandbank Vegetation (84)'],
    ['Destination', 'Pasture', 'Pasture (15)'],
    ['', 'Agriculture', 'Soybean (39), Sugar Cane (20), Rice (40), Cotton (62), Other Temporary Crops (41), Coffee (46), Citrus (47), Palm Oil (35), Other Perennial Crops (48)'],
];

// p: paragraph of the paper · fig: figure with caption · cap: caption alone · table: Table 1
const PAPER = [
    { id: 'm21', title: '2.1. Study area', parts: [
        { p: 'The Cerrado covers approximately two million square kilometers in central Brazil, representing the world’s most species-rich tropical savanna (Myers et al. 2000). The region is characterized by a highly seasonal tropical climate (Köppen Aw), with a core dry season from May to September (Klink and Machado 2005; Alvares et al. 2013). This seasonality dictates fuel moisture dynamics and fire behavior across a structurally diverse mosaic of grasslands, savannas, and forests (Ribeiro and Walter 2002; Rissi et al. 2017; Pivello et al. 2025). These formations exhibit contrasting fire-adaptation strategies: open vegetation types (grasslands and savannas) are predominantly fire-dependent and resilient to frequent burning, while forest and wetland formations are more vulnerable to high-intensity or recurrent fires, which can trigger irreversible degradation (Simon and Pennington 2012; Pivello et al. 2021).' },
        { p: 'Over the last four decades, the Cerrado has been transformed into a global agricultural frontier, characterized by the rapid replacement of native vegetation with extensive cattle ranching and mechanized grain production (Klink and Machado 2005; Strassburg et al. 2017). This transition has created a fragmented landscape where natural fire–vegetation feedbacks are increasingly disrupted by anthropogenic ignitions and land management practices (Schmidt and Eloy 2020; Pivello et al. 2025). Between 1985 and 2025, cumulative native vegetation loss reached 51.7 million hectares (Mha), driven by pasture and agricultural expansion across vast portions of the biome (MapBiomas 2026; Figure 1). The convergence of these ecological gradients and intense land-use pressure makes the Cerrado a key system for investigating how large-scale LULC transitions reorganize savanna fire occurrence patterns (Miranda et al. 2002).' },
        { cap: '<b>Figure 1.</b> Native vegetation and areas converted to pasture and agriculture in the Cerrado, showing the native vegetation remaining in 2025 (green) and the cumulative areas of direct conversion from native vegetation (forest, savanna, grassland and wetlands) to pasture (orange) and to agriculture (pink) between 1985 and 2025. Data are derived from MapBiomas Collection 11 at 30 m resolution. State abbreviations: BA (Bahia), DF (Distrito Federal), GO (Goiás), MA (Maranhão), MG (Minas Gerais), MS (Mato Grosso do Sul), MT (Mato Grosso), PI (Piauí), SP (São Paulo) and TO (Tocantins), from IBGE (2025).' },
    ] },
    { id: 'm22', title: '2.2. Land-use and land-cover transition dataset', parts: [
        { p: 'Pixel-level land-use and land-cover (LULC) transitions were identified using the MapBiomas Annual Land Cover and Land Use Dataset (Collection 11; MapBiomas 2026). Annual burned area, fire frequency, and seasonality were derived from the MapBiomas Fire Dataset (Collection 5.1; MapBiomas 2026), both processed at a 30-meter spatial resolution across the 1985–2025 time series. The methodological workflow, from the identification of LULC transitions to the analyses of fire trajectories, frequency and seasonality, is summarized in Figure 2.' },
        { fig: 'm2-workflow', cap: '<b>Figure 2.</b> Methodological workflow. (1) Input datasets and study area. (2) Temporal alignment: (a) conversion events, identified between consecutive years, and time relative to conversion (t), with the five years before and the five years after conversion; (b) conversion trajectories, for all native vegetation and for each native vegetation type. (3) Analytical steps: (a) conversion and burned area in the conversion year; (b) fire before and after conversion; (c) fire frequency and its spatial change, given by the Normalized Fire Frequency Change (NFFC; the map is illustrative); (d) seasonality; and (e) confidence intervals and robustness checks. The spatial analysis (Figure 8) and seasonality (Figure 9) use all years observed before and after conversion.' },
        { p: 'Transitions were detected by comparing consecutive years at the pixel level, defining the conversion year (t = 0) as the first year in which a pixel mapped as native vegetation was mapped as pasture or agriculture (1986–2025). To isolate primary conversion dynamics, only direct transitions from native vegetation to pasture or agriculture were analyzed, excluding later changes between pasture and agriculture. A pixel that returned to native vegetation and was converted again was counted as a new event. This temporal anchoring aligned land-cover change directly with fire occurrence metrics.' },
        { p: 'To capture macro-scale patterns and physiognomy-specific dynamics, analyses were executed at two levels of thematic aggregation (Table 1). First, a biome-wide aggregated analysis evaluated transitions from native vegetation to pasture and to agriculture. Second, a physiognomy-stratified analysis disaggregated native vegetation into four major structural groups (forest, savanna, grassland, and wetlands) to evaluate how pre- and post-conversion fire metrics vary across contrasting fuel structures. Anthropogenic destinations were categorized into pasture, evaluated as a distinct class, and agriculture, which was aggregated across all temporary and perennial crop classes.' },
        { table: true, cap: '<b>Table 1.</b> Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11; class codes in parentheses).' },
        { p: 'For the conversion year, we calculated the converted area, the burned area, and the percentage of the converted area that burned (Figure 3, Table 2). Trends across the 40 conversion years were estimated with Sen’s slope and tested with the Mann–Kendall statistic, using a bootstrap that accounts for the autocorrelation of annual series (Noguchi et al. 2011; Table 2, Figure S1).' },
    ] },
    { id: 'm23', title: '2.3. Temporal alignment of fire history and land-use transitions', parts: [
        { p: 'For converted areas, the annual fire history was reconstructed relative to the transition year, with negative values representing years before conversion and positive values representing years after conversion. A pixel was counted in every year in which it burned. We compared the five years before conversion (t = −5 to −1) with the five years after it (t = +1 to +5). Because the record spans 1985–2025, only areas converted in 1990–2020 have all these years observed. These 31 conversion years form a fixed group, so that both periods describe the same areas.' },
        { scheme: true },
        { p: 'The five-year window accounts for the operational stages of land preparation, including biomass removal, subsequent drying periods, and recurrent fires used to eliminate woody debris, and is consistent with previous observations in the Amazon–Cerrado transition (Ribeiro et al. 2024). We also tested periods of 3, 7, 10, and 15 years. Five years was the shortest period that detected both the increase in fire before conversion and the decrease after it, and it retains 72% of the area converted to pasture and 84% of the area converted to agriculture (Figure S2).' },
        { lengthFigure: true },
        { p: 'For each relative year, we calculated the mean annual burned area and the percentage of the converted area that burned, without smoothing, for all native vegetation and for each formation (Figures 4 and 5). The change after conversion was the relative difference between the means of the five years after and the five years before it (Figure 6); its variation among conversion years is shown in Figures S3 and S4. Confidence intervals (95%) and p-values were obtained with a block bootstrap over conversion years, with Holm correction for multiple tests. Differences were considered statistically significant at p < 0.05 (Supplementary methods).' },
    ] },
    { id: 'm24', title: '2.4. Post-transition fire frequency and spatial anomalies', parts: [
        { p: 'Fire frequency was quantified by counting the years with fire for every converted pixel during the five years before (t = −5 to −1) and the five years after conversion (t = +1 to +5). To identify structural shifts in fire recurrence, these records were grouped into four frequency classes (1, 2, 3, and 4 or more fires), expressed as a percentage of the converted area. Periods of equal length give both sides of conversion the same number of opportunities to burn. The statistical significance of the change in each class was evaluated with the bootstrap described in Section 2.3 (Figure 7).' },
        { p: 'To spatially visualize these changes across the biome, the Normalized Fire Frequency Change (NFFC) was calculated within a grid of hexagonal cells of 20 km² area, restricted to converted pixels (Figure 8). This index was calculated as the difference between the mean annual fire frequency of the post- and pre-transition periods divided by their sum, NFFC = (F<sub>post</sub> − F<sub>pre</sub>) / (F<sub>post</sub> + F<sub>pre</sub>). Mean annual fire frequency was the total area burned divided by the total area observed in all years before or after conversion, including pixels that did not burn. The index ranges from −1 (fire only before conversion) to +1 (fire only after conversion). This normalization reduces the influence of the inherent fire-frequency gradients of the Cerrado, highlighting geographic areas of increase or decrease in fire recurrence.' },
    ] },
    { id: 'm25', title: '2.5. Fire seasonality analysis', parts: [
        { p: 'To identify changes in the timing of fire, the month of burning was extracted using monthly burned-area layers. The normalized monthly share was calculated for each conversion year, representing the proportion of burned area in each month relative to the total burned area of all years observed before or after conversion, and then averaged across conversion years. This normalization allows a direct comparison of fire seasonality independent of changes in fire extent.' },
        { p: 'Seasonal shifts were identified by calculating the monthly share difference, defined as the difference in percentage points between the post- and pre-transition monthly shares (Figure 9). Changes in the mean date of fire, in the concentration of the fire season, and in the share of each month were tested with the bootstrap described in Section 2.3. This approach enabled the detection of shifts in the intra-annual distribution of fire activity following land-use conversion.' },
    ] },
    { id: 'm-supp', title: 'Supplementary methods', parts: [
        { p: '<b>Trends across conversion years.</b> Trends across the 40 conversion years (Table 2 and Figure S1) were estimated with Sen’s slope and tested with the Mann–Kendall statistic. Annual series are autocorrelated, so 95% confidence intervals and p-values were obtained from an AR(1) sieve bootstrap (9,999 replicates; Noguchi et al. 2011): the residuals around Sen’s line gave the lag-1 autocorrelation and the innovations, which were resampled to build series with the same autocorrelation and no trend. This test does not rely on the normal approximation of the Mann–Kendall statistic. In simulated series of 40 years with autocorrelation of 0 to 0.6, it rejected a true null hypothesis in 5–7% of the cases, against 6–20% for the variance correction of Hamed and Rao (1998). Slopes of converted and burned area are expressed as a percentage of the 1986–2025 mean per year, and slopes of the proportion burned in percentage points per year.' },
        { p: '<b>Trajectories.</b> They show, for each relative year, the mean annual burned area and the percentage of the converted area that burned (Figures 4 and 5). Because the record covers 1985–2025, the number of conversion years observed varies with t. Relative years outside the record were treated as missing, not as zero, and confidence intervals are shown for relative years observed for at least ten conversion years. Figures 4 and 5 use the fixed group of 31 conversion years with five observed years on each side of conversion (1990–2020). The five years before and after conversion, observed for all of them, are drawn in darker color; the other relative years, up to t = −20 and t = +20 and observed for 16 to 30 of the 31 conversion years, are drawn in lighter color and only provide context. Trajectories were not smoothed. The variation among conversion years is shown in Figure S3, in which each conversion year contributes one value per relative year, regardless of its area.' },
        { p: '<b>Fixed conversion groups.</b> Because the fire record covers 1985–2025, the set of conversion years observed differs between relative years: areas converted in 1987 have only two observed years before conversion, and areas converted in 2023 only two after it. A direct comparison of periods could therefore reflect different areas rather than a change in fire. To compare the same areas on both sides, we used the 31 conversion years with all years from t = −5 to t = +5 observed (1990–2020). For these fixed groups, we calculated the percentage of the converted area that burned in each relative year, the mean of the five years before (t = −5 to −1) and of the five years after (t = +1 to +5) conversion, and the relative change between them, for all native vegetation and for each native vegetation type (Figure 6). The conversion year (t = 0) was excluded from both means. The same comparison was made within each conversion year, to verify whether the change was consistent among them (Figure S4).' },
        { p: '<b>Fire before conversion.</b> Fire varies strongly between calendar years and has changed over the last four decades, so an increase before conversion has to be separated from these variations. We compared the last three years before conversion (t = −3 to −1) with the earlier years of the same period (t = −5 and −4), after dividing the area burned in each converted area by the proportion burned in the same calendar years in comparison areas: native vegetation of the same type and with the same destination converted 11 to 20 years later (Figure S5). This test used conversions up to 2012, for which comparison areas exist. As a placebo test, the comparison was repeated with a false conversion 11 years before the real one, for which no change is expected.' },
        { fig: 'm3-comparison-areas', cap: '<b>Figure S5.</b> Comparison areas used to correct fire before conversion for the calendar year, illustrated for areas converted in 2000. They are native vegetation of the same type and with the same destination converted 11 to 20 years later.' },
        { p: '<b>Confidence intervals and tests.</b> Uncertainty was estimated with a block bootstrap over conversion years (4,000 replicates). Blocks of three consecutive conversion years were resampled to account for similarity between neighboring years, and the correction for the calendar year was recalculated in each replicate. We report 95% confidence intervals (2.5th to 97.5th percentiles).' },
        { p: 'Two-sided p-values were obtained from the same replicates, as twice the smaller proportion of replicates on either side of zero, and corrected for multiple tests within each family of tests with the Holm method. Results were considered significant at a corrected p < 0.05 and are marked with an asterisk in the tables and with a filled circle in the figures (open circle: not significant). The slope of the percentage burned from t = −5 to t = −1 (Figures 4 and 5, Table S10) was estimated by linear regression for conversions of 1990–2020, and its confidence interval and p-value were obtained from the same bootstrap. Changes in the fire season (Figure 9) were tested with the circular mean date and the concentration of the monthly shares.' },
        { p: '<b>Choice of the period length.</b> We tested whether five years are enough to detect changes in fire by repeating the analyses with periods of 3, 5, 7, 10 and 15 years (Figure S2, Table S11). With periods of 5 to 15 years, burned area was significantly higher in the last three years before conversion than in the earlier years of the period: 11–17% before conversion to pasture and 15–20% before conversion to agriculture. With three years, no significant increase was detected after correction for multiple tests; in this case, only t = −3 remains as reference. The placebo test showed no significant change for any length. After conversion, the decrease was similar for all lengths: 53–57% for pasture and 77–83% for agriculture (Table S9). Five years was therefore the shortest period that detected both changes. It also retains the 31 conversion years of 1990–2020, which include 72% of the area converted to pasture and 84% of the area converted to agriculture. Within the same conversion years, the length of the period did not change the decrease in agriculture; for pasture, only the difference between 15 and five years was significant (−8.9 percentage points; Holm-corrected p = 0.004), so five years gives a conservative estimate.' },
        { p: 'To identify when the increase began, we compared each year before conversion with the past of the same areas (t ≤ −11), corrected for the calendar year with areas still 11 to 20 years from their own conversion. In areas converted from forest to pasture and from savanna to agriculture, burned area was above this reference only from three years before conversion (Table S8). In areas converted from forest to agriculture, it was already higher ten to six years before conversion, so a period of five years may underestimate the increase in this group.' },
        { win: 'onset', cap: '<b>Table S8.</b> Change (%) in burned area before conversion relative to the past of the same areas (t ≤ −11), corrected for the calendar year, with 95% confidence interval. Conversions from 1996 onward. Bold: increase whose interval does not include zero.' },
        { win: 'windows', cap: '<b>Table S9.</b> Change (%) in mean annual burned area from before to after conversion for windows of different lengths, with 95% confidence interval. Each window includes only the conversion years observed in all of its years; values are not corrected for the calendar year. The last column is the change with each window minus the change with five years, in percentage points (p.p.), both calculated for the conversion years observed in the longer of the two windows. Asterisk: p < 0.05 (block bootstrap, Holm correction for eight comparisons).' },
        { win: 'length', cap: '<b>Table S11.</b> Change (%) in burned area in the last three years before conversion relative to the earlier years of the period, for periods of 3 to 15 years, corrected for the calendar year, with 95% confidence interval. Asterisk: p < 0.05 (block bootstrap, Holm correction).' },
        { p: '<b>First and last years of the series.</b> Conversions of 1986–1989 have fewer than five observed years before conversion, and those of 2021–2025 have fewer than five after it. Together they represent 28% of the area converted to pasture and 16% of the area converted to agriculture. They were kept in the annual totals and trajectories, where unobserved years are treated as missing, and excluded from comparisons that require complete windows. Conversion mapped at both ends of the series is also less certain, because the temporal filters of the land cover maps rely on neighboring years that are not available there.' },
        { p: '<b>Fire frequency.</b> Conversions of all years (1986–2025) were included. The first and last conversion years have fewer than five observed years on one side; restricting the analysis to conversions with complete windows (1990–2020) changed the percentage of the converted area in each frequency class by less than 1.5 percentage points. In the NFFC map, cells without fire in either period have no value.' },
        { p: '<b>Seasonality.</b> Bars show each month without smoothing, and error bars show ±0.6 standard deviation across conversion years. The mean date and the concentration of the fire season were obtained with circular statistics of the monthly shares.' },
    ] },
];

const CHANGES = [
    { was: X('Each pixel counted once before conversion (last fire) and once after (first fire)', 'Cada pixel contado uma vez antes da conversão (último fogo) e uma vez depois (primeiro fogo)'),
      now: X('Each pixel counted in every year in which it burned', 'Cada pixel contado em todos os anos em que queimou'),
      why: X('Counting only the nearest fire concentrates burned area close to conversion', 'Contar só o fogo mais próximo concentra a área queimada perto da conversão') },
    { was: X('Conversion year = first change of the pixel', 'Ano da conversão = primeira mudança do pixel'),
      now: X('Every direct change from native vegetation to pasture or agriculture is an event', 'Cada mudança direta de vegetação nativa para pastagem ou agricultura é um evento'),
      why: X('The Earth Engine scripts compare consecutive years and do not keep only the first change', 'Os scripts do Earth Engine comparam anos consecutivos e não guardam só a primeira mudança') },
    { was: X('Historical baseline, t = −40 to −6', 'Linha de base histórica, t = −40 a −6'),
      now: X('No baseline: the five years after conversion are compared with the five years before it (Figure 6)', 'Sem linha de base: os cinco anos depois da conversão são comparados com os cinco anos antes (Figura 6)'),
      why: X('Same areas and same length on both sides; the increase before conversion is tested within the period, corrected for the calendar year (Figure S2)', 'Mesmas áreas e mesmo comprimento nos dois lados; o aumento antes da conversão é testado dentro do período, com correção pelo ano do calendário (Figura S2)') },
    { was: X('After conversion: t = +1 to +40', 'Depois da conversão: t = +1 a +40'),
      now: X('Five years after (t = +1 to +5)', 'Cinco anos depois (t = +1 a +5)'),
      why: X('Same length as the period before', 'Mesmo comprimento do período antes') },
    { was: X('Window lengths without a stated reason', 'Comprimento das janelas sem justificativa'),
      now: X('Five years to measure and test (Figure S2, Tables S8, S9 and S11)', 'Cinco anos para medir e testar (Figura S2, Tabelas S8, S9 e S11)'),
      why: X('Five years is the shortest period that detects the increase before conversion in both destinations, and longer periods give the same conclusion with fewer conversion years', 'Cinco anos é o menor período que detecta o aumento antes da conversão nos dois destinos, e períodos maiores levam à mesma conclusão com menos anos de conversão') },
    { was: X('Welch’s t-test, p ≤ 0.05', 'Teste t de Welch, p ≤ 0,05'),
      now: X('95% confidence intervals from a block bootstrap', 'Intervalos de confiança de 95% por bootstrap em blocos'),
      why: X('Neighboring conversion years are not independent', 'Anos de conversão vizinhos não são independentes') },
    { was: X('5-year moving average and ±0.5 standard deviation in Figures 4 and 5', 'Média móvel de 5 anos e ±0,5 desvio-padrão nas Figuras 4 e 5'),
      now: X('No smoothing; fixed group of conversion years (1990–2020), with the five years before and after conversion highlighted', 'Sem suavização; grupo fixo de anos de conversão (1990–2020), com destaque nos cinco anos antes e depois da conversão'),
      why: X('Smoothing across t = 0 spreads the drop at conversion to the years before it', 'A suavização que atravessa t = 0 espalha a queda da conversão para os anos anteriores') },
    { was: X('Before and after compared with different conversion years', 'Antes e depois comparados com anos de conversão diferentes'),
      now: X('Fixed groups: the 31 conversion years (1990–2020) with 5 years before and 5 after (Figures 6 and S4)', 'Grupos fixos: os 31 anos de conversão (1990–2020) com 5 anos antes e 5 depois (Figuras 6 e S4)'),
      why: X('Both sides describe the same areas', 'Os dois lados descrevem as mesmas áreas') },
    { was: X('Trends by linear regression', 'Tendências por regressão linear'),
      now: X('Sen’s slope and Mann–Kendall statistic with an AR(1) sieve bootstrap (Table 2 and Figure S1); p corrected with the Holm method, * for p < 0.05', 'Inclinação de Sen e estatística de Mann–Kendall com bootstrap AR(1) (Tabela 2 e Figura S1); p corrigido pelo método de Holm, * para p < 0,05'),
      why: X('Neighboring years are not independent, and several tests are made at once', 'Anos vizinhos não são independentes, e vários testes são feitos ao mesmo tempo') },
    { was: X('Fire frequency in all observed years, ten classes, chi-square test', 'Frequência em todos os anos observados, dez classes, teste qui-quadrado'),
      now: X('Five years before and after, % of the converted area, 1, 2, 3 and 4+ fires', 'Cinco anos antes e depois, % da área convertida, 1, 2, 3 e 4+ fogos'),
      why: X('Observed periods had different lengths, and hectares are not independent observations', 'Os períodos observados tinham comprimentos diferentes, e hectares não são observações independentes') },
    { was: X('NFFC from mean fire counts', 'NFFC a partir da contagem média de fogos'),
      now: X('NFFC from fires per observed year, including pixels that never burned', 'NFFC a partir de fogos por ano observado, incluindo pixels que nunca queimaram'),
      why: X('Corrects for different observed periods and cell area', 'Corrige os períodos observados diferentes e a área das células') },
];

const PENDING_M = [
    X('Conversion to pasture jumps from 0.56 Mha in 2024 to 1.37 Mha in 2025. This may be an effect of the temporal filter at the end of the series: treat 2025 as provisional and confirm it with the MapBiomas team.',
      'A conversão para pastagem salta de 0,56 Mha em 2024 para 1,37 Mha em 2025. Pode ser efeito do filtro temporal no fim da série: trate 2025 como provisório e confirme com a equipe do MapBiomas.'),
    X('Figures 1 and 8 are maps and depend on boundary files that are not in the repository. The map of Figure 8 in the manuscript still uses the previous index: redraw it with the tables in data/v3 before using the text of Section 2.4.',
      'As Figuras 1 e 8 são mapas e dependem de arquivos de limites que não estão no repositório. O mapa da Figura 8 do manuscrito ainda usa o índice anterior: ele precisa ser refeito com as tabelas de data/v3 para valer o texto da Seção 2.4.'),
    X('Section 2.1 gives 51.7 Mha of native vegetation loss (from the previous text), while Table 2 sums to 55.2 Mha of conversion events. The two numbers measure different things; confirm the source of 51.7 Mha.',
      'A Seção 2.1 traz 51,7 Mha de perda de vegetação nativa (do texto anterior), e a Tabela 2 soma 55,2 Mha de eventos de conversão. Os dois números medem coisas diferentes; confirme a origem dos 51,7 Mha.'),
];

function mFigure(id, cap) {
    const f = node('figure', { class: 'figure', id });
    f.append(node('a', { href: `figures/${id}.png`, target: '_blank' }, node('img', { src: `figures/${id}.png`, alt: cap.replace(/<[^>]+>/g, '').slice(0, 90), loading: 'lazy' })));
    f.append(rich('p', cap, { class: 'caption copy' }));
    f.append(node('figcaption', {}, node('a', { class: 'btn', href: `figures/${id}-800dpi.png`, download: '' }, L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }))));
    return f;
}

function mTable(head, rows) {
    const t = node('table', { class: 'data-table' });
    t.append(node('thead', {}, node('tr', {}, ...head.map((h) => node('th', {}, h)))));
    t.append(node('tbody', {}, ...rows.map((r) => node('tr', {}, ...r.map((c) => node('td', { style: 'white-space:normal;text-align:left' }, c))))));
    return node('div', { class: 'table-container' }, t);
}

// Tables S8 and S9: analysis/n2m_windows.py; Table S11: analysis/n2n_period_length.py
let winData;
// Condensed version of the diagram of the Fixed groups page: which conversion years have 5 years before and after
function miniScheme() {
    const tr = (en, pt) => L({ en, pt }), G = '#3d5a35', POST = '#c98b2b', RED = '#b3261e', x = (y) => 130 + (y - 1981) * 13, o = [];
    const txt = (a, b, t, q = '') => o.push(`<text x="${a}" y="${b}" ${q}>${t}</text>`);
    o.push(`<rect x="${x(1985)}" y="26" width="${41 * 13}" height="124" fill="#eef2ed"/>`);
    txt(x(2005.5), 17, tr('Fire record, 1985–2025', 'Registro de fogo, 1985–2025'), 'text-anchor="middle" font-weight="600"');
    [[1987, tr('out: no fire data before 1985', 'fora: sem dados de fogo antes de 1985')], [1990, tr('first year in the group', 'primeiro ano do grupo')], [2020, tr('last year in the group', 'último ano do grupo')], [2023, tr('out: no fire data after 2025', 'fora: sem dados de fogo depois de 2025')]].forEach(([g, l], r) => {
        const y = 34 + r * 29, ok = r === 1 || r === 2;
        txt(118, y + 14, g, `text-anchor="end" font-weight="${ok ? 600 : 400}"`);
        for (let t = -5; t <= 5; t++) {
            const seen = g + t >= 1985 && g + t <= 2025;
            o.push(`<rect x="${x(g + t) + 0.8}" y="${y}" width="11.4" height="19" ${seen ? `fill="${t < 0 ? G : t ? POST : '#8f9692'}" opacity="${ok ? 1 : 0.35}"` : `fill="#fff" stroke="${RED}" stroke-dasharray="2 1.5"`}/>`);
        }
        const left = g < 2000;
        txt(left ? x(g + 6) + 8 : x(g - 5) - 8, y + 14, l, `text-anchor="${left ? 'start' : 'end'}" fill="${ok ? '#1f2321' : RED}"`);
    });
    [[G, tr('5 years before', '5 anos antes')], ['#8f9692', tr('conversion year', 'ano da conversão')], [POST, tr('5 years after', '5 anos depois')], [null, tr('not observed', 'não observado')]].forEach(([c, l], i) => {
        o.push(`<rect x="${150 + i * 145}" y="164" width="13" height="13" ${c ? `fill="${c}"` : `fill="#fff" stroke="${RED}" stroke-dasharray="2 1.5"`}/>`); txt(169 + i * 145, 175, l);
    });
    const f = node('figure', { class: 'figure' }), box = rich('div', `<svg viewBox="0 0 740 186" role="img" style="width:100%;min-width:640px;max-width:900px;height:auto;font:13px Montserrat,'Segoe UI',sans-serif" fill="#1f2321"><title>${tr('Conversion years with five years before and after inside the fire record', 'Anos de conversão com cinco anos antes e depois dentro do registro de fogo')}</title>${o.join('')}</svg>`);
    box.style.overflowX = 'auto';
    f.append(box, rich('figcaption', tr('Conversion years with the five years before and after observed: 31, from 1990 to 2020. Full diagram: <a href="improvements.html#d-why">Fixed groups</a>.', 'Anos de conversão com os cinco anos antes e depois observados: 31, de 1990 a 2020. Esquema completo: <a href="improvements.html#d-why">Grupos fixos</a>.')));
    return f;
}
function lengthTable() {
    const box = node('div', { lang: 'en' });
    fetch('data/period-length.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(`period-length.json: ${r.status}`); return r.json(); })
        .then((d) => box.append(mTable(['Native vegetation', 'Converted to', 'Period', 'Conversion years', 'Change before conversion', 'Same 13 conversion years (2000–2012)', 'Placebo'],
            d.rows.map((r) => [r.type, r.target, `${r.years} years`, `${r.first}–${r.last} (${r.n})`, r.rise.text, r.same.text, r.placebo.text]))))
        .catch((e) => { document.getElementById('error').textContent = e.message; });
    return box;
}
function winTable(kind) {
    if (kind === 'length') return lengthTable();
    winData ??= fetch('data/window-choice.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(`window-choice.json: ${r.status}`); return r.json(); });
    const box = node('div', { lang: 'en' });
    winData.then((d) => box.append(kind === 'onset'
        ? mTable(['Native vegetation', 'Converted to', 't = −10 to −6', 't = −5', 't = −4', 't = −3', 't = −2', 't = −1'],
            d.onset.map((r) => [r.type, r.target, ...r.cells.map((c) => (c.up ? node('b', {}, c.text) : c.text))]))
        : mTable(['Window', 'Converted to', 'Conversion years', 'Number of years', 'Converted area included (%)', 'Change after conversion (%)', 'Difference from five years (p.p.)'],
            d.windows.map((r) => [`±${r.window} years`, r.target, `${r.first}–${r.last}`, String(r.n), r.share.toFixed(0), r.change, r.diff + (r.significant ? '*' : '')]))))
        .catch((e) => { document.getElementById('error').textContent = e.message; });
    return box;
}

function copyButton(section, title) {
    const label = L({ en: 'Copy text', pt: 'Copiar texto' });
    const b = node('button', { class: 'btn', type: 'button' }, label);
    b.addEventListener('click', async () => {
        const text = [title, ...[...section.querySelectorAll('.copy')].map((p) => p.textContent)].join('\n\n');
        try {
            await navigator.clipboard.writeText(text);
            b.textContent = L({ en: 'Copied', pt: 'Copiado' });
        } catch (e) { b.textContent = L({ en: 'Could not copy', pt: 'Não foi possível copiar' }); }
        setTimeout(() => { b.textContent = label; }, 1800);
    });
    return node('p', {}, b);
}

document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('content');
    const add = (id, title, ...kids) => {
        const s = node('section', { class: 'section', id }, node('h2', {}, title), ...kids);
        root.append(s);
        return s;
    };
    root.append(node('section', { class: 'section lead' }, node('p', {}, L({
        en: 'Materials and methods of the manuscript, with the same structure and only the changes that the new figures require. Details of the tests are in the Supplementary methods. The end of the page lists what changed and what still has to be checked.',
        pt: 'Material e métodos do manuscrito, em inglês, com a mesma estrutura e só as mudanças que as novas figuras exigem. Os detalhes dos testes estão nos Métodos suplementares. No fim da página estão o que mudou e o que ainda precisa ser conferido.' }))));

    for (const sec of PAPER) {
        const s = add(sec.id, sec.title);
        for (const b of sec.parts) {
            if (b.p) s.append(rich('p', b.p, { class: 'copy', lang: 'en' }));
            else if (b.fig) s.append(mFigure(b.fig, b.cap));
            else if (b.scheme) s.append(miniScheme());
            else if (b.lengthFigure) s.append(node('div', { id: 'cards-figP', class: 'inline-cards' })); // Figure S2, drawn below
            else {
                s.append(rich('p', b.cap, { class: 'caption copy', lang: 'en' }));
                if (b.win) s.append(winTable(b.win));
                if (b.table) s.append(mTable(['Group', 'Class in this study', 'MapBiomas classes'], CLASSES));
            }
        }
        s.append(copyButton(s, sec.title));
    }
    add('m-changes', L({ en: 'What changed from the previous text', pt: 'O que mudou em relação ao texto anterior' }),
        mTable([L({ en: 'Before', pt: 'Antes' }), L({ en: 'Now', pt: 'Agora' }), L({ en: 'Reason', pt: 'Motivo' })], CHANGES.map((c) => [c.was, c.now, c.why])));
    add('m-pending', L({ en: 'To check before submission', pt: 'A conferir antes de submeter' }),
        node('ul', { class: 'spaced' }, ...PENDING_M.map((t) => node('li', {}, t))),
        node('p', { class: 'source' }, 'Scripts: ', node('a', { href: `${REPO_M}/tree/main/analysis` }, 'analysis/'), ' · ', node('a', { href: `${REPO_M}/tree/main/gee/v3` }, 'gee/v3/')));

    // Figure S2 (figureP in explore.js, loaded before this file)
    Promise.all([getJSON('period-length'), getJSON('window-choice'), document.fonts.ready]).then(([P, W]) => figureP(P, W))
        .catch((e) => { document.getElementById('error').textContent = e.message; document.getElementById('error').style.display = 'block'; });
});
