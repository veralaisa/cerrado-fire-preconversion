// The page, in the order of the article (PAGE, in captions.js): summary, Methods and the sections of Results, with the supplementary
// figures and tables where the article cites them. Titles, captions and notes: captions.js. Charts: explore.js.
// Figure 1 is a map and is not on the site.

// Journal rule: 3 to 5 items of up to 85 characters, spaces included. The English text goes to the journal: change it only with the author.
const HIGHLIGHTS = {
    en: ['Pixel-level fire history before and after conversion in the Cerrado, 1985–2025',
        'Forest burned area doubled before conversion to pasture, tripled for agriculture',
        'After conversion, burned area was 53% lower in pasture and 77% lower in agriculture',
        'Burning share rose in April–June in agriculture and October–November in pasture',
        'Less fire after conversion reflects native vegetation loss, not ecological recovery'],
    pt: ['História do fogo por pixel antes e depois da conversão no Cerrado, 1985–2025',
        'A área queimada na Floresta dobrou antes da pastagem e triplicou antes da agricultura',
        'Após a conversão, a área queimada foi 53% menor na pastagem e 77% na agricultura',
        'Parcela da queima subiu em abril–junho na agricultura e outubro–novembro na pastagem',
        'Menos fogo após conversão reflete perda da vegetação nativa, e não sua recuperação'],
};

// Methods in five short items; the full text is in the manuscript
const METHODS = [
    { en: ['Data', 'MapBiomas annual land cover (Collection 11) and burned area (Collection 5.1), 30 m, 1985–2025.'],
        pt: ['Dados', 'Cobertura da terra (Coleção 11) e área queimada (Coleção 5.1) anuais do MapBiomas, 30 m, 1985–2025.'] },
    { en: ['Conversion', 'Direct change from native vegetation to pasture or agriculture between consecutive years; the conversion year is t = 0.'],
        pt: ['Conversão', 'Mudança direta de vegetação nativa para pastagem ou agricultura entre anos consecutivos; o ano da conversão é t = 0.'] },
    { en: ['Five-year window', 'The five years before and after conversion are compared in the same areas, converted in 1990–2020.'],
        pt: ['Janela de cinco anos', 'Os cinco anos antes e depois da conversão são comparados nas mesmas áreas, convertidas em 1990–2020.'] },
    { en: ['Frequency and NFFC', 'Years with fire in each pixel; in 15 km² hexagons, NFFC = (after − before) / (after + before) of the mean annual frequency.'],
        pt: ['Frequência e NFFC', 'Anos com fogo em cada pixel; em hexágonos de 15 km², NFFC = (depois − antes) / (depois + antes) da frequência média anual.'] },
    { en: ['Tests', 'Block bootstrap over conversion years; trends, Mann–Kendall; Holm correction, p < 0.05.'],
        pt: ['Testes', 'Bootstrap em blocos de anos de conversão; tendências, Mann–Kendall; correção de Holm, p < 0,05.'] },
];

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const tables = Object.fromEntries(await Promise.all(Object.keys(TABLES).map(async (id) => [id, await tableSection(id)])));
        for (const part of PAGE) {
            root.append(el('h2', { class: 'part-title', id: part.id }, L(part.title)));
            if (part.id === 'summary') { root.append(summary()); continue; }
            root.append(...part.items.map((id) => tables[id] || el('section', { class: 'section', id: anchor(id) })));
            if (part.id === 'methods') document.getElementById('fig-2').after(methodsList());
        }
        await buildExploreCards();
        setUpDownloadAll();
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = X('Could not load the results: ', 'Não foi possível carregar os resultados: ') + err.message;
        box.style.display = 'block';
    }
});

function methodsList() {
    return el('section', { class: 'section' }, el('ul', { class: 'methods' }, ...METHODS.map((m) => { const [name, text] = L(m); return el('li', {}, el('strong', {}, `${name}. `), text); })));
}

function summary() {
    // "dev" becomes the date and id of the commit when the site is published (pages.yml), so that the browser never shows an old image
    const file = `figures/graphical-abstract-${LANG}.png?v=dev`;
    return el('section', { class: 'section' },
        el('p', { class: 'context' }, X('How fire changes before and after native vegetation is converted to pasture and agriculture in the Cerrado, from 1985 to 2025.',
            'Como o fogo muda antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado, de 1985 a 2025.')),
        el('a', { href: file, target: '_blank', id: 'graphical-abstract' }, el('img', { src: file, class: 'ga', width: 2656, height: 1062, alt: X('Graphical abstract of the paper', 'Graphical abstract do artigo') })),
        el('p', { class: 'paper-caption' }, el('strong', {}, 'Graphical abstract. '), X('In panel 2, “before” compares the five years before conversion with earlier years, and “after” compares the five years after conversion with the five years before it; gray values are not significant.',
            'No painel 2, “antes” compara os cinco anos antes da conversão com os anos anteriores, e “depois” compara os cinco anos depois da conversão com os cinco anos antes; valores em cinza não são significativos.')),
        el('div', { class: 'card-tools' }, el('a', { class: 'btn', href: file, download: `Graphical_abstract_${LANG.toUpperCase()}.png` }, T('Download PNG'))),
        el('h3', { id: 'highlights' }, 'Highlights'), el('ul', { class: 'highlights' }, ...HIGHLIGHTS[LANG].map((t) => el('li', {}, t))));
}

// Tables S1 to S4: title, table and note of the manuscript
async function tableSection(id) {
    const t = TABLES[id], url = `tables/${id}.csv`, button = (href, text) => el('a', { class: 'btn', href, download: '' }, text);
    const files = id === 'table-S1-lulc-classes' ? [] : [button(url, X('Download CSV', 'Baixar CSV')), ...(id === 'table-S3-before-after' ? [button(url.replace('.csv', '.xlsx'), X('Download Excel', 'Baixar Excel'))] : [])];
    return el('section', { class: 'section', id }, el('p', { class: 'table-title' }, el('strong', {}, LANG === 'pt' ? t.n.replace('Table', 'Tabela') : t.n), ' ', ...tag(id), L(t.title)),
        files.length ? await csvTable(url) : lulcTable(), ...(t.note ? [el('p', { class: 'table-note' }, L(t.note))] : []), ...(files.length ? [el('div', { class: 'card-tools' }, ...files)] : []));
}

async function csvTable(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    const [head, ...rows] = parseCSV((await r.text()).trim());
    const t = el('table', { class: 'data-table article-table' });
    t.append(el('thead', {}, el('tr', {}, ...head.map((h) => el('th', /^(Change|p-value)/.test(h) ? { class: 'wide' } : {}, h.replace('p-value', 'p\u2011value'))))),
        el('tbody', {}, ...rows.map((q) => el('tr', {}, ...q.map((c) => el('td', {}, c))))));
    return el('div', { class: 'table-container' }, t);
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
        ['Native vegetation', [
            ['Forest formations', 'Forest Formation (3), Mangrove (5), Floodable Forest (6), Wooded Sandbank Vegetation (49)'],
            ['Savanna formations', 'Savanna Formation (4), Flooded Savanna (7)'],
            ['Grassland', 'Grassland Formation (12), Hypersaline Tidal Flat (32), Herbaceous Sandbank Vegetation (50), Herbaceous and Shrub Formation (77)'],
            ['Wetland', 'Wetland (11), Salt Marsh (84)'],
        ]],
        ['Anthropogenic areas', [
            ['Agriculture', 'Soybean (39), Sugar Cane (20), Rice (40), Cotton (62), Other Temporary Crops (41), Coffee (46), Citrus (47), Palm Oil (35), Other Perennial Crops (48)'],
            ['Pasture', 'Pasture (15)'],
        ]],
    ];
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, el('th', {}, 'Aggregate category'), el('th', {}, 'Sub-category'), el('th', {}, 'MapBiomas class IDs'))));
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
