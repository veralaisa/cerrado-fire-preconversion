// Results page: one section per figure of the manuscript (cards drawn by explore.js), then Tables S1 to S4.
// Titles, captions and notes of the figures: captions.js. Figure 1 is a map and is not on this page.

const FIGURES = [ // in the order of the paper; supplement: figure of the supplementary material shown below it
    { n: 3, card: 'fig3', supplement: 'figS3' },
    { n: 4, card: 'fig4', supplement: 'figS4' },
    { n: 5, card: 'fig5' },
    { n: 6, card: 'fig6' },
    { n: 7, card: 'fig7' },
    { n: 8, card: 'fig8' },
    { n: 9, card: 'fig9' },
];

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        await build(root, await res.json());
        await buildExploreCards();
        setUpDownloadAll();
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

async function build(root, manifest) {
    for (const f of FIGURES) {
        const sec = el('section', { class: 'section', id: `fig-${f.n}` }, shortTitle(f.card), el('div', { id: `cards-${f.card}`, class: 'inline-cards' }));
        if (f.supplement) sec.append(el('div', { id: `cards-${f.supplement}`, class: 'inline-cards fig-supplement' }));
        root.append(sec);
    }

    const tablesSec = el('section', { class: 'section', id: 'tables' });
    tablesSec.append(el('h2', {}, L({ en: 'Tables', pt: 'Tabelas' })));
    tablesSec.append(el('div', { id: 'table-S1-lulc-classes' },
        el('p', { class: 'fig-label' }, L({
            en: 'Table S1. Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11).',
            pt: 'Tabela S1. Classes de cobertura e uso da terra agregadas para as análises de todo o bioma e por fitofisionomia (Coleção 11 do MapBiomas).' })),
        lulcTable()));
    tablesSec.append(el('div', { id: 'table-S2-conversion-year' },
        el('p', { class: 'fig-label' }, L({
            en: 'Table S2. Summary of native vegetation conversion to pasture and agriculture and associated fire metrics during the conversion year (t = 0) in the Cerrado (1986–2025).',
            pt: 'Tabela S2. Resumo da conversão da vegetação nativa em pastagem e agricultura e das métricas de fogo no ano da conversão (t = 0) no Cerrado (1986–2025).' })),
        el('div', {}, await table('table-S2-conversion-year'),
            el('p', { class: 'source' }, L({
                en: 'Converted area adds up all conversion events, so a pixel converted more than once is counted each time. ᵃ The percentage burned is the total area burned in the conversion year divided by the total converted area. SD: standard deviation among years. Trends: Sen’s slope over the 40 conversion years, with 95% confidence interval in brackets; p-values from the Mann–Kendall statistic with an AR(1) sieve bootstrap that accounts for autocorrelation (Noguchi et al. 2011), with Holm correction for the six tests. * p < 0.05.',
                pt: 'A área convertida soma todos os eventos de conversão, então um pixel convertido mais de uma vez conta a cada vez. ᵃ A porcentagem queimada é a área total queimada no ano da conversão dividida pela área total convertida. SD: desvio-padrão entre os anos. Tendências: inclinação de Sen (mudança mediana por ano) nos 40 anos de conversão, com intervalo de confiança de 95% entre colchetes; p da estatística de Mann–Kendall com bootstrap AR(1), que considera a autocorrelação (Noguchi et al. 2011), com correção de Holm para os seis testes. * p < 0,05.' })))));
    // Tables S3 and S4: titles in analysis/run_all.py, which writes the manifest
    for (const script of manifest) {
        for (const it of script.items.filter((x) => x.type === 'table' && TABLE_NOTES[x.id])) {
            if (script.status !== 'ok') { tablesSec.append(pending(script)); break; }
            tablesSec.append(el('div', { id: it.id }, el('p', { class: 'fig-label' }, LANG === 'pt' ? it.title_pt : it.title), await table(it.id)));
        }
    }
    root.append(tablesSec);
}

// Tables S3 and S4: note below the table, as in the manuscript
const TABLE_NOTES = {
    'table-S3-before-after': {
        en: 'Values are the mean percentage of the converted area that burned per year before (t = −5 to −1) and after conversion (t = +1 to +5), for conversions of 1990–2020 (31 conversion years). The last column compares the five years before conversion with the earlier years (t = −31 to −6) of the same areas, for conversions of 1995–2020 (26 conversion years). Significance was assessed with a block bootstrap and Holm correction; p-values refer to the change after conversion. * p < 0.05.',
        pt: 'Os valores são a porcentagem média da área convertida que queimou por ano antes (t = −5 a −1) e depois da conversão (t = +1 a +5), para conversões de 1990–2020 (31 anos de conversão). A última coluna compara os cinco anos antes da conversão com os anos anteriores (t = −31 a −6) das mesmas áreas, para conversões de 1995–2020 (26 anos de conversão). A significância foi avaliada com bootstrap em blocos e correção de Holm; os valores de p se referem à mudança depois da conversão. * p < 0,05.' },
    'table-S4-slope-before-conversion': {
        en: 'Slopes are in percentage points (p.p.) per year. p-values were obtained with a block bootstrap and adjusted with the Holm correction. * p < 0.05.',
        pt: 'As inclinações estão em pontos percentuais (p.p.) por ano. Os valores de p foram obtidos com bootstrap em blocos e ajustados com a correção de Holm. * p < 0,05.' },
};

// Table S2: the row explained by note a (the asterisk is only for p < 0.05)
const NOTE_A = 'Percentage of the converted area burned';

async function table(id) {
    const url = `tables/${id}.csv`;
    const rows = parseCSV((await (await fetch(url, { cache: 'no-store' })).text()).trim());
    const note = TABLE_NOTES[id], t = el('table', { class: `data-table${note ? ' article-table' : ''}` });
    const wide = (h) => (id === 'table-S3-before-after' && /^(Change after conversion|p-value)/.test(h) ? { class: 'wide' } : {});
    t.append(el('thead', {}, el('tr', {}, ...rows[0].map((h) => el('th', wide(h), h.replace('p-value', 'p\u2011value'))))));
    const tb = el('tbody');
    rows.slice(1).forEach((r) => tb.append(el('tr', {}, ...r.map((c, i) => el('td', {}, c, ...(!i && c.startsWith(NOTE_A) ? [el('sup', {}, 'a')] : []))))));
    t.append(tb);
    return el('div', {}, el('div', { class: 'table-container' }, t), ...(note ? [el('p', { class: 'table-note' }, L(note))] : []),
        el('p', { class: 'source' }, el('a', { class: 'btn', href: url, download: '' },
            L({ en: 'Download CSV', pt: 'Baixar CSV' })),
            ...(id === 'table-S3-before-after' ? [' ', el('a', { class: 'btn', href: `tables/${id}.xlsx`, download: 'Table_S3_Burned_area_before_after.xlsx' }, L({ en: 'Download spreadsheet (Excel)', pt: 'Baixar planilha (Excel)' }))] : [])));
}

function pending(nb) {
    const box = el('div', { class: 'pending' });
    if (nb.status === 'missing') {
        const files = (nb.message || '').replace('MISSING DATA: ', '').split(', ').filter(Boolean);
        box.append(el('p', {}, L({ en: 'These will appear once these files are added:',
                                   pt: 'Isto aparecerá quando estes arquivos forem adicionados:' })));
        box.append(el('ul', {}, ...files.map((f) => el('li', {}, el('code', {}, f)))));
    } else {
        box.append(el('p', {}, L({ en: 'The script failed: ', pt: 'O script falhou: ' }),
            el('code', {}, nb.message || 'unknown error')));
    }
    return box;
}

function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
            else if (c === '"') quoted = false;
            else field += c;
        } else if (c === '"') quoted = true;
        else if (c === ',') { row.push(field); field = ''; }
        else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(field); rows.push(row); row = []; field = '';
        } else field += c;
    }
    row.push(field); rows.push(row);
    return rows;
}

// Table S1 (LULC aggregation framework), as given by the author; the category cell spans its sub-categories
function lulcTable() {
    const groups = [
        ['Native Vegetation', [
            ['Forest formations', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
            ['Savanna formations', 'Savanna Formation (4), Flooded Savanna (7)'],
            ['Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Rocky Outcrop (50), Salt Marsh (77)'],
            ['Wetlands', 'Wetland (11), Herbaceous Sandbank Vegetation (84)'],
        ]],
        ['Anthropogenic Areas', [
            ['Agriculture', 'Soybean (39), Sugar Cane (20), Rice (40), Cotton (62), Other Temporary Crops (41), Coffee (46), Citrus (47), Palm Oil (35), Other Perennial Crops (48)'],
            ['Pasture', 'Pasture (15)'],
        ]],
    ];
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, el('th', {}, 'Aggregate Category'), el('th', {}, 'Sub-category'), el('th', {}, 'MapBiomas Classes IDs'))));
    const tb = el('tbody');
    for (const [cat, subs] of groups) {
        subs.forEach(([sub, ids], i) => {
            const tr = el('tr', {});
            if (i === 0) tr.append(el('td', { rowspan: String(subs.length) }, cat));
            tr.append(el('td', {}, sub), el('td', {}, ids));
            tb.append(tr);
        });
    }
    t.append(tb);
    return el('div', { class: 'table-container' }, t);
}
