// New version: one section per figure of the manuscript. Each section tells
// what changed in that figure, shows the corrected version, then the
// complementary figures, then the interactive views of the same numbers.
// The figure count and the numbering of the manuscript are kept; everything
// added carries an S.

const REPO_N = 'https://github.com/veralaisa/cerrado-fire-preconversion';

const INTRO = {
    en: ['Checking the co-authors’ comments on the sample design turned up one real problem, and it is fixed. Nothing was renumbered: Figures 3, 4, 5, 6, 7 and 9 are still the figures of the manuscript, redrawn where the correction touched them, and everything added carries an S.',
         'Each section below takes one figure: what changed in it, the corrected version, the complementary figures proposed for the supplement, and at most one or two other views where they add something.'],
    pt: ['A verificação dos comentários dos coautores sobre o desenho amostral encontrou um problema real, e ele está corrigido. Nada foi renumerado: as Figuras 3, 4, 5, 6, 7 e 9 continuam sendo as figuras do manuscrito, redesenhadas onde a correção as alcançou, e tudo o que foi acrescentado leva um S.',
         'Cada seção abaixo pega uma figura: o que mudou nela, a versão corrigida, as figuras complementares propostas para o suplementar, e no máximo uma ou duas outras visualizações, onde acrescentam algo.'],
};

// One entry per figure of the manuscript, in the order of the paper.
const FIGURES = [
    { n: 3, card: 'fig3',
      title: { en: 'Figure 3 · Annual conversion and burned area',
               pt: 'Figura 3 · Conversão anual e área queimada' },
      status: { en: 'same data, clearer layout', pt: 'mesmos dados, desenho mais claro' },
      story: {
        en: ['The zero problem does not touch Figure 3: it only uses the conversion year itself. The data are those of the manuscript; the titles, units and layout were revised.',
             'The comments asked for context the figure lacks: how much of each vegetation type was converted, and what share burned. The other chart types add that.'],
        pt: ['O problema do zero não atinge a Figura 3: ela usa só o próprio ano da conversão. Os dados são os do manuscrito; os títulos, as unidades e o desenho foram revisados.',
             'Os comentários pediram um contexto que a figura não traz: quanto de cada fitofisionomia foi convertido e que proporção queimou. Os outros tipos de gráfico acrescentam isso.'],
      } },
    { n: 4, card: 'fig4', consolidated: true,
      title: { en: 'Figure 4 · Fire trajectories before and after conversion',
               pt: 'Figura 4 · Trajetórias de fogo antes e depois da conversão' },
      status: { en: 'updated: every fire counted', pt: 'atualizada: todos os fogos contados' },
      story: {
        en: ["The curves count every fire in every year, in hectares or as % of the converted area.",
             "Fire rises before conversion, with a peak 1 year before for pasture (5.4% of the area burned, against about 4.9% ten to six years before) and 2 years before for agriculture (18.8% against about 14.5%). After conversion, fire drops strongly for both destinations. Use “Unit” to read the curves in hectares or as % of the converted area.",
             "The change from the baseline, year by year, is in Figure 6."],
        pt: ["As curvas contam todos os fogos em todos os anos, em hectares ou em % da área convertida.",
             "O fogo aumenta antes da conversão, com pico 1 ano antes na pastagem (5,4% da área queimada, contra cerca de 4,9% dez a seis anos antes) e 2 anos antes na agricultura (18,8% contra cerca de 14,5%). Depois da conversão, o fogo cai muito nos dois destinos. Use “Unidade” para ler as curvas em hectares ou em % da área convertida.",
             "A mudança em relação à linha de base, ano a ano, está na Figura 6."],
      } },
    { n: 5, card: 'fig5', consolidated: true,
      title: { en: 'Figure 5 · Fire trajectories by native vegetation type',
               pt: 'Figura 5 · Trajetórias de fogo por fitofisionomia' },
      status: { en: 'updated: every fire counted', pt: 'atualizada: todos os fogos contados' },
      story: {
        en: ["The vegetation types behave differently before conversion. Fire rises clearly in Forest, where it was rare, for both destinations. In Savanna, which already burned often, it rises before conversion to agriculture (peak 2 years before) but not before pasture. In Grassland and Wetlands it falls before conversion to pasture. After conversion, fire is lower than in the 5 years before in all types.",
             "In % of the converted area the types can be compared directly; in hectares, Savanna dominates because it is most of the converted area."],
        pt: ["As fitofisionomias se comportam de maneiras diferentes antes da conversão. O fogo aumenta claramente na Floresta, onde era raro, nos dois destinos. Na Savana, que já queimava com frequência, aumenta antes da conversão para agricultura (pico 2 anos antes), mas não antes da pastagem. No Campo e nas Áreas úmidas, diminui antes da conversão para pastagem. Depois da conversão, o fogo é menor que nos 5 anos antes em todas.",
             "Em % da área convertida dá para comparar as fitofisionomias diretamente; em hectares, a Savana domina porque é a maior parte da área convertida."],
      } },
    { n: 6, card: 'fig6', supplement: 'fig6s', consolidated: true,
      title: { en: 'Figure 6 · Pre-conversion fire intensification',
               pt: 'Figura 6 · Intensificação do fogo antes da conversão' },
      status: { en: 'updated: same-year baseline', pt: 'atualizada: linha de base do mesmo ano' },
      story: {
        en: ["Fire before conversion is now compared with the same-year baseline: land of the same vegetation type and destination, still 6 to 15 years from conversion, in the same calendar years. The article compared with all years 6 or more before conversion, which gives extra weight to the high-fire years of 1985–1988.",
             "The first chart shows the change year by year: fire peaks 1 year before conversion to pasture (+10%) and 2 years before conversion to agriculture (+30%), then drops. The supplementary Figures S3 and S4, below, split it by vegetation type. For all native vegetation, the 5 years before conversion burned 10% more than the baseline on land converted to agriculture; for pasture the change is small and not significant. In the last 3 years before conversion the increase is significant for both: 5% for pasture and 14% for agriculture. Forest rises most; Grassland and Wetlands converted to pasture burned less. “ns” means that the 95% interval includes zero."],
        pt: ["O fogo antes da conversão agora é comparado com a linha de base do mesmo ano: terra da mesma fitofisionomia e do mesmo destino, ainda a 6–15 anos da conversão, nos mesmos anos de calendário. O artigo comparava com todos os anos 6 ou mais antes da conversão, o que dá peso extra aos anos de muito fogo de 1985–1988.",
             "O primeiro gráfico mostra a mudança ano a ano: o fogo tem um pico 1 ano antes da conversão para pastagem (+10%) e 2 anos antes da conversão para agricultura (+30%), e depois cai. As Figuras S3 e S4, suplementares, logo abaixo, separam por fitofisionomia. Para toda a vegetação nativa, os 5 anos antes da conversão queimaram 10% mais que a linha de base na terra convertida para agricultura; para pastagem a mudança é pequena e não significativa. Nos últimos 3 anos antes da conversão o aumento é significativo nos dois: 5% para pastagem e 14% para agricultura. A Floresta é a que mais aumenta; Campo e Áreas úmidas convertidos para pastagem queimaram menos. “ns” quer dizer que o intervalo de 95% inclui o zero."],
      } },
    { n: 7, card: 'fig7', consolidated: true,
      title: { en: 'Figure 7 · Burned area by fire frequency class',
               pt: 'Figura 7 · Área queimada por classe de frequência de fogo' },
      status: { en: 'updated: windows of equal length', pt: 'atualizada: janelas de mesmo comprimento' },
      story: {
        en: ['The figure of the article counts fires over all observed years before and after conversion. Those periods differ: land converted in 1990 has 5 observed years before and 35 after, and land converted in 2020 has the opposite. The classes then depend on when the land was converted.',
             'Figure 7 now compares the 5 years before with the 5 years after conversion, as % of the converted area. Land that burned at least once falls from 17.0% to 8.2% for pasture and from 51.0% to 12.6% for agriculture. A confidence interval replaces the chi-square, which treats every hectare as an independent observation and is significant for any difference. The figure of the article stays as an option for the supplement.'],
        pt: ['A figura do artigo conta os fogos em todos os anos observados antes e depois da conversão. Esses períodos são diferentes: a terra convertida em 1990 tem 5 anos observados antes e 35 depois, e a convertida em 2020 tem o contrário. As classes passam a depender de quando a terra foi convertida.',
             'A Figura 7 agora compara os 5 anos antes com os 5 anos depois da conversão, em % da área convertida. A área que queimou pelo menos uma vez cai de 17,0% para 8,2% na pastagem e de 51,0% para 12,6% na agricultura. Um intervalo de confiança substitui o qui-quadrado, que trata cada hectare como uma observação independente e é significativo para qualquer diferença. A figura do artigo continua como opção para o suplemento.'],
      } },
    { n: 9, card: 'fig9', consolidated: true,
      title: { en: 'Figure 9 · Fire seasonality before and after conversion',
               pt: 'Figura 9 · Sazonalidade do fogo antes e depois da conversão' },
      status: { en: 'unchanged', pt: 'sem alteração' },
      story: {
        en: ['Seasonality is a share of each year’s burned area, computed within each conversion year, so it never passed through the relative-year matrix and the correction does not reach it. The figure of the manuscript stands.',
             'One comment suggested this section as the first candidate to move to the supplement if the paper runs long. That is an editorial call, not a methodological one.'],
        pt: ['A sazonalidade é uma participação na área queimada de cada ano, calculada dentro de cada ano de conversão, então ela nunca passou pela matriz de anos relativos e a correção não a alcança. A figura do manuscrito fica como está.',
             'Um comentário sugeriu esta seção como a primeira candidata a ir para o suplementar, se o artigo ficar longo. Essa é uma decisão editorial, não metodológica.'],
      } },
];

const LABELS = {
    corrected: { en: 'Corrected', pt: 'Corrigida' },
    complementary: { en: 'Complementary (supplement)', pt: 'Complementar (suplementar)' },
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
        sec.append(el('h2', {}, L(f.title), ' ', el('span', { class: 'fig-status' }, L(f.status))));
        L(f.story).forEach((t) => sec.append(html('p', t)));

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
        toc.push([`fig-${f.n}`, L(f.title)]);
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
