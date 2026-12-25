// Exploratory page: the data behind the paper figures (build/data/*.json, written
// by the analysis scripts) drawn in alternative ways with Plotly.

// ---------------------------------------------------------------- colors
// Only the paper's colors, taken from each notebook (they differ slightly between
// figures). Vegetation types have no color in the notebooks; the MapBiomas legend
// colors are used for them.
const TYPE_COLORS = { Forest: '#1f8d49', Savanna: '#7dc975', Grassland: '#d6bc74', Wetlands: '#519799' };
const PAPER_COLORS = {
    fig3:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figures 4-6
    fig4:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig5:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig6:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig6s: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 6
    fig7:  { native: '#446b3c', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 3
    fig3s: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 3
    fig4s: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 4
    fig9:  { native: '#446b3c', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 4
};
let C = PAPER_COLORS.fig4;
const TYPES = ['Forest', 'Savanna', 'Grassland', 'Wetlands'];
const TARGETS = ['pasture', 'agriculture'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- numbers
const fmt = (v, d = 0) => v == null || Number.isNaN(v) ? '–'
    : Number(v).toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const sum = (a) => a.reduce((s, v) => s + (v ?? 0), 0);
const cumsum = (a) => { let s = 0; return a.map((v) => (s += v ?? 0)); };
const valid = (a) => a.filter((v) => v != null && !Number.isNaN(v));
const mean = (a) => { const v = valid(a); return v.length ? sum(v) / v.length : null; };
const sd = (a) => {
    const v = valid(a); if (v.length < 2) return null;
    const m = mean(v); return Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / (v.length - 1));
};
// pandas rolling(w, center=True, min_periods=1).mean()
function roll(a, w) {
    if (!w || w <= 1) return a.slice();
    const before = Math.floor((w - 1) / 2), after = w - 1 - before;
    return a.map((_, i) => mean(a.slice(Math.max(0, i - before), i + after + 1)));
}
const colMeans = (rows) => rows[0].map((_, j) => mean(rows.map((r) => r[j])));
const colSds = (rows) => rows[0].map((_, j) => sd(rows.map((r) => r[j])));

// ---------------------------------------------------------------- plotly
const FONT = { family: 'Montserrat, Segoe UI, sans-serif', size: 12, color: '#2f3437' };
// axis titles in bold and readable, used by the Figure 3 axes
function axisTitle(t) { return { text: `<b>${t}</b>`, font: { size: 14, color: '#000' } }; }

function layout(extra = {}) {
    const base = {
        font: FONT, paper_bgcolor: '#fff', plot_bgcolor: '#fff',
        margin: { l: 95, r: 30, t: 30, b: 70 },
        hovermode: 'x unified',
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.18 },
        xaxis: { showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false },
        yaxis: { gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false,
                 separatethousands: true, exponentformat: 'none' },
        separators: ',.',
    };
    return { ...deepMerge(base, extra), separators: LANG === 'pt' ? ',.' : '.,' }; // numbers follow the page language
}
function deepMerge(a, b) {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) {
        out[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object'
            ? deepMerge(a[k], v) : v;
    }
    return out;
}
// Larger type in every figure: scales all the font sizes of a chart, its margins and its height.
const TYPE_SCALE = 1.25;
function larger(node, k = TYPE_SCALE, key = '') {
    if (typeof node === 'string') return node.replace(/font-size:([\d.]+)px/g, (_, v) => `font-size:${+(v * k).toFixed(1)}px`);
    if (Array.isArray(node)) return node.length && (typeof node[0] === 'object' || typeof node[0] === 'string') ? node.map((v) => larger(v, k)) : node;
    if (!node || typeof node !== 'object') return node;
    return Object.fromEntries(Object.entries(node).map(([q, v]) => [q, q === 'size' && /font$/i.test(key) ? v * k : larger(v, k, q)]));
}
function largerChart(traces, lay) {
    const L = larger(lay), m = lay.margin;
    L.margin = { ...m, l: m.l * 1.2, t: m.t * 1.2, b: m.b * 1.2 };
    if (L.height) L.height *= 1.08;
    return [traces.map((t) => ({ ...t, ...(t.textfont ? { textfont: larger(t.textfont, TYPE_SCALE, 'font') } : {}) })), L];
}
// Titles of figures, panels and axes in black
function blackTitles(lay) {
    const L = { ...lay }, black = (t, f) => (typeof t === 'object' && t ? { ...t, font: { ...f, ...t.font, color: '#000' } } : { text: t, font: { ...f, color: '#000' } });
    if (L.title) L.title = black(L.title);
    for (const k of Object.keys(L)) if (/^[xy]axis/.test(k) && L[k].title) { const { titlefont, ...ax } = L[k]; L[k] = { ...ax, title: black(ax.title, titlefont) }; }
    L.annotations = (L.annotations || []).map((q) => (/^<b[^>]*>(\(\w\)|Years|All native|Forest|Savanna|Grassland|Wetlands|Normalized|Change in|Sazonalidade|Mudança)/.test(q.text) ? { ...q, font: { ...q.font, color: '#000' } } : q));
    return L;
}
function draw(div, traces, lay, name) {
    [traces, lay] = largerChart(traces, blackTitles(lay));
    Plotly.react(div, traces, lay, {
        responsive: true, displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: { format: 'png', scale: 4, filename: name },
    });
}
// line with a shaded band (two traces)
function band(x, y, lo, hi, color, name, opts = {}) {
    const has = (a) => a.filter((_, i) => lo[i] != null && hi[i] != null), bx = has(x), bl = has(lo), bh = has(hi);
    return [
        { x: [...bx, ...bx.slice().reverse()], y: [...bh, ...bl.slice().reverse()], fill: 'toself',
          fillcolor: rgba(color, opts.alpha ?? 0.15), line: { width: 0 }, hoverinfo: 'skip',
          showlegend: false, type: 'scatter', xaxis: opts.xaxis, yaxis: opts.yaxis },
        { x, y, name, type: 'scatter', mode: 'lines', line: { color, width: opts.width ?? 3 },
          showlegend: opts.showlegend ?? true, xaxis: opts.xaxis, yaxis: opts.yaxis,
          hovertemplate: `${name}: %{y:${opts.hf ?? ',.0f'}}<extra></extra>` },
    ];
}

// ---------------------------------------------------------------- reading aids
// One line per view telling the reader what to look at (shown under the description).
const READ = {
    fig3s: {
        smallmult: T('Read down a column for one vegetation type: (a) how much was converted, (b) how much of it burned, (c) what fraction burned. Read across a row to compare types.'),
    },
};

// Replace the legend with the series name written at the end of each line.
// Only for charts made of plain lines/areas on one x axis; others keep their legend.
function directLabels(traces, lay) {
    if (lay.showlegend === false || lay.grid || lay.xaxis2 || lay.yaxis2 || lay.polar) return lay;
    // one label per name (pre/post pairs share a name): keep the trace that ends last
    const byName = new Map();
    for (const t of traces) if (t.name && t.showlegend !== false || (t.name && t.legendgroup && byName.has(t.name))) byName.set(t.name, t);
    const named = [...byName.values()];
    if (!named.length || named.length > 8) return lay;
    if (traces.some((t) => (t.type && t.type !== 'scatter') || (t.mode || '').includes('text') || (t.xaxis && t.xaxis !== 'x'))) return lay;
    const last = (t) => { for (let i = t.y.length - 1; i >= 0; i--) if (t.y[i] != null && !Number.isNaN(t.y[i])) return i; return -1; };
    // stacked areas: label at the middle of each band, at the last point
    const stackTop = {}, stackTot = {};
    for (const t of named) if (t.stackgroup) {
        const i = last(t); stackTot[t.stackgroup] = (stackTot[t.stackgroup] || 0) + (i >= 0 ? t.y[i] : 0);
    }
    const xmax = Math.max(...named.map((t) => { const i = last(t); return typeof t.x[i] === 'number' ? t.x[i] : -Infinity; }));
    const logY = lay.yaxis && lay.yaxis.type === 'log';
    const labs = named.map((t) => {
        const i = last(t); if (i < 0) return null;
        let y = t.y[i];
        if (t.stackgroup) {
            const below = stackTop[t.stackgroup] || 0; stackTop[t.stackgroup] = below + y;
            y = below + y / 2;
            const g = traces.find((u) => u.stackgroup === t.stackgroup && u.groupnorm);
            if (g && g.groupnorm === 'percent') y = y / stackTot[t.stackgroup] * 100;
        }
        const ends = typeof t.x[i] !== 'number' || t.x[i] >= xmax;
        const color = (t.line && t.line.color && t.line.color !== '#000') ? t.line.color : (t.fillcolor || (t.marker && t.marker.color) || '#2f3437');
        return { x: t.x[i], y, text: t.name, color, ends };
    }).filter(Boolean);
    if (!labs.length) return lay;
    // push labels apart so they do not overlap (in axis fraction)
    const f = (v) => (logY ? Math.log10(Math.max(v, 1e-9)) : v);
    const fi = (v) => (logY ? 10 ** v : v);
    const ys = labs.map((l) => f(l.y));
    const allY = valid(named.flatMap((t) => t.y)).map(f);
    const gap = ((Math.max(...allY, ...ys) - Math.min(...allY, ...ys)) || 1) * 0.06;
    const order = labs.map((_, i) => i).sort((a, b) => ys[a] - ys[b]);
    for (let k = 1; k < order.length; k++) {
        const a = order[k - 1], b = order[k];
        if (labs[a].ends === labs[b].ends && ys[b] - ys[a] < gap) ys[b] = ys[a] + gap;
    }
    const ann = labs.map((l, i) => ({ x: l.x, y: fi(ys[i]), xref: 'x', yref: 'y', text: `<b>${l.text}</b>`, showarrow: false,
        xanchor: l.ends ? 'left' : 'right', yanchor: l.ends ? 'middle' : 'bottom', xshift: l.ends ? 6 : -4, yshift: l.ends ? 0 : 6,
        font: { size: 12, color: l.color } }));
    const longest = Math.max(...labs.filter((l) => l.ends).map((l) => l.text.length), 0);
    for (const t of traces) t.showlegend = false;
    return { ...lay, showlegend: false, annotations: [...(lay.annotations || []), ...ann],
             margin: { ...(lay.margin || {}), r: Math.min(300, Math.max((lay.margin && lay.margin.r) || 30, longest * 8.2 + 24)) } };
}

// ---------------------------------------------------------------- how fire is counted, and the unit
// every fire: each pixel counts in every year it burned (GEE script 45; analysis/n2e_every_fire.py)
const X = (en, pt) => (LANG === 'pt' ? pt : en);
const unitCtrl = (when) => ({ key: 'unit', label: X('Unit', 'Unidade'), when,
    options: [['ha', X('Burned area (ha/year)', 'Área queimada (ha/ano)')], ['frac', X('% of converted area per year', '% da área convertida por ano')]] });
const UNIT = {
    ha: { un: 'ha/yr', d: 0, hf: ',.0f' },
    frac: { un: '%/yr', d: 1, hf: ',.1f' },
};
const sg = (v) => { const r = Math.round(v); return (r > 0 ? '+' : r < 0 ? '−' : '') + fmt(Math.abs(r)); };

// ---------------------------------------------------------------- cards
// proposal: the options chosen for the final figure; the card opens with them and its chart type is marked
// Statistical tests of each figure (analysis/n6_tests.py), shown below the chart when selected
let TESTS = {};
// Portuguese decimals, except inside “…” (sentences in English for the paper)
const decimals = (v) => (LANG === 'pt' ? v.split(/(“[^”]*”)/).map((p) => (p[0] === '“' ? p : p.replace(/(\d)\.(\d)/g, '$1,$2'))).join('') : v);
function testSummary(rows) {
    const say = (c) => decimals(X(c.en, c.pt));
    const tag = (m) => (m === null ? ['note', X('Note', 'Nota')] : m ? ['yes', X('Significant', 'Significativo')] : ['no', X('Not significant', 'Não significativo')]);
    return `<div class="test-summary"><h4>${X('What is significant?', 'O que é significativo?')}</h4><ul>`
        + rows.map((r) => { const [c, w] = tag(r.significant); return `<li><span class="${c}">${w}</span><span>${say(r)}</span></li>`; }).join('')
        + `</ul><p>${X('Significant: a change this large would be unlikely by chance (corrected p below 0.05). Not significant: the data do not allow us to say that there was a change; it does not prove that there was none.', 'Significativo: uma mudança desse tamanho seria improvável por acaso (p corrigido menor que 0,05). Não significativo: os dados não permitem afirmar que houve mudança; isso não prova que não houve.')}</p></div>`;
}
function testTables(tabs) {
    const say = (c) => { return decimals(typeof c === 'object' ? X(c.en, c.pt) : c); };
    return tabs.map((q) => `<h4>${say(q.title)}</h4><div class="table-wrap"><table><thead><tr>${q.head.map((h) => `<th>${say(h)}</th>`).join('')}</tr></thead><tbody>`
        + q.rows.map((r, i) => `<tr${q.significant[i] ? ' class="sig"' : ''}>${r.map((c) => `<td>${say(c)}</td>`).join('')}</tr>`).join('')
        + `</tbody></table></div>${q.note.en ? `<p>${say(q.note)}</p>` : ''}`).join('')
        + `<p>${X('Bold: p (Holm) below 0.05. Holm corrects p for the number of tests in the same table. Except for the trends, p comes from the same block bootstrap over conversion years as the confidence intervals; the smallest possible value is 0.0005.',
            'Negrito: p (Holm) menor que 0,05. Holm corrige o p pelo número de testes da mesma tabela. Exceto nas tendências, o p vem do mesmo bootstrap em blocos de anos de conversão dos intervalos de confiança; o menor valor possível é 0,0005.')}</p>`;
}
// Charts go into the paper, so they are always drawn in English, numbers included
function inEnglish(f) { const page = LANG; LANG = 'en'; try { return f(); } finally { LANG = page; } }
function figureTitle(c) {
    const h = el('h2', { lang: 'en' }, `${c.n}. ${c.title}`);
    return LANG === 'pt' ? [h, el('p', { class: 'title-pt' }, c.titlePt)] : [h];
}
function card({ id, title, controls = [], views, render, help, proposal }) {
    const cap = CAPTIONS[id];
    const sec = el('section', { class: 'section', id });
    if (title) sec.append(...figureTitle(cap)); // main figures take the title of their section
    const state = { view: Object.keys(views)[0], ...proposal };
    const bar = el('div', { class: 'controls' });
    if (Object.keys(views).length > 1) bar.append(select(T('Chart type'), Object.entries(views).map(([k, v]) => [k, v.label + (proposal && k === proposal.view ? X(' (proposal)', ' (proposta)') : '')]), state, 'view'));
    for (const c of controls) bar.append(select(c.label, c.options, state, c.key, c.when));
    if (TESTS[id]) bar.append(select(X('Statistical tests', 'Testes estatísticos'), [['summary', X('Summary', 'Resumo')], ['yes', X('Summary and tables', 'Resumo e tabelas')], ['no', X('Hide', 'Ocultar')]], state, 'tests'));
    state._bar = bar;
    const first = { ...state }, free = cap.free || [];
    const shown = (c) => !c.when || (typeof c.when === 'function' ? c.when(state) : c.when.includes(state.view));
    // the caption describes the proposed chart; other options get their own description
    const proposed = () => (free.includes('view') || state.view === first.view) && controls.every((c) => free.includes(c.key) || !shown(c) || state[c.key] === first[c.key]);
    const dl = el('button', { class: 'btn', type: 'button' }, T('Download PNG'));
    const helpBox = el('div', { class: 'base-help' }); // explains the options of a selector (baselines)
    const options = el('details', { class: 'options' }, el('summary', {}, X('Other options of the chart', 'Outras opções do gráfico')), bar, helpBox);
    const plot = el('div', { class: 'plot' });
    const caption = el('figcaption', { class: 'paper-caption', lang: 'en' });
    const copy = el('button', { class: 'btn', type: 'button' }, X('Copy caption', 'Copiar legenda'));
    const notes = el('div', { class: 'notes' });
    const testBox = el('div', { class: 'tests' });
    sec.append(el('div', { class: 'card-top' }, options, dl), plot, caption, notes, testBox);
    (document.getElementById('cards-' + id) || document.getElementById('cards')).append(sec);
    const imageOf = () => { const { image } = views[state.view]; return typeof image === 'function' ? image(state) : image; };
    const captionOf = () => (typeof cap.caption === 'function' ? cap.caption(state) : cap.caption);
    const update = () => {
        const v = views[state.view], own = proposed();
        if (TESTS[id]) testBox.innerHTML = state.tests === 'no' ? '' : testSummary(TESTS.summary[id]) + (state.tests === 'yes' ? testTables(TESTS[id]) : '');
        const h = help ? help(state) : '';
        helpBox.innerHTML = h; helpBox.style.display = h ? '' : 'none';
        const text = own ? '' : (typeof v.desc === 'function' ? v.desc(state) : v.desc);
        const guide = (v.read ? v.read(state) : (READ[id] || {})[state.view]) || '';
        caption.style.display = own ? '' : 'none';
        if (own) { caption.innerHTML = `<p><b>${cap.n}. ${cap.title}.</b> ${captionOf()}</p>`; caption.append(copy); }
        const note = (head, body) => (body ? `<p><b>${head}</b> ${body}</p>` : '');
        notes.innerHTML = (own ? '' : note(X('This option:', 'Esta opção:'), text))
            + note(X('What it shows:', 'O que mostra:'), own ? `${L(cap.shows)} ${guide}` : guide)
            + (own ? note(X('How it was calculated:', 'Como foi calculado:'), L(cap.how)) : '')
            + (own && cap.news ? note(X('New:', 'Novidade:'), L(cap.news)) : '');
        for (const node of bar.querySelectorAll('.control')) if (node._when) node.style.display = node._when(state) ? '' : 'none';
        for (const node of bar.querySelectorAll('[data-when]')) {
            node.style.display = node.dataset.when.split(',').includes(state.view) ? '' : 'none';
        }
        C = PAPER_COLORS[id];
        const src = imageOf();
        plot.classList.toggle('image', !!src);
        if (src) {
            Plotly.purge(plot); plot.innerHTML = '';
            plot.append(el('img', { src, alt: `${cap.n}. ${cap.title}`, style: 'max-width:100%;height:auto;display:block;margin:0 auto' }));
            return;
        }
        if (plot.querySelector(':scope > img')) plot.innerHTML = '';
        inEnglish(() => {
            const { traces, lay } = render(state);
            draw(plot, traces, v.legend ? lay : directLabels(traces, lay), `${id}-${state.view}`);
        });
    };
    bar.addEventListener('change', update);
    copy.addEventListener('click', async () => {
        await navigator.clipboard.writeText(`${cap.n}. ${cap.title}. ${captionOf()}`);
        copy.textContent = X('Copied', 'Copiada');
        setTimeout(() => { copy.textContent = X('Copy caption', 'Copiar legenda'); }, 1500);
    });
    dl.addEventListener('click', () => (imageOf() ? window.open(imageOf(), '_blank') : Plotly.downloadImage(plot, { format: 'png', scale: 4, filename: `${id}-${state.view}`,
        width: Math.max(plot.clientWidth, 900), height: plot.clientHeight })));
    update();
}
function select(label, options, state, key, when) {
    const s = el('select');
    for (const [v, t] of options) s.append(el('option', { value: v }, t));
    if (state[key] === undefined) state[key] = options[0][0];
    s.value = state[key];
    s.addEventListener('change', () => { state[key] = s.value; });
    const wrap = el('span', { class: 'control' }, el('label', {}, label), s);
    if (typeof when === 'function') wrap._when = when;
    else if (when) wrap.dataset.when = when.join(',');
    return wrap;
}

// ================================================================ Figure 3
// Always the paper layout: (a) annual converted area | (b) annual burned area.
function figure3(d) {
    const x = d.years;
    const METRICS = ['converted', 'burned'];
    const PANEL = {
        converted: { title: '(a) Native vegetation converted', y: 'Converted area (Mha)' },
        burned: { title: '(b) Area burned in the conversion year', y: 'Burned area (thousand ha)' },
    };
    const XTICKS = [1986, 1995, 2005, 2015, 2025];
    // panel (b): own scale, same scale as (a), or % of the area converted in the year
    const burnedCtrl = (first, when) => ({ key: 'burned', label: X('Panel (b)', 'Painel (b)'), when, options: [['own', X('Hectares, own scale', 'Hectares, escala própria')],
        ['same', X('Hectares, same scale as (a)', 'Hectares, mesma escala de (a)')], ['pct', X('% of the converted area', '% da área convertida')]].sort((a, b) => (b[0] === first) - (a[0] === first)) });
    const burnedNote = (s) => (s.burned === 'pct' ? X(' In (b), each bar is the % of the area converted in that year that burned in the same year; the colors show how much each class contributes to it.', ' Em (b), cada barra é a % da área convertida naquele ano que queimou no mesmo ano; as cores mostram quanto cada classe contribui.')
        : s.burned === 'same' ? X(' Both panels have the same scale.', ' Os dois painéis têm a mesma escala.') : X(' The two panels have different units.', ' Os dois painéis têm unidades diferentes.'));
    const trendNote = X(' Slopes: change per year from 1986 to 2025 (Sen), in % of the mean of the series or in percentage points (p.p.) of the area burned in each group; *: p < 0.05, Mann–Kendall test corrected for autocorrelation and for multiple tests (Holm).', ' Inclinações: mudança por ano de 1986 a 2025 (Sen), em % da média da série ou em pontos percentuais (p.p.) da área queimada em cada grupo; *: p < 0,05, teste de Mann–Kendall corrigido para autocorrelação e para vários testes (Holm).');
    const yearTotal = x.map((_, i) => sum(TARGETS.map((tg) => d.converted[tg][i])));
    // one trace in the unit of its panel; the hover keeps hectares
    const inUnit = (ha, m, s) => ({ y: ha.map((v, i) => (v == null ? null : m === 'converted' || s.burned === 'same' ? v / 1e6 : s.burned === 'pct' ? 100 * v / yearTotal[i] : v / 1e3)), customdata: ha });
    const views = {
        stackbar: { legend: true, label: '', desc: (s) => X(`(a) Area converted from native vegetation in each year. (b) Part of that area that burned in the same year. Values are stacked (agriculture at the bottom, pasture on top), so the top is the total.`, `(a) Área convertida de vegetação nativa em cada ano. (b) Parte dessa área que queimou no mesmo ano. Os valores são empilhados (agricultura embaixo, pastagem em cima), então o topo é o total.`) + burnedNote(s) },
    };
    const xAx = (dom, anchor, title = 'Conversion year') => ({ domain: dom, anchor, range: [1985.4, 2025.6], tickvals: XTICKS, tickangle: 0, title: axisTitle(title), tickfont: { size: 12 },
        showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false });
    const yAx = (anchor, title, extra = {}) => ({ anchor, title: axisTitle(title), tickfont: { size: 12 }, rangemode: 'tozero', gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside',
        zeroline: false, separatethousands: true, exponentformat: 'none', ...extra });

    // two panels side by side; build(metric, axes) returns the traces of one panel
    function twoPanels(s, build) {
        const t = [], L = { height: 500, hovermode: 'x unified', margin: { l: 75, r: 30, t: 100, b: 70 }, annotations: [], separators: '.,',
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: 1.14, yanchor: 'bottom', traceorder: 'reversed' } };
        METRICS.forEach((m, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.56, 1] : [0, 0.44];
            t.push(...build(m, i).map((tr) => ({ ...tr, xaxis: xa, yaxis: ya, showlegend: i === 0 && tr.showlegend !== false })));
            L[i ? 'xaxis2' : 'xaxis'] = xAx(dom, ya);
            L[i ? 'yaxis2' : 'yaxis'] = yAx(xa, i && s.burned === 'same' ? 'Burned area (Mha)' : i && s.burned === 'pct' ? 'Burned (% of converted area)' : PANEL[m].y, i && s.burned === 'same' ? { matches: 'y' } : {});
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.04, xanchor: 'center', yanchor: 'bottom', showarrow: false,
                                 font: { size: 14, color: '#000' }, text: `<b>${PANEL[m].title}</b>` });
        });
        return { traces: t, lay: layout(L) };
    }

    // Sen's slope of each series in the corner of its panel; * = Holm-corrected p < 0.05 (analysis/n6_tests.py)
    function slopes(r, s, q, rows, metric) {
        [0, 1].forEach((i) => {
            const share = i && s.burned === 'pct', un = share ? ' p.p.' : '%';
            const lines = rows.map(([lab, first]) => { const k = metric(first, i, share); return k == null ? null : `${lab} ${q.rows[k][q.rows[k].length - 3].split(' ')[0]}${un}${star(q.significant[k])}`; }).filter(Boolean);
            if (lines.length) r.lay.annotations.push({ xref: (i ? 'x2' : 'x') + ' domain', yref: (i ? 'y2' : 'y') + ' domain', x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'right', showarrow: false,
                bgcolor: 'rgba(255,255,255,0.85)', font: { size: 11.5, color: '#2f3437' }, text: `<b>Sen’s slope per year${share ? '<br>(% burned in each group)' : ''}</b><br>${lines.join('<br>')}` });
            const ya = r.lay[i ? 'yaxis2' : 'yaxis'], top = Math.max(...x.map((_, k) => sum(r.traces.filter((t) => t.yaxis === (i ? 'y2' : 'y')).map((t) => t.y[k] || 0))));
            r.lay[i ? 'yaxis2' : 'yaxis'] = { ...ya, ...(s.burned === 'same' ? {} : { range: [0, top * (!i ? 1.08 : rows.length > 2 ? 1.6 : 1.35)] }) };
        });
        return r;
    }
    // Supplement, fewer panels: the same two panels as Figure 3, stacked by native vegetation type
    function stackedTypes(s) {
        const r = twoPanels(s, (m) => TYPES.map((ty) => {
            const by = d[m + '_by_origin'];
            return { x, ...inUnit(x.map((_, i) => sum(TARGETS.map((tg) => by[tg][ty][i]))), m, s), name: ty, legendgroup: ty, type: 'bar', marker: { color: C[ty] }, hovertemplate: `${ty}: %{customdata:,.0f} ha<extra></extra>` };
        }));
        r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
        return slopes(r, s, TESTS.fig3s[1], TYPES.map((ty, k) => [ty, 2 * k]), (k, i, share) => (!i ? k : share ? k + 1 : null)); // no test for hectares burned by type
    }
    // Supplementary panel grid
    function smallMultiples(s) {
        const cols = ['All', ...TYPES];
        const nc = cols.length, gap = 0.04, sep = 0.075; // wider gap after "All native vegetation"
        const w = (1 - gap * (nc - 2) - sep) / nc;
        const colX = (ci) => (ci === 0 ? 0 : w + sep + (ci - 1) * (w + gap));
        const rowDom = [[0.64, 0.92], [0.28, 0.56], [0, 0.15]];
        const rowTitle = ['(a) Annual converted area (ha)', '(b) Annual burned area in the conversion year (ha)', '(c) Burned in the conversion year (% of converted)'];
        const get = (metric, tg, c) => (c === 'All' ? d[metric][tg] : d[metric + '_by_origin'][tg][c]);
        const t = [], L = { height: 720, hovermode: 'x unified', margin: { l: 70, r: 20, t: 70, b: 70 }, annotations: [], shapes: [],
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.08 } };
        const ax = (r, c) => r * nc + c + 1;
        cols.forEach((c, ci) => {
            const x0 = colX(ci), dom = [x0, x0 + w];
            const conv = TARGETS.map((tg) => get('converted', tg, c)), burn = TARGETS.map((tg) => get('burned', tg, c));
            const totC = sum(conv[0]) + sum(conv[1]), totB = sum(burn[0]) + sum(burn[1]);
            // rule after "All": one segment per header/row, broken where the row titles run across
            if (c === 'All') {
                const segs = [[0.975, 1.08], ...rowDom.map((yd, r) => [yd[0] - (r === 2 ? 0.05 : 0.01), yd[1] + 0.005])];
                const xr = dom[1] + sep * 0.55;
                segs.forEach(([y0, y1]) => L.shapes.push({ type: 'line', xref: 'paper', yref: 'paper', x0: xr, x1: xr, y0, y1,
                    line: { color: '#333', width: 1.4 } }));
            }
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 0.975, yanchor: 'bottom', showarrow: false,
                font: { size: 13, color: c === 'All' ? C.native : '#2f3437' },
                text: `<b>${c === 'All' ? 'All native vegetation' : c}</b><br><span style="font-size:11px;color:#666">${fmt(totC / 1e6, 1)} Mha ${X('converted', 'convertidos')}<br>${fmt(totB / 1e6, 2)} Mha ${X('burned', 'queimados')}</span>` });
            rowDom.forEach((yd, r) => {
                const k = ax(r, ci), sx = k > 1 ? k : '', xn = 'x' + sx, yn = 'y' + sx;
                L['xaxis' + sx] = { domain: dom, anchor: yn, showgrid: false, linecolor: '#5c625e', tickvals: [1986, 2005, 2025], range: [1985.5, 2025.5],
                                    showticklabels: r === 2, ticks: 'outside', ticklen: 3, tickfont: { size: 10 }, zeroline: false };
                L['yaxis' + sx] = { domain: yd, anchor: xn, gridcolor: '#d5dad6', linecolor: '#5c625e', rangemode: 'tozero', zeroline: false,
                    tickformat: r === 2 ? '' : '~s', tickfont: { size: 10 }, nticks: r === 2 ? 3 : 5, ticks: 'outside', ticklen: 3,
                    ...(s.yshare === 'shared' && ci > 0 ? { matches: 'y' + (ax(r, 0) > 1 ? ax(r, 0) : '') } : {}),
                    ...(r === 2 ? { ticksuffix: '%' } : {}) };
                if (r < 2) {
                    const metric = r === 0 ? 'converted' : 'burned';
                    for (const tg of ['agriculture', 'pasture']) {
                        t.push({ x, y: get(metric, tg, c), name: cap(tg), legendgroup: tg, showlegend: r === 0 && ci === 0, type: 'bar', marker: { color: C[tg] }, xaxis: xn, yaxis: yn,
                                 hovertemplate: `${c} · ${cap(tg)}: %{y:,.0f} ha<extra></extra>` });
                    }
                } else {
                    const rate = x.map((_, i) => { const cv = conv[0][i] + conv[1][i]; return cv ? (burn[0][i] + burn[1][i]) / cv * 100 : null; });
                    const mr = totC ? totB / totC * 100 : null;
                    t.push({ x, y: rate, type: 'bar', marker: { color: rgba(C.native, 0.75) }, xaxis: xn, yaxis: yn, showlegend: false,
                             hovertemplate: `${c}: %{y:.1f}%<extra></extra>` });
                    L.shapes.push({ type: 'line', xref: xn, yref: yn, x0: 1985.5, x1: 2025.5, y0: mr, y1: mr, line: { color: '#2f3437', width: 1, dash: 'dash' } });
                    L.annotations.push({ xref: xn + ' domain', yref: yn + ' domain', x: 1, y: 1.0, xanchor: 'right', yanchor: 'top', showarrow: false, bgcolor: 'rgba(255,255,255,0.8)',
                                         font: { size: 10, color: '#2f3437' }, text: `mean ${fmt(mr, 1)}%` });
                }
            });
        });
        rowDom.forEach((yd, r) => L.annotations.push({ xref: 'paper', yref: 'paper', x: -0.005, y: yd[1] + (r ? 0.035 : 0.012), xanchor: 'left', yanchor: 'bottom',
            showarrow: false, font: { size: 13 }, text: `<b>${rowTitle[r]}</b>` }));
        L.bargap = 0.15; L.barmode = 'stack';
        return { traces: t, lay: layout(L) };
    }

    card({
        id: 'fig3', views, controls: [burnedCtrl('pct')],
        render(s) {
            const hov = (name) => `${name}: %{customdata:,.0f} ha<extra></extra>`;
            const r = twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, ...inUnit(d[m][k], m, s), name: cap(k), type: 'bar', marker: { color: C[k] }, hovertemplate: hov(cap(k)) })));
            r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
            return r;
        },
    });
    card({
        id: 'fig3s', proposal: { view: 'types', burned: 'pct' }, title: X('Figure S1. Annual conversion and burned area by native vegetation type', 'Figura S1. Conversão anual e área queimada por fitofisionomia'),
        views: { types: { legend: true, label: X('Two panels, types stacked', 'Dois painéis, fitofisionomias empilhadas'), desc: (s) => X('(a) Area converted each year and (b) area burned in the conversion year, pasture and agriculture together, stacked by native vegetation type.',
                '(a) Área convertida em cada ano e (b) área queimada no ano da conversão, pastagem e agricultura juntas, empilhadas por fitofisionomia.') + burnedNote(s) + trendNote },
            smallmult: { legend: true, label: X('Panel by vegetation type', 'Painel por fitofisionomia'), desc: X('One column per native vegetation type, with all native vegetation first. (a) Area converted each year and (b) area burned in the conversion year, agriculture stacked under pasture; (c) % of the converted area that burned in the conversion year, with the 1986–2025 mean as a dashed line.',
            'Uma coluna por fitofisionomia, com toda a vegetação nativa primeiro. (a) Área convertida em cada ano e (b) área queimada no ano da conversão, agricultura embaixo e pastagem em cima; (c) % da área convertida que queimou no ano da conversão, com a média de 1986–2025 tracejada.') } },
        controls: [burnedCtrl('pct', ['types']), { key: 'yshare', label: T('Y scale'), when: ['smallmult'], options: [['free', T('Own scale per panel')], ['shared', T('Same scale along each row')]] }],
        render: (s) => (s.view === 'smallmult' ? smallMultiples(s) : stackedTypes(s)),
    });
}

// ---------------------------------------------------------------- Figure 7
// Smooth curve through the points without inventing peaks (monotone cubic interpolation)
function monotone(y, n = 40) {
    const h = y.slice(1).map((v, i) => v - y[i]), m = y.map((_, i) => (i === 0 ? 0 : i === y.length - 1 ? h[i - 1] : h[i - 1] * h[i] <= 0 ? 0 : 2 * h[i - 1] * h[i] / (h[i - 1] + h[i])));
    const X1 = [], Y1 = [];
    h.forEach((_, i) => { for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u;
        X1.push(i + 1 + u); Y1.push((2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * m[i + 1]); } });
    return [X1, Y1];
}
// Same four panels as the article (analysis/n3_frequency.py): (a, b) area by number of fires,
// (c, d) absolute change (bars) and relative change (line), in % of the converted area.
function figure7Share(d) {
    const x = [1, 2, 3, 4], ticks = ['1', '2', '3', '4+'], one = (v) => fmt(v, 1), cols = [[0, 0.42], [0.56, 0.98]], rows = [[0.58, 0.91], [0, 0.33]], all = d.classes.indexOf('1 or more');
    const t = [], L = { height: 880, hovermode: 'closest', bargap: 0.3, margin: { l: 75, r: 85, t: 20, b: 105 }, annotations: [], separators: '.,',
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.1, font: { size: 12 } },
        shapes: [{ type: 'line', xref: 'paper', yref: 'paper', x0: 0.495, x1: 0.495, y0: 0, y1: 1, line: { color: '#bcc4be', width: 1.5 } },
                 { type: 'line', xref: 'paper', yref: 'paper', x0: 0, x1: 1, y0: 0.475, y1: 0.475, line: { color: '#bcc4be', width: 1.5 } }] };
    const axis = { linecolor: '#333', ticks: 'outside', zeroline: false };
    const xAxis = (dom, anchor) => ({ ...axis, domain: dom, anchor, range: [0.5, 4.5], tickvals: x, ticktext: ticks, showgrid: false, title: '<b>Fire frequency class</b>' });
    const title = (c, r, letter, text) => L.annotations.push({ xref: 'paper', yref: 'paper', x: (cols[c][0] + cols[c][1]) / 2, y: rows[r][1] + 0.015, xanchor: 'center', yanchor: 'bottom', showarrow: false,
        font: { size: 13, color: '#000' }, text: `<b>(${letter})</b> ${text}` });
    TARGETS.forEach((tg, c) => {
        const q = d[tg], top = Math.max(...q.before.slice(0, 4)) * 1.25, a = c ? 2 : 1, xa = c ? 'x2' : 'x', ya = c ? 'y2' : 'y';
        // (a, b) curves: the line joins the measured values (dots)
        for (const [k, name, color, alpha, show] of [['before', '5 years before conversion (native)', C.native, 0.25, !c], ['after', `5 years after conversion (${tg})`, C[tg], 0.4, true]]) {
            const y = q[k].slice(0, 4), [cx, cy] = monotone(y);
            t.push({ x: [1, ...cx, 4], y: [0, ...cy, 0], type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(color, alpha), line: { color, width: 2.5 }, name, legendgroup: name, showlegend: show, hoverinfo: 'skip', xaxis: xa, yaxis: ya });
            t.push({ x, y, type: 'scatter', mode: 'markers+text', marker: { color, size: 7 }, text: k === 'before' ? y.map((v, j) => `<b>${one(v)} → ${one(q.after[j])}</b>`) : [], textposition: 'top right', textfont: { size: 11.5, color: '#2f3437' },
                cliponaxis: false, legendgroup: name, showlegend: false, hovertemplate: `${name}<br>%{x} fires: %{y:.2f}%<extra></extra>`, xaxis: xa, yaxis: ya });
        }
        L[c ? 'xaxis2' : 'xaxis'] = xAxis(cols[c], ya);
        L[c ? 'yaxis2' : 'yaxis'] = { ...axis, domain: rows[0], anchor: xa, range: [0, top], gridcolor: '#d5dad6', griddash: 'dash', title: '<b>Converted area (%)</b>' };
        title(c, 0, 'ab'[c], `Before and after conversion to ${tg}<br><span style="font-size:11px;color:#555">${X('Burned at least once in 5 years', 'Queimou pelo menos uma vez em 5 anos')}: ${one(q.before[all])}% ${X('before', 'antes')}, ${one(q.after[all])}% ${X('after', 'depois')}</span>`);
        // (c, d) absolute change on the left axis, relative change on the right axis
        const diff = x.map((_, k) => q.after[k] - q.before[k]), rel = q.change.slice(0, 4), xb = 'x' + (a + 2), yb = 'y' + (a + 2), yr = 'y' + (a + 4);
        t.push({ type: 'bar', x, y: diff, name: `Absolute change (${tg})`, marker: { color: rgba(C[tg], 0.8) }, xaxis: xb, yaxis: yb, hovertemplate: '%{x} fires: %{y:.2f} p.p.<extra></extra>' });
        t.push({ type: 'scatter', mode: 'lines+markers', x, y: rel, name: 'Relative change (95% CI)', legendgroup: 'rel', showlegend: !c, line: { color: '#000', width: 1.6 }, marker: { color: '#000', size: 8 }, xaxis: xb, yaxis: yr,
            error_y: { type: 'data', symmetric: false, array: rel.map((v, k) => q.hi[k] - v), arrayminus: rel.map((v, k) => v - q.lo[k]), color: '#000', thickness: 1.1, width: 4 },
            customdata: rel.map((v, k) => `${sg(v)}% [${sg(q.lo[k])}, ${sg(q.hi[k])}]`), hovertemplate: '%{x} fires: %{customdata}<extra></extra>' });
        rel.forEach((v, k) => L.annotations.push({ xref: xb, yref: yr, x: k + 1, y: q.hi[k], yanchor: 'bottom', yshift: 2, showarrow: false, font: { size: 12, color: '#000' }, text: `<b>${sg(v)}%</b>` }));
        L['xaxis' + (a + 2)] = xAxis(cols[c], yb);
        L['yaxis' + (a + 2)] = { ...axis, domain: rows[1], anchor: xb, range: [Math.min(...diff) * 1.08, 0], showgrid: false, title: '<b>Absolute change (p.p.)</b>' };
        L['yaxis' + (a + 4)] = { ...axis, overlaying: yb, side: 'right', anchor: xb, range: [-100, 0], ticksuffix: '%', showgrid: false, title: c ? { text: '<b>Relative change (%)</b>', standoff: 4 } : '' };
        title(c, 1, 'cd'[c], `Absolute and relative change: conversion to ${tg}`);
    });
    return { traces: t, lay: layout(L) };
}

// Two panels, conversion to pasture | to agriculture; build(tg, i) returns the traces of one panel
function twoTargets(build, { height = 520, xaxis = {}, yaxis = {}, yTitle = '', b = 110, dom = [[0, 0.46], [0.54, 1]], ...rest } = {}) {
    const t = [], L = { height, margin: { l: 80, r: 20, t: 60, b }, annotations: [], shapes: [], separators: '.,', legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } }, ...rest };
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y';
        t.push(...build(tg, i).map((q) => ({ ...q, xaxis: xa, yaxis: ya })));
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom[i], anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: 'outside', tickangle: 0, ...xaxis };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, rangemode: 'tozero', title: i ? '' : `<b>${yTitle}</b>`, ...yaxis };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[i][0] + dom[i][1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 14, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    return { t, L };
}
// Figure S3, option: % of the converted area burned per year, the rates behind Figure S3
function burnedPerYear(dS, s) {
    const rows = ['All', ...TYPES], names = ['All native<br>vegetation', ...TYPES];
    const r = twoTargets((tg, i) => [[baseName(s), rgba(C.native, 0.35), (v) => dS[tg].types.pre[v].frac[0], !i], ['5 years before', C.native, (v) => dS[tg].types.pre[v].frac[1], !i], [`5 years after (${tg})`, C[tg], (v) => dS[tg].types.post[v].frac[1], true]]
        .map(([name, color, f, show]) => { const y = rows.map((v) => f(v));
            return { type: 'bar', name, showlegend: show, marker: { color }, x: names, y, text: y.map((v) => fmt(v, 1)), textposition: 'outside', constraintext: 'none', textangle: 0, cliponaxis: false, textfont: { size: 10 }, hovertemplate: `${name}: %{y:.1f}% ${X('of the area per year', 'da área por ano')}<extra></extra>` }; }),
        { barmode: 'group', bargap: 0.22, hovermode: 'closest', yTitle: 'Burned area (% of converted area per year)', xaxis: { ticks: '', tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } } });
    return { traces: r.t, lay: layout(r.L) };
}

function figure7(dShare) {
    const once = dShare.classes.indexOf('1 or more'), drop = (tg) => { const q = dShare[tg]; return `${fmt(-q.change[once])}% [${fmt(-q.hi[once])}, ${fmt(-q.lo[once])}]`; };
    card({
        id: 'fig7',
        views: {
        share: { legend: true, label: '',
                 desc: X('(a, b) Share of the converted area by number of fires in the 5 years before and in the 5 years after conversion; the dots are the measured values (labels: before → after) and the curve only joins them. (c, d) Bars: change in percentage points (left axis, own scale in each panel). Line: change in % of the value before conversion (right axis), with its 95% confidence interval (block bootstrap over conversion years). The area burned at least once fell by ' + `${drop('pasture')} for pasture and ${drop('agriculture')} for agriculture.`,
                     '(a, b) Parte da área convertida por número de fogos nos 5 anos antes e nos 5 anos depois da conversão; os pontos são os valores medidos (rótulos: antes → depois) e a curva só os une. (c, d) Barras: mudança em pontos percentuais (eixo da esquerda, escala própria em cada painel). Linha: mudança em % do valor de antes da conversão (eixo da direita), com seu intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). A área que queimou pelo menos uma vez caiu ' + `${drop('pasture')} na pastagem e ${drop('agriculture')} na agricultura.`),
                 read: () => X('Above, the distance between the two curves is the area that stopped burning that often. Below, the lower the line, the larger the relative drop.', 'Em cima, a distância entre as duas curvas é a área que deixou de queimar com aquela frequência. Embaixo, quanto mais baixa a linha, maior a queda relativa.') },
        },
        render: () => figure7Share(dShare),
    });
}

// ================================================================ Figures 4 and 5
// Shared helpers: one trajectory (pre and post) for a destination and vegetation type.
// Optional smoothing of the trajectories: centred moving average, done apart before and after
// conversion. The conversion year (t = 0) is never averaged, so the drop does not leak into the years before.
const smoothCtrl = (when) => ({ key: 'smooth', label: X('Smoothing', 'Suavização'), when,
    options: [['1', X('None', 'Sem suavização')], ['3', X('3-year moving average', 'Média móvel de 3 anos')], ['5', X('5-year moving average', 'Média móvel de 5 anos')]] });
function smoothed(r, w) {
    if (!(w > 1)) return r;
    const before = (a) => [...roll(a.slice(0, -1), w), a[a.length - 1]], after = (a) => [a[0], ...roll(a.slice(1), w)];
    const keep = (a, f) => f(a).map((v, i) => (a[i] == null ? null : v)); // no interval where there was none
    return { ...r, pre: before(r.pre), preLo: keep(r.preLo, before), preHi: keep(r.preHi, before), post: after(r.post), postLo: keep(r.postLo, after), postHi: keep(r.postHi, after) };
}
const smoothNote = (s) => (+s.smooth > 1 ? X(` Curve and band smoothed with a ${s.smooth}-year centred moving average, apart before and after conversion; this lowers the peaks, so take the values from the curve without smoothing.`,
    ` Curva e faixa suavizadas com média móvel centrada de ${s.smooth} anos, separada antes e depois da conversão; isso abaixa os picos, então leia os valores na curva sem suavização.`) : '');
// Years shown in Figures 4 and 5: near conversion most conversion years are observed (25 or more of 40 at 15 years)
const spanCtrl = (when) => ({ key: 'span', label: X('Years shown', 'Anos mostrados'), when, options: [['15', X('15 years before to 15 after', '15 anos antes a 15 depois')], ['40', X('All years', 'Todos os anos')]] });
function within(r, n) {
    const pre = r.tPre.map((t) => t >= -n), post = r.tPost.map((t) => t <= n), q = {};
    for (const k of ['tPre', 'pre', 'preLo', 'preHi']) q[k] = r[k].filter((_, i) => pre[i]);
    for (const k of ['tPost', 'post', 'postLo', 'postHi']) q[k] = r[k].filter((_, i) => post[i]);
    return q;
}
const spanNote = (s) => (s.span === '15' ? X(' Shown from 15 years before to 15 years after, where at least 25 of the 40 conversion years are observed.', ' Mostra de 15 anos antes a 15 anos depois, onde pelo menos 25 dos 40 anos de conversão são observados.') : '');
const spanTicks = [-15, -10, -5, 0, 5, 10, 15];
const EVERY_R = 40; // half-width of the axis when every fire is counted
function trajectoryTools(d, hf = ',.0f') {
    const R = EVERY_R;
    const TR = d.trajectories;
    function series(target, veg) {
        const r = TR[target][veg];
        // 95% CI, no smoothing; t = 0 (last pre point) is drawn once in the bars
        return { tPre: r.t_pre, pre: r.pre_m, preLo: r.pre_lo, preHi: r.pre_hi, tPost: r.t_post, post: r.post_m, postLo: r.post_lo, postHi: r.post_hi };
    }
    // mean and 95% CI band of one panel
    function bands(r, post, postName, axes, showlegend) {
        const o = { alpha: 0.12, width: 3, xaxis: axes.x, yaxis: axes.y, hf };
        return [
            ...band(r.tPre, r.pre, r.preLo, r.preHi, C.native, T('Native vegetation (pre-conversion)'), { ...o, showlegend }),
            ...band(r.tPost, r.post, r.postLo, r.postHi, post, postName, { ...o, showlegend }),
        ];
    }
    // paper decorations of one panel: shaded windows, t = 0 (dashed), t = −5 (dotted)
    function decor(xa, ya, post) {
        const yd = ya + ' domain';
        return [
            { type: 'rect', xref: xa, yref: yd, x0: -R, x1: 0, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.06), line: { width: 0 }, layer: 'below' },
            { type: 'rect', xref: xa, yref: yd, x0: 0, x1: R, y0: 0, y1: 1, fillcolor: rgba(post, 0.06), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: yd, x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#000', width: 1.5, dash: 'dash' } },
            { type: 'line', xref: xa, yref: yd, x0: -5, x1: -5, y0: 0, y1: 1, line: { color: '#000', width: 1.1, dash: 'dot' } },
        ];
    }
    function windowLabels(xa, ya, post, postText) {
        const yd = ya + ' domain';
        return [
            { xref: xa, yref: yd, x: -R / 2, y: 0.97, text: `<b>${T('Pre-conversion')}</b>`, showarrow: false, bgcolor: 'rgba(255,255,255,0.75)', font: { size: 11, color: C.native } },
            { xref: xa, yref: yd, x: R / 2, y: 0.97, text: `<b>${postText}</b>`, showarrow: false, font: { size: 11, color: post } },
        ];
    }
    return { series, bands, decor, windowLabels, ticks: [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40], fewTicks: [-40, -20, 0, 20, 40] };
}
// the two units of Figures 4 and 5
function trajectorySources(dE) {
    const set = { ha: trajectoryTools(dE.ha), frac: trajectoryTools(dE.frac, ',.1f') };
    return (s) => set[s.unit];
}

// ---------------------------------------------------------------- Figure 4
// Figure 6, change per year: fire against the same-year baseline (analysis/n2g_same_year.py)
const baseCtrl = (when) => ({ when, key: 'base', label: X('Baseline', 'Linha de base'), options: [['did', X('Same areas, corrected for the calendar year', 'Mesmas áreas, corrigidas pelo ano do calendário')], ['same', X('Same calendar year', 'Mesmo ano do calendário')], ['own', X('Same areas, all years up to 6 years before conversion', 'Mesmas áreas, todos os anos até 6 anos antes da conversão')]] });
const baseName = (s) => ({ own: 'Baseline (all years, t ≤ −6)', did: 'Baseline (same areas, year-corrected)' }[s.base] || 'Baseline (same calendar year)');
// what each baseline is, shown below the selector; the selected one is highlighted
const BASES = [
    ['did', X('Same areas, corrected for the calendar year', 'Mesmas áreas, corrigidas pelo ano do calendário'),
        X('The area is compared with its own past, and the past is adjusted to the fire of each year.', 'A área é comparada com o próprio passado, e esse passado é ajustado ao fogo de cada ano.'),
        X('1) Past: mean burned area per year of the areas converted in 2010, from 1985 to 2004. 2) Adjustment: if in 2008 fire was 20% above the same past in areas converted only in 2014–2023, the baseline of 2008 also rises 20%.', '1) Passado: média queimada por ano, de 1985 a 2004, nas áreas convertidas em 2010. 2) Ajuste: se em 2008 o fogo ficou 20% acima desse mesmo passado nas áreas convertidas só em 2014–2023, a linha de base de 2008 também sobe 20%.'),
        X('Removes the effect of years with much or little fire and the fixed differences between areas (difference in differences). Conversions from 1991 on.', 'Desconta os anos com muito ou pouco fogo e as diferenças fixas entre as áreas (método diferença em diferenças). Conversões a partir de 1991.')],
    ['same', X('Same calendar year', 'Mesmo ano do calendário'),
        X('The area is compared with other areas of the same vegetation type and the same new use, still 6 to 15 years from conversion.', 'A área é comparada com outras áreas da mesma fitofisionomia e do mesmo novo uso, ainda a 6–15 anos da conversão.'),
        X('the fire of 2008 in areas converted in 2010 is compared with the fire of 2008 in areas converted in 2014–2023.', 'o fogo de 2008 nas áreas convertidas em 2010 é comparado com o fogo de 2008 nas áreas convertidas em 2014–2023.'),
        X('Removes the effect of years with much or little fire, but not the differences between areas.', 'Desconta os anos com muito ou pouco fogo, mas não as diferenças entre as áreas.')],
    ['own', X('Same areas, all years up to 6 years before conversion', 'Mesmas áreas, todos os anos até 6 anos antes da conversão'),
        X('The area is compared only with its own past, without adjustment.', 'A área é comparada só com o próprio passado, sem ajuste.'),
        X('for areas converted in 2010, the baseline is the mean burned area per year from 1985 to 2004.', 'para as áreas convertidas em 2010, a linha de base é a média queimada por ano de 1985 a 2004.'),
        X('Does not remove the differences between years: if fire decreased in the whole Cerrado, that also appears as a decrease here. Conversions from 1991 on.', 'Não desconta as diferenças entre anos: se o fogo diminuiu em todo o Cerrado, isso também aparece aqui como queda. Conversões a partir de 1991.')],
];
const baseHelp = (s) => `<p><b>${X('What is the baseline?', 'O que é a linha de base?')}</b> ${X('It is the fire expected in the area if conversion were not close. The change (%) is the fire observed compared with it. There are three ways to calculate it:', 'É o fogo esperado na área se a conversão não estivesse próxima. A mudança (%) compara o fogo observado com ela. Há três formas de calcular:')}</p><ul>`
    + BASES.map(([k, name, what, example, removes]) => `<li${k === s.base ? ' class="on"' : ''}><b>${name}</b>${k === s.base ? ` <em>${X('selected', 'selecionada')}</em>` : ''}<br>${what} <b>${X('Example:', 'Exemplo:')}</b> ${example} ${removes}</li>`).join('') + '</ul>';
function baselineBars(dS, did) {
    const t = [];
    const L = { height: 540, hovermode: 'closest', barmode: 'overlay', bargap: 0.15, annotations: [], shapes: [], separators: '.,',
        margin: { l: 75, r: 20, t: 60, b: 130 }, font: { family: FONT.family, size: 14, color: '#2f3437' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    const label = (r) => `${r.from}`.replace('-', '−');
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', yd = ya + ' domain', dom = i ? [0.54, 1] : [0, 0.46];
        const P = (a) => dS[tg].periods.find((r) => r.from === a);
        for (const g of [
            { name: 'Baseline period', color: rgba(C.native, 0.35), keep: (r) => r.to < -5, show: !i },
            { name: '5 years before', color: C.native, keep: (r) => r.from >= -5 && r.to < 0, show: !i },
            { name: `From t = 0 (${tg})`, color: C[tg], keep: (r) => r.from >= 0, show: true }]) {
            const R = dS[tg].years.filter(g.keep);
            t.push({ type: 'bar', name: g.name, legendgroup: g.name, showlegend: g.show, xaxis: xa, yaxis: ya, marker: { color: g.color },
                x: R.map((r) => r.from), y: R.map((r) => r.change),
                error_y: { type: 'data', symmetric: false, array: R.map((r) => r.hi - r.change), arrayminus: R.map((r) => r.change - r.lo), color: '#333', thickness: 1, width: 2 },
                customdata: R.map((r) => [label(r), r.burned, r.expected, `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]`]),
                hovertemplate: `t = %{customdata[0]}<br>${X('Burned', 'Queimado')}: %{customdata[1]:.2f}%/yr<br>${X('Baseline', 'Linha de base')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
        }
        L.shapes.push({ type: 'rect', xref: xa, yref: yd, x0: -5.5, x1: -0.5, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.09), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: ya, x0: -10.6, x1: 10.6, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } });
        for (const [x, r, what, color, w] of [[-3, P(-5), '5 yr before', C.native, 'pre'], [5, P(1), '5 yr after', '#2f3437', 'post']]) {
            L.annotations.push({ xref: xa, yref: yd, x, y: 0.985, yanchor: 'top', showarrow: false, font: { size: 12, color },
                text: `${what}<br><b style="font-size:15px">${sg(r.change)}%${sigBase(did, i, 'All', w, r)}</b><br><span style="font-size:11px">[${sg(r.lo)}, ${sg(r.hi)}]</span>` });
        }
        const pk = dS[tg].years.filter((r) => r.from >= -5 && r.from < 0).reduce((a, r) => (r.change > a.change ? r : a)); // largest increase before conversion
        if (pk.lo > 0) L.annotations.push({ xref: xa, yref: ya, x: pk.from, y: pk.hi, yanchor: 'bottom', yshift: 1, showarrow: false, font: { size: 13, color: C.native }, text: `<b>${sg(pk.change)}%</b>` });
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: 'outside', tickangle: 0,
            range: [-10.6, 10.6], tickvals: [-10, -5, 0, 5, 10], ticktext: ['−10', '−5', '0', '5', '10'] };
        // same range in both panels, so one axis title is enough
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, range: [-90, 80], dtick: 20,
            title: i ? '' : '<b>Change from the baseline (%)</b>' };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -38, showarrow: false, font: { size: 14 }, text: '<b>Years relative to conversion (t = 0)</b>' });
    return { traces: t, lay: layout(L) };
}

function figure4(dE) {
    const source = trajectorySources(dE);
    const edgeNote = (s) => (s.span === '40' ? X(' Lighter bars: relative years observed for fewer than 10 conversion years.', ' Barras mais claras: anos relativos observados em menos de 10 anos de conversão.') : '');
    const fitNote = (s) => (s.fit === 'yes' ? X(' Bracket: linear slope of the percentage of the converted area burned per year from t = −5 to t = −1, in percentage points (p.p.) per year, with 95% confidence interval in brackets (block bootstrap over conversion years). The test uses the conversions of 1995–2015, whatever the unit of the bars. *: p < 0.05 (Holm).', ' Colchete: inclinação linear da porcentagem da área convertida queimada por ano, de t = −5 a t = −1, em pontos percentuais (p.p.) por ano, com intervalo de confiança de 95% entre colchetes (bootstrap em blocos de anos de conversão). O teste usa as conversões de 1995–2015, qualquer que seja a unidade das barras. *: p < 0,05 (Holm).') : '');
    // The ends of the record rest on very few conversion years (checked against data/v3)
    const edgeRead = (s) => (s.span === '40' ? X(' The ends of the record are not a trend: t = −40 comes only from the areas converted in 2025 and t = +39 only from those converted in 1986. In pasture, the high bars from t = −40 to −37 come from the conversions of 2022–2025 observed in 1985–1988, years with much fire in the areas of all conversion years; the rise at t = +38 and +39 appears only in hectares, because the areas converted in 1986 and 1987 are the largest.', ' As pontas da série não são uma tendência: t = −40 vem só das áreas convertidas em 2025, e t = +39 só das convertidas em 1986. Na pastagem, as barras altas de t = −40 a −37 vêm das conversões de 2022–2025 observadas em 1985–1988, anos com muito fogo nas áreas de todos os anos de conversão; a subida em t = +38 e +39 só aparece em hectares, porque as áreas convertidas em 1986 e 1987 são as maiores.') : '');
    const views = {
        bars: { legend: true, label: T('Bars per year'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean burned area in each year relative to conversion; the bar at t = 0 is the conversion year.', '(A) conversão para pastagem, (B) conversão para agricultura. Área queimada média em cada ano relativo à conversão; a barra em t = 0 é o ano da conversão.') + spanNote(s) + edgeNote(s) + fitNote(s),
            read: (s) => X('Compare the green bars (before) with the colored ones (conversion year and after). Fire peaks 1 year before conversion to pasture and 2 years before conversion to agriculture.', 'Compare as barras verdes (antes) com as coloridas (ano da conversão e depois). O fogo tem o pico 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura.') + edgeRead(s) },
        band: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Line: mean burned area in each year relative to conversion; band: 95% confidence interval (where at least 10 conversion years are observed). Dashed line: conversion (t = 0); dotted line: t = −5.', '(A) conversão para pastagem, (B) conversão para agricultura. Linha: área queimada média em cada ano relativo à conversão; faixa: intervalo de confiança de 95% (onde há pelo menos 10 anos de conversão observados). Linha tracejada: conversão (t = 0); pontilhada: t = −5.') + smoothNote(s) + spanNote(s) + fitNote(s),
            read: () => X('Left of the dashed line = before conversion, right = after. Look for the peak 1 to 2 years before conversion and the drop from t = 0 onwards.', 'À esquerda da linha tracejada = antes da conversão; à direita = depois. Procure o pico 1 a 2 anos antes da conversão e a queda a partir de t = 0.') },
    };
    card({
        id: 'fig4s', title: X('Figure S2. Variability of the burned percentage among conversion years, by year relative to conversion', 'Figura S2. Variabilidade da porcentagem queimada entre anos de conversão, por ano relativo à conversão'),
        views: Object.fromEntries([['boxes', '', X('All years relative to conversion', 'Todos os anos relativos à conversão')], ['boxes15', '-15', X('15 years before to 15 years after', 'De 15 anos antes a 15 anos depois')]].map(([k, file, label]) => [k, {
            image: (s) => `figures/fE4-boxes${file}${s.yscale === 'same' ? '-same-scale' : ''}.png`, label,
            desc: X('Variability among conversion years in the percentage of the converted area that burned in each year relative to conversion (t), for native vegetation converted to (a) pasture and (b) agriculture in the Cerrado. For the areas converted in each year from 1986 to 2025, the area burned in each calendar year from 1985 to 2025 was divided by the total converted area, and calendar years were expressed relative to the conversion year. Each box summarizes the conversion years observed at t, and each conversion year contributes one value, regardless of its area. Boxes show the median and interquartile range (IQR); whiskers extend to the most extreme values within 1.5 × IQR; dots are values beyond the whiskers. The solid line is the area-weighted percentage (total burned area divided by total converted area of the conversion years observed at t). Green: before conversion; yellow and purple: conversion year and years after conversion. Dashed line: conversion (t = 0); dotted line: t = −5.',
                'Variabilidade, entre os anos de conversão, da porcentagem da área convertida que queimou em cada ano relativo à conversão (t), para vegetação nativa convertida em (a) pastagem e (b) agricultura no Cerrado. Para as áreas convertidas em cada ano de 1986 a 2025, a área queimada em cada ano do calendário de 1985 a 2025 foi dividida pela área convertida total, e os anos do calendário foram expressos em relação ao ano da conversão. Cada caixa resume os anos de conversão observados em t, e cada ano de conversão entra com um valor, qualquer que seja sua área. As caixas mostram a mediana e o intervalo interquartil (IIQ); as hastes vão até os valores mais extremos dentro de 1,5 × IIQ; os pontos são valores além das hastes. A linha contínua é a porcentagem ponderada pela área (soma da área queimada dividida pela soma da área convertida dos anos de conversão observados em t). Verde: antes da conversão; amarelo e roxo: ano da conversão e anos depois dela. Linha tracejada: conversão (t = 0); pontilhada: t = −5.')
                + (file ? X(' Only relative years from t = −15 to t = +15 are shown, each observed for at least 25 of the 40 conversion years.', ' São mostrados só os anos relativos de t = −15 a t = +15, cada um observado em pelo menos 25 dos 40 anos de conversão.')
                    : X(' The number of conversion years decreases with distance from conversion, from 40 at t = 0 to one at t = −40 (converted in 2025) and at t = +39 (converted in 1986).', ' O número de anos de conversão diminui com a distância da conversão, de 40 em t = 0 a um em t = −40 (convertidas em 2025) e em t = +39 (convertidas em 1986).')) }])),
        controls: [{ key: 'yscale', label: T('Y scale'), options: [['same', X('Same scale in (a) and (b)', 'Mesma escala em (a) e (b)')], ['own', X('Own scale in (a) and (b)', 'Escala própria em (a) e (b)')]] }],
        render() {},
    });
    card({
        id: 'fig4',
        views,
        proposal: { view: 'bars', unit: 'ha', span: '40' },
        controls: [
            unitCtrl(['band', 'bars']),
            { key: 'fit', label: X('Test on the chart', 'Teste no gráfico'), when: ['band', 'bars'], options: [['no', X('Hide', 'Ocultar')], ['yes', X('Slope in the 5 years before conversion', 'Inclinação nos 5 anos antes da conversão')]] },
            spanCtrl(['band', 'bars']),
            smoothCtrl(['band']),
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (A) and (B)')], ['same', T('Same scale in (A) and (B)')]], when: ['band', 'bars'] },
        ],
        render(s) {
            const t = [];
            const view = s.view, isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, ticks } = source(s);
            const near = s.span === '15', xr = near ? [-15.6, 15.6] : [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const L = { height: 540, hovermode: 'x unified', margin: { l: 100, r: 30, t: 60, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (view === 'band') {
                    t.push(...bands(within(smoothed(series(tg, 'All'), +s.smooth), +s.span), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, true));
                } else {
                    const r = within(series(tg, 'All'), +s.span);
                    r.tPre = r.tPre.slice(0, -1); r.pre = r.pre.slice(0, -1); // t = 0 belongs to the bars after conversion
                    const hovertemplate = `%{y:${hf}}`;
                    const seen = (x) => (x < 0 ? 41 + x : 40 - x); // conversion years observed at t
                    for (const [xs, ys, name, color, show] of [[r.tPre, r.pre, T('Native vegetation (pre-conversion)'), C.native, i === 0], [r.tPost, r.post, `${T(cap(tg))} (${T('post-conversion')})`, post, true]]) {
                        for (const few of [false, true]) {
                            const at = xs.map((x, k) => k).filter((k) => (seen(xs[k]) < 10) === few);
                            if (at.length) t.push({ x: at.map((k) => xs[k]), y: at.map((k) => ys[k]), customdata: at.map((k) => seen(xs[k])), hovertemplate: `${hovertemplate} (%{customdata} ${X('conversion years', 'anos de conversão')})`, type: 'bar', name, legendgroup: name, showlegend: show && !few, marker: { color, opacity: few ? 0.4 : 1 }, xaxis: xa, yaxis: ya });
                        }
                    }
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: xr, tickvals: near ? spanTicks : ticks.filter((v) => Math.abs(v) !== 5), tickangle: 0,
                    title: { text: `<b>${'Years relative to conversion (t = 0)'}</b>`, font: { size: 12.5 } }, showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', title: i ? '' : { text: `<b>${yTitle}</b>`, font: { size: 13 } }, gridcolor: '#d5dad6',
                    linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(s.yscale === 'same' && i ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, `${T('Post-conversion')}<br>(${T(cap(tg))})`).map((a) => ({ ...a, x: near ? a.x * 0.4 : a.x })),
                    { xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.04, yanchor: 'bottom', showarrow: false, font: { size: 14 },
                      text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
            });
            if (s.fit === 'yes') {
                const q = TESTS.fig4[0], dec = decimals;
                const top = TARGETS.map((_, i) => Math.max(...t.filter((tr) => tr.xaxis === (i ? 'x2' : 'x')).flatMap((tr) => tr.y.filter((v) => v != null))));
                TARGETS.forEach((_, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', m = (s.yscale === 'same' ? Math.max(...top) : top[i]), row = q.rows[i], p = row[row.length - 1], y = m * 1.1;
                    const [e, ...ci] = row[1].split(' ');
                    L[i ? 'yaxis2' : 'yaxis'].range = [0, m * 1.75];
                    L.shapes.push({ type: 'path', xref: xa, yref: ya, path: `M -5.4 ${y - m * 0.03} L -5.4 ${y} L -0.6 ${y} L -0.6 ${y - m * 0.03}`, line: { color: '#000', width: 1.4 } });
                    L.annotations.push({ xref: xa, yref: ya, x: -3, y, yanchor: 'bottom', xanchor: 'right', xshift: near ? 30 : 4, align: 'right', bgcolor: '#f3f5f3', borderpad: 1, showarrow: false, font: { size: 12, color: '#000' },
                        text: dec(`<b>${e} p.p. ${X('per year', 'por ano')}${star(q.significant[i])}</b><br><span style="font-size:11px">${ci.join(' ')}<br>p ${p.startsWith('<') ? p : '= ' + p}</span>`) });
                });
            }
            if (view === 'bars') { L.bargap = 0.15; L.barmode = 'overlay'; }
            // de-duplicate legend: native vegetation once
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- Figure 5
function figure5(dE, bases, dB) {
    const ownNote = (s) => (s.ylim === 'auto' ? X(' Each panel has its own scale, so compare the shape of the curves, not their height.', ' Cada painel tem sua escala: compare a forma das curvas, não a altura.') : '');
    const source = trajectorySources(dE);
    const views = {
        small: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('Top row: conversion to pasture; bottom row: conversion to agriculture; one column per native vegetation type (a–h). Line: mean of each year; band: 95% confidence interval (where at least 10 conversion years are observed).', 'Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura; uma coluna por fitofisionomia (a–h). Linha: média de cada ano; faixa: intervalo de confiança de 95% (onde há pelo menos 10 anos de conversão observados).') + ownNote(s) + smoothNote(s) + spanNote(s),
            read: (s) => X('Compare the years just before the dashed line with the earlier ones. Fire rises before conversion in Forest (a, e) and, 2 years before, in Savanna to agriculture (f); after conversion it falls in every panel.', 'Compare os anos logo antes da linha tracejada com os anteriores. O fogo sobe antes da conversão na Floresta (a, e) e, 2 anos antes, na Savana para agricultura (f); depois da conversão ele cai em todos os painéis.') },
        bars: { legend: true, label: T('Bars per year'),
            desc: (s) => X('Same panels (a–h) with one bar per year relative to conversion; the bar at t = 0 is the conversion year.', 'Mesmos painéis (a–h) com uma barra por ano relativo à conversão; a barra em t = 0 é o ano da conversão.') + ownNote(s) + spanNote(s),
            read: () => X('Compare the last green bars before t = 0 with the earlier ones: they rise in Forest (a, e) and in Savanna to agriculture (f).', 'Compare as últimas barras verdes antes de t = 0 com as anteriores: elas sobem na Floresta (a, e) e na Savana para agricultura (f).') },
        direct: { legend: true, label: X('5 years before × 5 years after, without baseline', '5 anos antes × 5 anos depois, sem linha de base'),
            desc: () => X('(A) conversion to pasture, (B) conversion to agriculture. Mean percentage of the converted area that burned per year in the 5 years before and in the 5 years after conversion, for each native vegetation type. Each panel has its own scale. Only conversions of 1990–2020, observed in all of these years, so both sides have the same areas. Lines on the bars: 95% confidence interval.', '(A) conversão para pastagem, (B) conversão para agricultura. Porcentagem média da área convertida que queimou por ano nos 5 anos antes e nos 5 anos depois da conversão, em cada fitofisionomia. Cada painel tem sua escala. Só conversões de 1990–2020, observadas em todos esses anos, então os dois lados têm as mesmas áreas. Traços nas barras: intervalo de confiança de 95%.') + starNote(),
            read: () => X('Green = 5 years before, yellow or purple = 5 years after. The number above each pair is the change from before to after. This option shows the drop after conversion; the increase before it is in the bars per year and in Figure 6.', 'Verde = 5 anos antes; amarelo ou roxo = 5 anos depois. O número acima de cada par é a mudança de antes para depois. Esta opção mostra a queda depois da conversão; o aumento antes dela está nas barras por ano e na Figura 6.') },
        means: { legend: true, label: X('Baseline, 5 years before and 5 years after', 'Linha de base, 5 anos antes e 5 anos depois'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean per year for each native vegetation type: baseline, 5 years before and 5 years after conversion. Each panel has its own scale.', '(A) conversão para pastagem, (B) conversão para agricultura. Média por ano de cada fitofisionomia: linha de base, 5 anos antes e 5 anos depois da conversão. Cada painel tem sua escala.'),
            read: () => X('Dark green above light green = more fire before conversion than in the baseline. Confidence intervals of the change are in Figure 6.', 'Verde-escuro acima do verde-claro = mais fogo antes da conversão que na linha de base. Os intervalos de confiança da mudança estão na Figura 6.') },
        together: { legend: true, label: X('All types in the same panel', 'Fitofisionomias no mesmo painel'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. One line per native vegetation type, from 15 years before to 15 years after conversion.', '(A) conversão para pastagem, (B) conversão para agricultura. Uma linha por fitofisionomia, de 15 anos antes a 15 anos depois da conversão.') + smoothNote(s),
            read: () => X('Use % of the converted area to compare the types: Forest burns least far from conversion and rises just before it.', 'Use % da área convertida para comparar as fitofisionomias: a Floresta é a que menos queima longe da conversão e sobe logo antes dela.') },
        periods: { image: 'figures/fE5p-boxes-by-period.png', label: X('By period of conversion, % of converted area', 'Por período de conversão, % da área convertida'),
            desc: X('Same measure, with the conversions split into five periods of 8 years, so each curve follows nearly the same areas from start to end. Rows: all native vegetation and Forest, to pasture and to agriculture. Each point needs at least 4 conversion years.', 'Mesma medida, com as conversões divididas em cinco períodos de 8 anos, então cada curva acompanha quase as mesmas áreas do começo ao fim. Linhas: toda a vegetação nativa e Floresta, para pastagem e para agricultura. Cada ponto exige pelo menos 4 anos de conversão.'),
            read: () => X('The peak just before conversion in Forest (two lower rows) appears in every period; for all native vegetation it is smaller and not present in all of them.', 'O pico logo antes da conversão na Floresta (duas linhas de baixo) aparece em todos os períodos; para toda a vegetação nativa ele é menor e não aparece em todos.') },
    };
    // two panels (pasture | agriculture) used by the views "means" and "together"
    function pairOf(s, build, xaxis, xTitle) {
        const t = [], isF = s.unit === 'frac';
        const L = { height: 540, margin: { l: 90, r: 20, t: 60, b: 110 }, annotations: [], shapes: [], separators: '.,', legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
        TARGETS.forEach((tg, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445];
            t.push(...build(tg, i).map((q) => ({ ...q, xaxis: xa, yaxis: ya })));
            L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: 'outside', tickangle: 0, title: xTitle ? `<b>${xTitle}</b>` : '', ...xaxis };
            L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none',
                title: i ? '' : `<b>${isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)')}</b>`, ...(s.ylim === 'same' && i ? { matches: 'y' } : {}) };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 14, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
            if (xTitle) L.shapes.push({ type: 'line', xref: xa, yref: ya + ' domain', x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#000', width: 1.5, dash: 'dash' } },
                { type: 'line', xref: xa, yref: ya + ' domain', x0: -5, x1: -5, y0: 0, y1: 1, line: { color: '#000', width: 1.1, dash: 'dot' } });
        });
        return { t, L };
    }
    function means(s) {
        const k = s.unit, d = k === 'frac' ? 1 : 0, dS = bases[s.base || 'did'];
        const r = pairOf(s, (tg, i) => [
            [baseName(s), rgba(C.native, 0.35), (ty) => dS[tg].types.pre[ty][k][0], !i],
            ['5 years before', C.native, (ty) => dS[tg].types.pre[ty][k][1], !i],
            [`5 years after (${tg})`, C[tg], (ty) => dS[tg].types.post[ty][k][1], true],
        ].map(([name, color, f, show]) => ({ type: 'bar', name, showlegend: show, marker: { color }, x: TYPES, y: TYPES.map(f), text: TYPES.map((ty) => (k === 'ha' ? `${fmt(f(ty) / 1000, 1)}k` : fmt(f(ty), d))), textposition: 'outside', constraintext: 'none', textangle: 0,
            textfont: { size: 9 }, cliponaxis: false, hovertemplate: `%{x}, ${name}: %{y:${k === 'frac' ? '.1f' : ',.0f'}} ${UNIT[k].un}<extra></extra>` })), {}, '');
        return { traces: r.t, lay: layout({ ...r.L, barmode: 'group', bargap: 0.2, hovermode: 'closest' }) };
    }
    function together(s) {
        const { series } = source(s), { hf } = UNIT[s.unit];
        const r = pairOf(s, (tg, i) => TYPES.map((ty) => {
            const q = smoothed(series(tg, ty), +s.smooth);
            return { type: 'scatter', mode: 'lines', name: ty, legendgroup: ty, showlegend: !i, line: { color: C[ty], width: 3 }, x: [...q.tPre, ...q.tPost.slice(1)], y: [...q.pre, ...q.post.slice(1)], hovertemplate: `${ty}: %{y:${hf}}<extra></extra>` };
        }), { range: [-15.5, 15.5], tickvals: [-15, -10, -5, 0, 5, 10, 15] }, 'Years relative to conversion (t = 0)');
        return { traces: r.t, lay: layout({ ...r.L, hovermode: 'x unified' }) };
    }
    card({
        id: 'fig5',
        views,
        proposal: { view: 'bars', unit: 'frac', smooth: '1', ylim: 'auto', span: '15' },
        help: (s) => (s.view === 'means' ? baseHelp(s) : ''),
        controls: [
            unitCtrl(['small', 'bars', 'means', 'together']),
            baseCtrl(['means']),
            spanCtrl(['small', 'bars']),
            smoothCtrl(['small', 'together']),
            { key: 'ylim', label: T('Y scale'), options: [['auto', T('Own scale per panel')], ['same', T('Same scale')]], when: ['small', 'bars', 'means', 'together'] },
        ],
        render(s) {
            if (s.view === 'means') return means(s);
            if (s.view === 'direct') return directTypes(dB, TYPES);
            if (s.view === 'together') return together(s);
            const t = [], isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, fewTicks } = source(s);
            const near = s.span === '15', xr = near ? [-15.6, 15.6] : [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
            const rowDom = [[0.58, 1], [0, 0.42]];
            const L = { height: 760, hovermode: 'x unified', margin: { l: 95, r: 20, t: 50, b: 115 }, annotations: [], shapes: [],
                  legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.14 }, bargap: 0.12, barmode: 'overlay' };
            TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                const r = within(smoothed(series(tg, ty), s.view === 'small' ? +s.smooth : 1), +s.span), postName = `${T(cap(tg))} (${T('post-conversion')})`;
                if (s.view === 'small') t.push(...bands(r, post, postName, { x: xa, y: ya }, ci === 0));
                else t.push({ x: r.tPre.slice(0, -1), y: r.pre.slice(0, -1), type: 'bar', name: T('Native vegetation (pre-conversion)'), marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: ci === 0, hovertemplate: `%{y:${hf}}` },
                    { x: r.tPost, y: r.post, type: 'bar', name: postName, marker: { color: post }, xaxis: xa, yaxis: ya, showlegend: ci === 0, hovertemplate: `%{y:${hf}}` });
                L['xaxis' + sx] = { domain: dom, anchor: ya, range: xr, tickvals: near ? [-15, -5, 5, 15] : fewTicks, 
                    showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false,
                    separatethousands: true, exponentformat: 'none', title: ci ? '' : { text: `<b>To ${tg}</b><br>${yTitle}`, font: { size: 12 } },
                    rangemode: 'tozero', ...(s.ylim === 'same' && k > 1 ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, T('Post')).map((a) => ({ ...a, x: near ? a.x * 0.4 : a.x, text: a.text.replace(T('Pre-conversion'), T('Pre')), font: { ...a.font, size: 10 } })),
                    { xref: xa + ' domain', yref: ya + ' domain', x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13 },
                      text: `<b>(${'abcdefgh'[k - 1]})</b> ${ty}` });
            }));
            L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -34, showarrow: false, font: { size: 13, color: '#000' }, text: `<b>${'Years relative to conversion (t = 0)'}</b>` });
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figure 6
function figure6(bases, dB, dV, dG) {
    const EVENT = X('5 years before and 5 after, all native vegetation only', '5 anos antes e 5 depois, só toda a vegetação nativa');
    const TYPED = X('5 years before and 5 after, with vegetation types (event study)', '5 anos antes e 5 depois, com fitofisionomias (estudo de evento)');
    const evDesc = X('Change (%) in burned area in each year relative to conversion (t = −5 to +5), compared with the reference (mean of t = −5 and −4). Points: event-study estimates; vertical lines: 95% confidence interval; numbers: increases before conversion whose interval does not include zero (with vegetation types, only the largest of each panel). Black lines: segmented regression, fitted without the conversion year (grey point). Conversions of 1990–2012, observed in all 11 years.', 'Mudança (%) na área queimada em cada ano relativo à conversão (t = −5 a +5), em comparação com a referência (média de t = −5 e −4). Pontos: estimativas do estudo de evento; traços verticais: intervalo de confiança de 95%; números: aumentos antes da conversão cujo intervalo não inclui o zero (com fitofisionomias, só o maior de cada painel). Linhas pretas: regressão segmentada, ajustada sem o ano da conversão (ponto cinza). Conversões de 1990–2012, observadas em todos os 11 anos.');
    const EV = (tg, n) => dV[tg][n], yr = (tg, n, t) => EV(tg, n).years.find((r) => r.t === t);
    const e1 = (r, d = 0) => { const f = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmt(Math.abs(v), d); return `${f(r.change)}% [${f(r.lo)}, ${f(r.hi)}]`; };
    const caveat = X('Part of the fire at t = −1 may be the clearing itself, if the map detects the conversion one year late.', 'Parte do fogo em t = −1 pode ser do próprio desmatamento, se o mapa detectar a conversão um ano depois.');
    const evRead = () => X(`Before conversion, burned area rises ${e1(EV('pasture', 'All').before, 1)} per year in areas converted to pasture and ${e1(EV('agriculture', 'All').before, 1)} per year in areas converted to agriculture. The largest increases are ${e1(yr('pasture', 'All', -1))} at t = −1 (pasture) and ${e1(yr('agriculture', 'All', -2))} at t = −2 (agriculture). After conversion, fire falls well below the reference. ${caveat}`,
        `Antes da conversão, a área queimada sobe ${e1(EV('pasture', 'All').before, 1)} por ano nas áreas convertidas para pastagem e ${e1(EV('agriculture', 'All').before, 1)} por ano nas convertidas para agricultura. Os maiores aumentos são ${e1(yr('pasture', 'All', -1))} em t = −1 (pastagem) e ${e1(yr('agriculture', 'All', -2))} em t = −2 (agricultura). Depois da conversão, o fogo cai bem abaixo da referência. ${caveat}`);
    const evReadTypes = () => X(`For all native vegetation, fire peaks at ${e1(yr('pasture', 'All', -1))} 1 year before pasture and ${e1(yr('agriculture', 'All', -2))} 2 years before agriculture. Forest has the strongest increase: ${e1(yr('pasture', 'Forest', -1))} before pasture and ${e1(yr('agriculture', 'Forest', -1))} before agriculture, at t = −1. Savanna increases only before agriculture (${e1(yr('agriculture', 'Savanna', -2))} at t = −2). Grassland does not increase. Compare the shape of the curves, not their height. ${caveat}`,
        `Em toda a vegetação nativa, o pico é de ${e1(yr('pasture', 'All', -1))} 1 ano antes da pastagem e ${e1(yr('agriculture', 'All', -2))} 2 anos antes da agricultura. A Floresta tem o aumento mais forte: ${e1(yr('pasture', 'Forest', -1))} antes da pastagem e ${e1(yr('agriculture', 'Forest', -1))} antes da agricultura, em t = −1. A Savana só aumenta antes da agricultura (${e1(yr('agriculture', 'Savanna', -2))} em t = −2). O Campo não aumenta. Compare a forma das curvas, não a altura. ${caveat}`);
    const evHelp = `<p><b>${X('How is it calculated?', 'Como é calculado?')}</b> ${X('The question is whether fire was already increasing in the areas about to be converted, and how much it changed afterwards.', 'A pergunta é se o fogo já aumentava nas áreas prestes a ser convertidas e quanto mudou depois.')}</p><ul>`
        + [[X('Reference', 'Referência'), X('Each area is compared with itself, at 5 and 4 years before its conversion. Zero = same fire as in those years.', 'Cada área é comparada com ela mesma, 5 e 4 anos antes da sua conversão. Zero = mesmo fogo daqueles anos.')],
            [X('Correction for the calendar year', 'Correção pelo ano do calendário'), X('Dry years and long-term trends are removed with the fire of the same calendar year in areas of the same vegetation type and the same new use, converted 11 to 20 years later.', 'Anos secos e tendências longas são descontados com o fogo do mesmo ano do calendário em áreas da mesma fitofisionomia e do mesmo novo uso, convertidas 11 a 20 anos depois.')],
            [X('Points (event study)', 'Pontos (estudo de evento)'), X('One estimate for each year, with no assumed shape. Poisson regression of the burned area, with one intercept per vegetation type and conversion year.', 'Uma estimativa para cada ano, sem supor uma forma. Regressão de Poisson da área queimada, com um intercepto por fitofisionomia e ano de conversão.')],
            [X('Lines (segmented regression)', 'Linhas (regressão segmentada)'), X('Summarise the points in three numbers: change per year before conversion, change at conversion (compared with the previous trend) and change per year after it.', 'Resumem os pontos em três números: mudança por ano antes da conversão, mudança na conversão (em relação à tendência anterior) e mudança por ano depois.')],
            [X('Uncertainty and check', 'Incerteza e verificação'), X(`95% intervals from a bootstrap in blocks of three conversion years. Placebo: with a false conversion 11 years earlier, the yearly change before it is ${e1(EV('pasture', 'All').placebo.before, 1)} (pasture) and ${e1(EV('agriculture', 'All').placebo.before, 1)} (agriculture), so the increase does not appear where it should not. All tests are in “Statistical tests”.`,
                `Intervalos de 95% por bootstrap em blocos de três anos de conversão. Placebo: com uma conversão falsa 11 anos antes, a mudança por ano antes dela é ${e1(EV('pasture', 'All').placebo.before, 1)} (pastagem) e ${e1(EV('agriculture', 'All').placebo.before, 1)} (agricultura), ou seja, o aumento não aparece onde não deveria. Todos os testes estão em “Testes estatísticos”.`)]]
            .map(([h, x]) => `<li><b>${h}.</b> ${x}</li>`).join('') + '</ul>';
    const DIRECT = X('Fixed groups 1990–2020: 5 years before × 5 after, without baseline', 'Grupos fixos 1990–2020: 5 anos antes × 5 depois, sem linha de base');
    const directHelp = (s) => (['types', 'event'].includes(s.view) ? evHelp : ['direct', 'years'].includes(s.view) ? '' : baseHelp(s));
    const src = (s) => bases[s.base || 'did'];
    card({
        id: 'fig6',
        views: {
            pair: { legend: true, label: X('Before and after, with the change from the baseline by vegetation type', 'Antes e depois, com a mudança em relação à linha de base por fitofisionomia'),
                desc: (s) => X('(A, B) Percentage of the converted area that burned in each year, from 5 years before to 5 years after conversion to pasture (A) and to agriculture (B). Horizontal lines: mean of the 5 years before and of the 5 years after; the conversion year (t = 0) is in neither. Only conversions of 1990–2020, observed in all of these years. (C, D) Mean change from the baseline in the same two periods, for all native vegetation and for each type. Each panel has its own scale. Lines on the bars: 95% confidence interval.',
                    '(A, B) Porcentagem da área convertida que queimou em cada ano, de 5 anos antes a 5 anos depois da conversão para pastagem (A) e para agricultura (B). Linhas horizontais: média dos 5 anos antes e dos 5 anos depois; o ano da conversão (t = 0) não entra em nenhuma. Só conversões de 1990–2020, observadas em todos esses anos. (C, D) Mudança média em relação à linha de base nos mesmos dois períodos, para toda a vegetação nativa e para cada fitofisionomia. Cada painel tem sua escala. Traços nas barras: intervalo de confiança de 95%.') + starNote(s),
                read: (s) => { const f = (tg, w) => `${sg(src(s)[tg].types[w].All.change)}%`, g = (tg) => `${sg(dB[tg].All.change.change)}%`; const link = (t) => `<a href="improvements.html#d-why">${t}</a>`; return X(`(A, B) use fixed groups: only the 31 conversion years (1990–2020) with the 5 years before and the 5 years after observed, so the areas are the same on both sides. ${link('Why fixed groups and why five years')}. The two rows answer different questions. (A, B) compare after with before: ${g('pasture')} in pasture and ${g('agriculture')} in agriculture. (C, D) compare each period with the fire expected without conversion: in all native vegetation, ${f('pasture', 'pre')} before and ${f('pasture', 'post')} after (pasture), ${f('agriculture', 'pre')} before and ${f('agriculture', 'post')} after (agriculture). This is why the values after conversion differ between rows. Green bars above zero in (C, D) = fire increased before conversion, mainly in Forest.`,
                    `(A, B) usam grupos fixos: só os 31 anos de conversão (1990–2020) com os 5 anos antes e os 5 depois observados, então as áreas são as mesmas nos dois lados. ${link('Por que grupos fixos e por que 5 anos')}. As duas linhas respondem a perguntas diferentes. (A, B) comparam depois com antes: ${g('pasture')} na pastagem e ${g('agriculture')} na agricultura. (C, D) comparam cada período com o fogo esperado sem a conversão: em toda a vegetação nativa, ${f('pasture', 'pre')} antes e ${f('pasture', 'post')} depois (pastagem), ${f('agriculture', 'pre')} antes e ${f('agriculture', 'post')} depois (agricultura). Por isso os valores de depois da conversão são diferentes entre as linhas. Barras verdes acima de zero em (C, D) = o fogo aumentou antes da conversão, principalmente na Floresta.`); } },
            years: { legend: true, label: X('By conversion year: 5 years before × 5 after (fixed groups)', 'Por ano de conversão: 5 anos antes × 5 depois (grupos fixos)'),
                desc: X('(A) conversion to pasture, (B) conversion to agriculture. Mean percentage of the converted area that burned per year in the 5 years before (green) and in the 5 years after (colored) conversion, for the areas converted in each year from 1990 to 2020. The line joins the two values of the same areas. All native vegetation; values not corrected for the calendar year. Each panel has its own scale.', '(A) conversão para pastagem, (B) conversão para agricultura. Porcentagem média da área convertida que queimou por ano nos 5 anos antes (verde) e nos 5 anos depois (colorido) da conversão, para as áreas convertidas em cada ano de 1990 a 2020. A linha une os dois valores das mesmas áreas. Toda a vegetação nativa; valores sem correção pelo ano do calendário. Cada painel tem sua escala.'),
                read: () => X(`Fire is lower after conversion in ${dG.pasture.n_fall} of the 31 conversion years for pasture and in ${dG.agriculture.n_fall} of 31 for agriculture, so the drop does not come from a few years. This option does not show whether fire was already increasing before conversion.`, `O fogo é menor depois da conversão em ${dG.pasture.n_fall} dos 31 anos de conversão na pastagem e em ${dG.agriculture.n_fall} dos 31 na agricultura, então a queda não vem de poucos anos. Esta opção não mostra se o fogo já aumentava antes da conversão.`) },
            windows: { legend: true, label: X('Change from the baseline', 'Mudança em relação à linha de base'),
                desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean change from the baseline in the 5 years before and in the 5 years after conversion, for all native vegetation and for each type. Each panel has its own scale. Lines on the bars: 95% confidence interval.',
                    '(A) conversão para pastagem, (B) conversão para agricultura. Mudança média em relação à linha de base nos 5 anos antes e nos 5 anos depois da conversão, para toda a vegetação nativa e para cada fitofisionomia. Cada painel tem sua escala. Traços nas barras: intervalo de confiança de 95%.') + starNote(s),
                read: () => X('Green = 5 years before, yellow or purple = 5 years after. Above zero = more fire than the baseline; below = less.', 'Verde = 5 anos antes; amarelo ou roxo = 5 anos depois. Acima de zero = mais fogo que a linha de base; abaixo = menos.') },
            change: { legend: true, label: X('Change from the baseline', 'Mudança em relação à linha de base'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. How much more (above zero) or less (below zero) the converted areas burned in each year relative to conversion, compared with the baseline. Lines on the bars: 95% confidence interval.', '(A) conversão para pastagem, (B) conversão para agricultura. Quanto as áreas convertidas queimaram a mais (acima de zero) ou a menos (abaixo de zero) em cada ano relativo à conversão, em comparação com a linha de base. Traços nas barras: intervalo de confiança de 95%.') + starNote(s),
            read: (s) => (s.base === 'own' ? X('Bars above zero = more fire than the same areas had 6 or more years before conversion. For agriculture, fire is above the baseline only 2 years before conversion, and its interval includes zero; for pasture, it is below the baseline in all the years before conversion. From the conversion year on, it falls sharply in both.', 'Barras acima de zero = mais fogo do que as mesmas áreas tinham 6 anos ou mais antes da conversão. Na agricultura, o fogo só fica acima da linha de base 2 anos antes da conversão, e o intervalo inclui o zero; na pastagem, fica abaixo em todos os anos antes da conversão. A partir do ano da conversão, cai muito nas duas.') : X('Dark green bars above zero = more fire than expected before conversion. The peak comes 1 year before conversion to pasture and 2 years before conversion to agriculture; from the conversion year on, fire falls well below the baseline. The light bars are part of the baseline itself, so they stay close to zero.', 'Barras verde-escuras acima de zero = mais fogo que o esperado antes da conversão. O pico vem 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura; a partir do ano da conversão, o fogo cai bem abaixo da linha de base. As barras claras fazem parte da própria linha de base, por isso ficam perto de zero.')) },
            direct: { legend: true, label: DIRECT,
                desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Percentage of the converted area that burned in each year, from 5 years before to 5 years after conversion. Horizontal lines: mean of the 5 years before and of the 5 years after; the conversion year (t = 0, light bar) is in neither. Only conversions of 1990–2020, observed in all of these years, so both sides have the same areas. Lines on the bars: 95% confidence interval.', '(A) conversão para pastagem, (B) conversão para agricultura. Porcentagem da área convertida que queimou em cada ano, de 5 anos antes a 5 anos depois da conversão. Linhas horizontais: média dos 5 anos antes e dos 5 anos depois; o ano da conversão (t = 0, barra clara) não entra em nenhuma. Só conversões de 1990–2020, observadas em todos esses anos, então os dois lados têm as mesmas áreas. Traços nas barras: intervalo de confiança de 95%.') + starNote(s),
                read: () => X('Compare the two horizontal lines; the number between them is the change from before to after. This option shows how much fire changes after conversion. It does not show whether fire was already increasing before it: that needs a baseline.', 'Compare as duas linhas horizontais; o número entre elas é a mudança de antes para depois. Esta opção mostra quanto o fogo muda depois da conversão. Ela não mostra se o fogo já vinha aumentando antes: para isso é preciso a linha de base.') },
        },
        proposal: { view: 'pair' },
        controls: [baseCtrl(['pair', 'windows', 'change'])], help: directHelp,
        render: (s) => (s.view === 'pair' ? stacked(directYears(dB), typeWindows(src(s), s.base === 'did')) : s.view === 'years' ? byYear(dG) : s.view === 'windows' ? typeWindows(src(s), s.base === 'did') : s.view === 'direct' ? directYears(dB) : baselineBars(src(s), s.base === 'did')),
    });
    card({
        id: 'fig6s', title: X('Figure S3. Change in burned area in each year from 5 years before to 5 years after conversion, by native vegetation type', 'Figura S3. Mudança na área queimada em cada ano, de 5 anos antes a 5 anos depois da conversão, por fitofisionomia'),
        views: {
            types: { legend: true, label: TYPED, desc: X('Top row: conversion to pasture; bottom row: conversion to agriculture. (a, f) All native vegetation; other panels: each native vegetation type. Each panel has its own scale. ', 'Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura. (a, f) Toda a vegetação nativa; outros painéis: cada fitofisionomia. Cada painel tem sua escala. ') + evDesc, read: evReadTypes },
            event: { legend: true, label: EVENT, desc: '(A) ' + X('conversion to pasture, (B) conversion to agriculture. ', 'conversão para pastagem, (B) conversão para agricultura. ') + evDesc + starNote(), read: evRead },
            rate: { legend: true, label: X('Burned area per year, with the baseline', 'Área queimada por ano, com a linha de base'),
                desc: (s) => { const rate = fmt(src(s).pasture.types.pre.All.frac[1], 1); return X(`Percentage of the converted area that burned per year (mean of each period). Example: ${rate} means that, in the 5 years before conversion to pasture, ${rate} of every 100 hectares burned per year. Light bar: baseline of the 5 years before. (A) conversion to pasture, (B) conversion to agriculture. Each panel has its own scale.`,
                    `Porcentagem da área convertida que queimou por ano (média de cada período). Exemplo: ${rate} quer dizer que, nos 5 anos antes da conversão para pastagem, queimaram ${rate} de cada 100 hectares por ano. Barra clara: linha de base dos 5 anos antes. (A) conversão para pastagem, (B) conversão para agricultura. Cada painel tem sua escala.`); },
                read: () => X('Higher bar = more fire. Dark green above light green: fire increased before conversion, as in Forest. Colored bar below dark green: fire decreased after conversion.', 'Barra mais alta = mais fogo. Verde-escuro acima do verde-claro: o fogo aumentou antes da conversão, como na Floresta. Barra colorida abaixo do verde-escuro: o fogo diminuiu depois da conversão.') },
            direct: { legend: true, label: DIRECT,
                desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean percentage of the converted area that burned per year in the 5 years before and in the 5 years after conversion, for all native vegetation and for each type. Each panel has its own scale. Only conversions of 1990–2020, observed in all of these years, so both sides have the same areas. Lines on the bars: 95% confidence interval.', '(A) conversão para pastagem, (B) conversão para agricultura. Porcentagem média da área convertida que queimou por ano nos 5 anos antes e nos 5 anos depois da conversão, para toda a vegetação nativa e para cada fitofisionomia. Cada painel tem sua escala. Só conversões de 1990–2020, observadas em todos esses anos, então os dois lados têm as mesmas áreas. Traços nas barras: intervalo de confiança de 95%.') + starNote(s),
                read: () => X('Green = 5 years before, yellow or purple = 5 years after. The number above each pair is the change from before to after. This option shows how much fire changes after conversion. It does not show whether fire was already increasing before it: that needs a baseline.', 'Verde = 5 anos antes; amarelo ou roxo = 5 anos depois. O número acima de cada par é a mudança de antes para depois. Esta opção mostra quanto o fogo muda depois da conversão. Ela não mostra se o fogo já vinha aumentando antes: para isso é preciso a linha de base.') },
        },
        controls: [baseCtrl(['rate'])], help: directHelp,
        render: (s) => (s.view === 'types' ? eventPanels(dV, ['All', ...TYPES]) : s.view === 'event' ? eventPanels(dV, ['All']) : s.view === 'direct' ? directTypes(dB) : burnedPerYear(src(s), s)),
    });
}
// * = significant: Holm-corrected p < 0.05 of the test tables (analysis/n6_tests.py, tables of Figure 6: 0 all native
// vegetation x baseline, 1 the same by type, 2 and 3 after x before). The other two baselines have no test: 95% interval.
const star = (on) => (on ? '*' : '');
const sigBase = (did, i, type, w, r) => star(!did ? r.lo > 0 || r.hi < 0 : type === 'All' ? TESTS.fig6[0].significant[i * 4 + (w === 'pre' ? 1 : 3)]
    : TESTS.fig6[1].significant[(w === 'pre' ? 0 : 8) + i * 4 + TYPES.indexOf(type)]);
const sigAfter = (i, type) => star(type === 'All' ? TESTS.fig6[2].significant[i] : TESTS.fig6[3].significant[i * 4 + TYPES.indexOf(type)]);
const starNote = (s) => (s && s.base && s.base !== 'did' ? X(' *: the 95% interval does not include zero.', ' *: o intervalo de 95% não inclui o zero.') : X(' *: p < 0.05, corrected for multiple tests (Holm).', ' *: p < 0,05, corrigido para vários testes (Holm).'));
const nsOf = (r) => (r.lo <= 0 && r.hi >= 0 ? ' ns' : ''); // the 95% interval includes zero
const ciBars = (R) => ({ type: 'data', symmetric: false, array: R.map((r) => r.hi - r.change), arrayminus: R.map((r) => r.change - r.lo), color: '#333', thickness: 1, width: 2 });

// Figure S3, years close to conversion (analysis/n2k_event_study.py): one row per
// destination when there is more than one vegetation type, else two panels side by side
const span5 = (Y) => { const lo = Math.min(0, ...Y.map((r) => r.lo)), hi = Math.max(0, ...Y.map((r) => r.hi)), w = hi - lo; return [lo - w * 0.06, hi + w * 0.14]; }; // room for the numbers
function eventPanels(dV, names) {
    const one = names.length === 1, nc = one ? 2 : names.length, t = [], gap = one ? 0.1 : 0.06, w = (1 - gap * (nc - 1)) / nc;
    const L = { height: one ? 540 : 760, hovermode: 'closest', annotations: [], shapes: [], separators: '.,', margin: { l: 90, r: 15, t: 50, b: 110 },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: one ? -0.2 : -0.13, font: { size: 13 } } };
    TARGETS.forEach((tg, i) => names.forEach((name, j) => {
        const c = one ? i : j, k = one ? i + 1 : i * nc + j + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, d = dV[tg][name];
        const x0 = c * (w + gap), yd = one ? [0, 1] : i ? [0, 0.41] : [0.55, 0.96], first = j === 0;
        for (const [lab, color, keep, show] of [['Before conversion', C.native, (r) => r.t < 0, !i && first], ['Conversion year', '#8f9692', (r) => r.t === 0, !i && first], [`After conversion (${tg})`, C[tg], (r) => r.t > 0, first]]) {
            const R = d.years.filter(keep);
            t.push({ type: 'scatter', mode: 'markers', name: lab, legendgroup: lab, showlegend: show, xaxis: xa, yaxis: ya, marker: { color, size: one ? 11 : 8 }, x: R.map((r) => r.t), y: R.map((r) => r.change),
                error_y: { ...ciBars(R), color, thickness: 1.8, width: 0 }, customdata: R.map((r) => [`${r.t}`.replace('-', '−'), `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]`]), hovertemplate: 't = %{customdata[0]}<br><b>%{customdata[1]}</b><extra></extra>' });
        }
        t.push({ type: 'scatter', mode: 'lines', name: 'Segmented regression', legendgroup: 'fit', showlegend: !i && first, xaxis: xa, yaxis: ya, x: d.years.map((r) => r.t), y: d.line, connectgaps: false, line: { color: '#000', width: 2 }, hoverinfo: 'skip' });
        L['xaxis' + sx] = { domain: [x0, x0 + w], anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: 'outside', tickangle: 0, range: [-5.6, 5.6], tickvals: [-5, -3, -1, 1, 3, 5], ticktext: ['−5', '−3', '−1', '1', '3', '5'] };
        L['yaxis' + sx] = { domain: yd, anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: true, zerolinecolor: '#000', zerolinewidth: 1.2, nticks: one ? 8 : 6, title: c ? '' : one ? '<b>Change in burned area (%)</b>' : `<b>To ${tg}: change (%)</b>`, range: one ? [-95, 80] : span5(d.years) };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: x0 + w / 2, xanchor: 'center', y: yd[1] + 0.02, yanchor: 'bottom', showarrow: false, font: { size: one ? 13.5 : 12, color: '#000' }, text: one ? `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` : `<b>(${'abcdefghij'[i * nc + j]})</b> ${name === 'All' ? 'All native' : name}` });
        const top = Math.max(...d.years.filter((r) => r.t < 0).map((r) => r.change)); // small panels: only the largest increase
        for (const r of d.years) if (r.t < 0 && r.lo > 0 && (one || r.change === top)) L.annotations.push({ xref: xa, yref: ya, x: r.t, y: r.hi, yanchor: 'bottom', showarrow: false, font: { size: one ? 13 : 11, color: C.native }, text: `<b>${sg(r.change)}%</b>` });
        if (one) [[d.before, -3, 'before', '%/yr'], [d.jump, 0, 'at conversion', '%'], [d.after, 3.3, 'after', '%/yr']].forEach(([r, x, lab, u], n) => L.annotations.push({ xref: xa, yref: ya, x, y: 78, yanchor: 'top', showarrow: false, font: { size: 11, color: '#2f3437' },
            text: `${lab}<br><b style="font-size:13.5px">${sg(r.change)}${u}${star(TESTS.fig6s[0].significant[n * 2 + i])}</b>` }));
    }));
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -34, showarrow: false, font: { size: 14 }, text: '<b>Years relative to conversion (t = 0)</b>' });
    return { traces: t, lay: layout(L) };
}
// Figures 6 and S3 without a baseline (analysis/n2j_before_after.py): burned % per year, 5 years before x 5 after
const rateBars = (R) => ({ type: 'data', symmetric: false, array: R.map((r) => r.hi - r.rate), arrayminus: R.map((r) => r.rate - r.lo), color: '#333', thickness: 1, width: 2 });
function directPanels(dB, draw1, xaxis, xTitle) {
    const t = [], L = { height: 540, hovermode: 'closest', barmode: 'group', bargap: 0.2, annotations: [], shapes: [], separators: '.,', margin: { l: 90, r: 15, t: 60, b: 125 },
        font: { family: FONT.family, size: 14, color: '#2f3437' }, legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 1] : [0, 0.45];
        const top = draw1(t, L, tg, i, xa, ya);
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ...xaxis };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, range: [0, top * 1.22], title: i ? '' : '<b>Burned area (% of converted<br>area per year)</b>' };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    if (xTitle) L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -38, showarrow: false, font: { size: 14 }, text: `<b>${xTitle}</b>` });
    return { traces: t, lay: layout(L) };
}
const directYears = (dB) => directPanels(dB, (t, L, tg, i, xa, ya) => {
    const d = dB[tg].All, c = d.change, top = Math.max(...d.years.map((r) => r.hi));
    for (const [name, color, keep, show] of [['5 years before', C.native, (r) => r.from < 0, !i], ['Conversion year', '#c9cdca', (r) => r.from === 0, !i], [`5 years after (${tg})`, C[tg], (r) => r.from > 0, true]]) {
        const R = d.years.filter(keep);
        t.push({ type: 'bar', name, showlegend: show, offsetgroup: 'a', xaxis: xa, yaxis: ya, marker: { color }, x: R.map((r) => r.from), y: R.map((r) => r.rate), error_y: rateBars(R),
            customdata: R.map((r) => [`${r.from}`.replace('-', '−'), r.lo, r.hi]), hovertemplate: `t = %{customdata[0]}<br>${X('Burned', 'Queimado')}: <b>%{y:.2f}%/yr</b> [%{customdata[1]:.2f}, %{customdata[2]:.2f}]<extra></extra>` });
    }
    for (const [w, x0, x1] of [[d.pre, -5.45, -0.55], [d.post, 0.55, 5.45]]) {
        L.shapes.push({ type: 'line', xref: xa, yref: ya, x0, x1, y0: w.rate, y1: w.rate, line: { color: '#000', width: 2 } });
        L.annotations.push({ xref: xa, yref: ya, x: (x0 + x1) / 2, y: top * 1.2, yanchor: 'top', showarrow: false, font: { size: 12, color: '#2f3437' }, text: `mean<br><b style="font-size:15px">${w.rate.toFixed(1)}%</b>` });
    }
    L.annotations.push({ xref: xa, yref: ya, x: 3, y: top * 1.0, yanchor: 'top', showarrow: false, font: { size: 12, color: '#2f3437' }, text: `after vs before<br><b style="font-size:15px">${sg(c.change)}%${sigAfter(i, 'All')}</b><br><span style="font-size:11px">[${sg(c.lo)}, ${sg(c.hi)}]</span>` });
    return top;
}, { ticks: 'outside', tickangle: 0, range: [-5.6, 5.6], tickvals: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], ticktext: ['−5', '−4', '−3', '−2', '−1', '0', '1', '2', '3', '4', '5'] }, 'Years relative to conversion (t = 0)');
// Figure 6, option: mean of the 5 years before and after for each of the 31 conversion years (analysis/n2l_fixed_groups_31.py)
const byYear = (dG) => directPanels(null, (t, L, tg, i, xa, ya) => {
    const d = dG[tg], yrs = dG.years, base = { type: 'scatter', xaxis: xa, yaxis: ya };
    t.push({ ...base, mode: 'lines', showlegend: false, hoverinfo: 'skip', line: { color: '#b9bfbb', width: 2 }, x: yrs.flatMap((y) => [y, y, null]), y: yrs.flatMap((_, k) => [d.by_pre[k], d.by_post[k], null]) });
    for (const [name, y, color, show] of [['5 years before', d.by_pre, C.native, !i], [`5 years after (${tg})`, d.by_post, C[tg], true]])
        t.push({ ...base, mode: 'markers', name, showlegend: show, marker: { color, size: 9 }, x: yrs, y, customdata: yrs.map((_, k) => sg(100 * (d.by_post[k] / d.by_pre[k] - 1))), hovertemplate: `${X('Converted in', 'Convertido em')} %{x}<br>${name.replace(/ \(.*/, '')}: <b>%{y:.1f}%/yr</b><br>after vs before: %{customdata}%<extra></extra>` });
    return Math.max(...d.by_pre) * 0.92;
}, { ticks: 'outside', tickangle: 0, range: [1988.8, 2021.2], tickvals: [1990, 1995, 2000, 2005, 2010, 2015, 2020] }, 'Conversion year');
const directTypes = (dB, rows = ['All', ...TYPES]) => directPanels(dB, (t, L, tg, i, xa, ya) => {
    const D = rows.map((c) => dB[tg][c]), top = Math.max(...D.flatMap((d) => [d.pre.hi, d.post.hi]));
    for (const [w, name, color, show] of [['pre', '5 years before', C.native, !i], ['post', `5 years after (${tg})`, C[tg], true]]) {
        const R = D.map((d) => d[w]);
        t.push({ type: 'bar', name, showlegend: show, offsetgroup: w, xaxis: xa, yaxis: ya, marker: { color }, x: rows.map((_, k) => k), y: R.map((r) => r.rate), error_y: rateBars(R),
            customdata: R.map((r, k) => [rows[k] === 'All' ? 'All native vegetation' : rows[k], r.lo, r.hi]), hovertemplate: `%{customdata[0]} → ${tg}, ${name.replace(/ \(.*/, '')}<br>${X('Burned', 'Queimado')}: <b>%{y:.2f}%/yr</b> [%{customdata[1]:.2f}, %{customdata[2]:.2f}]<extra></extra>` });
    }
    D.forEach((d, k) => L.annotations.push({ xref: xa, yref: ya, x: k, y: Math.max(d.pre.hi, d.post.hi), yanchor: 'bottom', yshift: 3, showarrow: false, font: { size: 12, color: '#2f3437' }, text: `<b>${sg(d.change.change)}%${sigAfter(i, rows[k])}</b>` }));
    if (rows[0] === 'All') L.shapes.push({ type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
    return top;
}, { ticks: '', range: [-0.55, rows.length - 0.45], tickvals: rows.map((_, k) => k), ticktext: rows.map((v) => (v === 'All' ? 'All native<br>vegetation' : v)), tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } });

// Figure 6 (C, D): mean change in the 5 years before and after, for all native vegetation and each type
function typeWindows(dS, did) {
    const rows = ['All', ...TYPES], names = ['All native<br>vegetation', ...TYPES];
    const t = [], L = { height: 560, hovermode: 'closest', barmode: 'group', bargap: 0.25, bargroupgap: 0.05, annotations: [], shapes: [], separators: '.,', margin: { l: 75, r: 15, t: 50, b: 120 },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 1] : [0, 0.45], T2 = dS[tg].types;
        const all = rows.flatMap((c) => [T2.pre[c], T2.post[c]]), lo = Math.min(...all.map((r) => r.lo)), hi = Math.max(...all.map((r) => r.hi)), span = hi - lo;
        for (const [w, name, color, show, dx] of [['pre', '5 years before', C.native, !i, -0.19], ['post', `5 years after (${tg})`, C[tg], true, 0.19]]) {
            const R = rows.map((c) => T2[w][c]);
            t.push({ type: 'bar', name, showlegend: show, offsetgroup: w, xaxis: xa, yaxis: ya, marker: { color }, x: rows.map((_, k) => k), y: R.map((r) => r.change), error_y: ciBars(R),
                customdata: R.map((r, k) => [k ? rows[k] : 'All native vegetation', r.frac[0], r.frac[1], `${sg(r.change)}%${sigBase(did, i, rows[k], w, r)} [${sg(r.lo)}, ${sg(r.hi)}]`]),
                hovertemplate: `%{customdata[0]} → ${tg}, ${name.replace(/ \(.*/, '')}<br>${X('Baseline', 'Linha de base')}: %{customdata[1]:.2f}%/yr<br>${X('Burned', 'Queimado')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
            R.forEach((r, k) => { const up = r.change >= 0;
                L.annotations.push({ xref: xa, yref: ya, x: k + dx, y: up ? Math.max(r.hi, 0) : Math.min(r.lo, 0), yanchor: up ? 'bottom' : 'top', yshift: up ? 2 : -2, showarrow: false, font: { size: 11.5, color: '#2f3437' }, text: `<b>${sg(r.change)}%${sigBase(did, i, rows[k], w, r)}</b>` }); });
        }
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: '', range: [-0.55, rows.length - 0.45], tickvals: rows.map((_, k) => k), ticktext: names, tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, range: [lo - span * 0.13, hi + span * 0.1], title: i ? '' : '<b>Change from the baseline (%)</b>' };
        L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: -0.55, x1: rows.length - 0.45, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } },
            { type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    return { traces: t, lay: layout(L) };
}

// Figure 6: (A, B) burned % per year, 5 years before x 5 after; (C, D) change from the baseline by vegetation type
const plotNarrow = () => { const p = document.querySelector('#fig6 .plot'); return !!p && p.clientWidth < 760; };
function stacked(top, bottom) {
    const ROW = [[0.585, 0.965], [0, 0.38]];
    const ax = (a, r) => { const [, l, k, rest] = /^([xy])(\d*)(.*)$/.exec(a); const m = +(k || 1) + 2 * r; return l + (m > 1 ? m : '') + rest; };
    const ref = (o, r, keys) => { const q = { ...o };
        if (q.xref !== 'paper') q.xref = ax(q.xref, r);
        if (q.yref !== 'paper') q.yref = ax(q.yref, r); else for (const k of keys) q[k] = ROW[r][0] + (o[k] > 1 ? 1 + (o[k] - 1) * 0.6 : o[k]) * (ROW[r][1] - ROW[r][0]);
        return q; };
    const t = [], L = { height: 1080, hovermode: 'closest', barmode: 'group', bargap: 0.2, separators: '.,', margin: { l: 90, r: 15, t: 20, b: 120 }, annotations: [], shapes: [],
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.09, font: { size: 13 } } };
    [top, bottom].forEach((f, r) => {
        t.push(...f.traces.map((q) => ({ ...q, xaxis: ax(q.xaxis, r), yaxis: ax(q.yaxis, r), legendgroup: q.name, showlegend: r ? false : q.showlegend })));
        for (const a of ['x', 'x2', 'y', 'y2']) { const key = (v) => v[0] + 'axis' + v.slice(1), v = f.lay[key(a)];
            L[key(ax(a, r))] = { ...v, anchor: ax(v.anchor, r), ...(a[0] === 'y' ? { domain: ROW[r] } : r ? { tickfont: { size: 10.5 }, tickangle: plotNarrow() ? -45 : 0 } : {}) }; }
        L.annotations.push(...f.lay.annotations.map((o) => ref({ ...o, text: r ? o.text.replace('(A) ', '(C) ').replace('(B) ', '(D) ') : o.text }, r, ['y'])));
        L.shapes.push(...f.lay.shapes.map((o) => ref(o, r, ['y0', 'y1'])));
    });
    return { traces: t, lay: layout(L) };
}

// ================================================================ Figure 9
// Same four panels as the article (analysis/n4_monthly.py): (A, B) monthly share before and
// after conversion, (C, D) post minus pre. Pasture on the left, agriculture on the right, one
// y scale per row, ±0.6 SD across conversion years. Lines use the 3-month moving average of
// the article; bars show each month without smoothing.
function figure9(d) {
    const M = d.months, idx = M.map((_, i) => i + 1);
    const stats = (tg, smooth) => {
        const r = d[tg], pct = (a, k = 1) => (smooth ? roll(a, 3) : a).map((v) => v * 100 * k);
        const delta = r.post_share.map((row, i) => row.map((v, j) => (v == null || r.pre_share[i][j] == null ? null : v - r.pre_share[i][j])));
        const m = (rows) => { const c = pct(colMeans(rows)), h = pct(colSds(rows), 0.6); return { c, lo: c.map((v, i) => v - h[i]), hi: c.map((v, i) => v + h[i]) }; };
        return { pre: m(r.pre_share), post: m(r.post_share), delta: m(delta) };
    };
    const WHAT = X('(A, B) Mean share of the annual burned area in each month, before and after conversion. (C, D) Share after minus share before, in percentage points (p.p.). Left: conversion to pasture; right: conversion to agriculture. ',
        '(A, B) Proporção média da área queimada do ano em cada mês, antes e depois da conversão. (C, D) Proporção depois menos proporção antes, em pontos percentuais (p.p.). Esquerda: conversão para pastagem; direita: conversão para agricultura. ');
    const read = () => X('Above, compare the peaks: a shifted peak means that the fire season changed. Below, above zero = months with a larger share of the year’s fire after conversion; below zero = smaller share.',
        'Em cima, compare os picos: um pico deslocado quer dizer que a estação do fogo mudou. Embaixo, acima de zero = meses com proporção maior do fogo do ano depois da conversão; abaixo de zero = proporção menor.');
    const views = {
        bars: { legend: true, label: X('Bars', 'Barras'), read,
            desc: WHAT + X('Each month without smoothing; thin lines: ±0.6 standard deviation across conversion years.', 'Cada mês sem suavização; traços: ±0,6 desvio-padrão entre os anos de conversão.') },
        paper: { legend: true, label: X('Lines, as in the paper', 'Linhas, como no artigo'), read,
            desc: WHAT + X('3-month moving average; band: ±0.6 standard deviation across conversion years.', 'Média móvel de 3 meses; faixa: ±0,6 desvio-padrão entre os anos de conversão.') },
    };
    card({
        id: 'fig9',
        views, controls: [],
        render(s) {
            const barRow = [s.view === 'bars', s.view === 'bars'];
            const cols = [[0, 0.455], [0.545, 1]], rows = [[0.58, 0.93], [0, 0.35]];
            const t = [], L = { height: 860, hovermode: 'x unified', barmode: 'group', bargap: 0.18, bargroupgap: 0, margin: { l: 90, r: 20, t: 40, b: 100 }, annotations: [], shapes: [], showlegend: true };
            const text = (x, y, txt, size, extra = {}) => L.annotations.push({ xref: 'paper', yref: 'paper', x, y, text: txt, showarrow: false, yanchor: 'bottom', font: { size, color: '#000' }, ...extra });
            const all = barRow.map((bar) => TARGETS.map((tg) => stats(tg, !bar))); // row x target
            const span = (r, keys) => { // one y range per row, as in the article
                const v = all[r].flatMap((q) => keys.flatMap((k) => [...q[k].lo, ...q[k].hi])), a = Math.min(...v), b = Math.max(...v), p = (b - a) * (r && barRow[1] ? 0.12 : 0.05);
                return [r ? a - p : Math.max(a - p, barRow[0] ? 0 : -Infinity), b + p];
            };
            const range = [span(0, ['pre', 'post']), span(1, ['delta'])];
            range[0][1] += 7; // room for the legend above the peak
            TARGETS.forEach((tg, c) => rows.forEach((yd, r) => {
                const k = r * 2 + c + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, lg = 'legend' + (c ? 2 : ''), Q = all[r][c];
                const unit = r ? ' p.p.' : '%', hf = r ? '+.1f' : '.1f';
                const line = (q, color, name, show) => t.push(...band(idx, q.c, q.lo, q.hi, color, name, { alpha: 0.18, width: 2.6, xaxis: xa, yaxis: ya, hf, showlegend: show })
                    .map((tr) => ({ ...tr, legend: lg, ...(tr.hovertemplate ? { hovertemplate: tr.hovertemplate.replace('}<', `}${unit}<`) } : {}) })));
                const bar = (q, color, name, show) => t.push({ type: 'bar', x: idx, y: q.c, name, marker: { color }, xaxis: xa, yaxis: ya, legend: lg, showlegend: show, offsetgroup: name,
                    error_y: { type: 'data', symmetric: false, array: q.c.map((v, i) => q.hi[i] - v), arrayminus: q.c.map((v, i) => v - Math.max(q.lo[i], r ? -Infinity : 0)), color: '#555', thickness: 0.9, width: 2 },
                    hovertemplate: `${name}: %{y:${hf}}${unit}<extra></extra>` });
                const add = barRow[r] ? bar : line;
                if (r) {
                    L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: barRow[1] ? 0.4 : 1, x1: barRow[1] ? 12.6 : 12, y0: 0, y1: 0, line: { color: '#333', width: 1 }, layer: barRow[1] ? 'above' : 'below' });
                    add(Q.delta, C[tg], X('Post minus pre', 'Depois menos antes'), false);
                    if (barRow[1]) Q.delta.c.forEach((v, i) => { if (Math.abs(v) >= 2) // value of the months that changed most
                        L.annotations.push({ xref: xa, yref: ya, x: i + 1, y: v > 0 ? Q.delta.hi[i] : Q.delta.lo[i], yanchor: v > 0 ? 'bottom' : 'top', showarrow: false, font: { size: 10.5, color: '#2f3437' }, text: `<b>${sg(v)}</b>` }); });
                } else {
                    add(Q.pre, C.native, X('Pre conversion', 'Pré-conversão'), true);
                    add(Q.post, C[tg], X('Post conversion', 'Pós-conversão'), true);
                    L[lg] = { x: cols[c][0] + 0.01, y: yd[1], xanchor: 'left', yanchor: 'top', orientation: 'v', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#ccc', borderwidth: 1, font: { size: 11.5 } };
                }
                const axis = { showgrid: false, linecolor: '#000', ticks: 'outside', zeroline: false, tickfont: { size: 12 } };
                L['xaxis' + sx] = { ...axis, domain: cols[c], anchor: ya, range: barRow[r] ? [0.4, 12.6] : [1, 12], tickvals: idx, ticktext: M, tickangle: 'auto', autotickangles: [0, -45, -90], title: r ? axisTitle(T('Month')) : '' };
                L['yaxis' + sx] = { ...axis, domain: yd, anchor: xa, range: range[r], showgrid: true, gridcolor: '#e1e5e1',
                    title: c ? '' : axisTitle(r ? X('Monthly share difference<br>(post minus pre, p.p.)', 'Diferença da proporção mensal<br>(depois menos antes, p.p.)') : X('Monthly share of<br>annual burned area (%)', 'Proporção mensal da<br>área queimada anual (%)')) };
                text(cols[c][0], yd[1] + 0.012, `<b>(${'ABCD'[k - 1]})</b> ${X('Native vegetation to', 'Vegetação nativa →')} ${T(cap(tg)).toLowerCase()}`, 13, { xanchor: 'left' });
            }));
            text(0.5, 0.985, `<b>${X('Normalized seasonality within converted pixels', 'Sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            text(0.5, 0.41, `<b>${X('Change in normalized seasonality within converted pixels', 'Mudança na sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- key messages
// Five highlights (up to 85 characters each in English, as journals ask) and two small charts.
// Numbers are computed from the same data as the figures (every fire counted).
function keyMessages(dS, d7, dB) {
    C = PAPER_COLORS.fig6;
    const win = (veg, tg, w = 'pre') => dS[tg].types[w][veg];
    const lim = (v) => (Math.abs(v) < 0.5 ? (v < 0 ? '−' : '+') + fmt(Math.abs(v), 1) : sg(v)); // −0.2 instead of 0
    const ci = (r) => `${sg(r.change)}% [${lim(r.lo)}, ${lim(r.hi)}]`;
    const drop = (tg) => { const c = dB[tg].All.change; return ci(c); };
    const top = (tg) => dB[tg].All.years.filter((r) => r.from < 0).reduce((a, r) => (r.rate > a.rate ? r : a));
    const once = (tg, w) => fmt(d7[tg][w][d7.classes.indexOf('1 or more')]);
    const typeName = (ty) => X(ty, { Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas' }[ty]);
    const days = (k) => { const r = TESTS.fig9[0].rows[k]; return Math.abs(parseInt(r[r.length - 3].replace('−', '-'), 10)); }; // shift of the mean date of fire
    const both = (a, b) => X(`Pasture ${a}; agriculture ${b}`, `Pastagem ${a}; agricultura ${b}`);

    // one message per proposed figure, with the numbers shown in it
    const points = [
        [X('Fire exceeded expected levels in the five years before native vegetation conversion', 'O fogo ficou acima do esperado nos cinco anos antes da conversão da vegetação nativa'),
         both(ci(win('All', 'pasture')), ci(win('All', 'agriculture'))) + X(`. The increase is largest in Forest: ${ci(win('Forest', 'pasture'))} before pasture and ${ci(win('Forest', 'agriculture'))} before agriculture. In Savanna, it occurs only before agriculture (${ci(win('Savanna', 'agriculture'))}); in Grassland, fire was below the expected. (Figure 6C, D)`, `. O aumento é maior na Floresta: ${ci(win('Forest', 'pasture'))} antes da pastagem e ${ci(win('Forest', 'agriculture'))} antes da agricultura. Na Savana, só ocorre antes da agricultura (${ci(win('Savanna', 'agriculture'))}); no Campo, o fogo ficou abaixo do esperado. (Figura 6C, D)`)],
        [X(`Fire peaked ${-top('pasture').from} year before conversion to pasture and ${-top('agriculture').from} years before agriculture`, `O pico do fogo foi ${-top('pasture').from} ano antes da conversão para pastagem e ${-top('agriculture').from} anos antes da agricultura`),
         X(`At the peak, ${fmt(top('pasture').rate, 1)}% (pasture) and ${fmt(top('agriculture').rate, 1)}% (agriculture) of the converted area burned in the year. Part of the fire 1 year before may be the clearing itself. (Figures 4 and 6A, B; by vegetation type, Figure 5)`, `No pico, queimaram no ano ${fmt(top('pasture').rate, 1)}% (pastagem) e ${fmt(top('agriculture').rate, 1)}% (agricultura) da área convertida. Parte do fogo de 1 ano antes pode ser do próprio desmatamento. (Figuras 4 e 6A, B; por fitofisionomia, Figura 5)`)],
        [X(`After conversion, burned area fell by ${fmt(-dB.pasture.All.change.change)}% in pasture and ${fmt(-dB.agriculture.All.change.change)}% in agriculture`, `Depois da conversão, a área queimada caiu ${fmt(-dB.pasture.All.change.change)}% na pastagem e ${fmt(-dB.agriculture.All.change.change)}% na agricultura`),
         both(drop('pasture'), drop('agriculture')) + X(', 5 years after compared with 5 years before, in the same areas (converted in 1990–2020). (Figure 6A, B)', ', 5 anos depois comparados com 5 anos antes, nas mesmas áreas (convertidas em 1990–2020). (Figura 6A, B)')],
        [X('Half of the area converted to agriculture burned in the five years before conversion', 'Metade da área convertida para agricultura queimou nos cinco anos antes da conversão'),
         X(`Burned at least once: agriculture ${once('agriculture', 'before')}% before and ${once('agriculture', 'after')}% after; pasture ${once('pasture', 'before')}% and ${once('pasture', 'after')}%. (Figure 7)`, `Queimou pelo menos uma vez: agricultura ${once('agriculture', 'before')}% antes e ${once('agriculture', 'after')}% depois; pastagem ${once('pasture', 'before')}% e ${once('pasture', 'after')}%. (Figura 7)`)],
        [X('The fire season shifted later in pasture and earlier in agriculture', 'A estação do fogo ficou mais tardia na pastagem e mais cedo na agricultura'),
         X(`Mean date of fire: ${days(0)} days later in pasture and ${days(2)} days earlier in agriculture. (Figure 9)`, `Data média do fogo: ${days(0)} dias mais tarde na pastagem e ${days(2)} dias mais cedo na agricultura. (Figura 9)`)],
    ];

    const base = { height: 250, barmode: 'group', bargap: 0.25, showlegend: false, hovermode: false };
    const barsOf = (extra) => ({ type: 'bar', textposition: 'outside', constraintext: 'none', textfont: { size: 11 }, cliponaxis: false, hoverinfo: 'skip', ...extra });
    const ts = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yr = TARGETS.map((tg) => ts.map((t) => dB[tg].All.years.find((r) => r.from === t).rate));
    const ty = TARGETS.map((tg) => TYPES.map((v) => win(v, tg)));
    const charts = [
        { h: X('Fire peaks 1 to 2 years before conversion and falls after it', 'O fogo tem o pico 1 a 2 anos antes da conversão e cai depois'),
          key: X('Percentage of the converted area that burned in each year, as in Figure 6A, B. Horizontal axis: years from conversion (0 = conversion year).', 'Porcentagem da área convertida que queimou em cada ano, como na Figura 6A, B. Eixo horizontal: anos em relação à conversão (0 = ano da conversão).'),
          t: TARGETS.map((tg, k) => barsOf({ x: ts, y: yr[k], marker: { color: C[tg] } })),
          L: { margin: { l: 40, r: 10, t: 12, b: 28 }, yaxis: { ticksuffix: '%', nticks: 5, rangemode: 'tozero', gridcolor: '#d5dad6', showline: false, ticks: '', zeroline: false, tickfont: { size: 12 } },
               xaxis: { tickvals: ts, ticktext: ts.map((t) => (t < 0 ? `−${-t}` : t > 0 ? `+${t}` : '<b>0</b>')), showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } } } },
        { h: X('The increase is largest in Forest', 'O aumento é maior na Floresta'),
          key: X('Change (%) from the baseline in the 5 years before conversion, by native vegetation type, as in Figure 6C, D (*: p < 0.05, Holm).', 'Mudança (%) em relação à linha de base nos 5 anos antes da conversão, por fitofisionomia, como na Figura 6C, D (*: p < 0,05, Holm).'),
          t: TARGETS.map((tg, k) => barsOf({ orientation: 'h', y: TYPES.map(typeName), x: ty[k].map((r) => r.change), marker: { color: C[tg] }, text: ty[k].map((r, n) => `${sg(r.change)}%${sigBase(true, k, TYPES[n], 'pre', r)}`) })),
          L: { margin: { l: 95, r: 15, t: 10, b: 10 }, xaxis: { visible: false, range: [-75, 265] }, yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } },
               shapes: [{ type: 'line', x0: 0, x1: 0, yref: 'paper', y0: 0, y1: 1, line: { color: '#333', width: 1 } }] } },
    ];

    const sec = el('section', { class: 'section stories', id: 'highlights' });
    sec.append(el('h2', {}, X('Key messages (draft)', 'Mensagens-chave (rascunho)')));
    const list = el('ul', { class: 'spaced' });
    points.forEach(([h, d]) => list.append(el('li', {}, el('b', {}, h), el('br'), el('span', { class: 'source' }, d))));
    const grid = el('div', { class: 'story-grid', style: 'margin-top:1.1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))' });
    const swatch = (tg) => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:2px;background:${C[tg]};margin:0 .3em 0 .6em"></span>`;
    const note = el('p', { class: 'source', style: 'margin-top:.7rem' });
    note.innerHTML = X(`${swatch('pasture')}pasture ${swatch('agriculture')}agriculture. “Expected” is the baseline: the past of the same areas (all years up to 6 years before conversion), corrected for the calendar year. Brackets: 95% confidence interval.`,
        `${swatch('pasture')}pastagem ${swatch('agriculture')}agricultura. “Esperado” é a linha de base: o passado das próprias áreas (todos os anos até 6 anos antes da conversão), corrigido pelo ano do calendário. Entre colchetes: intervalo de confiança de 95%.`);
    const news = el('p', { class: 'source' });
    news.innerHTML = X('Each message uses the numbers of the proposed option of the figure it cites.', 'Cada mensagem usa os números da opção proposta da figura citada.');
    sec.append(list, grid, note, news);
    (document.getElementById('cards-keymsg') || document.getElementById('cards')).append(sec);
    for (const c of charts) {
        const plot = el('div', { class: 'story-plot' });
        grid.append(el('div', { class: 'story' }, el('h3', {}, c.h), plot, el('p', { class: 'story-key' }, c.key)));
        const L = layout({ ...base, ...c.L });
        L.paper_bgcolor = 'rgba(0,0,0,0)'; L.plot_bgcolor = 'rgba(0,0,0,0)';
        L.autosize = false; L.width = plot.clientWidth || 260; // fixed to the card width (autosize drew them wider than the card)
        Plotly.newPlot(plot, c.t, L, { displayModeBar: false });
        new ResizeObserver(() => { if (plot.clientWidth && plot.clientWidth !== plot._fullLayout.width) Plotly.relayout(plot, { width: plot.clientWidth }); }).observe(plot);
    }
}

// ---------------------------------------------------------------- boot
async function getJSON(name) {
    const r = await fetch(`data/${name}.json`, { cache: 'no-store' });
    if (!r.ok) throw new Error(`data/${name}.json: HTTP ${r.status}`);
    return r.json();
}

// Called by the page once its sections exist, so each card mounts inside the
// section of the paper figure it belongs to.
async function buildExploreCards() {
    await document.fonts.ready; // legends are measured with Montserrat, not the fallback font
    const [fE, f3, f9, fS, f7s, fO, fD, fB, fT, fV, fG] = await Promise.all([getJSON('fig4-6-every-fire'), getJSON('fig3'), getJSON('fig9').catch(() => null), getJSON('fig4-same-year'), getJSON('fig7-share'), getJSON('fig6-own-baseline'), getJSON('fig6-did-baseline'), getJSON('fig6-before-after'), getJSON('tests').catch(() => ({})), getJSON('fig6-event-study'), getJSON('fixed-groups-31')]);
    TESTS = fT;
    const bases = { same: fS, own: fO, did: fD };
    keyMessages(fD, f7s, fB);
    figure3(f3);
    figure4(fE);
    figure5(fE, bases, fB);
    figure6(bases, fB, fV, fG);
    figure7(f7s);
    if (f9) figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
