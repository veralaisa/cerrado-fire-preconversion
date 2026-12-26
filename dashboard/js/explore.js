// Exploratory page: the data behind the paper figures (build/data/*.json, written
// by the analysis scripts) drawn in alternative ways with Plotly.

// ---------------------------------------------------------------- colors
// Only the paper's colors, taken from each notebook (they differ slightly between
// figures). Vegetation types have no color in the notebooks; the MapBiomas legend
// colors are used for them.
const TYPE_COLORS = { Forest: '#1f8d49', Savanna: '#7dc975', Grassland: '#d6bc74', Wetlands: '#519799' };
const PAPER_COLORS = {
    fig3:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figures 5-6
    fig4:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig5:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig6:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig7:  { native: '#446b3c', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 3
    fig3s: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 4
    figP:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 7
    fig4s: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figure 5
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
// axis titles in bold and readable, used by the Figure 4 axes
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
// One typographic standard for every figure, applied after each chart is built: Montserrat, semi-bold (600)
// for titles, axis titles and highlighted values, the same sizes everywhere, and no grid lines.
const SIZE = { panel: 17, axis: 16, tick: 14, legend: 15 };
const strong = (v) => `<span style="font-weight:800">${v}</span>`; // heading of a list of tests: heavier than the significant values
const semi = (v) => (typeof v !== 'string' ? v : v.replace(/<b style="/g, '<span style="font-weight:600;').replace(/<b>/g, '<span style="font-weight:600">').replace(/<\/b>/g, '</span>'));
function standard(traces, lay) {
    const L = { ...lay }, up = (lay.meta && lay.meta.type) || 1; // meta.type: larger letters in one chart
    for (const k of Object.keys(L)) {
        if (/^[xy]axis/.test(k)) {
            const ax = { ...L[k], showgrid: false }, small = (ax.tickfont || {}).size < 13; // dense supplementary panels keep smaller numbers
            ax.tickfont = { ...ax.tickfont, size: (small ? 12.5 : SIZE.tick) * up, color: '#2f3437' };
            if (ax.title && ax.title.text) ax.title = { ...ax.title, text: semi(ax.title.text), font: { ...ax.title.font, size: SIZE.axis * up, color: '#000' } };
            L[k] = ax;
        } else if (/^legend/.test(k)) L[k] = { ...L[k], font: { ...L[k].font, size: (L[k].bordercolor ? 13.5 : SIZE.legend) * up } };
    }
    L.annotations = (L.annotations || []).map((q) => {
        const plain = /^<b>\((\w)\)<\/b> /.test(q.text), panel = plain || /^<b>\(\w\) /.test(q.text), axis = /^<b>(Years relative|Years on each|Conversion year)/.test(q.text);
        const text = plain ? `${q.text.replace('</b>', '')}</b>` : q.text;
        return { ...q, text: semi(text), ...(panel || axis ? { font: { ...q.font, size: (panel ? SIZE.panel : SIZE.axis) * up, color: '#000' } } : {}) };
    });
    return [traces.map((t) => (Array.isArray(t.text) ? { ...t, text: t.text.map(semi) } : t)), L];
}
// PNG with the font of the site: an SVG drawn as an image cannot load web fonts, so they are embedded in it.
let fontCss;
async function embeddedFonts() {
    if (fontCss) return fontCss;
    const css = await (await fetch('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap')).text();
    const latin = css.split('/*').filter((b) => /^ latin \*\//.test(b)).map((b) => b.replace(/^[^@]*/, ''));
    const url = [...new Set(latin.map((b) => /url\(([^)]+)\)/.exec(b)[1]))], data = {};
    for (const u of url) {
        const blob = await (await fetch(u)).blob();
        data[u] = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    }
    fontCss = latin.map((b) => b.replace(/url\(([^)]+)\)/, (_, u) => `url(${data[u]})`)).join('');
    return fontCss;
}
async function chartPng(plot, scale = 5) {
    const width = Math.max(plot.clientWidth, 900), height = plot._fullLayout.height;
    const uri = await Plotly.toImage(plot, { format: 'svg', width, height });
    const svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1)).replace(/(<svg[^>]*>)/, `$1<style>${await embeddedFonts()}</style>`);
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    const c = document.createElement('canvas');
    c.width = width * scale; c.height = height * scale;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
async function savePng(plot, name) {
    try {
        const a = el('a', { href: URL.createObjectURL(await chartPng(plot)), download: `${name}.png` });
        a.click();
    } catch (e) { // without the web font the chart is still exported
        Plotly.downloadImage(plot, { format: 'png', scale: 5, filename: name, width: Math.max(plot.clientWidth, 900), height: plot._fullLayout.height });
    }
}
function draw(div, traces, lay, name) {
    [traces, lay] = standard(...largerChart(traces, blackTitles(lay)));
    Plotly.react(div, traces, lay, {
        responsive: true, displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d', 'toImage'], // the PNG comes from the button above the chart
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
function rich(tag, markup, attrs = {}) { const n = el(tag, attrs); n.innerHTML = markup; return n; }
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
    const mark = (options, def) => options.map(([v, t]) => [v, t + (v === def ? X(' (proposal)', ' (proposta)') : '')]); // default = proposal for the paper
    if (Object.keys(views).length > 1) bar.append(select(T('Chart type'), mark(Object.entries(views).map(([k, v]) => [k, v.label]), state.view), state, 'view'));
    for (const c of controls) bar.append(select(c.label, mark(c.options, state[c.key] ?? c.options[0][0]), state, c.key, c.when));
    if (TESTS[id]) bar.append(select(X('Statistical tests', 'Testes estatísticos'), [['summary', X('Summary', 'Resumo')], ['yes', X('Summary and tables', 'Resumo e tabelas')], ['no', X('Hide', 'Ocultar')]], state, 'tests'));
    state._bar = bar;
    const first = { ...state }, free = cap.free || [];
    const shown = (c) => !c.when || (typeof c.when === 'function' ? c.when(state) : c.when.includes(state.view));
    // the caption describes the proposed chart; other options get their own description
    const proposed = () => (free.includes('view') || state.view === first.view) && controls.every((c) => free.includes(c.key) || !shown(c) || state[c.key] === first[c.key]);
    const dl = el('button', { class: 'btn', type: 'button' }, T('Download PNG'));
    const helpBox = el('div', { class: 'base-help' }); // explains the options of a selector
    const options = el('details', { class: 'options' }, el('summary', {}, Object.keys(views).length > 1 || controls.length ? X('Other options of the chart', 'Outras opções do gráfico') : X('Tables of the statistical tests', 'Tabelas dos testes estatísticos')), bar, helpBox);
    const plot = el('div', { class: 'plot' });
    const caption = el('figcaption', { class: 'paper-caption', lang: 'en' });
    const copy = el('button', { class: 'btn', type: 'button' }, X('Copy caption', 'Copiar legenda'));
    const notes = el('div', { class: 'notes' });
    const testBox = el('div', { class: 'tests' });
    const badge = el('span', { class: 'proposal' }); // tells whether the chart on screen is the one proposed for the paper
    sec.append(el('div', { class: 'card-top' }, options, badge, dl), el('div', { class: 'plot-scroll' }, plot), caption, notes, testBox);
    (document.getElementById('cards-' + id) || document.getElementById('cards')).append(sec);
    const imageOf = () => { const { image } = views[state.view]; return typeof image === 'function' ? image(state) : image; };
    const captionOf = () => (typeof cap.caption === 'function' ? cap.caption(state) : cap.caption);
    const update = () => {
        const v = views[state.view], own = proposed();
        const isDefault = state.view === first.view && controls.every((c) => !shown(c) || state[c.key] === first[c.key]);
        badge.textContent = isDefault ? X('Proposal for the paper', 'Proposta para o artigo') : X('Other option', 'Outra opção');
        badge.classList.toggle('other', !isDefault);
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
            const { traces, lay, sig } = render(state);
            const base = v.legend ? lay : directLabels(traces, lay);
            draw(plot, sig ? [...traces, ...sigTraces()] : traces, base, `${cap.n.replace(' ', '-')}-${state.view}`);
        });
    };
    bar.addEventListener('change', update);
    copy.addEventListener('click', async () => {
        await navigator.clipboard.writeText(`${cap.n}. ${cap.title}. ${captionOf()}`);
        copy.textContent = X('Copied', 'Copiada');
        setTimeout(() => { copy.textContent = X('Copy caption', 'Copiar legenda'); }, 1500);
    });
    dl.addEventListener('click', () => (imageOf() ? el('a', { href: imageOf().replace(/\.png$/, '-800dpi.png'), download: `${cap.n.replace(' ', '-')}.png` }).click() : savePng(plot, `${cap.n.replace(' ', '-')}-${state.view}`)));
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

// ================================================================ Figure 4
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
    const trendNote = X(' Slopes: change per year from 1986 to 2025 (Sen), in % of the mean of the series or in percentage points (p.p.) of the area burned in each group; * p < 0.05, Mann–Kendall statistic with AR(1) sieve bootstrap, corrected for multiple tests (Holm).', ' Inclinações: mudança por ano de 1986 a 2025 (Sen), em % da média da série ou em pontos percentuais (p.p.) da área queimada em cada grupo; * p < 0,05, estatística de Mann–Kendall com bootstrap AR(1), corrigido para vários testes (Holm).');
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
        const t = [], L = { height: 500, hovermode: 'x unified', margin: { l: 75, r: 30, t: 50, b: 125 }, annotations: [], separators: '.,',
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.24, traceorder: 'normal' } };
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
            const lines = rows.map(([lab, first]) => { const k = metric(first, i, share); return k == null ? null : mark(`${lab} ${q.rows[k][q.rows[k].length - 3].split(' ')[0]}${un}`, q.significant[k]); }).filter(Boolean);
            if (lines.length) r.lay.annotations.push({ xref: (i ? 'x2' : 'x') + ' domain', yref: (i ? 'y2' : 'y') + ' domain', x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'right', showarrow: false,
                bgcolor: 'rgba(255,255,255,0.85)', font: { size: 11.5, color: '#2f3437' }, text: `${strong('Sen’s slope per year')}${share ? `<br>${strong('(% burned in each group)')}` : ''}<br>${lines.join('<br>')}` });
            const ya = r.lay[i ? 'yaxis2' : 'yaxis'], top = Math.max(...x.map((_, k) => sum(r.traces.filter((t) => t.yaxis === (i ? 'y2' : 'y')).map((t) => t.y[k] || 0))));
            r.lay[i ? 'yaxis2' : 'yaxis'] = { ...ya, ...(s.burned === 'same' ? {} : { range: [0, top * (!i ? 1.08 : rows.length > 2 ? 1.6 : 1.35)] }) };
        });
        return { ...r, sig: true };
    }
    // Supplement, fewer panels: the same two panels as Figure 4, stacked by native vegetation type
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

// ---------------------------------------------------------------- Figure 8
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
    const x = [1, 2, 3, 4], ticks = ['1', '2', '3', '4+'], one = (v) => fmt(v, 1), cols = [[0, 0.4], [0.585, 0.985]], rows = [[0.565, 0.95], [0, 0.36]], all = d.classes.indexOf('1 or more');
    const t = [], L = { height: 880, hovermode: 'closest', bargap: 0.3, margin: { l: 75, r: 85, t: 20, b: 105 }, annotations: [], separators: '.,',
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.1, font: { size: 12 } },
        shapes: [{ type: 'line', xref: 'paper', yref: 'paper', x0: 0.4925, x1: 0.4925, y0: 0, y1: 1, line: { color: '#bcc4be', width: 1.5 } },
                 { type: 'line', xref: 'paper', yref: 'paper', x0: 0, x1: 1, y0: 0.448, y1: 0.448, line: { color: '#bcc4be', width: 1.5 } }] };
    const axis = { linecolor: '#333', ticks: 'outside', zeroline: false };
    const xAxis = (dom, anchor) => ({ ...axis, domain: dom, anchor, range: [0.5, 4.5], tickvals: x, ticktext: ticks, showgrid: false, title: '<b>Fire frequency class</b>' });
    const title = (c, r, letter, text) => L.annotations.push({ xref: 'paper', yref: 'paper', x: (cols[c][0] + cols[c][1]) / 2, y: rows[r][1] + 0.015, xanchor: 'center', yanchor: 'bottom', showarrow: false,
        font: { size: 13, color: '#000' }, text: `<b>(${letter})</b> ${text}` });
    TARGETS.forEach((tg, c) => {
        const q = d[tg], top = Math.max(...q.before.slice(0, 4)) * 1.62, T7 = TESTS.fig7[0], tr = (k) => c * 5 + k, a = c ? 2 : 1, xa = c ? 'x2' : 'x', ya = c ? 'y2' : 'y';
        // (a, b) curves: the line joins the measured values (dots)
        for (const [k, name, color, alpha] of [['before', '5 years before (native vegetation)', C.native, 0.25], ['after', `5 years after (${tg})`, C[tg], 0.4]]) {
            const y = q[k].slice(0, 4), [cx, cy] = monotone(y);
            t.push({ x: [1, ...cx, 4], y: [0, ...cy, 0], type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(color, alpha), line: { color, width: 2.5 }, name, legendgroup: name, legendrank: k === 'before' ? 1 : 2, showlegend: k === 'after' || !c, hoverinfo: 'skip', xaxis: xa, yaxis: ya });
            t.push({ x, y, type: 'scatter', mode: 'markers+text', marker: { color, size: 7 }, text: k === 'before' ? y.map((v, j) => `<b>${one(v)} → ${one(q.after[j])}</b>`) : [], textposition: 'top right', textfont: { size: 11.5, color: '#2f3437' },
                cliponaxis: false, showlegend: false, hovertemplate: `${name}<br>%{x} fires: %{y:.2f}%<extra></extra>`, xaxis: xa, yaxis: ya });
        }
        L[c ? 'xaxis2' : 'xaxis'] = xAxis(cols[c], ya);
        L[c ? 'yaxis2' : 'yaxis'] = { ...axis, domain: rows[0], anchor: xa, range: [0, top], gridcolor: '#d5dad6', griddash: 'dash', title: '<b>Converted area (%)</b>' };
        title(c, 0, 'ab'[c], `Conversion to ${tg}`);
        // box with the test of the area burned at least once (row 5 of each destination in the table of tests)
        const p = T7.rows[tr(4)][T7.rows[tr(4)].length - 1];
        L.annotations.push({ xref: xa + ' domain', yref: ya + ' domain', x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'left', showarrow: false, bgcolor: 'rgba(255,255,255,0.9)', bordercolor: '#bcc4be', borderwidth: 1, borderpad: 5, font: { size: 11, color: '#2f3437' },
            text: `Burned at least once: ${one(q.before[all])}% → ${one(q.after[all])}%<br>Change: ${mark(`${sg(q.change[all])}%`, T7.significant[tr(4)])} [${sg(q.lo[all])}, ${sg(q.hi[all])}], p ${p.startsWith('<') ? p.replace('<', '&lt;') : `= ${p}`}` });
        // (c, d) absolute change on the left axis, relative change on the right axis
        const diff = x.map((_, k) => q.after[k] - q.before[k]), rel = q.change.slice(0, 4), xb = 'x' + (a + 2), yb = 'y' + (a + 2), yr = 'y' + (a + 4);
        t.push({ type: 'bar', x, y: diff, name: `Absolute change (${tg})`, marker: { color: rgba(C[tg], 0.8) }, xaxis: xb, yaxis: yb, hovertemplate: '%{x} fires: %{y:.2f} p.p.<extra></extra>' });
        t.push({ type: 'scatter', mode: 'lines+markers', x, y: rel, name: 'Relative change (95% CI)', legendgroup: 'rel', showlegend: !c, line: { color: '#000', width: 1.6 }, marker: { color: '#000', size: 8 }, xaxis: xb, yaxis: yr,
            error_y: { type: 'data', symmetric: false, array: rel.map((v, k) => q.hi[k] - v), arrayminus: rel.map((v, k) => v - q.lo[k]), color: '#000', thickness: 1.1, width: 4 },
            customdata: rel.map((v, k) => `${sg(v)}% [${sg(q.lo[k])}, ${sg(q.hi[k])}]`), hovertemplate: '%{x} fires: %{customdata}<extra></extra>' });
        rel.forEach((v, k) => L.annotations.push({ xref: xb, yref: yr, x: k + 1, y: q.hi[k], yanchor: 'bottom', yshift: 2, showarrow: false, font: { size: 12, color: '#000' }, text: mark(`${sg(v)}%`, T7.significant[tr(k)]) }));
        L['xaxis' + (a + 2)] = xAxis(cols[c], yb);
        L['yaxis' + (a + 2)] = { ...axis, domain: rows[1], anchor: xb, range: [Math.min(...diff) * 1.08, 0], showgrid: false, title: '<b>Absolute change (p.p.)</b>' };
        L['yaxis' + (a + 4)] = { ...axis, overlaying: yb, side: 'right', anchor: xb, range: [-100, 0], ticksuffix: '%', showgrid: false, title: c ? { text: '<b>Relative change (%)</b>', standoff: 4 } : '' };
        title(c, 1, 'cd'[c], `Change after conversion to ${tg}`);
    });
    return { traces: t, lay: layout(L), sig: true };
}

function figure7(dShare) {
    const once = dShare.classes.indexOf('1 or more'), drop = (tg) => { const q = dShare[tg]; return `${fmt(-q.change[once])}% [${fmt(-q.hi[once])}, ${fmt(-q.lo[once])}]`; };
    card({
        id: 'fig7',
        views: {
        share: { legend: true, label: X('5 years before × 5 years after', '5 anos antes × 5 anos depois'),
                 desc: X('(a, b) Share of the converted area by number of fires in the 5 years before and in the 5 years after conversion; the dots are the measured values (labels: before → after) and the curve only joins them. (c, d) Bars: change in percentage points (left axis, own scale in each panel). Line: change in % of the value before conversion (right axis), with its 95% confidence interval (block bootstrap over conversion years). The area burned at least once fell by ' + `${drop('pasture')} for pasture and ${drop('agriculture')} for agriculture.`,
                     '(a, b) Parte da área convertida por número de fogos nos 5 anos antes e nos 5 anos depois da conversão; os pontos são os valores medidos (rótulos: antes → depois) e a curva só os une. (c, d) Barras: mudança em pontos percentuais (eixo da esquerda, escala própria em cada painel). Linha: mudança em % do valor de antes da conversão (eixo da direita), com seu intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). A área que queimou pelo menos uma vez caiu ' + `${drop('pasture')} na pastagem e ${drop('agriculture')} na agricultura.`),
                 read: () => X('Above, the distance between the two curves is the area that stopped burning that often. Below, the lower the line, the larger the relative drop.', 'Em cima, a distância entre as duas curvas é a área que deixou de queimar com aquela frequência. Embaixo, quanto mais baixa a linha, maior a queda relativa.') },
        long: { legend: true, label: X('All the years observed before and after, grouped classes', 'Todos os anos observados antes e depois, classes agrupadas'),
                 desc: X('Percentage of the converted area by number of years with fire in all the years observed before (green) and after (yellow or purple) conversion to (A) pasture and (B) agriculture. First pair of bars: area that burned at least once. Fixed group: conversions of 1990–2020, with 5 to 35 years observed on each side. Each conversion year has the same weight, so the mean number of years observed is the same before and after (20). Values above the bars: relative change. Error bars: 95% confidence intervals. The two panels have different scales.',
                     'Porcentagem da área convertida por número de anos com fogo em todos os anos observados antes (verde) e depois (amarelo ou roxo) da conversão em (A) pastagem e (B) agricultura. Primeiro par de barras: área que queimou pelo menos uma vez. Grupo fixo: conversões de 1990–2020, com 5 a 35 anos observados de cada lado. Cada ano de conversão tem o mesmo peso, então o número médio de anos observados é igual antes e depois (20). Valores acima das barras: mudança relativa. Barras de erro: intervalo de confiança de 95%. Os dois painéis têm escalas diferentes.') + starNote(),
                 read: () => X('Compare the two bars of each class: the classes with more fires show whether the area that burned repeatedly shrank after conversion.', 'Compare as duas barras de cada classe: as classes com mais fogos mostram se a área que queimava repetidamente diminuiu depois da conversão.') },
        },
        render: (s) => (s.view === 'long' ? frequencyLong(dShare.long) : figure7Share(dShare)),
    });
}

// Option of Figure 8: every year observed before and after conversion (analysis/n3c_frequency_share.py)
function frequencyLong(d) {
    const names = d.pasture.map((r) => r.name);
    const r = directPanels(d, (t, L, tg, i, xa, ya) => {
        const D = d[tg];
        for (const [w, name, color, show] of [['pre', 'Before conversion', C.native, !i], ['post', `After conversion (${tg})`, C[tg], true]]) {
            const R = D.map((q) => q[w]);
            t.push({ type: 'bar', name, showlegend: show, offsetgroup: w, xaxis: xa, yaxis: ya, marker: { color }, x: names.map((_, k) => k), y: R.map((q) => q.rate), error_y: rateBars(R),
                customdata: R.map((q, k) => [names[k], q.lo, q.hi]), hovertemplate: `${X('Years with fire', 'Anos com fogo')}: %{customdata[0]}<br><b>%{y:.1f}%</b> [%{customdata[1]:.1f}, %{customdata[2]:.1f}]<extra></extra>` });
        }
        D.forEach((q, k) => L.annotations.push({ xref: xa, yref: ya, x: k, y: Math.max(q.pre.hi, q.post.hi), yanchor: 'bottom', yshift: 3, showarrow: false, font: { size: 13, color: '#000' }, text: mark(`${sg(q.change)}%`, q.significant) }));
        L.shapes.push({ type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
        return Math.max(...D.flatMap((q) => [q.pre.hi, q.post.hi]));
    }, { ticks: '', range: [-0.55, names.length - 0.45], tickvals: names.map((_, k) => k), ticktext: names.map((n) => n.replace('At least once', 'At least<br>once').replace('More than 10', 'More<br>than 10')), tickangle: 0, tickfont: { size: 12 } }, 'Number of years with fire');
    r.lay.yaxis.title = { ...r.lay.yaxis.title, text: '<b>Converted area (%)</b>' };
    r.lay.annotations[r.lay.annotations.length - 1].yshift = -48;
    return { ...r, sig: true };
}

// ================================================================ Figures 5 and 6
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
// Conversion years used in Figures 5 and 6: the fixed group of Figure 7 (1990-2020, all observed from t = -5 to +5),
// drawn up to 31 years on each side (Figures 5 and S3; at the ends, 5 of its 31 conversion years are observed)
// or 20 (small panels of Figure 6), or all of them.
const FIX = 31, FOCUS = 5, FADED = 0.35;
const spanCtrl = (when) => ({ key: 'span', label: X('Conversion years', 'Anos de conversão'), when, options: [['fix', X('Fixed group, 1990–2020', 'Grupo fixo, 1990–2020')], ['40', X('All, 1986–2025', 'Todos, 1986–2025')]] });
const reach = (s) => (s.span === 'fix' ? FIX : 40);
const seenAt = (s, t) => (s.span === 'fix' ? Math.min(31, 36 - Math.abs(t)) : t < 0 ? 41 + t : 40 - t); // conversion years observed at t
const faded = (s, t) => (s.span === 'fix' ? Math.abs(t) > FOCUS : seenAt(s, t) < 10);
function within(r, n) {
    const pre = r.tPre.map((t) => t >= -n), post = r.tPost.map((t) => t <= n), q = {};
    for (const k of ['tPre', 'pre', 'preLo', 'preHi']) q[k] = r[k].filter((_, i) => pre[i]);
    for (const k of ['tPost', 'post', 'postLo', 'postHi']) q[k] = r[k].filter((_, i) => post[i]);
    return q;
}
const spanNote = (s, far = 31, least = 5) => (s.span === 'fix' ? X(` Fixed group: areas converted in 1990–2020. Darker: the five years before and after conversion, observed for all 31 conversion years. Lighter: the other years, up to ${far} before and after, observed for ${least} to 30 of them; read them only as context.`, ` Grupo fixo: áreas convertidas em 1990–2020. Mais escuro: os cinco anos antes e depois da conversão, observados em todos os 31 anos de conversão. Mais claro: os outros anos, até ${far} antes e depois, observados em ${least} a 30 deles; servem só de contexto.`) : '');
const fixTicks = [-31, -20, -10, -5, 0, 5, 10, 20, 31], fixText = fixTicks.map((v) => ([10, 20].includes(Math.abs(v)) ? '' : `${v}`.replace('-', '−'))); // ±10 and ±20: marks without numbers
const EVERY_R = 40; // half-width of the axis when every fire is counted
function trajectoryTools(d, hf = ',.0f', fixed = false) {
    const R = EVERY_R;
    const TR = fixed ? d.trajectories_fixed : d.trajectories;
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
            ...(fixed ? [{ type: 'line', xref: xa, yref: yd, x0: 5, x1: 5, y0: 0, y1: 1, line: { color: '#000', width: 1.1, dash: 'dot' } }] : []),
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
// the two units of Figures 5 and 6
function trajectorySources(dE) {
    const set = (fixed) => ({ ha: trajectoryTools(dE.ha, ',.0f', fixed), frac: trajectoryTools(dE.frac, ',.1f', fixed) }), fix = set(true), all = set(false);
    return (s) => (s.span === '40' ? all : fix)[s.unit];
}

// Before conversion: last 3 years vs t = -5 and -4 (analysis/n2n_period_length.py)
const riseOf = (dP, tg, type = 'All native vegetation') => dP.rows.find((r) => r.target === cap(tg) && r.type === type && r.years === 5).rise;

// ---------------------------------------------------------------- Figure S2
// How many years are needed: increase before (analysis/n2n_period_length.py) and decrease after conversion (analysis/n2m_windows.py)
const numbers = (v) => v.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g).map(Number);
// Option in one chart: change after conversion by length of the period, and the conversion years that each length keeps
function lengthChart(LEN, after) {
    const t = [], L = { height: 560, meta: { type: 1.1 }, hovermode: 'closest', separators: '.,', margin: { l: 95, r: 25, t: 30, b: 165 }, annotations: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.32 },
        shapes: [{ type: 'rect', layer: 'below', xref: 'x', yref: 'paper', x0: 0.5, x1: 1.5, y0: 0, y1: 1, fillcolor: '#e6ece4', line: { width: 0 } }, { type: 'line', xref: 'x', yref: 'y', x0: -0.5, x1: 4.5, y0: 0, y1: 0, line: { color: '#000', width: 1.2 } }] };
    TARGETS.forEach((tg, i) => {
        const Q = LEN.map((n) => after(tg, n)), x = LEN.map((_, k) => k + (i ? 0.17 : -0.17)), c = C[tg];
        t.push({ type: 'scatter', mode: 'markers', name: `Conversion to ${tg}`, x, y: Q.map((q) => q.change), marker: { size: 14, color: c, line: { color: c, width: 2 } },
            error_y: { type: 'data', symmetric: false, array: Q.map((q) => q.hi - q.change), arrayminus: Q.map((q) => q.change - q.lo), color: c, thickness: 1.8, width: 5 },
            customdata: Q.map((q, k) => [LEN[k], sg(q.change), sg(q.lo), sg(q.hi), q.n]), hovertemplate: `%{customdata[0]} ${X('years', 'anos')}: <b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<br>${X('Conversion years', 'Anos de conversão')}: %{customdata[4]}<extra>${cap(tg)}</extra>` });
        Q.forEach((q, k) => L.annotations.push({ xref: 'x', yref: 'y', x: x[k], y: q.hi, yanchor: 'bottom', yshift: 4, showarrow: false, font: { size: 14, color: '#000' }, text: mark(`${sg(q.change)}%`, q.significant) }));
    });
    t.push({ type: 'scatter', mode: 'markers', x: [null], y: [null], name: 'Period used in this study', marker: { size: 16, symbol: 'square', color: '#dbe4d8', line: { color: '#dbe4d8', width: 1 } } });
    L.xaxis = { range: [-0.5, 4.5], tickvals: LEN.map((_, k) => k), ticktext: LEN.map((n) => { const q = after('pasture', n).n; return n === 5 ? `<b>5 years</b><br><b>(${q})</b>` : `${n} years<br>(${q})`; }), linecolor: '#333', zeroline: false, tickangle: 0 };
    L.yaxis = { range: [-100, 8], tickvals: [-100, -75, -50, -25, 0], linecolor: '#333', ticks: 'outside', zeroline: false, title: { text: '<b>Change in burned area after<br>vs before conversion (%)</b>', standoff: 10 } };
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -58, showarrow: false, text: '<b>Years on each side of conversion (number of conversion years)</b>' });
    return { traces: t, lay: layout(L), sig: true };
}
function figureP(dP, dW) {
    const LEN = [3, 5, 7, 10, 15], col = (tg) => (tg === 'pasture' ? 0 : 1);
    const after = (tg, n) => { const w = dW.windows.find((r) => r.window === n && r.target === cap(tg)), [change, lo, hi] = numbers(w.change); return { change, lo, hi, n: w.n, significant: hi < 0 }; };
    const before = (tg, n) => { const r = dP.rows.find((q) => q.years === n && q.target === cap(tg) && q.type === 'All native vegetation'); return { ...r.rise, n: r.n }; };
    card({
        id: 'figP', views: { points: { label: X('Before and after conversion (A–D)', 'Antes e depois da conversão (A–D)'), legend: true },
            single: { label: X('One chart: choice of the five years', 'Um gráfico só: escolha dos cinco anos'), legend: true } },
        controls: [],
        render: (s) => {
            if (s.view === 'single') return lengthChart(LEN, after);
            const t = [], L = { height: 1010, meta: { type: 1.15 }, hovermode: 'closest', separators: '.,', margin: { l: 88, r: 28, t: 50, b: 150 }, annotations: [], shapes: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.16 } };
            const ROW = [[0.61, 1], [0, 0.39]], DOM = [[0, 0.44], [0.56, 1]], key = (l, k) => l + (k ? k + 1 : '');
            [before, after].forEach((get, r) => TARGETS.forEach((tg) => {
                const k = 2 * r + col(tg), xa = key('x', k), ya = key('y', k), Q = LEN.map((n) => get(tg, n));
                L.shapes.push({ type: 'rect', layer: 'below', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 1.5, y0: 0, y1: 1, fillcolor: '#e6ece4', line: { width: 0 } },
                    { type: 'line', xref: xa, yref: ya, x0: -0.5, x1: 4.5, y0: 0, y1: 0, line: { color: '#000', width: 1.2 } });
                const points = (R, on, marker, dx, name) => t.push({ type: 'scatter', mode: 'markers', xaxis: xa, yaxis: ya, name, showlegend: false, x: on.map((i) => i + dx), y: on.map((i) => R[i].change), marker,
                    error_y: { type: 'data', symmetric: false, array: on.map((i) => R[i].hi - R[i].change), arrayminus: on.map((i) => R[i].change - R[i].lo), color: marker.line.color, thickness: 1.8, width: 5 },
                    customdata: on.map((i) => [LEN[i], sg(R[i].change), sg(R[i].lo), sg(R[i].hi)]), hovertemplate: `%{customdata[0]} ${X('years', 'anos')}: <b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<extra>${name}</extra>` });
                const idx = [0, 1, 2, 3, 4], c = C[tg];
                points(Q, idx, { size: 13, color: c, line: { color: c, width: 2 } }, 0, cap(tg));
                Q.forEach((q, i) => L.annotations.push({ xref: xa, yref: ya, x: i, y: q.hi, yanchor: 'bottom', yshift: 4, showarrow: false, font: { size: LEN[i] === 5 ? 16.5 : 14, color: '#000' },
                    text: mark(`${sg(q.change)}%`, q.significant) }));
                L[key('xaxis', k)] = { domain: DOM[col(tg)], anchor: ya, range: [-0.5, 4.5], tickvals: idx, ticktext: LEN.map((n, i) => `${n === 5 ? '<b>5</b>' : n}<br>(${Q[i].n})`), linecolor: '#333', zeroline: false, tickangle: 0 };
                L[key('yaxis', k)] = { domain: ROW[r], anchor: xa, range: r ? [-100, 12] : [-22, 44], tickvals: r ? [-100, -75, -50, -25, 0] : [-20, 0, 20, 40], linecolor: '#333', ticks: 'outside', zeroline: false, ...(col(tg) ? {} : { title: { text: r ? '<b>After vs before<br>conversion (%)</b>' : '<b>Last 3 years vs earlier<br>years of the period (%)</b>', standoff: 10 } }) };
                L.annotations.push({ xref: 'paper', yref: 'paper', x: (DOM[col(tg)][0] + DOM[col(tg)][1]) / 2, xanchor: 'center', y: ROW[r][1], yanchor: 'bottom', yshift: 8, showarrow: false, text: `<b>(${'ABCD'[k]}) ${r ? 'After' : 'Before'} conversion to ${tg}</b>` });
                L.annotations.push({ xref: 'paper', yref: 'paper', x: (DOM[col(tg)][0] + DOM[col(tg)][1]) / 2, xanchor: 'center', y: ROW[r][0], yanchor: 'top', yshift: -57, showarrow: false, text: '<b>Years on each side of conversion<br>(number of conversion years)</b>' });
            }));
            for (const [name, marker] of [['Period used in this study', { size: 16, symbol: 'square', color: '#dbe4d8', line: { color: '#dbe4d8', width: 1 } }]]) t.push({ type: 'scatter', mode: 'markers', x: [null], y: [null], name, marker });
            return { traces: t, lay: layout(L), sig: true };
        },
    });
    const box = document.getElementById('cards-figP');
    box.append(rich('div', `<h3>${X('Conclusion', 'Conclusão')}</h3><p>${X('The decrease after conversion does not depend on the length of the period: it is significant and similar from 3 to 15 years (−53 to −57% in pasture and −77 to −83% in agriculture). Five years cover the stages of land preparation and keep 31 conversion years (1990–2020), with 72% of the area converted to pasture and 84% of the area converted to agriculture. Before conversion, the increase for all native vegetation is significant only with longer periods (15 years in pasture; 10 and 15 in agriculture). With five years, it is significant in Forest (Figure 6).', 'A queda depois da conversão não depende do tamanho do período: é significativa e parecida de 3 a 15 anos (−53 a −57% na pastagem e −77 a −83% na agricultura). Cinco anos cobrem as etapas de preparo da área e mantêm 31 anos de conversão (1990–2020), com 72% da área convertida em pastagem e 84% da convertida em agricultura. Antes da conversão, o aumento em toda a vegetação nativa só é significativo com períodos mais longos (15 anos na pastagem; 10 e 15 na agricultura). Com cinco anos, ele é significativo na Floresta (Figura 6).')}</p>`
        + `<h3>${X('Sentence for the paper', 'Frase para o artigo')}</h3><p lang="en">The decrease in burned area after conversion was significant and similar for all period lengths tested (3 to 15 years; −53 to −57% for pasture and −77 to −83% for agriculture; Figure S2). Five years covers the stages of land preparation and retains 31 of the 40 conversion years.</p>`, { class: 'finding' }));
    if (document.getElementById('m23')) { // Methods: only the figure, its caption and the conclusion stay open
        const fold = document.createElement('details'), last = box.lastElementChild;
        fold.className = 'more-notes'; fold.innerHTML = `<summary>${X('How to read, how it was calculated and sentence for the paper', 'Como ler, como foi calculado e frase para o artigo')}</summary>`;
        const notes = box.querySelector('.notes'); if (notes) fold.append(notes);
        fold.append(...[...last.querySelectorAll('h3')][1] ? [last.querySelectorAll('h3')[1], last.querySelectorAll('p')[1]] : []);
        box.append(fold);
    }
}

// ---------------------------------------------------------------- Figure 5
function figure4(dE, dP) {
    const source = trajectorySources(dE);
    const edgeNote = (s) => (s.span === '40' ? X(' Lighter bars: relative years observed for fewer than 10 conversion years.', ' Barras mais claras: anos relativos observados em menos de 10 anos de conversão.') : '');
    const fitNote = (s) => (s.fit === 'yes' ? X(' Bracket: linear slope of the percentage of the converted area burned per year from t = −5 to t = −1, in percentage points (p.p.) per year, with 95% confidence interval (block bootstrap over conversion years; conversions of 1990–2020). * p < 0.05 (Holm).', ' Colchete: inclinação linear da porcentagem da área convertida queimada por ano, de t = −5 a t = −1, em pontos percentuais (p.p.) por ano, com intervalo de confiança de 95% (bootstrap em blocos de anos de conversão; conversões de 1990–2020). * p < 0,05 (Holm).')
        : s.fit === 'rise' ? X(' Bracket: change in burned area in the last three years before conversion compared with the two years before them, with 95% confidence interval (Figure S2; conversions of 1990–2020). * p < 0.05 (Holm).', ' Colchete: mudança da área queimada nos três últimos anos antes da conversão em comparação com os dois anos anteriores a eles, com intervalo de confiança de 95% (Figura S2; conversões de 1990–2020). * p < 0,05 (Holm).') : '');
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
        id: 'fig4s', title: X('Figure S3. Variability of the burned percentage among conversion years, by year relative to conversion', 'Figura S3. Variabilidade da porcentagem queimada entre anos de conversão, por ano relativo à conversão'),
        views: Object.fromEntries([['boxesfix', '-fixed', X('Fixed group, conversions of 1990–2020', 'Grupo fixo, conversões de 1990–2020')], ['boxes', '', X('All conversions, 1986–2025', 'Todas as conversões, 1986–2025')]].map(([k, file, label]) => [k, {
            image: (s) => `figures/fE4-boxes${file}${s.yscale === 'same' ? '-same-scale' : ''}.png`, label,
            desc: X('Variability among conversion years in the percentage of the converted area that burned in each year relative to conversion (t), for native vegetation converted to (a) pasture and (b) agriculture in the Cerrado. For the areas converted in each year from 1986 to 2025, the area burned in each year from 1985 to 2025 was divided by the total converted area, and years were expressed relative to the conversion year. Each box summarizes the conversion years observed at t, and each conversion year contributes one value, regardless of its area. Boxes show the median and interquartile range (IQR); whiskers extend to the most extreme values within 1.5 × IQR; dots are values beyond the whiskers. The solid line is the area-weighted percentage (total burned area divided by total converted area of the conversion years observed at t), with the observed values from t = −5 to t = +5 and a three-year moving average farther from conversion. Green: before conversion; yellow and purple: conversion year and years after conversion. Dashed line: conversion (t = 0); dotted line: t = −5.',
                'Variabilidade, entre os anos de conversão, da porcentagem da área convertida que queimou em cada ano relativo à conversão (t), para vegetação nativa convertida em (a) pastagem e (b) agricultura no Cerrado. Para as áreas convertidas em cada ano de 1986 a 2025, a área queimada em cada ano de 1985 a 2025 foi dividida pela área convertida total, e os anos foram expressos em relação ao ano da conversão. Cada caixa resume os anos de conversão observados em t, e cada ano de conversão entra com um valor, qualquer que seja sua área. As caixas mostram a mediana e o intervalo interquartil (IIQ); as hastes vão até os valores mais extremos dentro de 1,5 × IIQ; os pontos são valores além das hastes. A linha contínua é a porcentagem ponderada pela área (soma da área queimada dividida pela soma da área convertida dos anos de conversão observados em t), com os valores observados de t = −5 a t = +5 e média móvel de três anos nos demais. Verde: antes da conversão; amarelo e roxo: ano da conversão e anos depois dela. Linha tracejada: conversão (t = 0); pontilhada: t = −5.')
                + (file ? X(' Fixed group: areas converted in 1990–2020. The five years before and after conversion, between the dotted lines, are observed for all 31 conversion years; the other years, for 5 to 30 of them.', ' Grupo fixo: áreas convertidas em 1990–2020. Os cinco anos antes e depois da conversão, entre as linhas pontilhadas, são observados em todos os 31 anos de conversão; os outros anos, em 5 a 30 deles.')
                    : X(' The number of conversion years decreases with distance from conversion, from 40 at t = 0 to one at t = −40 (converted in 2025) and at t = +39 (converted in 1986).', ' O número de anos de conversão diminui com a distância da conversão, de 40 em t = 0 a um em t = −40 (convertidas em 2025) e em t = +39 (convertidas em 1986).')) }])),
        controls: [{ key: 'yscale', label: T('Y scale'), options: [['same', X('Same scale in (a) and (b)', 'Mesma escala em (a) e (b)')], ['own', X('Own scale in (a) and (b)', 'Escala própria em (a) e (b)')]] }],
        render() {},
    });
    card({
        id: 'fig4',
        views,
        proposal: { view: 'bars', unit: 'ha', span: 'fix', fit: 'no' },
        controls: [
            unitCtrl(['band', 'bars']),
            { key: 'fit', label: X('Test on the chart', 'Teste no gráfico'), when: ['band', 'bars'], options: [['no', X('Hide', 'Ocultar')], ['yes', X('Slope in the 5 years before conversion', 'Inclinação nos 5 anos antes da conversão')], ['rise', X('Last 3 years before conversion vs the 2 years before them', '3 últimos anos antes da conversão × 2 anos anteriores')]] },
            spanCtrl(['band', 'bars']),
            smoothCtrl(['band']),
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (A) and (B)')], ['same', T('Same scale in (A) and (B)')]], when: ['band', 'bars'] },
        ],
        render(s) {
            const t = [];
            const view = s.view, isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, ticks } = source(s);
            const near = s.span === 'fix', xr = near ? [-FIX - 0.6, FIX + 0.6] : [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const L = { height: 540, hovermode: 'x unified', margin: { l: 100, r: 30, t: 60, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (view === 'band') {
                    t.push(...bands(within(smoothed(series(tg, 'All'), +s.smooth), reach(s)), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, true));
                } else {
                    const r = within(series(tg, 'All'), reach(s));
                    r.tPre = r.tPre.slice(0, -1); r.pre = r.pre.slice(0, -1); // t = 0 belongs to the bars after conversion
                    const hovertemplate = `%{y:${hf}}`;
                    for (const [xs, ys, name, color, show] of [[r.tPre, r.pre, T('Native vegetation (pre-conversion)'), C.native, i === 0], [r.tPost, r.post, `${T(cap(tg))} (${T('post-conversion')})`, post, true]]) {
                        for (const few of [false, true]) {
                            const at = xs.map((x, k) => k).filter((k) => faded(s, xs[k]) === few);
                            if (at.length) t.push({ x: at.map((k) => xs[k]), y: at.map((k) => ys[k]), customdata: at.map((k) => seenAt(s, xs[k])), hovertemplate: `${hovertemplate} (%{customdata} ${X('conversion years', 'anos de conversão')})`, type: 'bar', name, legendgroup: name, showlegend: show && !few, marker: { color, opacity: few ? FADED : 1 }, xaxis: xa, yaxis: ya });
                        }
                    }
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: xr, ...(near ? { tickvals: fixTicks, ticktext: fixText } : { tickvals: ticks.filter((v) => Math.abs(v) !== 5) }), tickangle: 0,
                    title: { text: `<b>${'Years relative to conversion (t = 0)'}</b>`, font: { size: 12.5 } }, showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', title: i ? '' : { text: `<b>${yTitle}</b>`, font: { size: 13 } }, gridcolor: '#d5dad6',
                    linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(s.yscale === 'same' && i ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, `${T('Post-conversion')}<br>(${T(cap(tg))})`).map((a) => ({ ...a, ...(near ? { x: a.x * 0.85, font: { ...a.font, size: 10 } } : {}) })),
                    { xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.04, yanchor: 'bottom', showarrow: false, font: { size: 14 },
                      text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
            });
            if (s.fit !== 'no') {
                const q = TESTS.fig4[0], dec = decimals;
                const top = TARGETS.map((_, i) => Math.max(...t.filter((tr) => tr.xaxis === (i ? 'x2' : 'x')).flatMap((tr) => tr.y.filter((v) => v != null))));
                TARGETS.forEach((_, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', m = (s.yscale === 'same' ? Math.max(...top) : top[i]), row = q.rows[i], p = row[row.length - 1], y = m * 1.1;
                    const [e, ...ci] = row[1].split(' '), u = riseOf(dP, TARGETS[i]), from = s.fit === 'rise' ? -3.4 : -5.4;
                    L[i ? 'yaxis2' : 'yaxis'].range = [0, m * 1.75];
                    L.shapes.push({ type: 'path', xref: xa, yref: ya, path: `M ${from} ${y - m * 0.03} L ${from} ${y} L -0.6 ${y} L -0.6 ${y - m * 0.03}`, line: { color: '#000', width: 1.4 } });
                    L.annotations.push({ xref: xa, yref: ya, x: -3, y, yanchor: 'bottom', xanchor: 'right', xshift: near ? 14 : 4, align: 'right', bgcolor: '#f3f5f3', borderpad: 1, showarrow: false, font: { size: 12, color: '#000' },
                        text: s.fit === 'rise' ? `${mark(`${sg(u.change)}%`, u.significant)}<br><span style="font-size:11px">[${sg(u.lo)}, ${sg(u.hi)}]</span>`
                            : dec(`${mark(`${e} p.p. ${X('per year', 'por ano')}`, q.significant[i])}<br><span style="font-size:11px">${ci.join(' ')}<br>p ${p.startsWith('<') ? p : '= ' + p}</span>`) });
                });
            }
            if (view === 'bars') { L.bargap = 0.15; L.barmode = 'overlay'; }
            // de-duplicate legend: native vegetation once
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L), sig: s.fit !== 'no' };
        },
    });
}

// ---------------------------------------------------------------- Figure 6
function figure5(dE) {
    const FIX = 20, fixTicks = [-20, -15, -10, -5, 0, 5, 10, 15, 20], reach = (q) => (q.span === 'fix' ? FIX : 40), spanNote5 = (q) => spanNote(q, 20, 16); // small panels
    const ownNote = (s) => (s.ylim === 'auto' ? X(' Each panel has its own scale, so compare the shape of the curves, not their height.', ' Cada painel tem sua escala: compare a forma das curvas, não a altura.') : '');
    const source = trajectorySources(dE);
    // the line options have no lighter years, so the note only tells how many conversion years are observed
    const lineNote = (s) => (s.span === 'fix' ? X(' Fixed group: areas converted in 1990–2020. The five years before and after conversion are observed for all 31 conversion years; the other years, for 16 to 30 of them.', ' Grupo fixo: áreas convertidas em 1990–2020. Os cinco anos antes e depois da conversão são observados em todos os 31 anos de conversão; os outros anos, em 16 a 30 deles.') : '');
    const slopeNote = (s) => (s.fit === 'yes' ? X(' Asterisk: slope from t = −5 to t = −1 (Table S2).', ' Asterisco: inclinação de t = −5 a t = −1 (Tabela S2).') + starNote() : '');
    const views = {
        bars: { legend: true, label: T('Bars per year'),
            desc: (s) => X('Same panels (a–h) with one bar per year relative to conversion; the bar at t = 0 is the conversion year.', 'Mesmos painéis (a–h) com uma barra por ano relativo à conversão; a barra em t = 0 é o ano da conversão.') + ownNote(s) + spanNote5(s) + (s.fit === 'yes' ? X(' Bracket with *: the slope from t = −5 to t = −1 is different from zero (p < 0.05, Holm; Table S2), an increase in Forest and a decrease in Grassland.', ' Colchete com *: a inclinação de t = −5 a t = −1 é diferente de zero (p < 0,05, Holm; Tabela S2), um aumento na Floresta e uma diminuição no Campo.') : ''),
            read: () => X('Compare the last green bars before t = 0 with the earlier ones: they rise in Forest (a, e) and in Savanna to agriculture (f).', 'Compare as últimas barras verdes antes de t = 0 com as anteriores: elas sobem na Floresta (a, e) e na Savana para agricultura (f).') },
        together: { legend: true, label: X('Lines with 95% CI, by destination', 'Linhas com IC 95%, por destino'),
            desc: (s) => X('Native vegetation converted to (A) pasture and (B) agriculture. Lines: burned percentage of each native vegetation type in each year relative to conversion; bands: 95% confidence intervals. Grey area: five years before and after conversion.', 'Vegetação nativa convertida em (A) pastagem e (B) agricultura. Linhas: porcentagem queimada de cada fitofisionomia em cada ano relativo à conversão; faixas: intervalo de confiança de 95%. Área cinza: cinco anos antes e depois da conversão.') + smoothNote(s) + lineNote(s) + slopeNote(s),
            read: () => X('Compare the types within the same destination: Forest burns least far from conversion and rises just before it.', 'Compare as fitofisionomias no mesmo destino: a Floresta é a que menos queima longe da conversão e sobe logo antes dela.') },
        dest: { legend: true, label: X('Lines with 95% CI, by vegetation type', 'Linhas com IC 95%, por fitofisionomia'),
            desc: (s) => X('One panel per native vegetation type (A–D). Lines: burned percentage of the areas converted to pasture and to agriculture; bands: 95% confidence intervals. Grey area: five years before and after conversion.', 'Um painel por fitofisionomia (A–D). Linhas: porcentagem queimada das áreas convertidas em pastagem e em agricultura; faixas: intervalo de confiança de 95%. Área cinza: cinco anos antes e depois da conversão.') + ownNote(s) + smoothNote(s) + lineNote(s) + slopeNote(s),
            read: () => X('Compare the two destinations within the same type: before conversion, areas converted to agriculture burn more in Savanna, Grassland and Wetlands.', 'Compare os dois destinos na mesma fitofisionomia: antes da conversão, as áreas convertidas em agricultura queimam mais na Savana, no Campo e nas Áreas úmidas.') },
        periods: { image: 'figures/fE5p-boxes-by-period.png', label: X('By period of conversion, % of converted area', 'Por período de conversão, % da área convertida'),
            desc: X('Same measure for all native vegetation converted to pasture (a–e) and agriculture (f–j), with the conversions split into five periods of 8 years, so each curve follows nearly the same areas from start to end. Each point needs at least 4 conversion years.', 'Mesma medida para toda a vegetação nativa convertida em pastagem (a–e) e agricultura (f–j), com as conversões divididas em cinco períodos de 8 anos, então cada curva acompanha quase as mesmas áreas do começo ao fim. Cada ponto exige pelo menos 4 anos de conversão.'),
            read: () => X('Compare the periods in the same row: the drop after conversion appears in every one of them.', 'Compare os períodos na mesma linha: a queda depois da conversão aparece em todos eles.') },
    };
    // lines with 95% CI: panels by destination (2) or by vegetation type (4)
    function lineChart(s) {
        const { series } = source(s), { hf } = UNIT[s.unit], isF = s.unit === 'frac', four = s.view === 'dest', far = reach(s);
        const panels = four ? TYPES.map((ty) => [ty, TARGETS.map((tg) => [cap(tg), tg, ty, C[tg]])]) : TARGETS.map((tg) => [`Native vegetation to ${tg}`, TYPES.map((ty) => [ty, tg, ty, C[ty]])]);
        const t = [], L = { height: four ? 900 : 600, hovermode: 'closest', separators: '.,', margin: { l: 90, r: 20, t: 50, b: four ? 110 : 125 }, annotations: [], shapes: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: four ? -0.1 : -0.2 } };
        const DOM = [[0, 0.455], [0.545, 1]], ROW = four ? [[0.58, 1], [0, 0.42]] : [[0, 1]];
        panels.forEach(([name, lines], k) => {
            const sx = k ? k + 1 : '', xa = 'x' + sx, ya = 'y' + sx, d = DOM[k % 2], row = ROW[four ? Math.floor(k / 2) : 0], peak = [];
            lines.forEach(([label, tg, ty, color]) => {
                const q = within(smoothed(series(tg, ty), +s.smooth), far), x = [...q.tPre, ...q.tPost.slice(1)], y = [...q.pre, ...q.post.slice(1)], lo = [...q.preLo, ...q.postLo.slice(1)], hi = [...q.preHi, ...q.postHi.slice(1)];
                const o = { xaxis: xa, yaxis: ya, name: label, legendgroup: label, showlegend: !k, hovertemplate: `${label}, t = %{x:.0f}: <b>%{y:${hf}}</b><extra></extra>` };
                const [area, curve] = band(x, y, lo, hi, color, label, { alpha: 0.16, width: 2.6, xaxis: xa, yaxis: ya });
                t.push({ ...area, legendgroup: label }, { ...curve, ...o });
                peak.push(...hi.filter((v) => v != null), ...y.filter((v) => v != null));
            });
            const vline = (x, dash, width) => ({ type: 'line', xref: xa, yref: ya + ' domain', x0: x, x1: x, y0: 0, y1: 1, line: { color: '#000', width, dash } });
            L.shapes.push({ type: 'rect', layer: 'below', xref: xa, yref: ya + ' domain', x0: -5, x1: 5, y0: 0, y1: 1, fillcolor: '#f0f2f0', line: { width: 0 } }, vline(0, 'dash', 1.4), vline(-5, 'dot', 1), vline(5, 'dot', 1));
            L['xaxis' + sx] = { domain: d, anchor: ya, range: [-far - 0.6, far + 0.6], tickvals: s.span === 'fix' ? fixTicks : [-40, -20, 0, 20, 40], tickangle: 0, linecolor: '#333', ticks: 'outside', zeroline: false, title: !four || k > 1 ? { text: '<b>Years relative to conversion (t = 0)</b>' } : '' };
            L['yaxis' + sx] = { domain: row, anchor: xa, range: [0, Math.max(...peak) * (s.fit === 'yes' ? 1.12 : 1.05)], linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none',
                title: k % 2 ? '' : { text: isF ? '<b>Burned area (% of converted<br>area per year)</b>' : '<b>Mean annual burned area<br>(ha per year)</b>', standoff: 10 } };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (d[0] + d[1]) / 2, xanchor: 'center', y: row[1], yanchor: 'bottom', yshift: 10, showarrow: false, text: `<b>(${'ABCD'[k]}) ${name}</b>` });
            if (s.fit === 'yes') L.annotations.push({ xref: xa + ' domain', yref: ya + ' domain', x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'right', showarrow: false, bgcolor: 'rgba(255,255,255,0.85)', font: { size: 12.5, color: '#2f3437' },
                text: `${strong('Slope, t = −5 to −1')}<br>${lines.map(([label, tg, ty]) => mark(label, TESTS.fig5[0].significant[TARGETS.indexOf(tg) * 4 + TYPES.indexOf(ty)])).join('<br>')}` });
        });
        if (s.ylim === 'same') { const top = Math.max(...panels.map((_, k) => L['yaxis' + (k ? k + 1 : '')].range[1])); panels.forEach((_, k) => { L['yaxis' + (k ? k + 1 : '')].range = [0, top]; }); }
        return { traces: t, lay: layout(L), sig: s.fit === 'yes' };
    }
    card({
        id: 'fig5',
        views,
        proposal: { view: 'bars', unit: 'frac', smooth: '1', ylim: 'auto', span: 'fix' },
        controls: [
            unitCtrl(['bars', 'together', 'dest']),
            spanCtrl(['bars', 'together', 'dest']),
            { key: 'fit', label: X('Test on the chart', 'Teste no gráfico'), when: ['bars', 'together', 'dest'], options: [['no', X('Hide', 'Ocultar')], ['yes', X('Significance only (*)', 'Só a significância (*)')]] },
            smoothCtrl(['together', 'dest']),
            { key: 'ylim', label: T('Y scale'), options: [['auto', T('Own scale per panel')], ['same', T('Same scale')]], when: ['bars', 'together', 'dest'] },
        ],
        render(s) {
            if (['together', 'dest'].includes(s.view)) return lineChart(s);
            const t = [], isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, decor, windowLabels, fewTicks } = source(s);
            const near = s.span === 'fix', xr = near ? [-FIX - 0.6, FIX + 0.6] : [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
            const rowDom = [[0.58, 1], [0, 0.42]];
            const L = { height: 760, hovermode: 'x unified', margin: { l: 95, r: 20, t: 50, b: 115 }, annotations: [], shapes: [],
                  legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.14 }, bargap: 0.12, barmode: 'overlay' };
            TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                const r = within(series(tg, ty), reach(s)), postName = `${T(cap(tg))} (${T('post-conversion')})`;
                for (const [xs, ys, name, color] of [[r.tPre.slice(0, -1), r.pre.slice(0, -1), T('Native vegetation (pre-conversion)'), C.native], [r.tPost, r.post, postName, post]])
                    t.push({ x: xs, y: ys, type: 'bar', name, marker: { color, opacity: xs.map((v) => (faded(s, v) ? FADED : 1)) }, xaxis: xa, yaxis: ya, showlegend: false, hovertemplate: `%{y:${hf}}` });
                if (ci === 0) for (const [name, color] of [[T('Native vegetation (pre-conversion)'), C.native], [postName, post]]) // full color in the legend
                    t.push({ x: [null], y: [null], type: 'bar', name, marker: { color }, xaxis: xa, yaxis: ya });
                if (s.fit === 'yes' && TESTS.fig5[0].significant[k - 1]) { // bracket only where the slope is significant
                    const m = Math.max(...r.pre.filter((v) => v != null), ...r.post.filter((v) => v != null)), y = m * 1.06;
                    L['yaxis' + sx + '-top'] = m * 1.38;
                    L.shapes.push({ type: 'path', xref: xa, yref: ya, path: `M -5.5 ${y - m * 0.025} L -5.5 ${y} L -0.5 ${y} L -0.5 ${y - m * 0.025}`, line: { color: '#000', width: 1.3 } });
                    L.annotations.push({ xref: xa, yref: ya, x: -3, y, yanchor: 'bottom', yshift: 1, showarrow: false, font: { size: 20, color: '#000' }, text: '<b>*</b>' });
                }
                L['xaxis' + sx] = { domain: dom, anchor: ya, range: xr, tickvals: near ? [-20, -5, 5, 20] : fewTicks, 
                    showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false,
                    separatethousands: true, exponentformat: 'none', title: ci ? '' : { text: `<b>To ${tg}</b><br>${yTitle}`, font: { size: 12 } },
                    rangemode: 'tozero', ...(L['yaxis' + sx + '-top'] && s.ylim !== 'same' ? { range: [0, L['yaxis' + sx + '-top']] } : {}), ...(s.ylim === 'same' && k > 1 ? { matches: 'y' } : {}) };
                delete L['yaxis' + sx + '-top'];
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, T('Post')).map((a) => ({ ...a, x: near ? a.x * 0.62 : a.x, text: a.text.replace(T('Pre-conversion'), T('Pre')), font: { ...a.font, size: 10 } })),
                    { xref: xa + ' domain', yref: ya + ' domain', x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13 },
                      text: `<b>(${'abcdefgh'[k - 1]})</b> ${ty}` });
            }));
            L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -34, showarrow: false, font: { size: 13, color: '#000' }, text: `<b>${'Years relative to conversion (t = 0)'}</b>` });
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L), sig: s.fit === 'yes' };
        },
    });
}

// ================================================================ Figure 7
function figure6(dB) {
    card({
        id: 'fig6',
        views: { pair: { legend: true, label: X('5 years before × 5 years after', '5 anos antes × 5 anos depois'), desc: '', read: () => {
            const g = (tg) => `${sg(dB[tg].All.change.change)}%`, link = (t) => `<a href="improvements.html#d-why">${t}</a>`;
            return X(`Fixed groups: only the 31 conversion years (1990–2020) with the 5 years before and the 5 years after observed, so the areas are the same on both sides. ${link('Why fixed groups and why five years')}. In all native vegetation, burned area changes by ${g('pasture')} in pasture and ${g('agriculture')} in agriculture (A, B). It decreases in every vegetation type (C, D).`,
                `Grupos fixos: só os 31 anos de conversão (1990–2020) com os 5 anos antes e os 5 depois observados, então as áreas são as mesmas nos dois lados. ${link('Por que grupos fixos e por que 5 anos')}. Em toda a vegetação nativa, a área queimada muda ${g('pasture')} na pastagem e ${g('agriculture')} na agricultura (A, B). Ela diminui em todas as fitofisionomias (C, D).`); } },
            joined: { legend: true, label: X('5 years before × 5 years after, total and types together', '5 anos antes × 5 anos depois, total e fitofisionomias juntos'),
                desc: X('Mean percentage of the converted area that burned per year in the five years before (green) and after (yellow or purple) conversion to (A) pasture and (B) agriculture. First pair of bars: all native vegetation; other pairs: each native vegetation type. Values above the bars: relative change. Same areas before and after, converted in 1990–2020. Error bars: 95% confidence intervals. The two panels have different scales.', 'Porcentagem média da área convertida que queimou por ano nos cinco anos antes (verde) e depois (amarelo ou roxo) da conversão em (A) pastagem e (B) agricultura. Primeiro par de barras: toda a vegetação nativa; outros pares: cada fitofisionomia. Valores acima das barras: mudança relativa. Mesmas áreas antes e depois, convertidas em 1990–2020. Barras de erro: intervalo de confiança de 95%. Os dois painéis têm escalas diferentes.') + starNote(),
                read: () => { const g = (tg) => `${sg(dB[tg].All.change.change)}%`;
                    return X(`Compare the two bars of each pair. Fire decreases in all native vegetation (${g('pasture')} in pasture, ${g('agriculture')} in agriculture) and in every type.`, `Compare as duas barras de cada par. O fogo diminui em toda a vegetação nativa (${g('pasture')} na pastagem, ${g('agriculture')} na agricultura) e em cada fitofisionomia.`); } },
            rise: { legend: true, label: X('Increase before conversion, vs the earlier years', 'Aumento antes da conversão, em relação aos anos anteriores'),
                desc: X('Difference between the mean annual burned area in the five years before conversion (t = −5 to −1) and in the earlier years (t = −31 to −6; zero line) of the same areas, for native vegetation converted to (A) pasture and (B) agriculture. First bar: all native vegetation; other bars: each native vegetation type. Conversions of 1995–2020, with at least five earlier years observed. Error bars: 95% confidence intervals. The two panels have different scales.', 'Diferença entre a área queimada média por ano nos cinco anos antes da conversão (t = −5 a −1) e nos anos anteriores (t = −31 a −6; linha do zero) das mesmas áreas, para vegetação nativa convertida em (A) pastagem e (B) agricultura. Primeira barra: toda a vegetação nativa; outras barras: cada fitofisionomia. Conversões de 1995–2020, com pelo menos cinco anos anteriores observados. Barras de erro: intervalo de confiança de 95%. Os dois painéis têm escalas diferentes.') + starNote(),
                read: () => { const m = (tg, ty) => `${sg(dB[tg][ty].earlier.mean.change)}%`;
                    return X(`Above zero = more fire than in the past of the same areas. Forest has the clear increase: ${m('pasture', 'Forest')} before pasture and ${m('agriculture', 'Forest')} before agriculture. In all native vegetation the difference is small: ${m('pasture', 'All')} and ${m('agriculture', 'All')}. The number of earlier years observed differs among conversion years (5 to 26).`,
                        `Acima de zero = mais fogo do que no passado das mesmas áreas. O aumento claro é na Floresta: ${m('pasture', 'Forest')} antes da pastagem e ${m('agriculture', 'Forest')} antes da agricultura. Em toda a vegetação nativa a diferença é pequena: ${m('pasture', 'All')} e ${m('agriculture', 'All')}. O número de anos anteriores observados varia entre os anos de conversão (5 a 26).`); } } },
        render: (s) => (s.view === 'rise' ? riseChart(dB) : s.view === 'joined' ? { ...directTypes(dB), sig: true } : { ...stacked(directYears(dB), directTypes(dB, TYPES)), sig: true }),
    });
}
// * significant: Holm-corrected p < 0.05 of the test tables (analysis/n6_tests.py; Figure 7: 0 all native vegetation, 1 by type)
// significant values in semi-bold with an asterisk; the others in regular weight, without a mark
const mark = (text, on) => (on ? `<b>${text}*</b>` : text);
// entry of the legend, the same in every figure with a test on the chart
const sigTraces = () => [{ type: 'scatter', mode: 'markers', x: [null], y: [null], name: '<b>*</b> Significant (p < 0.05)', legendrank: 2000, hoverinfo: 'skip', marker: { size: 1, color: 'rgba(0,0,0,0)' } }];
const sigAfter = (i, type) => (type === 'All' ? TESTS.fig6[0].significant[i] : TESTS.fig6[1].significant[i * 4 + TYPES.indexOf(type)]);
const starNote = () => X(' * p < 0.05, corrected for multiple tests (Holm).', ' * p < 0,05, corrigido para vários testes (Holm).');

// Figure 7 (analysis/n2j_before_after.py): burned % per year, 5 years before x 5 after
const rateBars = (R) => ({ type: 'data', symmetric: false, array: R.map((r) => r.hi - r.rate), arrayminus: R.map((r) => r.rate - r.lo), color: '#333', thickness: 1, width: 2 });
function directPanels(dB, draw1, xaxis, xTitle) {
    const t = [], L = { height: 540, hovermode: 'closest', barmode: 'group', bargap: 0.2, annotations: [], shapes: [], separators: '.,', margin: { l: 90, r: 15, t: 60, b: 125 },
        font: { family: FONT.family, size: 14, color: '#2f3437' }, legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 1] : [0, 0.45];
        const top = draw1(t, L, tg, i, xa, ya);
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ...xaxis };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, range: [0, top * 1.22], title: i ? '' : { text: '<b>Burned area (% of converted<br>area per year)</b>', font: { size: 13 }, standoff: 12 } };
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
    // means: the line before conversion continues dotted to the right, so the arrow shows the change
    for (const [w, x0, x1] of [[d.pre, -5.45, -0.55], [d.post, 0.55, 5.45]]) L.shapes.push({ type: 'line', xref: xa, yref: ya, x0, x1, y0: w.rate, y1: w.rate, line: { color: '#000', width: 2.4 } });
    L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: -0.55, x1: 5.45, y0: d.pre.rate, y1: d.pre.rate, line: { color: '#000', width: 1.2, dash: 'dot' } });
    const note = (x, y, text, extra) => L.annotations.push({ xref: xa, yref: ya, x, y, showarrow: false, font: { size: 12, color: '#2f3437' }, text, ...extra });
    const late = Math.max(...d.years.filter((r) => r.from > 2).map((r) => r.hi));
    note(5.5, d.pre.rate, `mean <b>${d.pre.rate.toFixed(1)}%</b>`, { xanchor: 'right', yanchor: 'bottom' });
    note(5.5, late, `mean <b>${d.post.rate.toFixed(1)}%</b>`, { xanchor: 'right', yanchor: 'bottom' });
    note(1.7, late, '', { ax: 1.7, ay: d.pre.rate, axref: xa, ayref: ya, showarrow: true, arrowhead: 2, arrowsize: 1.1, arrowwidth: 2.4, arrowcolor: '#000' });
    note(2.0, d.pre.rate - (d.pre.rate - late) * 0.44, mark(`${sg(c.change)}%`, sigAfter(i, 'All')), { xanchor: 'left', yanchor: 'middle', font: { size: 26, color: '#000' } });
    return top;
}, { ticks: 'outside', tickangle: 0, range: [-5.6, 5.6], tickvals: [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], ticktext: ['−5', '−4', '−3', '−2', '−1', '0', '1', '2', '3', '4', '5'] }, 'Years relative to conversion (t = 0)');
const directTypes = (dB, rows = ['All', ...TYPES]) => directPanels(dB, (t, L, tg, i, xa, ya) => {
    const D = rows.map((c) => dB[tg][c]), top = Math.max(...D.flatMap((d) => [d.pre.hi, d.post.hi]));
    for (const [w, name, color, show] of [['pre', '5 years before', C.native, !i], ['post', `5 years after (${tg})`, C[tg], true]]) {
        const R = D.map((d) => d[w]);
        t.push({ type: 'bar', name, showlegend: show, offsetgroup: w, xaxis: xa, yaxis: ya, marker: { color }, x: rows.map((_, k) => k), y: R.map((r) => r.rate), error_y: rateBars(R),
            customdata: R.map((r, k) => [rows[k] === 'All' ? 'All native vegetation' : rows[k], r.lo, r.hi]), hovertemplate: `%{customdata[0]} → ${tg}, ${name.replace(/ \(.*/, '')}<br>${X('Burned', 'Queimado')}: <b>%{y:.2f}%/yr</b> [%{customdata[1]:.2f}, %{customdata[2]:.2f}]<extra></extra>` });
    }
    D.forEach((d, k) => L.annotations.push({ xref: xa, yref: ya, x: k, y: Math.max(d.pre.hi, d.post.hi), yanchor: 'bottom', yshift: 3, showarrow: false, font: { size: 13, color: '#000' }, text: mark(`${sg(d.change.change)}%`, sigAfter(i, rows[k])) }));
    if (rows[0] === 'All') L.shapes.push({ type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
    return top;
}, { ticks: '', range: [-0.55, rows.length - 0.45], tickvals: rows.map((_, k) => k), ticktext: rows.map((v) => (v === 'All' ? 'All native<br>vegetation' : v)), tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } });

// Figure 7: (A, B) burned % per year, 5 years before x 5 after; (C, D) the same means by vegetation type
const plotNarrow = () => { const p = document.querySelector('#fig6 .plot'); return !!p && p.clientWidth < 760; };
// Option of Figure 7: the five years before conversion together, compared with the earlier years of the same areas
// (n2j_before_after.py): (A) pasture and (B) agriculture, all native vegetation and each vegetation type
function riseChart(dB) {
    const rows = ['All', ...TYPES], names = ['All native vegetation', ...TYPES], x = rows.map((_, n) => n), DOM = [[0, 0.45], [0.55, 1]];
    const t = [], L = { height: 600, hovermode: 'closest', bargap: 0.3, separators: '.,', margin: { l: 95, r: 15, t: 50, b: 130 }, annotations: [], shapes: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2 } };
    TARGETS.forEach((tg, i) => {
        const sx = i ? 2 : '', xa = 'x' + sx, ya = 'y' + sx, Q = rows.map((ty) => dB[tg][ty].earlier.mean);
        const hi = Math.max(0, ...Q.map((q) => q.hi)), lo = Math.min(0, ...Q.map((q) => q.lo)), pad = (hi - lo) * 0.12;
        t.push({ type: 'bar', xaxis: xa, yaxis: ya, showlegend: false, x, y: Q.map((q) => q.change), marker: { color: rows.map((ty) => TYPE_COLORS[ty] && ty !== 'All' ? TYPE_COLORS[ty] : C.native) },
            error_y: { type: 'data', symmetric: false, array: Q.map((q) => q.hi - q.change), arrayminus: Q.map((q) => q.change - q.lo), color: '#333', thickness: 1.2, width: 3 },
            customdata: Q.map((q, n) => [names[n], sg(q.change), sg(q.lo), sg(q.hi)]), hovertemplate: '%{customdata[0]}: <b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<extra></extra>' });
        Q.forEach((q, n) => L.annotations.push({ xref: xa, yref: ya, x: n, y: q.change < 0 ? q.lo : q.hi, yanchor: q.change < 0 ? 'top' : 'bottom', yshift: q.change < 0 ? -3 : 3, showarrow: false, font: { size: 14, color: '#000' }, text: mark(`${sg(q.change)}%`, q.significant) }));
        L.shapes.push({ type: 'line', xref: xa + ' domain', yref: ya, x0: 0, x1: 1, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } },
            { type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
        L['xaxis' + sx] = { domain: DOM[i], anchor: ya, range: [-0.6, x.length - 0.4], tickvals: x, ticktext: rows.map((ty) => (ty === 'All' ? 'All native<br>vegetation' : ty)), tickangle: plotNarrow() ? -45 : 0, tickfont: { size: 12 }, linecolor: '#333', ticks: '', zeroline: false };
        L['yaxis' + sx] = { domain: [0, 1], anchor: xa, range: [lo - pad, hi + pad], linecolor: '#333', ticks: 'outside', zeroline: false, title: i ? '' : { text: '<b>Five years before conversion<br>vs earlier years (%)</b>', standoff: 10 } };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (DOM[i][0] + DOM[i][1]) / 2, xanchor: 'center', y: 1, yanchor: 'bottom', yshift: 10, showarrow: false, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    return { traces: t, lay: layout(L), sig: true };
}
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
        L.annotations.push(...f.lay.annotations.map((o) => ref({ ...o, text: r ? o.text.replace('(A) ', '(C) ').replace('(B) ', '(D) ').replace(/Native vegetation (to \w+)/, 'Vegetation types $1') : o.text }, r, ['y'])));
        L.shapes.push(...f.lay.shapes.map((o) => ref(o, r, ['y0', 'y1'])));
    });
    return { traces: t, lay: layout(L) };
}

// ================================================================ Figure 10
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
            const t = [], L = { height: 860, hovermode: 'x unified', barmode: 'group', bargap: 0.18, bargroupgap: 0, margin: { l: 90, r: 20, t: 40, b: 125 }, annotations: [], shapes: [], showlegend: true, legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.13 } };
            const text = (x, y, txt, size, extra = {}) => L.annotations.push({ xref: 'paper', yref: 'paper', x, y, text: txt, showarrow: false, yanchor: 'bottom', font: { size, color: '#000' }, ...extra });
            const all = barRow.map((bar) => TARGETS.map((tg) => stats(tg, !bar))); // row x target
            const span = (r, keys) => { // one y range per row, as in the article
                const v = all[r].flatMap((q) => keys.flatMap((k) => [...q[k].lo, ...q[k].hi])), a = Math.min(...v), b = Math.max(...v), p = (b - a) * (r && barRow[1] ? 0.12 : 0.05);
                return [r ? a - p : Math.max(a - p, barRow[0] ? 0 : -Infinity), b + p];
            };
            const range = [span(0, ['pre', 'post']), span(1, ['delta'])];
            const tested = barRow[1], roof = range[1][1]; // the test uses the months without smoothing, so only the bars show it
            if (tested) range[1][1] += (range[1][1] - range[1][0]) * 0.12;
            TARGETS.forEach((tg, c) => rows.forEach((yd, r) => {
                const k = r * 2 + c + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, Q = all[r][c];
                const unit = r ? ' p.p.' : '%', hf = r ? '+.1f' : '.1f';
                const line = (q, color, name, show) => t.push(...band(idx, q.c, q.lo, q.hi, color, name, { alpha: 0.18, width: 2.6, xaxis: xa, yaxis: ya, hf, showlegend: show })
                    .map((tr) => ({ ...tr, ...(tr.hovertemplate ? { hovertemplate: tr.hovertemplate.replace('}<', `}${unit}<`) } : {}) })));
                const bar = (q, color, name, show) => t.push({ type: 'bar', x: idx, y: q.c, name, marker: { color }, xaxis: xa, yaxis: ya, showlegend: show, offsetgroup: name,
                    error_y: { type: 'data', symmetric: false, array: q.c.map((v, i) => q.hi[i] - v), arrayminus: q.c.map((v, i) => v - Math.max(q.lo[i], r ? -Infinity : 0)), color: '#555', thickness: 0.9, width: 2 },
                    hovertemplate: `${name}: %{y:${hf}}${unit}<extra></extra>` });
                const add = barRow[r] ? bar : line;
                if (r) {
                    L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: barRow[1] ? 0.4 : 1, x1: barRow[1] ? 12.6 : 12, y0: 0, y1: 0, line: { color: '#333', width: 1 }, layer: barRow[1] ? 'above' : 'below' });
                    add(Q.delta, C[tg], X('Post minus pre', 'Depois menos antes'), false);
                    if (tested) { const on = idx.filter((_, i) => TESTS.fig9[1].significant[c * 12 + i]); // asterisk above the months with a significant change
                        t.push({ type: 'scatter', mode: 'text', x: on, y: on.map(() => roof + (range[1][1] - roof) * 0.3), text: on.map(() => '<b>*</b>'), textfont: { size: 18, color: '#000' }, xaxis: xa, yaxis: ya, showlegend: false, hoverinfo: 'skip' }); }
                    if (barRow[1]) Q.delta.c.forEach((v, i) => { if (Math.abs(v) >= 2) // value of the months that changed most
                        L.annotations.push({ xref: xa, yref: ya, x: i + 1, y: v > 0 ? Q.delta.hi[i] : Q.delta.lo[i], yanchor: v > 0 ? 'bottom' : 'top', showarrow: false, font: { size: 10.5, color: '#2f3437' }, text: `<b>${sg(v)}</b>` }); });
                } else {
                    add(Q.pre, C.native, X('Before conversion (native vegetation)', 'Antes da conversão (vegetação nativa)'), !c);
                    add(Q.post, C[tg], X(`After conversion (${tg})`, `Depois da conversão (${T(cap(tg)).toLowerCase()})`), true);
                }
                const axis = { showgrid: false, linecolor: '#000', ticks: 'outside', zeroline: false, tickfont: { size: 12 } };
                L['xaxis' + sx] = { ...axis, domain: cols[c], anchor: ya, range: barRow[r] ? [0.4, 12.6] : [1, 12], tickvals: idx, ticktext: M, tickangle: 'auto', autotickangles: [0, -45, -90], title: r ? axisTitle(T('Month')) : '' };
                L['yaxis' + sx] = { ...axis, domain: yd, anchor: xa, range: range[r], showgrid: true, gridcolor: '#e1e5e1',
                    title: c ? '' : axisTitle(r ? X('Monthly share difference<br>(post minus pre, p.p.)', 'Diferença da proporção mensal<br>(depois menos antes, p.p.)') : X('Monthly share of<br>annual burned area (%)', 'Proporção mensal da<br>área queimada anual (%)')) };
                text(cols[c][0], yd[1] + 0.012, `<b>(${'ABCD'[k - 1]})</b> ${X('Native vegetation to', 'Vegetação nativa →')} ${T(cap(tg)).toLowerCase()}`, 13, { xanchor: 'left' });
            }));
            text(0.5, 0.985, `<b>${X('Normalized seasonality within converted pixels', 'Sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            text(0.5, 0.41, `<b>${X('Change in normalized seasonality within converted pixels', 'Mudança na sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            return { traces: t, lay: layout(L), sig: tested ? { y: -0.13 } : false };
        },
    });
}

// ---------------------------------------------------------------- key messages
// Four messages and two small charts from Figure 7, and one paragraph with the results that support them.
// Numbers are computed from the same data as the figures (every fire counted).
function keyMessages(d7, dB, dG) {
    C = PAPER_COLORS.fig6;
    const ci = (r) => `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]`, ch = (tg, v = 'All') => dB[tg][v].change;
    const top = (tg) => dB[tg].All.years.filter((r) => r.from < 0).reduce((a, r) => (r.rate > a.rate ? r : a));
    const once = (tg, w) => fmt(d7[tg][w][d7.classes.indexOf('1 or more')]);
    const typeName = (ty) => X(ty, { Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas' }[ty]);
    const days = (k) => { const r = TESTS.fig9[0].rows[k]; return Math.abs(parseInt(r[r.length - 3].replace('−', '-'), 10)); }; // shift of the mean date of fire
    const both = (a, b) => X(`Pasture ${a}; agriculture ${b}`, `Pastagem ${a}; agricultura ${b}`);
    const drop = (tg) => fmt(-ch(tg).change), mean = (tg, w) => `${fmt(dB[tg].All[w].rate, 1)}%`;
    const order = (tg) => [...TYPES].sort((a, b) => ch(tg, a).change - ch(tg, b).change), ex = (tg, k) => { const v = order(tg).at(k); return `${typeName(v)} (${sg(ch(tg, v).change)}%)`; };

    // the messages follow Figure 7; the other figures support them
    const points = [
        [X(`Burned area fell by ${drop('pasture')}% after conversion to pasture and ${drop('agriculture')}% after conversion to agriculture`, `A área queimada caiu ${drop('pasture')}% depois da conversão para pastagem e ${drop('agriculture')}% depois da conversão para agricultura`),
         X(`From ${mean('pasture', 'pre')} to ${mean('pasture', 'post')} of the converted area per year in pasture (${ci(ch('pasture'))}) and from ${mean('agriculture', 'pre')} to ${mean('agriculture', 'post')} in agriculture (${ci(ch('agriculture'))}), five years before and after conversion, in the same areas. (Figure 7A, B)`, `De ${mean('pasture', 'pre')} para ${mean('pasture', 'post')} da área convertida por ano na pastagem (${ci(ch('pasture'))}) e de ${mean('agriculture', 'pre')} para ${mean('agriculture', 'post')} na agricultura (${ci(ch('agriculture'))}), cinco anos antes e depois da conversão, nas mesmas áreas. (Figura 7A, B)`)],
        [X('Fire decreased in every native vegetation type, in both destinations', 'O fogo diminuiu em todas as fitofisionomias, nos dois destinos'),
         X(`Largest and smallest decreases: ${ex('pasture', 0)} and ${ex('pasture', -1)} in pasture; ${ex('agriculture', 0)} and ${ex('agriculture', -1)} in agriculture. (Figure 7C, D)`, `Maior e menor queda: ${ex('pasture', 0)} e ${ex('pasture', -1)} na pastagem; ${ex('agriculture', 0)} e ${ex('agriculture', -1)} na agricultura. (Figura 7C, D)`)],
        [X(`Fire peaked ${-top('pasture').from} year before conversion to pasture and ${-top('agriculture').from} years before conversion to agriculture`, `O pico do fogo foi ${-top('pasture').from} ano antes da conversão para pastagem e ${-top('agriculture').from} anos antes da conversão para agricultura`),
         X(`At the peak, ${fmt(top('pasture').rate, 1)}% (pasture) and ${fmt(top('agriculture').rate, 1)}% (agriculture) of the converted area burned in the year. (Figure 7A, B)`, `No pico, queimaram no ano ${fmt(top('pasture').rate, 1)}% (pastagem) e ${fmt(top('agriculture').rate, 1)}% (agricultura) da área convertida. (Figura 7A, B)`)],
        [X('The decrease occurred in all the 31 conversion years', 'A queda ocorreu em todos os 31 anos de conversão'),
         X(`Fire was lower after conversion in ${dG.pasture.n_fall} of 31 conversion years in pasture and in ${dG.agriculture.n_fall} of 31 in agriculture. (Table S1)`, `O fogo foi menor depois da conversão em ${dG.pasture.n_fall} de 31 anos de conversão na pastagem e em ${dG.agriculture.n_fall} de 31 na agricultura. (Tabela S1)`)],
    ];
    const support = X(`<b>Supporting results.</b> Area burned at least once in five years: ${once('agriculture', 'before')}% before and ${once('agriculture', 'after')}% after conversion to agriculture; ${once('pasture', 'before')}% and ${once('pasture', 'after')}% for pasture (Figure 8). Mean date of fire: ${days(0)} days later in pasture and ${days(2)} days earlier in agriculture (Figure 10).`,
        `<b>Resultados de apoio.</b> Área queimada pelo menos uma vez em cinco anos: ${once('agriculture', 'before')}% antes e ${once('agriculture', 'after')}% depois da conversão para agricultura; ${once('pasture', 'before')}% e ${once('pasture', 'after')}% na pastagem (Figura 8). Data média do fogo: ${days(0)} dias mais tarde na pastagem e ${days(2)} dias mais cedo na agricultura (Figura 10).`);

    const base = { height: 250, barmode: 'group', bargap: 0.25, showlegend: false, hovermode: false };
    // condensed Figure 7: the same bars and means, without intervals; the change is the largest text
    const ts = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], dest = { pasture: X('Pasture', 'Pastagem'), agriculture: X('Agriculture', 'Agricultura') }, quiet = { showgrid: false, zeroline: false, ticks: '', tickfont: { size: 14 } };
    const mini = (build, xaxis) => {
        const t = [], L = { ...base, height: 330, margin: { l: 10, r: 10, t: 34, b: 34 }, annotations: [], shapes: [] };
        TARGETS.forEach((tg, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.53, 1] : [0, 0.47];
            const top = build(t, L, tg, i, xa, ya);
            L[i ? 'xaxis2' : 'xaxis'] = { ...quiet, domain: dom, anchor: ya, linecolor: '#333', tickangle: 0, ...xaxis };
            L[i ? 'yaxis2' : 'yaxis'] = { ...quiet, anchor: xa, showticklabels: false, showline: false, range: [0, top] };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1, yanchor: 'bottom', yshift: 6, showarrow: false, font: { size: 17, color: '#000' }, text: `<b>${dest[tg]}</b>` });
        });
        return { t, L: { ...L, annotations: L.annotations.map((a) => ({ ...a, text: semi(a.text) })) } };
    };
    const years = mini((t, L, tg, i, xa, ya) => {
        const d = dB[tg].All, Y = ts.map((v) => d.years.find((r) => r.from === v).rate), top = Math.max(...Y);
        t.push({ type: 'bar', x: ts, y: Y, hoverinfo: 'skip', marker: { color: ts.map((v) => (v < 0 ? C.native : v ? C[tg] : '#c9cdca')) }, xaxis: xa, yaxis: ya });
        for (const [w, x0, x1] of [[d.pre, -5.45, -0.55], [d.post, 0.55, 5.45]]) L.shapes.push({ type: 'line', xref: xa, yref: ya, x0, x1, y0: w.rate, y1: w.rate, line: { color: '#000', width: 2.4 } });
        L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: -0.55, x1: 5.45, y0: d.pre.rate, y1: d.pre.rate, line: { color: '#000', width: 1.2, dash: 'dot' } });
        const late = Math.max(...Y.slice(8)), note = (x, y, text, extra) => L.annotations.push({ xref: xa, yref: ya, x, y, showarrow: false, font: { size: 15, color: '#2f3437' }, text, ...extra });
        note(5.5, d.pre.rate, `<b>${fmt(d.pre.rate, 1)}%</b>`, { xanchor: 'right', yanchor: 'bottom' });
        note(5.5, Math.max(late, d.post.rate), `<b>${fmt(d.post.rate, 1)}%</b>`, { xanchor: 'right', yanchor: 'bottom' });
        note(1.4, Math.max(Y[6], d.post.rate) * 1.04, '', { ax: 1.4, ay: d.pre.rate, axref: xa, ayref: ya, showarrow: true, arrowhead: 2, arrowsize: 1.1, arrowwidth: 2.6, arrowcolor: '#000' });
        note(1.8, d.pre.rate - (d.pre.rate - late) * 0.45, mark(`${sg(d.change.change)}%`, sigAfter(i, 'All')), { xanchor: 'left', yanchor: 'middle', font: { size: 34, color: '#000' } });
        return top * 1.12;
    }, { range: [-5.6, 5.6], tickvals: [-5, -3, -1, 0, 1, 3, 5], ticktext: ['−5', '−3', '−1', '0', '1', '3', '5'] });
    const types = mini((t, L, tg, i, xa, ya) => {
        const D = TYPES.map((v) => dB[tg][v]), top = Math.max(...D.map((d) => d.pre.rate));
        for (const [w, color] of [['pre', C.native], ['post', C[tg]]]) t.push({ type: 'bar', x: [0, 1, 2, 3], y: D.map((d) => d[w].rate), offsetgroup: w, hoverinfo: 'skip', marker: { color }, xaxis: xa, yaxis: ya });
        D.forEach((d, k) => L.annotations.push({ xref: xa, yref: ya, x: k, y: d.pre.rate, yanchor: 'bottom', yshift: 2, showarrow: false, font: { size: 18, color: '#000' }, text: mark(`${sg(d.change.change)}%`, sigAfter(i, TYPES[k])) }));
        return top * 1.16;
    }, { range: [-0.55, 3.55], tickvals: [0, 1, 2, 3], ticktext: TYPES.map((v) => typeName(v).replace('Áreas úmidas', 'Áreas<br>úmidas')) });
    types.L.margin = { ...types.L.margin, b: 46 };
    const charts = [
        { h: X('Fire decreases after conversion', 'O fogo diminui depois da conversão'), t: years.t, L: years.L,
          key: X('Percentage of the converted area that burned in each year, from five years before to five years after conversion (0 = conversion year). Black lines: means of the five years. Condensed from Figure 7A, B.', 'Porcentagem da área convertida que queimou em cada ano, de cinco anos antes a cinco anos depois da conversão (0 = ano da conversão). Linhas pretas: médias dos cinco anos. Resumo da Figura 7A, B.') },
        { h: X('The decrease occurs in every native vegetation type', 'A queda ocorre em todas as fitofisionomias'), t: types.t, L: types.L,
          key: X('Mean percentage of the converted area that burned per year in the five years before and after conversion. Condensed from Figure 7C, D.', 'Porcentagem média da área convertida que queimou por ano nos cinco anos antes e depois da conversão. Resumo da Figura 7C, D.') },
    ];

    const sec = el('section', { class: 'section stories', id: 'highlights' });
    sec.append(el('h2', {}, X('Key messages (draft)', 'Mensagens-chave (rascunho)')));
    const list = el('ul', { class: 'spaced' });
    points.forEach(([h, d]) => list.append(el('li', {}, el('b', {}, h), el('br'), el('span', { class: 'source' }, d))));
    const grid = el('div', { class: 'story-grid', style: 'margin-top:1.1rem;grid-template-columns:minmax(0,1fr)' });
    const swatch = (tg) => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:2px;background:${C[tg]};margin:0 .3em 0 .6em"></span>`;
    const note = el('p', { class: 'source', style: 'margin-top:.7rem' });
    note.innerHTML = X(`${swatch('native')}five years before ${swatch('pasture')}after, pasture ${swatch('agriculture')}after, agriculture. <b>*</b> significant (p < 0.05, Holm). Brackets in the text: 95% confidence interval. Areas converted in 1990–2020.`,
        `${swatch('native')}cinco anos antes ${swatch('pasture')}depois, pastagem ${swatch('agriculture')}depois, agricultura. <b>*</b> significativo (p < 0,05, Holm). Entre colchetes, no texto: intervalo de confiança de 95%. Áreas convertidas em 1990–2020.`);
    const sup = el('p', {}); sup.innerHTML = support;
    sec.append(list, grid, note, sup);
    (document.getElementById('cards-keymsg') || document.getElementById('cards')).append(sec);
    for (const c of charts) {
        const plot = el('div', { class: 'story-plot' });
        grid.append(el('div', { class: 'story' }, el('h3', {}, c.h), el('div', { class: 'story-scroll' }, plot), el('p', { class: 'story-key' }, c.key)));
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
    await document.fonts.load('800 12px Montserrat').catch(() => null);
    await document.fonts.ready; // legends are measured with Montserrat, not the fallback font
    const [fE, f3, f9, f7s, fB, fT, fG, fP] = await Promise.all([getJSON('fig4-6-every-fire'), getJSON('fig3'), getJSON('fig9').catch(() => null), getJSON('fig7-share'), getJSON('fig6-before-after'), getJSON('tests'), getJSON('fixed-groups-31'), getJSON('period-length')]);
    TESTS = fT;
    keyMessages(f7s, fB, fG);
    figure3(f3);
    figure4(fE, fP);
    figure5(fE);
    figure6(fB);
    figure7(f7s);
    if (f9) figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
