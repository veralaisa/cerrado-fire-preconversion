// Results page: one section per figure of the manuscript, with its title, what it
// shows, what is new, the figure itself and its supplementary figures.
// The figure count and the numbering of the manuscript are kept; everything
// added carries an S.

const REPO_N = 'https://github.com/veralaisa/cerrado-fire-preconversion';

// One entry per figure of the manuscript, in the order of the paper.
const FIGURES = [
    { n: 3, card: 'fig3', supplement: 'fig3s', consolidated: true,
      short: { en: 'Figure 3 · Annual conversion and burned area', pt: 'Figura 3 · Conversão anual e área queimada' },
      title: { en: 'Figure 3. Land-use and land-cover transitions and burned area in the Cerrado (1986–2025)', pt: 'Figura 3. Transições de uso e cobertura da terra e área queimada no Cerrado (1986–2025)' },
      purpose: { en: 'how much native vegetation was converted each year, and how much of it burned in the conversion year.', pt: 'quanto de vegetação nativa foi convertido em cada ano e quanto dela queimou no ano da conversão.' },
      news: { en: 'bars instead of lines. The panel by native vegetation type goes to the supplement (Figure S1).', pt: 'barras no lugar de linhas. O painel por fitofisionomia vai para o suplemento (Figura S1).' } },
    { n: 4, card: 'fig4', supplement: 'fig4s', consolidated: true,
      short: { en: 'Figure 4 · Fire trajectories before and after conversion', pt: 'Figura 4 · Trajetórias de fogo antes e depois da conversão' },
      title: { en: 'Figure 4. Temporal trajectories of burned area relative to land-use conversion in the Cerrado (1985–2025)', pt: 'Figura 4. Trajetórias temporais da área queimada em relação à conversão no Cerrado (1985–2025)' },
      purpose: { en: 'when fire increases before conversion and how much it falls after it.', pt: 'quando o fogo aumenta antes da conversão e quanto cai depois.' },
      news: { en: 'bars per year; values in hectares or % of the converted area; 95% confidence interval and optional smoothing in the trajectory. The distribution per year goes to the supplement (Figure S2).', pt: 'barras por ano; valores em hectares ou em % da área convertida; intervalo de confiança de 95% e suavização opcional na trajetória. A distribuição por ano vai para o suplemento (Figura S2).' } },
    { n: 5, card: 'fig5', consolidated: true,
      short: { en: 'Figure 5 · Fire trajectories by native vegetation type', pt: 'Figura 5 · Trajetórias de fogo por fitofisionomia' },
      title: { en: 'Figure 5. Temporal trajectories of fire activity associated with native vegetation conversion to pasture and agriculture, by native vegetation type (1985–2025)', pt: 'Figura 5. Trajetórias temporais do fogo associado à conversão da vegetação nativa para pastagem e agricultura, por fitofisionomia (1985–2025)' },
      purpose: { en: 'in which native vegetation types fire increases before conversion.', pt: 'em quais fitofisionomias o fogo aumenta antes da conversão.' },
      news: { en: '% of the converted area, which makes the types comparable; bars, mean per period and all types in the same panel.', pt: '% da área convertida, que permite comparar as fitofisionomias; barras, média por período e todas as fitofisionomias no mesmo painel.' } },
    { n: 6, card: 'fig6', supplement: 'fig6s', consolidated: true,
      short: { en: 'Figure 6 · Fire 5 years before and after conversion', pt: 'Figura 6 · Fogo 5 anos antes e depois da conversão' },
      title: { en: 'Figure 6. Burned area in the five years before and after native vegetation conversion, and change from the baseline by native vegetation type, in the Cerrado', pt: 'Figura 6. Área queimada nos cinco anos antes e depois da conversão da vegetação nativa, e mudança em relação à linha de base por fitofisionomia, no Cerrado' },
      purpose: { en: 'how much fire changes from the five years before to the five years after conversion, and in which native vegetation types it was already above the expected before conversion.', pt: 'quanto o fogo muda dos cinco anos antes para os cinco anos depois da conversão, e em quais fitofisionomias ele já estava acima do esperado antes da conversão.' },
      news: { en: 'two rows in one figure: burned percentage in each year (A, B), with the same conversion years before and after, and change from the baseline by native vegetation type (C, D), with 95% confidence intervals. The year-by-year change with the event study goes to the supplement (Figure S3).', pt: 'duas linhas em uma só figura: porcentagem queimada em cada ano (A, B), com os mesmos anos de conversão antes e depois, e mudança em relação à linha de base por fitofisionomia (C, D), com intervalos de confiança de 95%. A mudança ano a ano, com o estudo de evento, vai para o suplemento (Figura S3).' } },
    { n: 7, card: 'fig7', consolidated: true,
      short: { en: 'Figure 7 · Fire frequency', pt: 'Figura 7 · Frequência do fogo' },
      title: { en: 'Figure 7. Shifts in fire-frequency distributions associated with land-use conversion in the Cerrado (1985–2025)', pt: 'Figura 7. Mudanças na distribuição da frequência do fogo associadas à conversão no Cerrado (1985–2025)' },
      purpose: { en: 'whether the converted areas burn more or fewer times after conversion.', pt: 'se as áreas convertidas queimam mais ou menos vezes depois da conversão.' },
      news: { en: '% of the converted area, in windows of the same length (5 years before and 5 years after), with 95% confidence interval. The area burned per year by vegetation type is an option of Figure S3.', pt: '% da área convertida, em janelas de mesmo comprimento (5 anos antes e 5 anos depois), com intervalo de confiança de 95%. A área queimada por ano, por fitofisionomia, é uma opção da Figura S3.' } },
    { n: 9, card: 'fig9', consolidated: true,
      short: { en: 'Figure 9 · Fire seasonality', pt: 'Figura 9 · Sazonalidade do fogo' },
      title: { en: 'Figure 9. Monthly distribution and seasonal shifts of burned area associated with land-use conversion in the Cerrado (1985–2025)', pt: 'Figura 9. Distribuição mensal e mudanças sazonais da área queimada associadas à conversão no Cerrado (1985–2025)' },
      purpose: { en: 'whether conversion changes the months in which fire happens.', pt: 'se a conversão muda os meses em que o fogo acontece.' },
      news: { en: 'same four panels as the article, with the monthly change in bars and the value of the months that changed most.', pt: 'mesmos quatro painéis do artigo, com a mudança mensal em barras e o valor dos meses que mais mudaram.' } },
];

const LABELS = {
    corrected: { en: 'Corrected', pt: 'Corrigida' },
    complementary: { en: 'Supplement', pt: 'Suplemento' },
    interactive: { en: 'Other ways of drawing the same numbers',
                   pt: 'Outras maneiras de desenhar os mesmos números' },
    unitFraction: { en: 'Burned fraction (%)', pt: 'Fração queimada (%)' },
    unitHectares: { en: 'Burned area (ha)', pt: 'Área queimada (ha)' },
};

const itemTitle = (it) => (LANG === 'pt' && it.title_pt ? it.title_pt : it.title);

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        const manifest = await res.json();
        const modified = res.headers.get('last-modified');
        const built = document.getElementById('built');
        if (built) built.textContent = modified ? new Date(modified).toLocaleString('en-GB') : '';
        await build(root, manifest);
        if (typeof buildExploreCards === 'function') await buildExploreCards();
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

async function build(root, manifest) {
    root.append(el('div', { id: 'cards-keymsg' }));

    const owned = manifest.filter((nb) => nb.page === 'new');
    const scriptOf = {};
    owned.forEach((nb) => nb.items.forEach((it) => { scriptOf[it.id] = nb; }));
    const byFigure = (n, kind) => owned.flatMap((nb) => nb.items)
        .filter((it) => it.figure === n && it.kind === kind);

    const toc = [];
    for (const f of FIGURES) {
        const sec = el('section', { class: 'section', id: `fig-${f.n}` });
        sec.append(el('h2', {}, L(f.title)));
        sec.append(html('p', `<b>${L({ en: 'Shows:', pt: 'Mostra:' })}</b> ${L(f.purpose)}<br><b>${L({ en: 'New:', pt: 'Novidade:' })}</b> ${L(f.news)}`));

        for (const kind of ['corrected', 'complementary']) {
            // consolidated sections keep only their tables here; their figures live in the card
            const items = byFigure(f.n, kind).filter((it) => it.type !== 'table' && (!f.consolidated || it.type !== 'figure'));
            if (!items.length) continue;
            sec.append(el('h3', { class: 'item-title' }, L(LABELS[kind])));
            for (const it of items) {
                const nb = scriptOf[it.id];
                if (nb.status !== 'ok') { sec.append(pending(nb)); break; }
                sec.append(el('p', { class: 'fig-label' }, itemTitle(it)));
                sec.append(el('div', { id: it.id }, it.type === 'figure' ? figure(it) : await table(it.id)));
            }
            const nb = scriptOf[items[0].id];
            sec.append(el('p', { class: 'source' }, 'Script: ',
                el('a', { href: `${REPO_N}/blob/main/analysis/${nb.script}` }, `analysis/${nb.script}`)));
        }
        if (f.card) {
            if (!f.consolidated) sec.append(el('h3', { class: 'item-title' }, L(LABELS.interactive)));
            sec.append(el('div', { id: `cards-${f.card}`, class: 'inline-cards' }));
            if (f.supplement) sec.append(el('h3', { class: 'item-title' }, L(LABELS.complementary)), el('div', { id: `cards-${f.supplement}`, class: 'inline-cards' }));
        }
        root.append(sec);
        toc.push([`fig-${f.n}`, L(f.short)]);
    }

    const tablesSec = el('section', { class: 'section', id: 'tables' });
    tablesSec.append(el('h2', {}, L({ en: 'Tables', pt: 'Tabelas' })));
    tablesSec.append(el('div', { id: 'table-lulc-aggregation' },
        el('p', { class: 'fig-label' }, L({
            en: 'Table 1. Land-use and land-cover (LULC) aggregation framework for biome-wide and physiognomy-stratified analyses (MapBiomas Collection 11).',
            pt: 'Tabela 1. Estrutura de agregação de uso e cobertura da terra (LULC) para análises por bioma e por fitofisionomia (MapBiomas Coleção 11).' })),
        lulcTable()));
    tablesSec.append(el('div', { id: 'table2-conversion-fire-year0' },
        el('p', { class: 'fig-label' }, L({
            en: 'Table 2. Summary of native vegetation conversion to pasture and agriculture and associated fire metrics during the conversion year (Year0) in the Cerrado (1986–2025).',
            pt: 'Tabela 2. Resumo da conversão da vegetação nativa em pastagem e agricultura e do fogo no ano da conversão (Year0) no Cerrado (1986–2025).' })),
        el('div', {}, await table('table2-conversion-fire-year0'),
            el('p', { class: 'source' }, L({
                en: '* Total area burned in the conversion year divided by the total area converted. Converted area adds up all conversion events, so a pixel converted more than once is counted each time. Trends: linear regression over the 40 conversion years; SD: standard deviation among years.',
                pt: '* Área total queimada no ano da conversão dividida pela área total convertida. A área convertida soma todos os eventos de conversão, então um pixel convertido mais de uma vez conta a cada vez. Tendências: regressão linear sobre os 40 anos de conversão; SD: desvio-padrão entre os anos.' })))));
    for (const nb of owned) {
        for (const it of nb.items.filter((x) => x.type === 'table' && x.id !== 'table2-conversion-fire-year0')) {
            if (nb.status !== 'ok') { tablesSec.append(pending(nb)); break; }
            tablesSec.append(el('div', { id: it.id }, el('p', { class: 'fig-label' }, itemTitle(it)), await table(it.id)));
        }
    }
    root.append(tablesSec);
    toc.push(['tables', L({ en: 'Tables', pt: 'Tabelas' })]);

    const nav = document.getElementById('toc');
    nav.append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })));
    const ol = el('ol');
    toc.forEach(([id, title]) => ol.append(el('li', {}, el('a', { href: '#' + id }, title))));
    nav.append(ol);
}

function figure(it) {
    if (it.units) return unitFigure(it.id);
    const wrap = el('figure', { class: 'figure' });
    wrap.append(el('a', { href: `figures/${it.id}.png`, target: '_blank' },
        el('img', { src: `figures/${it.id}.png`, alt: it.id, loading: 'lazy' })));
    wrap.append(el('figcaption', {}, el('a', { class: 'btn', href: `figures/${it.id}-800dpi.png`, download: '' },
        L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }))));
    return wrap;
}

// A figure that exists in two units: a small switch swaps the image.
function unitFigure(id) {
    const wrap = el('figure', { class: 'figure' });
    const img = el('img', { src: `figures/${id}-fraction.png`, alt: id, loading: 'lazy' });
    const link = el('a', { href: `figures/${id}-fraction.png`, target: '_blank' }, img);
    const dl = el('a', { class: 'btn', href: `figures/${id}-fraction-800dpi.png`, download: '' },
        L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }));
    const sw = el('div', { class: 'unit-switch', role: 'group' });
    for (const [unit, label] of [['fraction', LABELS.unitFraction], ['hectares', LABELS.unitHectares]]) {
        const b = el('button', { type: 'button' }, L(label));
        if (unit === 'fraction') b.className = 'active';
        b.addEventListener('click', () => {
            img.src = `figures/${id}-${unit}.png`;
            link.href = `figures/${id}-${unit}.png`;
            dl.href = `figures/${id}-${unit}-800dpi.png`;
            sw.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
            b.classList.add('active');
        });
        sw.append(b);
    }
    wrap.append(sw, link, el('figcaption', {}, dl));
    return wrap;
}

async function table(id) {
    const url = `tables/${id}.csv`;
    const rows = parseCSV((await (await fetch(url, { cache: 'no-store' })).text()).trim());
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, ...rows[0].map((h) => el('th', {}, h)))));
    const tb = el('tbody');
    rows.slice(1).forEach((r) => tb.append(el('tr', {}, ...r.map((c) => el('td', {}, c)))));
    t.append(tb);
    return el('div', {}, el('div', { class: 'table-container' }, t),
        el('p', { class: 'source' }, el('a', { class: 'btn', href: url, download: '' },
            L({ en: 'Download CSV', pt: 'Baixar CSV' }))));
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

function html(tag, markup) {
    const n = document.createElement(tag);
    n.innerHTML = markup;
    return n;
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}

// Table 1 (LULC aggregation framework), as given by the author; the category cell spans its sub-categories
function lulcTable() {
    const groups = [
        ['Native Vegetation', [
            ['Forest formations', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
            ['Savanna formations', 'Savanna Formation (4), Flooded Savanna (7)'],
            ['Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Rocky Outcrop (50), Salt Marsh (77)'],
            ['Wetland', 'Wetland (11), Herbaceous Sandbank Vegetation (84)'],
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
