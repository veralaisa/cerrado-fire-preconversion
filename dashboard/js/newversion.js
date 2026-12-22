// New version: one section per figure of the manuscript. Each section tells
// what changed in that figure, shows the corrected version, then the
// complementary figures, then the interactive views of the same numbers.
// The figure count and the numbering of the manuscript are kept; everything
// added carries an S.

const REPO_N = 'https://github.com/veralaisa/cerrado-fire-preconversion';

const INTRO = {
    en: ['Checking the co-authors’ comments on the sample design turned up one real problem, and it is fixed. Nothing was renumbered: Figures 3, 4, 5, 6, 7 and 9 are still the figures of the manuscript, redrawn where the correction touched them, and everything added carries an S.',
         'Each section below takes one figure: what changed in it, the corrected version, the complementary figures proposed for the supplement, and the same numbers drawn in other ways so you can compare representations before choosing.'],
    pt: ['A verificação dos comentários dos coautores sobre o desenho amostral encontrou um problema real, e ele está corrigido. Nada foi renumerado: as Figuras 3, 4, 5, 6, 7 e 9 continuam sendo as figuras do manuscrito, redesenhadas onde a correção as alcançou, e tudo o que foi acrescentado leva um S.',
         'Cada seção abaixo pega uma figura: o que mudou nela, a versão corrigida, as figuras complementares propostas para o suplementar, e os mesmos números desenhados de outras maneiras, para você comparar as representações antes de escolher.'],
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
        en: ["The New version now counts every fire in every year (GEE script 45). The earlier versions counted, for each pixel, only the last fire before conversion and the first one after, and that created most of the rise seen just before conversion.",
             "What stands is the drop after conversion, strong for both destinations. A short peak remains 1 to 2 years before conversion, much smaller than in the article. Use “Unit” to read the curves in hectares or as % of the converted area, and “Fires counted” to go back to the previous calculation.",
             "The change from the baseline, year by year, is in Figure 6."],
        pt: ["A Nova versão agora conta todos os fogos em todos os anos (script 45 do GEE). As versões anteriores contavam, para cada pixel, só o último fogo antes da conversão e o primeiro depois, e isso criava a maior parte do aumento visto logo antes da conversão.",
             "O que se mantém é a queda depois da conversão, forte nos dois destinos. Resta um pico curto 1 a 2 anos antes da conversão, bem menor que o do artigo. Use “Unidade” para ler as curvas em hectares ou em % da área convertida, e “Fogos contados” para voltar ao cálculo anterior.",
             "A mudança em relação à linha de base, ano a ano, está na Figura 6."],
      } },
    { n: 5, card: 'fig5', consolidated: true,
      title: { en: 'Figure 5 · Fire trajectories by native vegetation type',
               pt: 'Figura 5 · Trajetórias de fogo por fitofisionomia' },
      status: { en: 'updated: every fire counted', pt: 'atualizada: todos os fogos contados' },
      story: {
        en: ["The vegetation types behave differently before conversion. Fire rises clearly in Forest, where it was rare; in Savanna and Grassland, which already burned often, it changes little or falls. After conversion it falls in all of them.",
             "In % of the converted area the types can be compared directly; in hectares, Savanna dominates because it is most of the converted area."],
        pt: ["As fitofisionomias se comportam de maneiras diferentes antes da conversão. O fogo aumenta claramente na Floresta, onde era raro; na Savana e no Campo, que já queimavam com frequência, muda pouco ou diminui. Depois da conversão ele cai em todas.",
             "Em % da área convertida dá para comparar as fitofisionomias diretamente; em hectares, a Savana domina porque é a maior parte da área convertida."],
      } },
    { n: 6, card: 'fig6', consolidated: true,
      title: { en: 'Figure 6 · Pre-conversion fire intensification',
               pt: 'Figura 6 · Intensificação do fogo antes da conversão' },
      status: { en: 'updated: same-year baseline', pt: 'atualizada: linha de base do mesmo ano' },
      story: {
        en: ["Fire before conversion is now compared with the same-year baseline: land of the same vegetation type and destination, still 6 to 15 years from conversion, in the same calendar years. The article compared with all years 6 or more before conversion, which gives extra weight to the high-fire years of 1985–1988.",
             "The first chart shows the change year by year: fire peaks 1 year before conversion to pasture (+10%) and 2 years before conversion to agriculture (+30%), then drops. The other charts split it by vegetation type. For all native vegetation, the 5 years before conversion burned 10% more than the baseline on land converted to agriculture; for pasture the change is small and not significant. Forest rises most; Grassland converted to pasture burned less. “Compare” has the other windows, including those of the article; “ns” means that the 95% interval includes zero."],
        pt: ["O fogo antes da conversão agora é comparado com a linha de base do mesmo ano: terra da mesma fitofisionomia e do mesmo destino, ainda a 6–15 anos da conversão, nos mesmos anos de calendário. O artigo comparava com todos os anos 6 ou mais antes da conversão, o que dá peso extra aos anos de muito fogo de 1985–1988.",
             "O primeiro gráfico mostra a mudança ano a ano: o fogo tem um pico 1 ano antes da conversão para pastagem (+10%) e 2 anos antes da conversão para agricultura (+30%), e depois cai. Os outros gráficos separam por fitofisionomia. Para toda a vegetação nativa, os 5 anos antes da conversão queimaram 10% mais que a linha de base na terra convertida para agricultura; para pastagem a mudança é pequena e não significativa. A Floresta é a que mais aumenta; o Campo convertido para pastagem queimou menos. “Comparar” traz as outras janelas, inclusive as do artigo; “ns” quer dizer que o intervalo de 95% inclui o zero."],
      } },
    { n: 7, card: 'fig7', consolidated: true,
      title: { en: 'Figure 7 · Burned area by fire frequency class',
               pt: 'Figura 7 · Área queimada por classe de frequência de fogo' },
      status: { en: 'unchanged, with a complement', pt: 'sem alteração, com um complemento' },
      story: {
        en: ['Figure 7 counts fires over t = −40 to −1 and over t = +1 to +40. Those windows are the same length on paper but not in the data: a group that converted in 1990 has 5 observed years before and 35 after, and one that converted in 2020 has the opposite. Counting events over unequal windows makes the classes depend on when the group converted, so part of the post-conversion drop is just the shorter observed period.',
             'The export now carries the same count over the five years either side of conversion. Figure S7 uses it: same length, same number of chances to burn. The decline survives: −49% to −63% across classes for pasture, and −72% to −85% for 1 to 3 fires for agriculture. In the article it grows with the class up to more than −80%, partly because the windows differ. Classes 4 and 5 cover very little land.', 'The chi-square treats every hectare as an independent observation, so it is significant for any difference. The suggestion for the supplement uses % of the converted area and a confidence interval instead.'],
        pt: ['A Figura 7 conta os fogos em t = −40 a −1 e em t = +1 a +40. Essas janelas têm o mesmo comprimento no papel, mas não nos dados: um grupo que converteu em 1990 tem 5 anos observados antes e 35 depois, e um que converteu em 2020 tem o contrário. Contar eventos em janelas desiguais faz as classes dependerem de quando o grupo converteu, então parte da queda depois da conversão é só o período observado mais curto.',
             'O export agora traz a mesma contagem nos cinco anos de cada lado da conversão. A Figura S7 usa isso: mesmo comprimento, mesmo número de chances de queimar. A queda se confirma: −49% a −63% entre as classes na pastagem, e −72% a −85% de 1 a 3 fogos na agricultura. No artigo ela cresce com a classe até passar de −80%, em parte porque as janelas são diferentes. As classes 4 e 5 têm muito pouca área.', 'O qui-quadrado trata cada hectare como uma observação independente, então é significativo para qualquer diferença. A sugestão para o suplemento usa % da área convertida e um intervalo de confiança.'],
      } },
    { n: 9, card: 'fig9', consolidated: true,
      title: { en: 'Figure 9 · Fire seasonality before and after conversion',
               pt: 'Figura 9 · Sazonalidade do fogo antes e depois da conversão' },
      status: { en: 'unchanged', pt: 'sem alteração' },
      story: {
        en: ['Seasonality is a share of each year’s burned area, computed within each conversion year, so it never passed through the relative-year matrix and the correction does not reach it. The figure of the manuscript stands.',
             'One comment suggested this section as the first candidate to move to the supplement if the paper runs long. That is an editorial call, not a methodological one; the views below are here to help make it.'],
        pt: ['A sazonalidade é uma participação na área queimada de cada ano, calculada dentro de cada ano de conversão, então ela nunca passou pela matriz de anos relativos e a correção não a alcança. A figura do manuscrito fica como está.',
             'Um comentário sugeriu esta seção como a primeira candidata a ir para o suplementar, se o artigo ficar longo. Essa é uma decisão editorial, não metodológica; as visualizações abaixo estão aqui para ajudar a tomá-la.'],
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
