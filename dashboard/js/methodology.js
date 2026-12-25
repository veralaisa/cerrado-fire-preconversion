// Methods page: paper-ready text (English) with the updated diagrams, and a
// bilingual list of what changed from the previous text. Diagrams are drawn by
// analysis/n0_workflow.py; every statement follows the scripts in analysis/ and gee/v3/.

const REPO_M = 'https://github.com/veralaisa/cerrado-fire-preconversion';
const X = (en, pt) => (LANG === 'pt' ? pt : en);
const node = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
};
const rich = (tag, markup, attrs = {}) => { const n = node(tag, attrs); n.innerHTML = markup; return n; };

const CLASSES = [
    ['Native vegetation', 'Forest', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
    ['', 'Savanna', 'Savanna Formation (4), Flooded Savanna (7)'],
    ['', 'Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Rocky Outcrop (50), Salt Marsh (77)'],
    ['', 'Wetland', 'Wetland (11), Herbaceous Sandbank Vegetation (84)'],
    ['Destination', 'Pasture', 'Pasture (15)'],
    ['', 'Agriculture', 'Soybean (39), Sugar Cane (20), Rice (40), Cotton (62), Other Temporary Crops (41), Coffee (46), Citrus (47), Palm Oil (35), Other Perennial Crops (48)'],
];

// p: paragraph of the paper · fig: figure with caption · cap: caption alone · table: Table 1
const PAPER = [
    { id: 'm21', title: '2.1. Study area', parts: [
        { p: 'The Cerrado covers approximately two million square kilometers in central Brazil and is the world’s most species-rich tropical savanna (Myers et al. 2000). The climate is highly seasonal (Köppen Aw), with a core dry season from May to September (Klink and Machado 2005; Alvares et al. 2013). This seasonality controls fuel moisture and fire behavior across a mosaic of grasslands, savannas and forests (Ribeiro and Walter 2002; Rissi et al. 2017; Pivello et al. 2025). Open vegetation types (grasslands and savannas) are predominantly fire-dependent and resilient to frequent burning, whereas forests and wetlands are more vulnerable to high-intensity or recurrent fires, which can cause irreversible degradation (Simon and Pennington 2012; Pivello et al. 2021).' },
        { p: 'Over the last four decades, the Cerrado has become a global agricultural frontier, with native vegetation rapidly replaced by cattle ranching and mechanized grain production (Klink and Machado 2005; Strassburg et al. 2017). In the resulting fragmented landscape, natural fire–vegetation feedbacks are increasingly disrupted by anthropogenic ignitions and land management (Schmidt and Eloy 2020; Pivello et al. 2025). Between 1985 and 2025, cumulative native vegetation loss reached 51.7 million hectares (Mha) (MapBiomas 2026; Figure 1). These ecological gradients and intense land-use pressure make the Cerrado a key system for investigating how land-use change alters savanna fire (Miranda et al. 2002).' },
        { cap: '<b>Figure 1.</b> Spatial distribution of land-use transitions and native vegetation in the Cerrado, showing remaining native vegetation in 2025 (green) and the cumulative areas of direct conversion from native vegetation (forest, savanna, grassland and wetland) to pasture (orange) and to agriculture (pink) between 1985 and 2025. Data are derived from MapBiomas Collection 11 at 30 m resolution. State abbreviations: BA (Bahia), DF (Distrito Federal), GO (Goiás), MA (Maranhão), MG (Minas Gerais), MS (Mato Grosso do Sul), MT (Mato Grosso), PI (Piauí), SP (São Paulo) and TO (Tocantins), from IBGE (2025).' },
    ] },
    { id: 'm22', title: '2.2. Conversion of native vegetation and burned area data', parts: [
        { p: 'Conversion was identified with the annual maps of the MapBiomas Land Cover and Land Use dataset (Collection 11; MapBiomas 2026), and fire with the annual and monthly burned area maps of MapBiomas Fire (Collection 5.1; MapBiomas 2026). Both have a spatial resolution of 30 m and cover 1985–2025. The workflow is summarized in Figure 2.' },
        { fig: 'm2-workflow', cap: '<b>Figure 2.</b> Methodological workflow. (1) Input datasets and study area. (2) Temporal alignment: (a) conversion events, identified between consecutive years, and time relative to conversion (t), with the baseline period, the five years before and the five years after conversion; (b) conversion trajectories, for all native vegetation and for each native vegetation type. (3) Analytical steps: (a) conversion and burned area in the conversion year; (b) fire before and after conversion, compared with the year-corrected baseline; (c) fire frequency and its spatial change, given by the Normalized Fire Frequency Change (NFFC; the map is illustrative); (d) seasonality; and (e) confidence intervals and robustness check. The spatial analysis (Figure 8) and seasonality (Figure 9) use all years observed before and after conversion.' },
        { p: 'A conversion event was recorded when a pixel was mapped as native vegetation in one year and as pasture or agriculture in the next. The conversion year (t = 0) is the first year of the new land use, from 1986 to 2025. Only direct conversions of native vegetation were included; later changes between pasture and agriculture were not analyzed. A pixel that returned to native vegetation and was converted again was counted as a new event. Converted area therefore refers to the total area of conversion events, not to net loss of native vegetation.' },
        { p: 'Native vegetation was grouped into forest, savanna, grassland and wetland, and land use after conversion into pasture and agriculture, the latter combining temporary and perennial crops (Table 1). Results for the whole Cerrado are the sum of the four native vegetation types.' },
        { table: true, cap: '<b>Table 1.</b> Land cover and land use classes of MapBiomas Collection 11 used in the analyses (class codes in parentheses).' },
        { p: 'For the conversion year, we calculated the converted area, the area burned and the proportion of the converted area that burned. Over the whole period, the proportion is the total area burned in the conversion year divided by the total converted area. Trends across the 40 conversion years (Figures 3 and S1) were assessed with the Mann–Kendall test corrected for autocorrelation (Hamed and Rao 1998) and Sen’s slope with its 95% confidence interval. Slopes of converted and burned area are expressed as a percentage of the 1986–2025 mean per year, and slopes of the proportion burned in percentage points per year. The linear trends in Table 2 were estimated by least-squares regression.' },
    ] },
    { id: 'm23', title: '2.3. Fire before and after conversion', parts: [
        { p: 'For the area converted in each year, we calculated the area burned in every calendar year from 1985 to 2025, separately for each native vegetation type and destination. A pixel was counted in every year in which it burned. Calendar years were then expressed relative to conversion (t = calendar year − conversion year), with negative values before and positive values after conversion.' },
        { p: 'Trajectories show, for each relative year, the mean annual burned area and the percentage of the converted area that burned (Figures 4 and 5). Because the record covers 1985–2025, the number of conversion years observed varies with t. Relative years outside the record were treated as missing, not as zero, and confidence intervals are shown for relative years observed for at least ten conversion years. Figure 4 shows all relative years (t = −40 to t = +39); those observed for fewer than ten conversion years are drawn in lighter color, because they represent few conversion years (only one at each end) and should not be read as a trend. Figure 5 shows relative years from t = −15 to t = +15, for which at least 25 of the 40 conversion years are observed. Trajectories were not smoothed. The variation among conversion years is shown in Figure S2, in which each conversion year contributes one value per relative year, regardless of its area.' },
        { p: 'Fire varies strongly between years with climate and has changed over the last four decades, so a direct comparison of earlier and later years would mix the effect of conversion with these variations. We therefore compared fire in converted areas with a <b>year-corrected baseline</b>, following a difference-in-differences approach. The baseline starts from the past of the same areas: their mean annual burned area in all years observed up to six years before conversion (t ≤ −6). This value is then corrected for the calendar year using comparison areas: native vegetation of the same type and with the same destination that was still 6 to 15 years away from its own conversion (Figure S4). The correction is the area burned in the comparison areas in the year under analysis divided by their mean annual burned area in the calendar years of the past period. The expected burned area is the past mean multiplied by this correction, and an area was never used as its own comparison. For all native vegetation combined, it is the sum of the values expected for the four types.' },
        { p: 'The change from the baseline was calculated as 100 × (observed burned area / expected burned area − 1), for each year from t = −10 to t = +10 and for the five years before (t = −5 to −1) and after (t = +1 to +5) conversion, for all native vegetation and for each native vegetation type (Figure 6C, D). Positive values indicate more fire than expected, and negative values less. Conversions before 1991 have no past period and calendar years after 2019 have no comparison areas; both were excluded from observed and expected values. The five-year window before conversion includes the 3–4 years before deforestation in which increased fire activity was reported in the Amazon–Cerrado transition (Ribeiro et al. 2024).' },
        { p: 'Two alternative baselines were used to test the sensitivity of the results. The first is the proportion burned in the same calendar year in the comparison areas, multiplied by the converted area; it removes differences between calendar years but not fixed differences between areas. The second is the past mean of the same areas without the correction; it does not remove differences between calendar years. The results obtained with the three baselines are reported together in a supplementary table.' },
        { p: 'To test whether fire was already increasing before conversion, we analyzed the years from t = −5 to t = +5 with an event study and a segmented regression for all native vegetation and for each native vegetation type (Figure S3). We used conversions of 1990–2012, observed in all of these years. Burned area was modeled with Poisson regression, with one intercept per vegetation type and conversion year, so that each group was compared with itself. The proportion burned in the same calendar year in areas of the same type and destination converted 11 to 20 years later was used as offset. The event study gives the change in each year relative to the mean of t = −5 and −4; the segmented regression gives the yearly change before conversion, the change at conversion relative to the previous trend, and the yearly change after it, excluding the conversion year. As a placebo test, the model was repeated with a false conversion 11 years before the real one.' },
        { fig: 'm3-same-year-baseline', cap: '<b>Figure S4.</b> Comparison areas used to correct the baseline for the calendar year, illustrated for areas converted in 2010. In each calendar year, they are native vegetation of the same type and with the same destination that was still 6 to 15 years away from its own conversion.' },
        { p: 'Uncertainty was estimated with a block bootstrap over conversion years (4,000 replicates). Blocks of three consecutive conversion years were resampled to account for similarity between neighboring years, and the baseline was recalculated in each replicate. We report 95% confidence intervals (2.5th to 97.5th percentiles).' },
        { p: 'Two-sided p-values were obtained from the same replicates, as twice the smaller proportion of replicates on either side of zero, and corrected for multiple tests within each family of tests with the Holm method. Results were considered significant at a corrected p < 0.05 and are marked with an asterisk in Figures 3, 6 and S1. The slope of the percentage burned from t = −5 to t = −1 (Figures 4 and 5) was estimated by linear regression for conversions of 1995–2015, and its confidence interval and p-value were obtained from the same bootstrap. Changes in the fire season (Figure 9) were tested with the circular mean date and the concentration of the monthly shares.' },
        { p: '<b>Fixed conversion groups.</b> Because the fire record covers 1985–2025, the set of conversion years observed differs between relative years: areas converted in 1987 have only two observed years before conversion, and areas converted in 2023 only two after it. A direct comparison of periods could therefore reflect different areas rather than a change in fire. To compare the same areas on both sides, we used the 31 conversion years with all years from t = −5 to t = +5 observed (1990–2020). For these fixed groups, we calculated the percentage of the converted area that burned in each relative year, the mean of the five years before and of the five years after conversion, and the relative change between them; the conversion year (t = 0) was excluded from both means (Figure 6A, B). The same comparison was made within each conversion year, to verify whether the change was consistent among them (Figure S5). These values are not corrected for the calendar year, and therefore describe the change after conversion, whereas the pre-conversion increase was assessed against the year-corrected baseline (Figure 6C, D). As a further check, the comparison with the baseline was repeated with the same 20 conversion years (1995–2014) at every relative year from t = −10 to +5.' },
        { p: '<b>Choice of time windows.</b> We used five years before and after conversion as the main window for three reasons. First, it covers the period in which fire increased. To identify when the increase began, we compared each year before conversion with a baseline from a more distant past (t ≤ −11) of the same areas, corrected for the calendar year. In areas converted from forest to pasture and from savanna to agriculture, burned area was above this baseline only from three years before conversion (Table S8). In areas converted from forest to agriculture, it was already higher ten to six years before conversion, so changes measured relative to t = −5 and −4 may underestimate the increase in this group. Second, the window has the same length on both sides and retains the 31 conversion years observed in all of its years (1990–2020), which include 72% of the area converted to pasture and 84% of the area converted to agriculture. Third, the post-conversion decrease was similar with windows of 3 to 15 years: 53–57% after conversion to pasture and 77–83% after conversion to agriculture (Table S9). Within the same conversion years, the length of the window did not change the result for agriculture. For pasture, longer windows gave a larger decrease, and only the difference between 15 and five years was significant (−8.9 percentage points; Holm-corrected p = 0.004), so the five-year window gives a conservative estimate.' },
        { win: 'onset', cap: '<b>Table S8.</b> Change (%) in burned area before conversion relative to a baseline that ends 11 years before it (t ≤ −11), corrected for the calendar year, with 95% confidence interval. Conversions from 1996 onward. Bold: increase whose interval does not include zero.' },
        { win: 'windows', cap: '<b>Table S9.</b> Change (%) in mean annual burned area from before to after conversion for windows of different lengths, with 95% confidence interval. Each window includes only the conversion years observed in all of its years; values are not corrected for the calendar year. The last column is the change with each window minus the change with five years, in percentage points (p.p.), both calculated for the conversion years observed in the longer of the two windows. Asterisk: p < 0.05 (block bootstrap, Holm correction for eight comparisons).' },
        { p: 'The window of 15 years (Figure 5) provides context: it shows the level of fire before the increase and whether the decrease persists. It was not used to estimate changes, because only 11 conversion years (2000–2010) are observed in all of its years.' },
        { p: '<b>First and last years of the series.</b> Conversions of 1986–1989 have fewer than five observed years before conversion, and those of 2021–2025 have fewer than five after it. Together they represent 28% of the area converted to pasture and 16% of the area converted to agriculture. They were kept in the annual totals and trajectories, where unobserved years are treated as missing, and excluded from comparisons that require complete windows. Conversion mapped at both ends of the series is also less certain, because the temporal filters of the land cover maps rely on neighboring years that are not available there.' },
    ] },
    { id: 'm24', title: '2.4. Fire frequency', parts: [
        { p: 'Fire frequency was the number of years in which a pixel burned during the five years before and the five years after conversion. Windows of equal length give both periods the same number of opportunities to burn. We calculated the percentage of the converted area that burned once, twice, three times, and four or more times, and the absolute (percentage points) and relative (%) change between periods, with the confidence intervals described above (Figure 7). The first and last conversion years have fewer than five observed years on one side; restricting the analysis to conversions with complete windows (1990–2020) changed the percentage of the converted area in each frequency class by less than 1.5 percentage points. The percentage of the converted area burned per year was also calculated for each native vegetation type (Figure 5).' },
        { p: 'To map these changes, we calculated the Normalized Fire Frequency Change (NFFC) in a grid of 20 km² hexagonal cells, using only converted pixels (Figure 8). Mean annual fire frequency was the sum of the area burned in each year divided by the sum of the area observed in each year, for all years before and all years after conversion. Pixels that did not burn were included. The index is NFFC = (F<sub>post</sub> − F<sub>pre</sub>) / (F<sub>post</sub> + F<sub>pre</sub>), where F<sub>pre</sub> and F<sub>post</sub> are the mean annual fire frequencies before and after conversion. It ranges from −1 (fire only before conversion) to +1 (fire only after conversion). Cells without fire in either period have no value.' },
    ] },
    { id: 'm25', title: '2.5. Fire seasonality', parts: [
        { p: 'The month of burning was obtained from the monthly burned area maps. For each conversion year, the area burned in each month was summed over all years observed before and over all years observed after conversion, and divided by the total burned area of the same period. This monthly share describes when fire occurs regardless of how much area burns.' },
        { p: 'Monthly shares were averaged across conversion years, and seasonal change was the difference between the shares after and before conversion, in percentage points (Figure 9). For display, curves were smoothed with a three-month centered moving average, bars show each month without smoothing, and shaded bands and error lines show ±0.6 standard deviation across conversion years. The change in the mean date of fire, in the concentration of the fire season and in the share of each month was tested as described in Section 2.3.' },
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
      now: X('Past of the same areas (t ≤ −6), corrected for the calendar year', 'Passado das próprias áreas (t ≤ −6), corrigido pelo ano do calendário'),
      why: X('Removes differences between calendar years', 'Remove diferenças entre anos do calendário') },
    { was: X('After conversion: t = +1 to +40', 'Depois da conversão: t = +1 a +40'),
      now: X('Five years after (t = +1 to +5); yearly change shown up to t = +10', 'Cinco anos depois (t = +1 a +5); mudança anual mostrada até t = +10'),
      why: X('Same length as the period before', 'Mesmo comprimento do período antes') },
    { was: X('Window lengths without a stated reason', 'Comprimento das janelas sem justificativa'),
      now: X('Five years to measure and test; 15 years only as context (Tables S8 and S9)', 'Cinco anos para medir e testar; 15 anos só como contexto (Tabelas S8 e S9)'),
      why: X('Five years cover the increase, which in most groups with an increase starts about three years before conversion, and keep 31 complete conversion years; other windows give a similar decrease', 'Cinco anos cobrem o aumento, que na maioria dos grupos com aumento começa cerca de três anos antes da conversão, e mantêm 31 anos de conversão completos; outras janelas dão uma queda parecida') },
    { was: X('Welch’s t-test, p ≤ 0.05', 'Teste t de Welch, p ≤ 0,05'),
      now: X('95% confidence intervals from a block bootstrap', 'Intervalos de confiança de 95% por bootstrap em blocos'),
      why: X('Neighboring conversion years are not independent', 'Anos de conversão vizinhos não são independentes') },
    { was: X('5-year moving average and ±0.5 standard deviation in Figures 4 and 5', 'Média móvel de 5 anos e ±0,5 desvio-padrão nas Figuras 4 e 5'),
      now: X('No smoothing; all relative years in Figure 4 and 15 years before to 15 years after conversion in Figure 5; 95% confidence interval', 'Sem suavização; todos os anos relativos na Figura 4 e de 15 anos antes a 15 anos depois da conversão na Figura 5; intervalo de confiança de 95%'),
      why: X('Smoothing across t = 0 spreads the drop at conversion to the years before it', 'A suavização que atravessa t = 0 espalha a queda da conversão para os anos anteriores') },
    { was: X('Before and after compared with different conversion years', 'Antes e depois comparados com anos de conversão diferentes'),
      now: X('Fixed groups: the 31 conversion years (1990–2020) with 5 years before and 5 after (Figure 6A, B)', 'Grupos fixos: os 31 anos de conversão (1990–2020) com 5 anos antes e 5 depois (Figura 6A, B)'),
      why: X('Both sides describe the same areas', 'Os dois lados descrevem as mesmas áreas') },
    { was: X('Trends by linear regression', 'Tendências por regressão linear'),
      now: X('Mann–Kendall test corrected for autocorrelation and Sen’s slope (Figures 3 and S1); p corrected with the Holm method, * for p < 0.05', 'Teste de Mann–Kendall corrigido para autocorrelação e inclinação de Sen (Figuras 3 e S1); p corrigido pelo método de Holm, * para p < 0,05'),
      why: X('Neighboring years are not independent, and several tests are made at once', 'Anos vizinhos não são independentes, e vários testes são feitos ao mesmo tempo') },
    { was: X('Fire frequency in all observed years, ten classes, chi-square test', 'Frequência em todos os anos observados, dez classes, teste qui-quadrado'),
      now: X('Five years before and after, % of the converted area, 1, 2, 3 and 4+ fires', 'Cinco anos antes e depois, % da área convertida, 1, 2, 3 e 4+ fogos'),
      why: X('Observed periods had different lengths, and hectares are not independent observations', 'Os períodos observados tinham comprimentos diferentes, e hectares não são observações independentes') },
    { was: X('NFFC from mean fire counts', 'NFFC a partir da contagem média de fogos'),
      now: X('NFFC from fires per observed year, including pixels that never burned', 'NFFC a partir de fogos por ano observado, incluindo pixels que nunca queimaram'),
      why: X('Corrects for different observed periods and cell area', 'Corrige os períodos observados diferentes e a área das células') },
];

const PENDING_M = [
    X('Table 2 still gives trends by linear regression, while Figures 3 and S1 use Mann–Kendall and Sen’s slope. For the paper, use one method in both.', 'A Tabela 2 ainda traz tendências por regressão linear, e as Figuras 3 e S1 usam Mann–Kendall e inclinação de Sen. Para o artigo, use um só método nas duas.'),
    X('Conversion to pasture jumps from 0.56 Mha in 2024 to 1.37 Mha in 2025. This may be an effect of the temporal filter at the end of the series: treat 2025 as provisional and confirm it with the MapBiomas team.',
      'A conversão para pastagem salta de 0,56 Mha em 2024 para 1,37 Mha em 2025. Pode ser efeito do filtro temporal no fim da série: trate 2025 como provisório e confirme com a equipe do MapBiomas.'),
    X('Figures 1 and 8 are maps and depend on boundary files that are not in the repository. The map of Figure 8 in the manuscript still uses the previous index: redraw it with the tables in data/v3 before using the text of Section 2.4.',
      'As Figuras 1 e 8 são mapas e dependem de arquivos de limites que não estão no repositório. O mapa da Figura 8 do manuscrito ainda usa o índice anterior: ele precisa ser refeito com as tabelas de data/v3 para valer o texto da Seção 2.4.'),
    X('Section 2.1 gives 51.7 Mha of native vegetation loss (from the previous text), while Table 2 sums to 55.2 Mha of conversion events. The two numbers measure different things; confirm the source of 51.7 Mha.',
      'A Seção 2.1 traz 51,7 Mha de perda de vegetação nativa (do texto anterior), e a Tabela 2 soma 55,2 Mha de eventos de conversão. Os dois números medem coisas diferentes; confirme a origem dos 51,7 Mha.'),
];

function mFigure(id, cap) {
    const f = node('figure', { class: 'figure' });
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

// Tables S8 and S9: written by analysis/n2m_windows.py
let winData;
function winTable(kind) {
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
    const list = node('ol');
    const add = (id, title, ...kids) => {
        const s = node('section', { class: 'section', id }, node('h2', {}, title), ...kids);
        root.append(s);
        list.append(node('li', {}, node('a', { href: '#' + id }, title)));
        return s;
    };
    root.append(node('section', { class: 'section lead' }, node('p', {}, L({
        en: 'Text for the Materials and methods section, updated to the analyses of the Results page. The end of the page lists what changed and what still has to be checked.',
        pt: 'Texto da seção Material e métodos, em inglês para o artigo, atualizado com as análises da página Resultados. No fim da página estão o que mudou e o que ainda precisa ser conferido.' }))));

    for (const sec of PAPER) {
        const s = add(sec.id, sec.title);
        for (const b of sec.parts) {
            if (b.p) s.append(rich('p', b.p, { class: 'copy', lang: 'en' }));
            else if (b.fig) s.append(mFigure(b.fig, b.cap));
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

    document.getElementById('toc').append(node('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
});
