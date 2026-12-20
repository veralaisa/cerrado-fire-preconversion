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
      status: { en: 'unchanged', pt: 'sem alteração' },
      story: {
        en: ['The zero problem does not touch Figure 3: it reads calendar years, and every year from 1986 to 2025 is observed for every conversion group. The manuscript figure stands.',
             'The comments asked for context the figure lacks: how much of each vegetation type was converted, and what share burned. The panels below add that without changing Figure 3.'],
        pt: ['O problema do zero não atinge a Figura 3: ela lê anos de calendário, e cada ano de 1986 a 2025 é observado para todos os grupos de conversão. A figura do manuscrito permanece.',
             'Os comentários pediram um contexto que a figura não traz: quanto de cada fitofisionomia foi convertido e que proporção queimou. Os painéis abaixo acrescentam isso sem alterar a Figura 3.'],
      } },
    { n: 4, card: 'fig4', consolidated: true,
      title: { en: 'Figure 4 · Fire trajectories before and after conversion',
               pt: 'Figura 4 · Trajetórias de fogo antes e depois da conversão' },
      status: { en: 'corrected', pt: 'corrigida' },
      story: {
        en: ['This is the figure the correction changed most: relative years outside the 1985–2025 series no longer count as zero burned area, so the baseline is flat and the pre-conversion increase falls for both destinations.',
             'Figure S4 proposes a second change, still open: dividing the hectares burned on a conversion group by the hectares that group converted. The y axis then reads as the share of the transition footprint that burns per year, which is comparable across groups of very different size.'],
        pt: ['Esta é a figura que a correção mais mudou: anos relativos fora da série de 1985 a 2025 deixam de contar como zero de área queimada, a linha de base fica plana e o aumento antes da conversão cai para os dois destinos.',
             'A Figura S4 propõe uma segunda mudança, ainda em aberto: dividir os hectares queimados em um grupo de conversão pelos hectares que aquele grupo converteu. O eixo y passa a ser a proporção da área da transição que queima por ano, comparável entre grupos de tamanhos muito diferentes.'],
      } },
    { n: 5, card: 'fig5', consolidated: true,
      title: { en: 'Figure 5 · Fire trajectories by native vegetation type',
               pt: 'Figura 5 · Trajetórias de fogo por fitofisionomia' },
      status: { en: 'corrected', pt: 'corrigida' },
      story: {
        en: ['The same correction, panel by panel. It matters more here than in Figure 4, because the vegetation types do not share a baseline: the zeros deflated each panel by a different amount, so the comparison between types was partly an artefact.',
             'Figure S5 is the burned-fraction version. It is the one that answers the comment that absolute hectares on different scales make the types hard to compare: on a shared percentage axis they finally are.'],
        pt: ['A mesma correção, painel a painel. Aqui ela importa mais do que na Figura 4, porque as fitofisionomias não compartilham uma linha de base: os zeros afundaram cada painel em uma medida diferente, então a comparação entre tipos era em parte um artefato.',
             'A Figura S5 é a versão em fração queimada. É ela que responde ao comentário de que hectares absolutos em escalas diferentes dificultam comparar as fitofisionomias: em um eixo comum de porcentagem, finalmente dá.'],
      } },
    { n: 6, card: 'fig6', consolidated: true,
      title: { en: 'Figure 6 · Pre-conversion fire intensification',
               pt: 'Figura 6 · Intensificação do fogo antes da conversão' },
      status: { en: 'corrected', pt: 'corrigida' },
      story: {
        en: ['Figure 6 is the ratio between the two windows, so it inherits the correction twice over. The ordering of the vegetation types changes with it, which is the part that reaches the discussion in section 4.2.',
             'The significance mark changed too. The Welch test compared relative years, about 5 against 35, but consecutive relative years of the same groups are not independent observations. It is now a 95% confidence interval that resamples the conversion groups themselves, and an asterisk means that interval excludes zero.'],
        pt: ['A Figura 6 é a razão entre as duas janelas, então ela herda a correção duas vezes. A ordem entre as fitofisionomias muda junto, e é essa parte que chega na discussão da seção 4.2.',
             'A marca de significância também mudou. O teste de Welch comparava anos relativos, cerca de 5 contra 35, mas anos relativos consecutivos dos mesmos grupos não são observações independentes. Agora é um intervalo de confiança de 95% que reamostra os próprios grupos de conversão, e o asterisco quer dizer que esse intervalo exclui o zero.'],
      } },
    { n: 7, card: 'fig7', consolidated: true,
      title: { en: 'Figure 7 · Burned area by fire frequency class',
               pt: 'Figura 7 · Área queimada por classe de frequência de fogo' },
      status: { en: 'unchanged, with a complement', pt: 'sem alteração, com um complemento' },
      story: {
        en: ['Figure 7 counts fires over t = −40 to −1 and over t = +1 to +40. Those windows are the same length on paper but not in the data: a group that converted in 1990 has 5 observed years before and 35 after, and one that converted in 2020 has the opposite. Counting events over unequal windows makes the classes depend on when the group converted, so part of the post-conversion drop is just the shorter observed period.',
             'The export now carries the same count over the five years either side of conversion. Figure S7 uses it: same length, same number of chances to burn. The decline survives and becomes steady across classes instead of growing with them, and the chi-square falls from 542,000 to 33,000 for pasture.'],
        pt: ['A Figura 7 conta os fogos em t = −40 a −1 e em t = +1 a +40. Essas janelas têm o mesmo comprimento no papel, mas não nos dados: um grupo que converteu em 1990 tem 5 anos observados antes e 35 depois, e um que converteu em 2020 tem o contrário. Contar eventos em janelas desiguais faz as classes dependerem de quando o grupo converteu, então parte da queda depois da conversão é só o período observado mais curto.',
             'O export agora traz a mesma contagem nos cinco anos de cada lado da conversão. A Figura S7 usa isso: mesmo comprimento, mesmo número de chances de queimar. A queda se confirma e passa a ser constante entre as classes, em vez de crescer com elas, e o qui-quadrado cai de 542.000 para 33.000 na pastagem.'],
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
    tablesSec.append(el('div', { id: 'table1-summary-transitions-fire' },
        el('p', { class: 'fig-label' }, L({
            en: 'Table 2. Summary of native vegetation conversion to pasture and agriculture and associated fire metrics during the transition year (Year0) in the Cerrado (1985–2025).',
            pt: 'Tabela 2. Resumo estatístico das transições de uso da terra e das métricas de fogo (1986–2025)' })),
        table2()));
    for (const nb of owned) {
        for (const it of nb.items.filter((x) => x.type === 'table')) {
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

// Table 2 (summary of conversion and fire metrics), as given by the author
function table2() {
    const rows = [
        ['Total Converted Area (Mha)', '48.61', '5.19'],
        ['Mean Annual Transition (ha ± SD)', '1,246,392 ± 554,842', '132,984 ± 70,832'],
        ['Average Proportion Burned (%)*', '3.02%', '4.62%'],
        ['Burn Rate Trend (percentage per year)', '+0.013% per year', '-0.066% per year'],
        ['Conversion Rate Trend (Slope %)', '-3.38% per year', '-2.17% per year'],
    ];
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, el('th', {}, 'Metric'), el('th', {}, 'Native to Pasture'), el('th', {}, 'Native to Agriculture'))));
    const tb = el('tbody');
    rows.forEach((r) => tb.append(el('tr', {}, ...r.map((c) => el('td', {}, c)))));
    t.append(tb);
    return el('div', {},
        el('div', { class: 'table-container' }, t),
        el('p', { class: 'source' }, '* Burning proportion (%) refers to the percentage of the total area converted from native vegetation that experienced burning during the transition year (Year0).'));
}
