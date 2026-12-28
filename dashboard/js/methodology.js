// Methods page: Section 2 of the manuscript (in English) with its figures, Table S1 and the supplementary methods.
// The diagrams come from analysis/fig2_figS1_workflow.py and Figure S2 from analysis/figS2_windows.py.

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
        { fig: 'figure-2-workflow', cap: '<b>Figure 2.</b> Methodological workflow for reconstructing fire histories relative to native vegetation conversion in the Cerrado (1985–2025). (1) Input datasets and study area. (2) Temporal alignment: (a) time relative to conversion (t), with the earlier years, the five years before, and the five years after conversion; (b) conversion trajectories for all native vegetation and for each native vegetation type. Only direct conversions are analyzed. (3) Analytical steps: (a) conversion and burned area in the conversion year; (b) fire before and after conversion; (c) fire frequency and Normalized Fire Frequency Change (NFFC) in hexagonal cells; (d) fire seasonality; and (e) confidence intervals and robustness checks. Labels on the right give the conversion years used in each step (n, number of conversion years). The hexagon map is illustrative.' },
        { p: 'Transitions were detected by comparing consecutive years (t → t+1) at the pixel level, defining the conversion year (t = 0) as the first instance a pixel shifted from native vegetation to an anthropogenic class. To isolate primary conversion dynamics, only direct transitions from native vegetation to pasture or agriculture were analyzed, excluding intermediate or multi-step anthropogenic LULC changes. This temporal anchoring aligned land-cover change directly with fire occurrence metrics.' },
        { p: 'Analyses were carried out at two levels (Table S1): for all native vegetation combined, and separately for forest formations, savanna formations, grasslands, and wetlands. Destination classes were pasture and agriculture, which aggregates all temporary and perennial crops.' },
        { table: true, cap: '<b>Table S1.</b> Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11).' },
    ] },
    { id: 'm23', title: '2.3. Temporal alignment of fire history and land-use transitions', parts: [
        { p: 'For each converted pixel, the annual fire history was reconstructed relative to the conversion year, with negative values representing years before conversion and positive values representing years after conversion. A pixel was counted every year in which it burned. The five years before conversion (t = −5 to −1) were compared with the five years after it (t = +1 to +5), and the conversion year (t = 0) was excluded from both periods. Because the record spans 1985–2025, only areas converted in 1990–2020 have all these years observed. These 31 conversion years form a fixed group, so that both periods describe the same areas (Figure S1). Relative years outside the fire record were treated as missing, not as zero. The five-year window is consistent with observations in the Amazon-Cerrado transition, where fire activity increases 3 to 4 years before land clearing (Ribeiro et al. 2024). This period covers the stages of land preparation, from biomass removal to the establishment of pasture or crops. We repeated the comparison with windows of 3, 7, 10, and 15 years. The decrease after conversion was significant for all lengths (Figure S2), and the five-year window retained 31 of the 40 conversion years, with 72% of the area converted to pasture and 84% of the area converted to agriculture (Figure S1b).' },
        { fig: 'figure-S1-conversion-years', cap: '<b>Figure S1.</b> Conversion years used to compare fire before and after native vegetation conversion in the Cerrado. (a) Examples of conversion years (rows; dots indicate the years between them), with the calendar years from five years before (t = −5) to five years after conversion (t = +5). Only areas converted in 1990–2020 have all these years within the fire record (1985–2025, shaded). Areas converted in 1986–1989 and 2021–2025 (lighter rows) were excluded because some years were not observed (dashed cells). (b) Number of conversion years and percentage of the total converted area retained with windows of 3 to 15 years on each side of conversion. The highlighted row is the window used in this study.' },
        { why: true },
        { lengthFigure: true },
        { p: 'For the conversion year (t = 0) of all conversions (1986–2025), we calculated the converted area, the burned area, and the percentage of the converted area that burned (Table S2; Figure 3). Trends across the 40 conversion years were estimated with Sen’s slope and tested with the Mann–Kendall statistic, as applied to satellite-derived burned area in the Cerrado (Silva et al. 2020), using a bootstrap that accounts for the autocorrelation of annual series (Noguchi et al. 2011), for each land use (Table S2) and for each native vegetation type (Figure S3).' },
        { p: 'To characterize fire activity before and after conversion, the percentage of the converted area that burned was calculated for each relative year (t), without smoothing (Figures 4 and 5). The change after conversion was the relative difference between the means of the five years after and the five years before it (Table S3). Changes before conversion were assessed in two ways. First, the linear slope of the percentage burned from t = −5 to t = −1 was estimated (Table S4). Second, the mean percentage burned in the five years before conversion was compared with that of the earlier years (t = −31 to −6) of the same areas, for conversions of 1995–2020, which have at least five earlier years observed (Figure 6). The variation among conversion years is shown in Figure S4.' },
        { p: 'Confidence intervals (95%) and p-values were obtained with a block bootstrap over conversion years. The p-values were adjusted for multiple comparisons with the Holm correction (Chen et al. 2017). Differences were considered statistically significant at p < 0.05. Fire trajectories and statistical tests were performed for all native vegetation in the Cerrado and disaggregated by native vegetation formation (forest, savanna, grassland and wetland), for both pasture and agricultural transition trajectories.' },
    ] },
    { id: 'm24', title: '2.4. Post-transition fire frequency and spatial anomalies', parts: [
        { p: 'Fire frequency was quantified by counting the years with fire for every converted pixel in all years observed before and after conversion. These records were grouped into ten frequency classes, from one to ten or more years with fire (1 to 10+), expressed as a percentage of the converted area. The area that burned in two or more years was also calculated as a measure of recurrent fire. These analyses were restricted to pixels converted in 1990–2020, which have between 5 and 35 years observed on each side of conversion. Percentages were averaged across conversion years with equal weight, so that the mean number of years observed (20) is the same before and after conversion. The statistical significance of the change in each class and in the area that burned in two or more years was evaluated with the block bootstrap described in Section 2.3 (Figure 7).' },
        { p: 'To spatially visualize these changes across the biome, the Normalized Fire Frequency Change (NFFC) was calculated within a grid of hexagonal cells of 15 km² area, restricted to the converted pixels of all conversion years (1986–2025; Figure 8). Only cells with at least 15 ha of converted area were mapped. This index was calculated as the difference between the mean annual fire frequency after and before conversion divided by their sum (Eq. 1):' },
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
        '<b>Why five years?</b> They cover the stages of land preparation and keep 72% of the area converted to pasture and 84% of the area converted to agriculture. Longer windows leave out many conversion years (Figure S1b), and the decrease after conversion was significant with all of them (<a href="#cards-figS2">Figure S2</a>).',
    ] },
    pt: { title: 'Grupo fixo: por que 5 anos e 31 anos de conversão', items: [
        '<b>Por que 31 anos de conversão?</b> O registro de fogo vai de 1985 a 2025. As áreas convertidas em 2000 são observadas de 1995 a 2005. As convertidas em 1987 precisariam de dados de fogo desde 1982, que não existem, por isso ficam de fora. Só os 31 anos de conversão de 1990 a 2020 têm os cinco anos antes e os cinco anos depois observados (Figura S1a).',
        '<b>Por que sempre as mesmas áreas?</b> Com todas as conversões, o conjunto de áreas muda de um ano relativo para outro (36 anos de conversão em t = −5, 40 em t = 0 e 35 em t = +5), então uma diferença poderia vir das áreas, e não do fogo. No grupo fixo, os 31 anos de conversão são os mesmos em todos os anos relativos.',
        '<b>Por que cinco anos?</b> Eles cobrem as etapas de preparo da área e mantêm 72% da área convertida em pastagem e 84% da convertida em agricultura. Janelas mais longas deixam de fora muitos anos de conversão (Figura S1b), e a queda depois da conversão foi significativa com todas elas (<a href="#cards-figS2">Figura S2</a>).',
    ] },
});

function mFigure(id, cap) {
    const src = fresh(`figures/${id}.png`), f = node('figure', { class: 'figure', id });
    f.append(shortTitle(id, 'h3'), node('a', { href: src, target: '_blank' }, node('img', { src, alt: cap.replace(/<[^>]+>/g, '').slice(0, 90), loading: 'lazy' })),
        node('div', { class: 'paper-caption' }, rich('p', cap, { class: 'copy', lang: 'en' }), ...translation(CAPTIONS[id].captionPt)),
        node('div', { class: 'card-tools' }, node('a', { class: 'btn', href: paperFile(src), download: `${FILE_NAMES[id]}.png` }, L({ en: 'Download PNG', pt: 'Baixar PNG' }))));
    return f;
}

function mTable(head, rows) {
    const t = node('table', { class: 'data-table' });
    t.append(node('thead', {}, node('tr', {}, ...head.map((h) => node('th', {}, h)))));
    t.append(node('tbody', {}, ...rows.map((r) => node('tr', {}, ...r.map((c) => node('td', { style: 'white-space:normal;text-align:left' }, c))))));
    return node('div', { class: 'table-container' }, t);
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
        en: 'Section 2 of the manuscript (Material and methods), with the same text, figures and numbering. The Supplementary methods are a complement that is not in the manuscript.',
        pt: 'Seção 2 do manuscrito (Material e métodos), em inglês, com o mesmo texto, as mesmas figuras e a mesma numeração. Os Métodos suplementares são um complemento que não está no manuscrito.' }))));

    for (const sec of PAPER) {
        const s = add(sec.id, sec.title);
        for (const b of sec.parts) {
            if (b.p) s.append(rich('p', b.p, { class: 'copy', lang: 'en' }));
            else if (b.fig) s.append(mFigure(b.fig, b.cap));
            else if (b.why) s.append(node('div', { class: 'why-box', id: 'fixed-group' }, node('h3', {}, WHY.title), ...WHY.items.map((t) => rich('p', t))));
            else if (b.lengthFigure) s.append(node('div', { id: 'cards-figS2', class: 'inline-cards' })); // Figure S2, drawn below
            else {
                s.append(rich('p', b.cap, { class: 'caption copy', lang: 'en' }));
                if (b.table) s.append(mTable(['Aggregate category', 'Sub-category', 'MapBiomas class IDs'], CLASSES));
            }
        }
        s.append(copyButton(s, sec.title));
    }
    // Figure S2 (figureS2 in explore.js, loaded before this file)
    Promise.all([getJSON('figS2-windows'), loadStyle()]).then(([W]) => figureS2(W))
        .catch((e) => { document.getElementById('error').textContent = e.message; document.getElementById('error').style.display = 'block'; });
});
