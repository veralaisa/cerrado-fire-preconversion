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
    ['Native vegetation', 'Forest formations', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
    ['', 'Savanna formations', 'Savanna Formation (4), Flooded Savanna (7)'],
    ['', 'Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Rocky Outcrop (50), Salt Marsh (77)'],
    ['', 'Wetland', 'Wetland (11), Herbaceous Sandbank Vegetation (84)'],
    ['Anthropogenic areas', 'Agriculture', 'Soybean (39), Sugar Cane (20), Rice (40), Cotton (62), Other Temporary Crops (41), Coffee (46), Citrus (47), Palm Oil (35), Other Perennial Crops (48)'],
    ['', 'Pasture', 'Pasture (15)'],
];

// p: paragraph of the paper · fig: figure with caption · cap: caption alone · table: Table S1
const PAPER = [
    { id: 'm21', title: '2.1. Study area', parts: [
        { p: 'The Cerrado covers approximately two million square kilometers in central Brazil, representing the world’s most species-rich tropical savanna (Myers et al. 2000). The climate is highly seasonal (Köppen Aw), with a core dry season from May to September (Klink and Machado 2005; Alvares et al. 2013). This seasonality controls fuel moisture and fire behavior across grasslands, savannas, and forests (Ribeiro and Walter 2002; Rissi et al. 2017; Pivello et al. 2025). Grasslands and savannas are predominantly fire-dependent and resilient to frequent burning, whereas forests and wetlands are more vulnerable to high-intensity or recurrent fires (Simon and Pennington 2012; Pivello et al. 2021).' },
        { p: 'Between 1985 and 2025, the area of native vegetation decreased by 51.7 million hectares (Mha), a net loss of 34% of its 1985 extent, driven by pasture and agricultural expansion across vast portions of the biome (MapBiomas 2026; Figure 1).' },
        { cap: '<b>Figure 1.</b> Spatial distribution of land-use transitions and native vegetation in the Cerrado, showing remaining native vegetation in 2025 (green) and the cumulative areas of direct conversion from native vegetation (forest, savanna, grassland, and wetland formations) to pasture (orange) and to agriculture (pink) between 1985 and 2025. Data are derived from MapBiomas Collection 11 at 30 m resolution. State boundaries are provided for regional context: BA (Bahia), DF (Distrito Federal), GO (Goiás), MA (Maranhão), MG (Minas Gerais), MS (Mato Grosso do Sul), MT (Mato Grosso), PA (Pará), PI (Piauí), PR (Paraná), RO (Rondônia), SP (São Paulo), and TO (Tocantins) from IBGE (2025).' },
    ] },
    { id: 'm22', title: '2.2. Land-use and land-cover transition dataset', parts: [
        { p: 'Pixel-level land-use and land-cover (LULC) transitions were identified using the MapBiomas Annual Land Cover and Land Use Dataset (Collection 11; MapBiomas 2026). Annual burned area metrics, fire recurrence, and seasonality were derived from the MapBiomas Fire Dataset (Collection 5.1; MapBiomas 2026), both processed at a 30-meter spatial resolution across the 1985–2025 time series (Arruda et al. 2024). The workflow is summarized in Figure 2.' },
        { fig: 'm2-workflow', cap: '<b>Figure 2.</b> Methodological workflow for reconstructing fire histories relative to native vegetation conversion in the Cerrado (1985–2025). (1) Input datasets and study area. (2) Temporal alignment: (a) time relative to conversion (t), with the earlier years, the five years before, and the five years after conversion; (b) conversion trajectories for all native vegetation and for each native vegetation type. Only direct conversions are analyzed. (3) Analytical steps: (a) conversion and burned area in the conversion year; (b) fire before and after conversion; (c) fire frequency and Normalized Fire Frequency Change (NFFC) in hexagonal cells; (d) fire seasonality; and (e) confidence intervals and robustness checks. Labels on the right give the conversion years used in each step (n, number of conversion years). The hexagon map is illustrative.' },
        { p: 'Transitions were detected by comparing consecutive years (t → t+1) at the pixel level, defining the conversion year (t = 0) as the first instance a pixel shifted from native vegetation to an anthropogenic class. To isolate primary conversion dynamics, only direct transitions from native vegetation to pasture or agriculture were analyzed, excluding intermediate or multi-step anthropogenic LULC changes. This temporal anchoring aligned land-cover change directly with fire occurrence metrics.' },
        { p: 'Analyses were carried out at two levels (Table S1): for all native vegetation combined, and separately for forest formations, savanna formations, grasslands, and wetlands. Destination classes were pasture and agriculture, which aggregates all temporary and perennial crops.' },
        { table: true, cap: '<b>Table S1.</b> Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11).' },
    ] },
    { id: 'm23', title: '2.3. Temporal alignment of fire history and land-use transitions', parts: [
        { p: 'For each converted pixel, the annual fire history was reconstructed relative to the conversion year, with negative values representing years before conversion and positive values representing years after conversion. A pixel was counted every year in which it burned. The five years before conversion (t = −5 to −1) were compared with the five years after it (t = +1 to +5), and the conversion year (t = 0) was excluded from both periods. Because the record spans 1985–2025, only areas converted in 1990–2020 have all these years observed. These 31 conversion years form a fixed group, so that both periods describe the same areas (Figure S1). Relative years outside the fire record were treated as missing, not as zero. The five-year window is consistent with observations in the Amazon-Cerrado transition, where fire activity increases 3 to 4 years before land clearing (Ribeiro et al. 2024). This period covers the stages of land preparation, from biomass removal to the establishment of pasture or crops. We repeated the comparison with windows of 3, 7, 10, and 15 years. The decrease after conversion was significant for all lengths, and the five-year window retained 31 of the 40 conversion years, with 72% of the area converted to pasture and 84% of the area converted to agriculture (Figure S2).' },
        { fig: 'm3-fixed-group', cap: '<b>Figure S1.</b> Conversion years and windows used to compare fire before and after native vegetation conversion in the Cerrado. (a) Each row is one conversion year (1986–2025) and each cell is one calendar year, from five years before (t = −5) to five years after conversion (t = +5). Only areas converted in 1990–2020 have all these years within the fire record (1985–2025, shaded). Areas converted in 1986–1989 and 2021–2025 (lighter rows) were excluded because part of the years before or after conversion was not observed (dashed cells). (b) Conversion years with all years observed, and percentage of the area converted in 1986–2025 that they represent, for windows of 3, 5, 7, 10, and 15 years on each side of conversion. The shaded row is the five-year window used in this study.' },
        { why: true },
        { lengthFigure: true },
        { p: 'For the conversion year (t = 0) of all conversions (1986–2025), we calculated the converted area, the burned area, and the percentage of the converted area that burned (Table S2; Figure 3). Trends across the 40 conversion years were estimated with Sen’s slope and tested with the Mann–Kendall statistic, as applied to satellite-derived burned area in the Cerrado (Silva et al. 2020), using a bootstrap that accounts for the autocorrelation of annual series (Noguchi et al. 2011), for each land use (Table S2) and for each native vegetation type (Figure S3).' },
        { p: 'To characterize fire activity before and after conversion, the percentage of the converted area that burned was calculated for each relative year (t), without smoothing (Figures 4 and 5). The change after conversion was the relative difference between the means of the five years after and the five years before it (Table S3). Changes before conversion were assessed in two ways. First, the linear slope of the percentage burned from t = −5 to t = −1 was estimated (Table S4). Second, the mean percentage burned in the five years before conversion was compared with that of the earlier years (t = −31 to −6) of the same areas, for conversions of 1995–2020, which have at least five earlier years observed (Figure 6). The variation among conversion years is shown in Figure S4.' },
        { p: 'Confidence intervals (95%) and p-values were obtained with a block bootstrap over conversion years. The p-values were adjusted for multiple comparisons with the Holm correction (Chen et al. 2017). Differences were considered statistically significant at p < 0.05. Fire trajectories and statistical tests were performed for all native vegetation in the Cerrado and disaggregated by native vegetation formation (forest, savanna, grassland and wetland), for both pasture and agricultural transition trajectories.' },
    ] },
    { id: 'm24', title: '2.4. Post-transition fire frequency and spatial anomalies', parts: [
        { p: 'Fire frequency was quantified by counting the years with fire for every converted pixel in all years observed before and after conversion. These records were grouped into ten frequency classes, from one to ten or more years with fire (1 to 10+), expressed as a percentage of the converted area. These analyses were restricted to pixels converted in 1990–2020, which have between 5 and 35 years observed on each side of conversion. Percentages were averaged across conversion years with equal weight, so that the mean number of years observed (20) is the same before and after conversion. The statistical significance of the change in each class was evaluated with the block bootstrap described in Section 2.3 (Figure 7).' },
        { p: 'To spatially visualize these changes across the biome, the Normalized Fire Frequency Change (NFFC) was calculated within a grid of hexagonal cells of 20 km² area, restricted to the converted pixels of all conversion years (1986–2025; Figure 8). This index was calculated as the difference between the mean annual fire frequency after and before conversion divided by their sum (Eq. 1):' },
        { p: 'NFFC = (F̄<sub>after</sub> − F̄<sub>before</sub>) / (F̄<sub>after</sub> + F̄<sub>before</sub>)&emsp;&emsp;(1)' },
        { p: 'where F̄<sub>after</sub> and F̄<sub>before</sub> are the mean annual fire frequencies after and before conversion, calculated as the total area burned divided by the total area observed in all years of each period, including pixels that did not burn. The index ranges from −1 (fire only before conversion) to +1 (fire only after conversion). This normalization reduces the influence of regional gradients in fire frequency.' },
    ] },
    { id: 'm25', title: '2.5. Fire Seasonality Analysis', parts: [
        { p: 'To identify changes in the timing of fire, the month of burning was extracted for all fire events using monthly burned-area layers. The normalized monthly share was calculated for each conversion year, representing the proportion of burned area in each month relative to the total burned area of all years observed before or after conversion, and then averaged across the conversion years 1990–2020 with equal weight. This normalization allows seasonality to be compared independently of changes in fire extent.' },
        { p: 'Seasonal shifts were measured as the difference, in percentage points, between the monthly shares after and before conversion. Changes in the share of each month were tested with the block bootstrap described in Section 2.3 (Figure 9).' },
    ] },
    { id: 'm-supp', title: 'Supplementary methods', parts: [
        { p: '<b>Statistical tests.</b> Blocks of three consecutive conversion years were resampled because neighboring years are not independent. Two-sided p-values were twice the smaller proportion of replicates on either side of zero. Trends across conversion years were tested with an AR(1) sieve bootstrap of the Mann–Kendall statistic (9,999 replicates), which generates series with the same autocorrelation and no trend (Noguchi et al. 2011).' },
        { p: '<b>Length of the period.</b> To assess fire before conversion, the last three years (t = −3 to −1) were compared with the earlier years of each period. With five years, the increase was significant in forest converted to pasture (+88%) and to agriculture (+227%). For all native vegetation, it was significant only with longer periods (15 years for pasture; 10 and 15 years for agriculture). This test concerns only the years before conversion: the decrease after conversion was significant with all lengths.' },
        { p: '<b>First and last years of the series.</b> Conversions of 1986–1989 and 2021–2025 have fewer than five observed years on one side. They were included in the annual totals and trends (Figures 3 and S3, Table S2) and in the NFFC map (Figure 8), and excluded from the fire trajectories, the comparisons before and after conversion, fire frequency, and seasonality (Figures 4–7, 9 and S4). Conversions at both ends of the series are also less certain, because the temporal filters of the land-cover maps rely on neighboring years.' },
    ] },
];

// Why a fixed group and why five years: reading aid below Figure S1 (not part of the manuscript text)
const WHY = L({
    en: { title: 'Fixed group: why 5 years and 31 conversion years', items: [
        '<b>Why 31 conversion years?</b> The fire record spans 1985–2025. Areas converted in 2000 are observed from 1995 to 2005. Areas converted in 1987 would need fire data from 1982, which do not exist, so they are left out. Only the 31 conversion years from 1990 to 2020 have the five years before and the five years after conversion observed (Figure S1a).',
        '<b>Why always the same areas?</b> With all conversions, the set of areas changes from one relative year to the next (36 conversion years at t = −5, 40 at t = 0, and 35 at t = +5), so a difference could come from the areas and not from fire. In the fixed group, the 31 conversion years are the same in every relative year.',
        '<b>Why five years?</b> They cover the stages of land preparation and keep 72% of the area converted to pasture and 84% of the area converted to agriculture. Longer windows leave out many conversion years (Figure S1b), and the decrease after conversion was significant with all of them (<a href="#cards-figP">Figure S2</a>).',
    ] },
    pt: { title: 'Grupo fixo: por que 5 anos e 31 anos de conversão', items: [
        '<b>Por que 31 anos de conversão?</b> O registro de fogo vai de 1985 a 2025. As áreas convertidas em 2000 são observadas de 1995 a 2005. As convertidas em 1987 precisariam de dados de fogo desde 1982, que não existem, por isso ficam de fora. Só os 31 anos de conversão de 1990 a 2020 têm os cinco anos antes e os cinco anos depois observados (Figura S1a).',
        '<b>Por que sempre as mesmas áreas?</b> Com todas as conversões, o conjunto de áreas muda de um ano relativo para outro (36 anos de conversão em t = −5, 40 em t = 0 e 35 em t = +5), então uma diferença poderia vir das áreas, e não do fogo. No grupo fixo, os 31 anos de conversão são os mesmos em todos os anos relativos.',
        '<b>Por que cinco anos?</b> Eles cobrem as etapas de preparo da área e mantêm 72% da área convertida em pastagem e 84% da convertida em agricultura. Janelas mais longas deixam de fora muitos anos de conversão (Figura S1b), e a queda depois da conversão foi significativa com todas elas (<a href="#cards-figP">Figura S2</a>).',
    ] },
});

const CHANGES = [
    { was: X('Each pixel counted once before conversion (last fire) and once after (first fire)', 'Cada pixel contado uma vez antes da conversão (último fogo) e uma vez depois (primeiro fogo)'),
      now: X('Each pixel counted in every year in which it burned', 'Cada pixel contado em todos os anos em que queimou'),
      why: X('Counting only the nearest fire concentrates burned area close to conversion', 'Contar só o fogo mais próximo concentra a área queimada perto da conversão') },
    { was: X('Conversion year = first change of the pixel', 'Ano da conversão = primeira mudança do pixel'),
      now: X('Every direct change from native vegetation to pasture or agriculture is an event', 'Cada mudança direta de vegetação nativa para pastagem ou agricultura é um evento'),
      why: X('The Earth Engine scripts compare consecutive years and do not keep only the first change', 'Os scripts do Earth Engine comparam anos consecutivos e não guardam só a primeira mudança') },
    { was: X('Historical baseline, t = −40 to −6', 'Linha de base histórica, t = −40 a −6'),
      now: X('No baseline: the five years after conversion are compared with the five years before it (Table S3)', 'Sem linha de base: os cinco anos depois da conversão são comparados com os cinco anos antes (Tabela S3)'),
      why: X('Same areas and same length on both sides', 'Mesmas áreas e mesmo comprimento nos dois lados') },
    { was: X('After conversion: t = +1 to +40', 'Depois da conversão: t = +1 a +40'),
      now: X('Five years after (t = +1 to +5)', 'Cinco anos depois (t = +1 a +5)'),
      why: X('Same length as the period before', 'Mesmo comprimento do período antes') },
    { was: X('Window lengths without a stated reason', 'Comprimento das janelas sem justificativa'),
      now: X('Five years on each side, compared with 3, 7, 10 and 15 years (Figure S2)', 'Cinco anos de cada lado, comparados com 3, 7, 10 e 15 anos (Figura S2)'),
      why: X('Five years cover the stages of land preparation and keep 31 conversion years, and the decrease after conversion is similar for all lengths', 'Cinco anos cobrem as etapas de preparo da área e mantêm 31 anos de conversão, e a queda depois da conversão é parecida em todos os períodos') },
    { was: X('Welch’s t-test, p ≤ 0.05', 'Teste t de Welch, p ≤ 0,05'),
      now: X('95% confidence intervals from a block bootstrap', 'Intervalos de confiança de 95% por bootstrap em blocos'),
      why: X('Neighboring conversion years are not independent', 'Anos de conversão vizinhos não são independentes') },
    { was: X('5-year moving average and ±0.5 standard deviation in Figures 4 and 5', 'Média móvel de 5 anos e ±0,5 desvio-padrão nas Figuras 4 e 5'),
      now: X('No smoothing; fixed group of conversion years (1990–2020), with the five years before and after conversion highlighted', 'Sem suavização; grupo fixo de anos de conversão (1990–2020), com destaque nos cinco anos antes e depois da conversão'),
      why: X('Smoothing across t = 0 spreads the drop at conversion to the years before it', 'A suavização que atravessa t = 0 espalha a queda da conversão para os anos anteriores') },
    { was: X('Before and after compared with different conversion years', 'Antes e depois comparados com anos de conversão diferentes'),
      now: X('Fixed groups: the 31 conversion years (1990–2020) with 5 years before and 5 after (Table S3)', 'Grupos fixos: os 31 anos de conversão (1990–2020) com 5 anos antes e 5 depois (Tabela S3)'),
      why: X('Both sides describe the same areas', 'Os dois lados descrevem as mesmas áreas') },
    { was: X('Trends by linear regression', 'Tendências por regressão linear'),
      now: X('Sen’s slope and Mann–Kendall statistic with an AR(1) sieve bootstrap (Table S2 and Figure S3); p corrected with the Holm method, * for p < 0.05', 'Inclinação de Sen e estatística de Mann–Kendall com bootstrap AR(1) (Tabela S2 e Figura S3); p corrigido pelo método de Holm, * para p < 0,05'),
      why: X('Neighboring years are not independent, and several tests are made at once', 'Anos vizinhos não são independentes, e vários testes são feitos ao mesmo tempo') },
    { was: X('Fire frequency in all observed years, ten classes, chi-square test', 'Frequência em todos os anos observados, dez classes, teste qui-quadrado'),
      now: X('All observed years of the fixed group (1990–2020), % of the converted area, same weight for each conversion year', 'Todos os anos observados do grupo fixo (1990–2020), % da área convertida, mesmo peso para cada ano de conversão'),
      why: X('The mean number of years observed is now the same before and after, and hectares are not independent observations', 'O número médio de anos observados passa a ser igual antes e depois, e hectares não são observações independentes') },
    { was: X('Seasonality with all conversion years (1986–2025)', 'Sazonalidade com todos os anos de conversão (1986–2025)'),
      now: X('Conversion years 1990–2020, with 95% confidence intervals and a test for each month (Figure 9)', 'Anos de conversão 1990–2020, com intervalos de confiança de 95% e teste para cada mês (Figura 9)'),
      why: X('Same conversion years as in Figures 4, 5 and 7, with at least five years observed on each side', 'Mesmos anos de conversão das Figuras 4, 5 e 7, com pelo menos cinco anos observados de cada lado') },
    { was: X('NFFC from mean fire counts', 'NFFC a partir da contagem média de fogos'),
      now: X('NFFC from fires per observed year, including pixels that never burned', 'NFFC a partir de fogos por ano observado, incluindo pixels que nunca queimaram'),
      why: X('Corrects for different observed periods and cell area', 'Corrige os períodos observados diferentes e a área das células') },
];

const PENDING_M = [
    X('Conversion to pasture jumps from 0.56 Mha in 2024 to 1.37 Mha in 2025. This may be an effect of the temporal filter at the end of the series: treat 2025 as provisional and confirm it with the MapBiomas team.',
      'A conversão para pastagem salta de 0,56 Mha em 2024 para 1,37 Mha em 2025. Pode ser efeito do filtro temporal no fim da série: trate 2025 como provisório e confirme com a equipe do MapBiomas.'),
    X('Figures 1 and 8 are maps and depend on boundary files that are not in the repository. The map of Figure 8 in the manuscript still uses the previous index: redraw it with the tables in data/v3 so that it matches the text of Section 2.4.',
      'As Figuras 1 e 8 são mapas e dependem de arquivos de limites que não estão no repositório. O mapa da Figura 8 do manuscrito ainda usa o índice anterior: ele precisa ser refeito com as tabelas de data/v3 para valer o texto da Seção 2.4.'),
    X('The text gives 20 km² for the hexagonal cells, but the data suggest about 15 km²: 128,532 cells have conversion, and at 20 km² each they would add up to 2.6 million km², more than the whole Cerrado. Confirm the area by running gee/v3 script 54 with TESTE = true, which prints it.',
      'O texto traz 20 km² para as células hexagonais, mas os dados sugerem cerca de 15 km²: 128.532 células têm conversão e, com 20 km² cada, somariam 2,6 milhões de km², mais que o Cerrado inteiro. Confirme a área rodando o script 54 de gee/v3 com TESTE = true, que mostra esse valor.'),
    X('The maps of Figures 1 and 8 should use the same colors as the other figures for pasture (#d4a328) and agriculture (#b574b1). The caption of Figure 1 still says orange and pink.',
      'Os mapas das Figuras 1 e 8 devem usar as mesmas cores das outras figuras para pastagem (#d4a328) e agricultura (#b574b1). A legenda da Figura 1 ainda diz laranja e rosa.'),
    X('Section 2.3 cites Silva et al. 2020, which is not in the reference list (the list has Silva et al. 2021). Miranda et al. 2002 is in the list but is not cited in the text.',
      'A Seção 2.3 cita Silva et al. 2020, que não está na lista de referências (a lista tem Silva et al. 2021). Miranda et al. 2002 está na lista, mas não é citado no texto.'),
];

// extras: optional details, each one a button that shows another file (id-name.png)
function mFigure(id, cap, { extras = {} } = {}) {
    const f = node('figure', { class: 'figure', id }), on = new Set();
    const img = node('img', { alt: cap.replace(/<[^>]+>/g, '').slice(0, 90), loading: 'lazy' }), link = node('a', { target: '_blank' }, img);
    const png = node('a', { class: 'btn', download: `${FILE_NAMES[id]}.png` }, L({ en: 'Download PNG', pt: 'Baixar PNG' }));
    const show = () => {
        const file = `figures/${id}${Object.keys(extras).filter((k) => on.has(k)).map((k) => `-${k}`).join('')}`;
        img.src = link.href = fresh(`${file}.png`); png.href = fresh(`${file}-1000dpi.png`);
    };
    const bar = node('div', { class: 'figure-extras' }, ...Object.entries(extras).map(([k, label]) => {
        const b = node('button', { type: 'button', class: 'toggle', 'aria-pressed': 'false' }, label);
        b.addEventListener('click', () => { if (!on.delete(k)) on.add(k); b.setAttribute('aria-pressed', String(on.has(k))); show(); });
        return b;
    }));
    show();
    if (Object.keys(extras).length) f.append(bar);
    f.prepend(shortTitle(id, 'h3'));
    f.append(link, node('div', { class: 'paper-caption' }, rich('p', cap, { class: 'copy', lang: 'en' }), ...translation(CAPTIONS[id].captionPt)), node('div', { class: 'card-tools' }, node('span', { class: 'proposal' }, X('Version in the article', 'Versão do artigo')), png));
    return f;
}

function mTable(head, rows) {
    const t = node('table', { class: 'data-table' });
    t.append(node('thead', {}, node('tr', {}, ...head.map((h) => node('th', {}, h)))));
    t.append(node('tbody', {}, ...rows.map((r) => node('tr', {}, ...r.map((c) => node('td', { style: 'white-space:normal;text-align:left' }, c))))));
    return node('div', { class: 'table-container' }, t);
}

// Tables S8 and S9: analysis/n2m_windows.py; Table S11: analysis/n2n_period_length.py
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
        en: 'Section 2 of the manuscript (Material and methods), with the same text, figures and numbering. The Supplementary methods are a complement that is not in the manuscript. The end of the page lists what changed from the first version and what still has to be checked.',
        pt: 'Seção 2 do manuscrito (Material e métodos), em inglês, com o mesmo texto, as mesmas figuras e a mesma numeração. Os Métodos suplementares são um complemento que não está no manuscrito. No fim da página estão o que mudou em relação à primeira versão e o que ainda precisa ser conferido.' }))));

    for (const sec of PAPER) {
        const s = add(sec.id, sec.title);
        for (const b of sec.parts) {
            if (b.p) s.append(rich('p', b.p, { class: 'copy', lang: 'en' }));
            else if (b.fig) s.append(mFigure(b.fig, b.cap, b));
            else if (b.why) s.append(node('div', { class: 'why-box', id: 'fixed-group' }, node('h3', {}, WHY.title), ...WHY.items.map((t) => rich('p', t))));
            else if (b.lengthFigure) s.append(node('div', { id: 'cards-figP', class: 'inline-cards' })); // Figure S2, drawn below
            else {
                s.append(rich('p', b.cap, { class: 'caption copy', lang: 'en' }));
                if (b.table) s.append(mTable(['Aggregate category', 'Sub-category', 'MapBiomas class IDs'], CLASSES));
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
    Promise.all([getJSON('window-choice'), loadStyle()]).then(([W]) => figureP(W))
        .catch((e) => { document.getElementById('error').textContent = e.message; document.getElementById('error').style.display = 'block'; });
});
