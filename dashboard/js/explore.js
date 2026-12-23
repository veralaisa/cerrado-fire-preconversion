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
    fig7s: { native: '#446b3c', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // same as Figure 7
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
function draw(div, traces, lay, name) {
    [traces, lay] = largerChart(traces, lay);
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
function card({ id, title, intro, controls = [], views, render }) {
    const sec = el('section', { class: 'section', id });
    if (title) sec.append(el('h2', {}, title)); // main figures take the title of their section
    if (intro) sec.append(el('p', { class: 'source', style: 'margin:-0.4rem 0 1rem' }, intro));
    const state = { view: Object.keys(views)[0] };
    const bar = el('div', { class: 'controls' });
    if (Object.keys(views).length > 1) bar.append(select(T('Chart type'), Object.entries(views).map(([k, v]) => [k, v.label]), state, 'view'));
    for (const c of controls) bar.append(select(c.label, c.options, state, c.key, c.when));
    state._bar = bar;
    const dl = el('button', { class: 'btn', type: 'button' }, T('Download PNG'));
    bar.append(dl);
    const desc = el('div', { class: 'chart-desc' });
    const howto = el('div', { class: 'chart-read' });
    const plot = el('div', { class: 'plot' });
    sec.append(bar, desc, howto, plot);
    (document.getElementById('cards-' + id) || document.getElementById('cards')).append(sec);
    const update = () => {
        const v = views[state.view];
        desc.textContent = typeof v.desc === 'function' ? v.desc(state) : v.desc;
        const r = v.read ? v.read(state) : (READ[id] || {})[state.view];
        howto.innerHTML = r ? `<b>${T('How to read:')}</b> ${r}` : '';
        howto.style.display = r ? '' : 'none';
        for (const node of bar.querySelectorAll('.control')) if (node._when) node.style.display = node._when(state) ? '' : 'none';
        for (const node of bar.querySelectorAll('[data-when]')) {
            node.style.display = node.dataset.when.split(',').includes(state.view) ? '' : 'none';
        }
        C = PAPER_COLORS[id];
        if (views[state.view].image) {
            Plotly.purge(plot); plot.innerHTML = '';
            plot.append(el('img', { src: views[state.view].image, alt: id, style: 'max-width:100%;height:auto;display:block;margin:0 auto' }));
            return;
        }
        if (plot.querySelector(':scope > img')) plot.innerHTML = '';
        const { traces, lay } = render(state);
        draw(plot, traces, views[state.view].legend ? lay : directLabels(traces, lay), `${id}-${state.view}`);
    };
    bar.addEventListener('change', update);
    dl.addEventListener('click', () => (views[state.view].image ? window.open(views[state.view].image, '_blank') : Plotly.downloadImage(plot, { format: 'png', scale: 4, filename: `${id}-${state.view}`,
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
    const burnedCtrl = (when) => ({ key: 'burned', label: X('Panel (b)', 'Painel (b)'), when, options: [['own', X('Hectares, own scale', 'Hectares, escala própria')],
        ['same', X('Hectares, same scale as (a)', 'Hectares, mesma escala de (a)')], ['pct', X('% of the converted area', '% da área convertida')]] });
    const burnedNote = (s) => (s.burned === 'pct' ? X(' In (b), each bar is the % of the area converted in that year that burned in the same year; the colors show how much each class contributes to it.', ' Em (b), cada barra é a % da área convertida naquele ano que queimou no mesmo ano; as cores mostram quanto cada classe contribui.')
        : s.burned === 'same' ? X(' Both panels have the same scale.', ' Os dois painéis têm a mesma escala.') : X(' The two panels have different units.', ' Os dois painéis têm unidades diferentes.'));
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

    // Supplement, fewer panels: the same two panels as Figure 3, stacked by native vegetation type
    function stackedTypes(s) {
        const r = twoPanels(s, (m) => TYPES.map((ty) => {
            const by = d[m + '_by_origin'];
            return { x, ...inUnit(x.map((_, i) => sum(TARGETS.map((tg) => by[tg][ty][i]))), m, s), name: ty, legendgroup: ty, type: 'bar', marker: { color: C[ty] }, hovertemplate: `${ty}: %{customdata:,.0f} ha<extra></extra>` };
        }));
        r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
        return r;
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
        id: 'fig3', views, controls: [burnedCtrl()],
        render(s) {
            const hov = (name) => `${name}: %{customdata:,.0f} ha<extra></extra>`;
            const r = twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, ...inUnit(d[m][k], m, s), name: cap(k), type: 'bar', marker: { color: C[k] }, hovertemplate: hov(cap(k)) })));
            r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
            return r;
        },
    });
    card({
        id: 'fig3s', title: X('Figure S1. Annual conversion and burned area by native vegetation type', 'Figura S1. Conversão anual e área queimada por fitofisionomia'),
        views: { smallmult: { legend: true, label: X('Panel by vegetation type', 'Painel por fitofisionomia'), desc: X('One column per native vegetation type, with all native vegetation first. (a) Area converted each year and (b) area burned in the conversion year, agriculture stacked under pasture; (c) % of the converted area that burned in the conversion year, with the 1986–2025 mean as a dashed line.',
            'Uma coluna por fitofisionomia, com toda a vegetação nativa primeiro. (a) Área convertida em cada ano e (b) área queimada no ano da conversão, agricultura embaixo e pastagem em cima; (c) % da área convertida que queimou no ano da conversão, com a média de 1986–2025 tracejada.') },
            types: { legend: true, label: X('Two panels, types stacked', 'Dois painéis, fitofisionomias empilhadas'), desc: (s) => X('(a) Area converted each year and (b) area burned in the conversion year, pasture and agriculture together, stacked by native vegetation type.',
                '(a) Área convertida em cada ano e (b) área queimada no ano da conversão, pastagem e agricultura juntas, empilhadas por fitofisionomia.') + burnedNote(s) } },
        controls: [burnedCtrl(['types']), { key: 'yshare', label: T('Y scale'), when: ['smallmult'], options: [['free', T('Own scale per panel')], ['shared', T('Same scale along each row')]] }],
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
// Figure S5: burned at least once, by conversion year
function freqByYear(d) {
    const r = twoTargets((tg, i) => [['before', '5 years before', C.native, !i], ['after', `5 years after (${tg})`, C[tg], true]].map(([k, name, color, show]) => ({
        type: 'scatter', mode: 'lines+markers', x: d.years, y: d[tg].by_year[k], name, showlegend: show, line: { color, width: 2.5 }, marker: { color, size: 6 }, hovertemplate: `${name}: %{y:.1f}%<extra></extra>` })),
        { hovermode: 'x unified', yTitle: X('Burned at least once (% of converted area)', 'Queimou pelo menos uma vez (% da área convertida)'),
          xaxis: { range: [1985.3, 2025.7], tickvals: [1986, 1995, 2005, 2015, 2025], title: `<b>${T('Conversion year')}</b>` } });
    for (const ya of ['y domain', 'y2 domain']) for (const [x0, x1] of [[1985.3, 1989.5], [2020.5, 2025.7]]) // fewer than 5 observed years on one side
        r.L.shapes.push({ type: 'rect', xref: ya[1] === '2' ? 'x2' : 'x', yref: ya, x0, x1, y0: 0, y1: 1, fillcolor: 'rgba(120,120,120,0.13)', line: { width: 0 }, layer: 'below' });
    return { traces: r.t, lay: layout(r.L) };
}
// Figure S6: of the land that burned, how many times
function freqRecurrence(d) {
    const names = ['1', '2', '3', '4+'], alpha = [0.3, 0.55, 0.8, 1], one = d.classes.indexOf('1 or more');
    const r = twoTargets((tg, i) => names.map((n, k) => {
        const y = ['before', 'after'].map((w) => 100 * d[tg][w][k] / d[tg][w][one]);
        return { type: 'bar', name: X(`${n} fire${n === '1' ? '' : 's'}`, `${n} fogo${n === '1' ? '' : 's'}`), legendgroup: n, showlegend: !i, x: [0, 1], y, marker: { color: [rgba(C.native, alpha[k]), rgba(C[tg], alpha[k])], line: { color: '#fff', width: 1 } },
                 text: y.map((v) => (v >= 4 ? `<b>${fmt(v)}%</b>` : '')), textposition: 'inside', insidetextanchor: 'middle', textangle: 0, constraintext: 'none', textfont: { size: 12.5, color: k > 1 ? '#fff' : '#222' }, hovertemplate: `${n}: %{y:.1f}%<extra></extra>` };
    }), { barmode: 'stack', bargap: 0.35, hovermode: 'closest', yTitle: X('% of the burned area', '% da área queimada'), yaxis: { range: [0, 100] },
          xaxis: { range: [-0.6, 1.6], tickvals: [0, 1], ticktext: [X('5 years before', '5 anos antes'), X('5 years after', '5 anos depois')], ticks: '', tickfont: { size: 13 } } });
    r.L.legend.traceorder = 'normal';
    return { traces: r.t, lay: layout(r.L) };
}
// Figure S7: fire rotation = 100 / (% of the area burned per year), from the rates of Figure S4
function fireRotation(dS) {
    const rows = ['All', ...TYPES], names = ['All native<br>vegetation', ...TYPES];
    const r = twoTargets((tg, i) => [['Same-year baseline', rgba(C.native, 0.35), (v) => dS[tg].types.pre[v].frac[0], !i], ['5 years before', C.native, (v) => dS[tg].types.pre[v].frac[1], !i], [`5 years after (${tg})`, C[tg], (v) => dS[tg].types.post[v].frac[1], true]]
        .map(([name, color, f, show]) => { const y = rows.map((v) => 100 / f(v));
            return { type: 'bar', name, showlegend: show, marker: { color }, x: names, y, text: y.map((v) => fmt(v)), textposition: 'outside', constraintext: 'none', textangle: 0, cliponaxis: false, textfont: { size: 11.5 }, hovertemplate: `${name}: %{y:.1f} ${X('years', 'anos')}<extra></extra>` }; }),
        { barmode: 'group', bargap: 0.22, hovermode: 'closest', yTitle: X('Fire rotation (years)', 'Rotação do fogo (anos)'), xaxis: { ticks: '', tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } } });
    return { traces: r.t, lay: layout(r.L) };
}

function figure7(dShare, dS) {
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
    card({
        id: 'fig7s', title: X('Figures S5 to S7. More on fire frequency', 'Figuras S5 a S7. Mais sobre a frequência do fogo'),
        views: {
            year: { legend: true, label: X('Figure S5: by conversion year', 'Figura S5: por ano de conversão'),
                desc: X('% of the area converted in each year that burned at least once in the 5 years before and in the 5 years after conversion. Grey: conversion years with fewer than 5 observed years on one side, so their values are lower by construction.', '% da área convertida em cada ano que queimou pelo menos uma vez nos 5 anos antes e nos 5 anos depois da conversão. Cinza: anos de conversão com menos de 5 anos observados em um dos lados, por isso os valores são menores por construção.'),
                read: () => X('The distance between the lines is the drop in fire. It shows whether the result holds over the four decades.', 'A distância entre as linhas é a queda do fogo. Mostra se o resultado se mantém ao longo das quatro décadas.') },
            again: { legend: true, label: X('Figure S6: recurrence of fire in the areas that burned', 'Figura S6: recorrência do fogo nas áreas que queimaram'),
                desc: X('Only the converted areas that burned at least once in each period: how much of them burned 1, 2, 3 and 4 or more times in 5 years.', 'Só as áreas convertidas que queimaram pelo menos uma vez em cada período: quanto delas queimou 1, 2, 3 e 4 ou mais vezes em 5 anos.'),
                read: () => X('Darker = more fires. Figure 7 shows that a smaller area burns after conversion; this one shows whether the areas that still burn do so repeatedly.', 'Mais escuro = mais fogos. A Figura 7 mostra que uma área menor queima depois da conversão; esta mostra se as áreas que ainda queimam voltam a queimar.') },
            rotation: { legend: true, label: X('Figure S7: fire rotation by vegetation type', 'Figura S7: rotação do fogo por fitofisionomia'),
                desc: X('Fire rotation: years needed to burn an area equal to the whole converted area, at the rate of each period (100 / % burned per year). Each panel has its own scale.', 'Rotação do fogo: anos necessários para queimar uma área igual a toda a área convertida, no ritmo de cada período (100 / % queimada por ano). Cada painel tem sua escala.') + BASE_NOTE,
                read: () => X('Lower bar = more frequent fire. In Forest, the 5 years before conversion are shorter than the baseline: fire comes back sooner.', 'Barra mais baixa = fogo mais frequente. Na Floresta, os 5 anos antes da conversão ficam abaixo da linha de base: o fogo volta mais cedo.') },
        },
        render: (s) => (s.view === 'year' ? freqByYear(dShare) : s.view === 'again' ? freqRecurrence(dShare) : fireRotation(dS)),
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
const BASE_NOTE = X(' Baseline: fire in the same calendar year in native vegetation of the same type, converted to the same use 6 to 15 years later. Example: for areas converted in 2010, the fire of 2008 is compared with the fire of 2008 in areas converted between 2014 and 2023. So a year with much or little fire in the whole Cerrado does not change the result.',
    ' Linha de base: o fogo do mesmo ano do calendário em áreas de vegetação nativa da mesma fitofisionomia, convertidas para o mesmo uso 6 a 15 anos depois. Exemplo: para a área convertida em 2010, o fogo de 2008 é comparado com o fogo de 2008 nas áreas convertidas entre 2014 e 2023. Assim, um ano com muito ou pouco fogo em todo o Cerrado não altera o resultado.');
// second option: the baseline of the article (analysis/n2h_own_baseline.py)
const OWN_NOTE = X(' Baseline: the mean annual burned area of the same converted areas from 6 years before conversion backwards (t ≤ −6). The two periods fall in different calendar years, so the change also includes differences between years and the long-term trend of fire in the Cerrado.',
    ' Linha de base: a área queimada média por ano das próprias áreas convertidas, de 6 anos antes da conversão para trás (t ≤ −6). Os dois períodos caem em anos diferentes do calendário, então a mudança também inclui a diferença entre anos e a tendência do fogo no Cerrado ao longo do tempo.');
const baseCtrl = () => ({ key: 'base', label: X('Baseline', 'Linha de base'), options: [['same', X('Same calendar year', 'Mesmo ano do calendário')], ['own', X('Same areas, 6 or more years before', 'Mesmas áreas, 6 anos ou mais antes')]] });
const baseNote = (s) => (s.base === 'own' ? OWN_NOTE : BASE_NOTE);
function baselineBars(dS) {
    const t = [];
    const L = { height: 540, hovermode: 'closest', barmode: 'overlay', bargap: 0.15, annotations: [], shapes: [], separators: '.,',
        margin: { l: 75, r: 20, t: 60, b: 130 }, font: { family: FONT.family, size: 14, color: '#2f3437' },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    const ns = (r) => (r.lo <= 0 && r.hi >= 0 ? ' ns' : ''); // the 95% interval includes zero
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
                customdata: R.map((r) => [label(r), r.burned, r.expected, `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]${ns(r)}`]),
                hovertemplate: `t = %{customdata[0]}<br>${X('Burned', 'Queimado')}: %{customdata[1]:.2f}%/yr<br>${X('Baseline', 'Linha de base')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
        }
        L.shapes.push({ type: 'rect', xref: xa, yref: yd, x0: -5.5, x1: -0.5, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.09), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: ya, x0: -10.6, x1: 10.6, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } });
        for (const [x, r, what, color] of [[-3, P(-5), '5 yr before', C.native], [5, P(1), '5 yr after', '#2f3437']]) {
            L.annotations.push({ xref: xa, yref: yd, x, y: 0.985, yanchor: 'top', showarrow: false, font: { size: 12, color },
                text: `${what}<br><b style="font-size:15px">${sg(r.change)}%</b>${ns(r)}<br><span style="font-size:11px">[${sg(r.lo)}, ${sg(r.hi)}]</span>` });
        }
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
    const views = {
        bars: { legend: true, label: T('Bars per year'),
            desc: () => X('(A) conversion to pasture, (B) conversion to agriculture. Mean burned area in each year relative to conversion; the bar at t = 0 is the conversion year.', '(A) conversão para pastagem, (B) conversão para agricultura. Área queimada média em cada ano relativo à conversão; a barra em t = 0 é o ano da conversão.'),
            read: () => X('Compare the green bars (before) with the coloured ones (conversion year and after). Fire peaks 1 year before conversion to pasture and 2 years before conversion to agriculture.', 'Compare as barras verdes (antes) com as coloridas (ano da conversão e depois). O fogo tem o pico 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura.') },
        band: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Line: mean burned area in each year relative to conversion; band: 95% confidence interval (where at least 10 conversion years are observed). Dashed line: conversion (t = 0); dotted line: t = −5.', '(A) conversão para pastagem, (B) conversão para agricultura. Linha: área queimada média em cada ano relativo à conversão; faixa: intervalo de confiança de 95% (onde há pelo menos 10 anos de conversão observados). Linha tracejada: conversão (t = 0); pontilhada: t = −5.') + smoothNote(s),
            read: () => X('Left of the dashed line = before conversion, right = after. Look for the peak 1 to 2 years before conversion and the drop from t = 0 onwards.', 'À esquerda da linha tracejada = antes da conversão; à direita = depois. Procure o pico 1 a 2 anos antes da conversão e a queda a partir de t = 0.') },
    };
    card({
        id: 'fig4s', title: X('Figure S2. Variability of the burned percentage among conversion years, by year relative to conversion', 'Figura S2. Variabilidade da porcentagem queimada entre anos de conversão, por ano relativo à conversão'),
        views: { boxes: { image: 'figures/fE4-boxes.png', label: '',
            desc: X('Distribution, among conversion years, of the percentage of the converted area that burned in each year relative to conversion (t), for conversion to (a) pasture and (b) agriculture. Each observation is one conversion year. Boxes: median and interquartile range (IQR); whiskers: values within 1.5 × IQR; dots: values beyond this limit. Solid line: aggregate percentage (total burned area divided by total converted area of all conversion years observed at t). Dashed line: conversion (t = 0); dotted line: t = −5. The farther from t = 0, the fewer conversion years are observed.',
                'Distribuição, entre os anos de conversão, da porcentagem da área convertida que queimou em cada ano relativo à conversão (t), para conversão em (a) pastagem e (b) agricultura. Cada observação é um ano de conversão. Caixas: mediana e intervalo interquartil (IIQ); hastes: valores até 1,5 × IIQ; pontos: valores além desse limite. Linha contínua: porcentagem agregada (soma da área queimada dividida pela soma da área convertida de todos os anos de conversão observados em t). Linha tracejada: conversão (t = 0); pontilhada: t = −5. Quanto mais longe de t = 0, menos anos de conversão são observados.') } },
        render() {},
    });
    card({
        id: 'fig4',
        views,
        controls: [
            unitCtrl(['band', 'bars']),
            smoothCtrl(['band']),
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (A) and (B)')], ['same', T('Same scale in (A) and (B)')]], when: ['band', 'bars'] },
        ],
        render(s) {
            const t = [];
            const view = s.view, isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, ticks } = source(s);
            const xr = [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const L = { height: 540, hovermode: 'x unified', margin: { l: 100, r: 30, t: 100, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        title: { text: `<b>${T('Fire trajectories associated with native vegetation conversion to pasture and agriculture')}</b>`, x: 0.5, xanchor: 'center', font: { size: 17, color: '#000' } },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (view === 'band') {
                    t.push(...bands(smoothed(series(tg, 'All'), +s.smooth), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, true));
                } else {
                    const r = series(tg, 'All');
                    r.tPre = r.tPre.slice(0, -1); r.pre = r.pre.slice(0, -1); // t = 0 belongs to the bars after conversion
                    const hovertemplate = `%{y:${hf}}`;
                    t.push({ x: r.tPre, y: r.pre, hovertemplate, type: 'bar', name: T('Native vegetation (pre-conversion)'), marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: i === 0 });
                    t.push({ x: r.tPost, y: r.post, hovertemplate, type: 'bar', name: `${T(cap(tg))} (${T('post-conversion')})`, marker: { color: post }, xaxis: xa, yaxis: ya });
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: xr, tickvals: ticks,
                    title: `<b>${T('Years relative to transition (t = 0)')}</b>`, showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', title: `<b>${yTitle}</b>`, gridcolor: '#d5dad6',
                    linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(s.yscale === 'same' && i ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, `${T('Post-conversion')}<br>(${T(cap(tg))})`),
                    { xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.04, yanchor: 'bottom', showarrow: false, font: { size: 14 },
                      text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
            });
            if (view === 'bars') { L.bargap = 0.15; L.barmode = 'overlay'; }
            // de-duplicate legend: native vegetation once
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- Figure 5
function figure5(dE, dS) {
    const source = trajectorySources(dE);
    const views = {
        small: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('Top row: conversion to pasture; bottom row: conversion to agriculture; one column per native vegetation type (a–h). Line: mean of each year; band: 95% confidence interval (where at least 10 conversion years are observed).', 'Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura; uma coluna por fitofisionomia (a–h). Linha: média de cada ano; faixa: intervalo de confiança de 95% (onde há pelo menos 10 anos de conversão observados).') + smoothNote(s),
            read: (s) => X('Read across a row to compare vegetation types, preferably in % of the converted area. Fire rises before conversion in Forest (a, e) and, 2 years before, in Savanna to agriculture (f); after conversion it falls in every panel.', 'Leia uma linha para comparar as fitofisionomias, de preferência em % da área convertida. O fogo sobe antes da conversão na Floresta (a, e) e, 2 anos antes, na Savana para agricultura (f); depois da conversão ele cai em todos os painéis.') },
        bars: { legend: true, label: T('Bars per year'),
            desc: () => X('Same panels (a–h) with one bar per year relative to conversion; the bar at t = 0 is the conversion year.', 'Mesmos painéis (a–h) com uma barra por ano relativo à conversão; a barra em t = 0 é o ano da conversão.'),
            read: () => X('Compare the last green bars before t = 0 with the earlier ones: they rise in Forest (a, e) and in Savanna to agriculture (f).', 'Compare as últimas barras verdes antes de t = 0 com as anteriores: elas sobem na Floresta (a, e) e na Savana para agricultura (f).') },
        means: { legend: true, label: X('Baseline, 5 years before and 5 years after', 'Linha de base, 5 anos antes e 5 anos depois'),
            desc: () => X('(A) conversion to pasture, (B) conversion to agriculture. Mean per year for each native vegetation type: same-year baseline, 5 years before and 5 years after conversion. Each panel has its own scale.', '(A) conversão para pastagem, (B) conversão para agricultura. Média por ano de cada fitofisionomia: linha de base do mesmo ano, 5 anos antes e 5 anos depois da conversão. Cada painel tem sua escala.') + BASE_NOTE,
            read: () => X('Dark green above light green = more fire before conversion than in the baseline. Confidence intervals of the change are in Figure S4.', 'Verde-escuro acima do verde-claro = mais fogo antes da conversão que na linha de base. Os intervalos de confiança da mudança estão na Figura S4.') },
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
        const k = s.unit, d = k === 'frac' ? 1 : 0;
        const r = pairOf(s, (tg, i) => [
            ['Same-year baseline', rgba(C.native, 0.35), (ty) => dS[tg].types.pre[ty][k][0], !i],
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
        }), { range: [-15.5, 15.5], tickvals: [-15, -10, -5, 0, 5, 10, 15] }, T('Years relative to transition (t = 0)'));
        return { traces: r.t, lay: layout({ ...r.L, hovermode: 'x unified' }) };
    }
    card({
        id: 'fig5',
        views,
        controls: [
            unitCtrl(['small', 'bars', 'means', 'together']),
            smoothCtrl(['small', 'together']),
            { key: 'ylim', label: T('Y scale'), options: [['auto', T('Own scale per panel')], ['same', T('Same scale')]], when: ['small', 'bars', 'means', 'together'] },
        ],
        render(s) {
            if (s.view === 'means') return means(s);
            if (s.view === 'together') return together(s);
            const t = [], isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, fewTicks } = source(s);
            const xr = [-40.6, 40.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
            const rowDom = [[0.58, 1], [0, 0.42]];
            const L = { height: 760, hovermode: 'x unified', margin: { l: 80, r: 20, t: 50, b: 100 }, annotations: [], shapes: [],
                  legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12 }, bargap: 0.12, barmode: 'overlay' };
            TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                const r = smoothed(series(tg, ty), s.view === 'small' ? +s.smooth : 1), postName = `${T(cap(tg))} (${T('post-conversion')})`;
                if (s.view === 'small') t.push(...bands(r, post, postName, { x: xa, y: ya }, ci === 0));
                else t.push({ x: r.tPre.slice(0, -1), y: r.pre.slice(0, -1), type: 'bar', name: T('Native vegetation (pre-conversion)'), marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: ci === 0, hovertemplate: `%{y:${hf}}` },
                    { x: r.tPost, y: r.post, type: 'bar', name: postName, marker: { color: post }, xaxis: xa, yaxis: ya, showlegend: ci === 0, hovertemplate: `%{y:${hf}}` });
                L['xaxis' + sx] = { domain: dom, anchor: ya, range: xr, tickvals: fewTicks, title: T('Years from transition (t = 0)'),
                    showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false,
                    separatethousands: true, exponentformat: 'none', title: ci ? '' : yTitle,
                    rangemode: 'tozero', ...(s.ylim === 'same' && k > 1 ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, T('Post')).map((a) => ({ ...a, text: a.text.replace(T('Pre-conversion'), T('Pre')), font: { ...a.font, size: 10 } })),
                    { xref: xa + ' domain', yref: ya + ' domain', x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13 },
                      text: `<b>(${'abcdefgh'[k - 1]})</b> ${ty} to ${tg}` });
            }));
            let seen = false;
            for (const tr of t) if (tr.name === T('Native vegetation (pre-conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figure 6
function figure6(dSame, dOwn) {
    const src = (s) => (s.base === 'own' ? dOwn : dSame);
    card({
        id: 'fig6',
        views: { change: { legend: true, label: '',
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. How much more (above zero) or less (below zero) the converted areas burned in each year relative to conversion, compared with the baseline. Lines on the bars: 95% confidence interval; ns: the interval includes zero.', '(A) conversão para pastagem, (B) conversão para agricultura. Quanto as áreas convertidas queimaram a mais (acima de zero) ou a menos (abaixo de zero) em cada ano relativo à conversão, em comparação com a linha de base. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + baseNote(s),
            read: (s) => (s.base === 'own' ? X('Bars above zero = more fire than the same areas had 6 or more years before conversion. For agriculture, fire is above the baseline only 2 years before conversion, and its interval includes zero; for pasture, it is below the baseline in all the years before conversion. From the conversion year on, it falls sharply in both.', 'Barras acima de zero = mais fogo do que as mesmas áreas tinham 6 anos ou mais antes da conversão. Na agricultura, o fogo só fica acima da linha de base 2 anos antes da conversão, e o intervalo inclui o zero; na pastagem, fica abaixo em todos os anos antes da conversão. A partir do ano da conversão, cai muito nas duas.') : X('Dark green bars above zero = more fire than expected before conversion. The peak comes 1 year before conversion to pasture and 2 years before conversion to agriculture; from the conversion year on, fire falls well below the baseline. The light bars are part of the baseline itself, so they stay close to zero.', 'Barras verde-escuras acima de zero = mais fogo que o esperado antes da conversão. O pico vem 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura; a partir do ano da conversão, o fogo cai bem abaixo da linha de base. As barras claras fazem parte da própria linha de base, por isso ficam perto de zero.')) },
        },
        controls: [baseCtrl()],
        render: (s) => baselineBars(src(s)),
    });
    card({
        id: 'fig6s', title: X('Figures S3 and S4. Change from the baseline by native vegetation type', 'Figuras S3 e S4. Mudança em relação à linha de base por fitofisionomia'),
        views: {
            years: { legend: true, label: X('Figure S3: change per year, by vegetation type', 'Figura S3: mudança por ano, por fitofisionomia'),
                desc: (s) => X('Same measure as Figure 6 for each native vegetation type. Top row: conversion to pasture; bottom row: conversion to agriculture. Forest (a, e) has its own scale in each panel, because its change is much larger; the other panels share one scale. The numbers are the mean change in the 5 years before and in the 5 years after conversion. Lines on the bars: 95% confidence interval; ns: the interval includes zero.',
                    'Mesma medida da Figura 6 para cada fitofisionomia. Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura. A Floresta (a, e) tem escala própria em cada painel, porque a mudança é muito maior; os outros painéis usam a mesma escala. Os números são a mudança média nos 5 anos antes e nos 5 anos depois da conversão. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + baseNote(s),
                read: (s) => (s.base === 'own' ? X('Look at the dark green bars (5 years before). Only Forest burns clearly more than in the baseline; Forest burned little there, so a large % is a small area.', 'Olhe as barras verde-escuras (5 anos antes). Só a Floresta queima claramente mais que na linha de base; ela queimava pouco ali, então uma % grande é uma área pequena.') : X('Look at the dark green bars (5 years before). They rise strongly in Forest and, for agriculture, 2 years before conversion in Savanna; in Grassland and Wetlands converted to pasture they fall. Forest burned little in the baseline, so a large % there is a small area.',
                    'Olhe as barras verde-escuras (5 anos antes). Elas sobem muito na Floresta e, para agricultura, 2 anos antes da conversão na Savana; no Campo e nas Áreas úmidas convertidos para pastagem elas caem. A Floresta queimava pouco na linha de base, então uma % grande ali é uma área pequena.')) },
            windows: { legend: true, label: X('Figure S4: 5 years before and after, by vegetation type', 'Figura S4: 5 anos antes e depois, por fitofisionomia'),
                desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean change from the baseline in the 5 years before and in the 5 years after conversion, for all native vegetation and for each type. Each panel has its own scale. Lines on the bars: 95% confidence interval; ns: the interval includes zero.',
                    '(A) conversão para pastagem, (B) conversão para agricultura. Mudança média em relação à linha de base nos 5 anos antes e nos 5 anos depois da conversão, para toda a vegetação nativa e para cada fitofisionomia. Cada painel tem sua escala. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + baseNote(s),
                read: () => X('Green = 5 years before, yellow or purple = 5 years after. Above zero = more fire than the baseline; below = less.', 'Verde = 5 anos antes; amarelo ou roxo = 5 anos depois. Acima de zero = mais fogo que a linha de base; abaixo = menos.') },
        },
        controls: [baseCtrl()],
        render: (s) => (s.view === 'years' ? typeYears : typeWindows)(src(s)),
    });
}
const nsOf = (r) => (r.lo <= 0 && r.hi >= 0 ? ' ns' : ''); // the 95% interval includes zero
const ciBars = (R) => ({ type: 'data', symmetric: false, array: R.map((r) => r.hi - r.change), arrayminus: R.map((r) => r.change - r.lo), color: '#333', thickness: 1, width: 2 });

// Figure S3: the bars of Figure 6 for each native vegetation type
function typeYears(dS) {
    const nc = TYPES.length, gap = 0.06, cw = (1 - gap * (nc - 1)) / nc, rowDom = [[0.57, 0.95], [0, 0.38]];
    const t = [], L = { height: 760, hovermode: 'closest', barmode: 'overlay', bargap: 0.12, annotations: [], shapes: [], separators: '.,', margin: { l: 75, r: 15, t: 40, b: 120 },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12, font: { size: 13 } } };
    TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
        const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, yd = ya + ' domain', dom = [ci * (cw + gap), ci * (cw + gap) + cw];
        const all = dS[tg].type_years[ty], own = ty === 'Forest';
        for (const g of [
            { name: 'Baseline period', color: rgba(C.native, 0.35), keep: (r) => r.to < -5, show: k === 1 },
            { name: '5 years before', color: C.native, keep: (r) => r.from >= -5 && r.to < 0, show: k === 1 },
            { name: `From t = 0 (${tg})`, color: C[tg], keep: (r) => r.from >= 0, show: ci === 0 }]) {
            const R = all.filter(g.keep);
            t.push({ type: 'bar', name: g.name, legendgroup: g.name, showlegend: g.show, xaxis: xa, yaxis: ya, marker: { color: g.color }, x: R.map((r) => r.from), y: R.map((r) => r.change), error_y: ciBars(R),
                customdata: R.map((r) => [`${r.from}`.replace('-', '−'), r.burned, r.expected, `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]${nsOf(r)}`]),
                hovertemplate: `${ty} → ${tg}, t = %{customdata[0]}<br>${X('Burned', 'Queimado')}: %{customdata[1]:.2f}%/yr<br>${X('Baseline', 'Linha de base')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
        }
        const lo = Math.min(...all.map((r) => r.lo)), hi = Math.max(...all.map((r) => r.hi));
        L['xaxis' + sx] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: 'outside', tickangle: 0, range: [-10.6, 10.6], tickvals: [-10, -5, 0, 5, 10], ticktext: ['−10', '−5', '0', '5', '10'], tickfont: { size: 11 } };
        L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, tickfont: { size: 11 },
            range: own ? [lo - (hi - lo) * 0.05, hi + (hi - lo) * 0.28] : [-100, 100], ...(own ? { nticks: 7 } : { dtick: 50 }), title: ci ? '' : '<b>Change from the baseline (%)</b>' };
        L.shapes.push({ type: 'rect', xref: xa, yref: yd, x0: -5.5, x1: -0.5, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.09), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: ya, x0: -10.6, x1: 10.6, y0: 0, y1: 0, line: { color: '#000', width: 1.2 } });
        for (const [x, w, what, color] of [[-5.3, 'pre', '5 yr before', C.native], [5.3, 'post', '5 yr after', '#2f3437']]) {
            const r = dS[tg].types[w][ty];
            L.annotations.push({ xref: xa, yref: yd, x, y: 0.99, yanchor: 'top', showarrow: false, font: { size: 10, color }, text: `${what}<br><b style="font-size:13px">${sg(r.change)}%</b>${nsOf(r)}` });
        }
        L.annotations.push({ xref: xa + ' domain', yref: yd, x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13, color: '#000' },
            text: `<b>(${'abcdefgh'[k - 1]}) ${ty}</b><br><span style="font-size:11px">to ${tg}${own ? ' · own scale' : ''}</span>` });
    }));
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -34, showarrow: false, font: { size: 14 }, text: '<b>Years relative to conversion (t = 0)</b>' });
    return { traces: t, lay: layout(L) };
}

// Figure S4: mean change in the 5 years before and after, for all native vegetation and each type
function typeWindows(dS) {
    const rows = ['All', ...TYPES], names = ['All native<br>vegetation', ...TYPES];
    const t = [], L = { height: 560, hovermode: 'closest', barmode: 'group', bargap: 0.25, bargroupgap: 0.05, annotations: [], shapes: [], separators: '.,', margin: { l: 75, r: 15, t: 50, b: 120 },
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2, font: { size: 13 } } };
    TARGETS.forEach((tg, i) => {
        const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 1] : [0, 0.45], T2 = dS[tg].types;
        const all = rows.flatMap((c) => [T2.pre[c], T2.post[c]]), lo = Math.min(...all.map((r) => r.lo)), hi = Math.max(...all.map((r) => r.hi)), span = hi - lo;
        for (const [w, name, color, show, dx] of [['pre', '5 years before', C.native, !i, -0.19], ['post', `5 years after (${tg})`, C[tg], true, 0.19]]) {
            const R = rows.map((c) => T2[w][c]);
            t.push({ type: 'bar', name, showlegend: show, offsetgroup: w, xaxis: xa, yaxis: ya, marker: { color }, x: rows.map((_, k) => k), y: R.map((r) => r.change), error_y: ciBars(R),
                customdata: R.map((r, k) => [k ? rows[k] : 'All native vegetation', r.frac[0], r.frac[1], `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]${nsOf(r)}`]),
                hovertemplate: `%{customdata[0]} → ${tg}, ${name.replace(/ \(.*/, '')}<br>${X('Baseline', 'Linha de base')}: %{customdata[1]:.2f}%/yr<br>${X('Burned', 'Queimado')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
            R.forEach((r, k) => { const up = r.change >= 0;
                L.annotations.push({ xref: xa, yref: ya, x: k + dx, y: up ? Math.max(r.hi, 0) : Math.min(r.lo, 0), yanchor: up ? 'bottom' : 'top', yshift: up ? 2 : -2, showarrow: false, font: { size: 11.5, color: '#2f3437' }, text: `<b>${sg(r.change)}%</b>${nsOf(r) ? '<br>ns' : ''}` }); });
        }
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#333', ticks: '', range: [-0.55, rows.length - 0.45], tickvals: rows.map((_, k) => k), ticktext: names, tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false, range: [lo - span * 0.13, hi + span * 0.1], title: i ? '' : '<b>Change from the baseline (%)</b>' };
        L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: -0.55, x1: rows.length - 0.45, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } },
            { type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    return { traces: t, lay: layout(L) };
}

// ================================================================ Figure 9
// Same layout as the article (analysis/n4_monthly.py): (A, B) monthly share before and
// after conversion, (C, D) post minus pre. Pasture on the left, agriculture on the right,
// one y scale per row, 3-month moving average, band of ±0.6 SD across conversion years.
function figure9(d) {
    const M = d.months, idx = M.map((_, i) => i + 1);
    const pct = (a, k = 1) => roll(a, 3).map((v) => v * 100 * k);
    const stats = (tg) => {
        const r = d[tg];
        const delta = r.post_share.map((row, i) => row.map((v, j) => (v == null || r.pre_share[i][j] == null ? null : v - r.pre_share[i][j])));
        const m = (rows) => { const c = pct(colMeans(rows)), h = pct(colSds(rows), 0.6); return { c, lo: c.map((v, i) => v - h[i]), hi: c.map((v, i) => v + h[i]) }; };
        return { pre: m(r.pre_share), post: m(r.post_share), delta: m(delta) };
    };
    const views = {
        paper: { legend: true, label: X('As in the paper (A–D)', 'Como no artigo (A–D)'),
            desc: X('(A, B) Mean share of the annual burned area in each month, before and after conversion. (C, D) Share after minus share before. Left: conversion to pasture; right: conversion to agriculture. 3-month moving average; band: ±0.6 standard deviation across conversion years.',
                '(A, B) Proporção média da área queimada do ano em cada mês, antes e depois da conversão. (C, D) Proporção depois menos proporção antes. Esquerda: conversão para pastagem; direita: conversão para agricultura. Média móvel de 3 meses; faixa: ±0,6 desvio-padrão entre os anos de conversão.'),
            read: () => X('Above, a shift of the peak means that the fire season moved. Below, months above zero gained share of the year’s fire after conversion; months below zero lost share.',
                'Em cima, um pico deslocado quer dizer que a estação do fogo mudou. Embaixo, meses acima de zero ganharam proporção do fogo do ano depois da conversão; meses abaixo de zero perderam.') },
        bars: { legend: true, label: X('Bars per month', 'Barras por mês'),
            desc: X('Mean share of the annual burned area in each month, before and after conversion, without smoothing.', 'Proporção média da área queimada do ano em cada mês, antes e depois da conversão, sem suavização.'),
            read: () => X('Compare the two bars of each month: where the coloured bar is taller, that month gained share after conversion.', 'Compare as duas barras de cada mês: onde a barra colorida é maior, o mês ganhou proporção depois da conversão.') },
        quarters: { legend: true, label: X('Bars per quarter', 'Barras por trimestre'),
            desc: X('Same shares, added up by quarter of the year.', 'Mesmas proporções, somadas por trimestre do ano.'),
            read: () => X('The simplest summary: pasture fire moves to October–December; agriculture fire moves to April–June.', 'O resumo mais simples: na pastagem o fogo vai para outubro–dezembro; na agricultura, para abril–junho.') },
        clock: { legend: true, label: X('Circular calendar', 'Calendário circular'),
            desc: X('Same monthly shares around the year, without smoothing; the farther from the centre, the larger the share of the month.', 'Mesmas proporções mensais ao redor do ano, sem suavização; quanto mais longe do centro, maior a proporção do mês.'),
            read: () => X('The coloured shape turning away from the green one shows the shift of the fire season.', 'A forma colorida girando em relação à verde mostra a mudança da estação do fogo.') },
        heat: { legend: true, label: X('Month by conversion year', 'Mês por ano de conversão'),
            desc: X('Each row is a conversion year and each column a month; darker = larger share of the burned area. Top: before conversion; bottom: after. The first and last conversion years have few observed years on one side.', 'Cada linha é um ano de conversão e cada coluna um mês; mais escuro = maior proporção da área queimada. Em cima: antes da conversão; embaixo: depois. Os primeiros e os últimos anos de conversão têm poucos anos observados em um dos lados.'),
            read: () => X('It shows whether the shift appears in all conversion years or only in some of them.', 'Mostra se a mudança aparece em todos os anos de conversão ou só em alguns.') },
    };
    const share = (tg, w) => colMeans(d[tg][w]).map((v) => v * 100); // no smoothing
    function monthBars(groups, names) {
        const add = (v) => groups.map((g) => sum(g.map((m) => v[m])));
        const r = twoTargets((tg, i) => [['pre_share', X('Pre conversion', 'Pré-conversão'), C.native, !i], ['post_share', `${X('Post conversion', 'Pós-conversão')} (${T(cap(tg)).toLowerCase()})`, C[tg], true]].map(([w, name, color, show]) => {
            const y = add(share(tg, w));
            return { type: 'bar', name, showlegend: show, marker: { color }, x: names, y, hovertemplate: `${name}: %{y:.1f}%<extra></extra>`,
                     ...(groups.length < 12 ? { text: y.map((v) => `${fmt(v)}%`), textposition: 'outside', constraintext: 'none', cliponaxis: false } : {}) };
        }), { barmode: 'group', bargap: 0.2, hovermode: 'x unified', yaxis: { matches: 'y', ticksuffix: '%' }, yTitle: X('Share of annual burned area', 'Proporção da área queimada do ano'), xaxis: { ticks: '', tickangle: 'auto', autotickangles: [0, -45, -90] } });
        delete r.L.yaxis.matches;
        return { traces: r.t, lay: layout(r.L) };
    }
    function clock() {
        const t = [], L = { height: 560, margin: { l: 40, r: 40, t: 80, b: 70 }, annotations: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.06, font: { size: 13 } } };
        const top = Math.max(...TARGETS.flatMap((tg) => ['pre_share', 'post_share'].flatMap((w) => share(tg, w))));
        TARGETS.forEach((tg, i) => {
            const sp = i ? 'polar2' : 'polar', dom = i ? [0.55, 1] : [0, 0.45];
            for (const [w, name, color, show] of [['pre_share', X('Pre conversion', 'Pré-conversão'), C.native, !i], ['post_share', `${X('Post conversion', 'Pós-conversão')} (${T(cap(tg)).toLowerCase()})`, C[tg], true]]) {
                const v = share(tg, w);
                t.push({ type: 'scatterpolar', subplot: sp, mode: 'lines+markers', r: [...v, v[0]], theta: [...M, M[0]], fill: 'toself', fillcolor: rgba(color, 0.22), line: { color, width: 2.5 }, marker: { color, size: 5 }, name, showlegend: show, hovertemplate: `%{theta}, ${name}: %{r:.1f}%<extra></extra>` });
            }
            L[sp] = { domain: { x: dom, y: [0, 0.95] }, bgcolor: 'rgba(0,0,0,0)', angularaxis: { direction: 'clockwise', rotation: 90, gridcolor: '#cdd3ce', linecolor: '#5c625e', tickfont: { size: 13 } },
                radialaxis: { range: [0, top * 1.05], dtick: 10, ticksuffix: '%', angle: 90, tickangle: 90, gridcolor: '#cdd3ce', showline: false, tickfont: { size: 10, color: '#777' } } };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.06, yanchor: 'bottom', showarrow: false, font: { size: 14, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
        });
        return { traces: t, lay: layout(L) };
    }
    function heat() {
        const t = [], cols = [[0, 0.455], [0.545, 1]], rows = [[0.55, 0.96], [0, 0.41]];
        const L = { height: 820, hovermode: 'closest', margin: { l: 70, r: 80, t: 40, b: 60 }, annotations: [] };
        TARGETS.forEach((tg, c) => ['pre_share', 'post_share'].forEach((w, r) => {
            const k = r * 2 + c + 1, sx = k > 1 ? k : '', name = r ? X('after', 'depois') : X('before', 'antes');
            t.push({ type: 'heatmap', x: M, y: d[tg].years, z: d[tg][w].map((row) => row.map((v) => (v == null ? null : v * 100))), xaxis: 'x' + sx, yaxis: 'y' + sx, zmin: 0, zmax: 45, showscale: k === 2,
                colorscale: [[0, '#ffffff'], [0.25, '#d9e2d4'], [0.6, '#7f9c76'], [1, '#2c4526']], xgap: 1, ygap: 1, colorbar: { title: { text: '%', side: 'top' }, thickness: 14, len: 0.45, y: 0.76, x: 1.02 }, hovertemplate: `%{y}, %{x}, ${name}: %{z:.1f}%<extra></extra>` });
            L['xaxis' + sx] = { domain: cols[c], anchor: 'y' + sx, showgrid: false, ticks: '', tickangle: 'auto', autotickangles: [0, -45, -90], tickfont: { size: 11 } };
            L['yaxis' + sx] = { domain: rows[r], anchor: 'x' + sx, autorange: 'reversed', tickformat: 'd', showgrid: false, zeroline: false, tickvals: [1986, 1995, 2005, 2015, 2025], title: c ? '' : `<b>${T('Conversion year')}</b>` };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: cols[c][0], xanchor: 'left', y: rows[r][1] + 0.008, yanchor: 'bottom', showarrow: false, font: { size: 13, color: '#000' }, text: `<b>(${'ABCD'[k - 1]})</b> ${X('To', 'Para')} ${T(cap(tg)).toLowerCase()}, ${name}` });
        }));
        return { traces: t, lay: layout(L) };
    }
    card({
        id: 'fig9',
        views, controls: [],
        render(s) {
            if (s.view === 'bars') return monthBars(idx.map((k) => [k - 1]), M);
            if (s.view === 'quarters') return monthBars([[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]], [[0, 2], [3, 5], [6, 8], [9, 11]].map(([a, b]) => `${M[a]}–${M[b]}`));
            if (s.view === 'clock') return clock();
            if (s.view === 'heat') return heat();
            const cols = [[0, 0.455], [0.545, 1]], rows = [[0.58, 0.93], [0, 0.35]];
            const t = [], L = { height: 860, hovermode: 'x unified', margin: { l: 90, r: 20, t: 40, b: 100 }, annotations: [], shapes: [], showlegend: true };
            const text = (x, y, txt, size, extra = {}) => L.annotations.push({ xref: 'paper', yref: 'paper', x, y, text: txt, showarrow: false, yanchor: 'bottom', font: { size, color: '#000' }, ...extra });
            const all = TARGETS.map(stats);
            const span = (keys) => { // one y range per row, as in the article
                const v = all.flatMap((q) => keys.flatMap((k) => [...q[k].lo, ...q[k].hi])), a = Math.min(...v), b = Math.max(...v), p = (b - a) * 0.05;
                return [a - p, b + p];
            };
            const range = [span(['pre', 'post']), span(['delta'])];
            range[0][1] += 7; // room for the legend above the peak
            TARGETS.forEach((tg, c) => rows.forEach((yd, r) => {
                const k = r * 2 + c + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, lg = 'legend' + (c ? 2 : '');
                const add = (q, color, name, show) => t.push(...band(idx, q.c, q.lo, q.hi, color, name, { alpha: 0.18, width: 2.6, xaxis: xa, yaxis: ya, hf: r ? '+.1f' : '.1f', showlegend: show })
                    .map((tr) => ({ ...tr, legend: lg, ...(tr.hovertemplate ? { hovertemplate: tr.hovertemplate.replace('}<', r ? '} p.p.<' : '}%<') } : {}) })));
                if (r) {
                    L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: 1, x1: 12, y0: 0, y1: 0, line: { color: '#333', width: 1 }, layer: 'below' });
                    add(all[c].delta, C[tg], X('Post minus pre', 'Depois menos antes'), false);
                } else {
                    add(all[c].pre, C.native, X('Pre conversion', 'Pré-conversão'), true);
                    add(all[c].post, C[tg], X('Post conversion', 'Pós-conversão'), true);
                    L[lg] = { x: cols[c][0] + 0.01, y: yd[1], xanchor: 'left', yanchor: 'top', orientation: 'v', bgcolor: 'rgba(255,255,255,0.8)', bordercolor: '#ccc', borderwidth: 1, font: { size: 11.5 } };
                }
                const axis = { showgrid: false, linecolor: '#000', ticks: 'outside', zeroline: false, tickfont: { size: 12 } };
                L['xaxis' + sx] = { ...axis, domain: cols[c], anchor: ya, range: [1, 12], tickvals: idx, ticktext: M, tickangle: 'auto', autotickangles: [0, -45, -90], title: r ? axisTitle(T('Month')) : '' };
                L['yaxis' + sx] = { ...axis, domain: yd, anchor: xa, range: range[r],
                    title: c ? '' : axisTitle(r ? X('Monthly share difference<br>(post minus pre, %)', 'Diferença da proporção mensal<br>(depois menos antes, %)') : X('Monthly share of<br>annual burned area (%)', 'Proporção mensal da<br>área queimada anual (%)')) };
                text(cols[c][0], yd[1] + 0.012, `<b>(${'ABCD'[k - 1]})</b> ${X('Native vegetation to', 'Vegetação nativa →')} ${T(cap(tg)).toLowerCase()}`, 13, { xanchor: 'left' });
            }));
            text(0.5, 0.985, `<b>${X('Normalized seasonality within converted pixels', 'Sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            text(0.5, 0.41, `<b>${X('Change in normalized seasonality within converted pixels', 'Mudança na sazonalidade normalizada nos pixels convertidos')}</b>`, 15, { xanchor: 'center' });
            text(0.5, 0, X('Solid line: monthly mean     Shaded band: ±0.6 standard deviation', 'Linha: média mensal     Faixa: ±0,6 desvio-padrão'), 12, { xanchor: 'center', yanchor: 'top', yshift: -62 });
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- key messages
// Five highlights (up to 85 characters each in English, as journals ask) and two small charts.
// Numbers are computed from the same data as the figures (every fire counted).
function keyMessages(dE, dS, d7) {
    C = PAPER_COLORS.fig6;
    const win = (veg, tg, w = 'pre') => dS[tg].types[w][veg];
    const lim = (v) => (Math.abs(v) < 0.5 ? (v < 0 ? '−' : '+') + fmt(Math.abs(v), 1) : sg(v)); // −0.2 instead of 0
    const ci = (r) => `${sg(r.change)}% [${lim(r.lo)}, ${lim(r.hi)}]`;
    const at = (tg, t) => dS[tg].years.find((r) => r.from === t);
    const peak = (tg) => dS[tg].years.filter((r) => r.from < 0).reduce((a, r) => (r.change > a.change ? r : a));
    const once = (tg, w) => fmt(d7[tg][w][d7.classes.indexOf('1 or more')]);
    const post = (tg) => dE.ha.increase.find((r) => r.LULC.startsWith('BIOME') && r.Target === cap(tg));
    const typeName = (ty) => X(ty, { Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas' }[ty]);
    const pP = peak('pasture'), pA = peak('agriculture');
    const both = (a, b) => X(`Pasture ${a}; agriculture ${b}`, `Pastagem ${a}; agricultura ${b}`);

    const points = [
        [X('Fire increases in the 3 years before native vegetation conversion in the Cerrado', 'O fogo aumenta nos 3 anos antes da conversão da vegetação nativa no Cerrado'),
         both(ci(win('All', 'pasture', 'pre3')), ci(win('All', 'agriculture', 'pre3'))) + X(' (Figures 6 and S4)', ' (Figuras 6 e S4)')],
        [X(`The increase peaks ${-pP.from} year before pasture (${sg(pP.change)}%) and ${-pA.from} years before agriculture (${sg(pA.change)}%)`, `O pico é ${-pP.from} ano antes da pastagem (${sg(pP.change)}%) e ${-pA.from} anos antes da agricultura (${sg(pA.change)}%)`),
         X('Figures 4 and 6', 'Figuras 4 e 6')],
        [X(`Forest has the largest increase: ${sg(win('Forest', 'pasture').change)}% before pasture and ${sg(win('Forest', 'agriculture').change)}% before agriculture`, `A Floresta tem o maior aumento: ${sg(win('Forest', 'pasture').change)}% antes da pastagem e ${sg(win('Forest', 'agriculture').change)}% antes da agricultura`),
         X('5 years before conversion (Figures 5, S3 and S4)', '5 anos antes da conversão (Figuras 5, S3 e S4)')],
        [X('Half of the area converted to agriculture burned in the 5 years before conversion', 'Metade da área convertida para agricultura queimou nos 5 anos antes da conversão'),
         X(`Burned at least once: agriculture ${once('agriculture', 'before')}% before and ${once('agriculture', 'after')}% after; pasture ${once('pasture', 'before')}% and ${once('pasture', 'after')}% (Figure 7)`, `Queimou pelo menos uma vez: agricultura ${once('agriculture', 'before')}% antes e ${once('agriculture', 'after')}% depois; pastagem ${once('pasture', 'before')}% e ${once('pasture', 'after')}% (Figura 7)`)],
        [X(`After conversion, burned area falls by ${fmt(-post('pasture').Post)}% in pasture and ${fmt(-post('agriculture').Post)}% in agriculture`, `Depois da conversão, a área queimada cai ${fmt(-post('pasture').Post)}% na pastagem e ${fmt(-post('agriculture').Post)}% na agricultura`),
         X('5 years after compared with 5 years before (Figure 4)', '5 anos depois comparados com 5 anos antes (Figura 4)')],
    ];

    const base = { height: 250, barmode: 'group', bargap: 0.25, showlegend: false, hovermode: false };
    const barsOf = (extra) => ({ type: 'bar', textposition: 'outside', constraintext: 'none', textfont: { size: 11 }, cliponaxis: false, hoverinfo: 'skip', ...extra });
    const ts = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3], yr = TARGETS.map((tg) => ts.map((t) => at(tg, t).change));
    const ty = TARGETS.map((tg) => TYPES.map((v) => win(v, tg)));
    const charts = [
        { h: X('Fire rises before conversion and falls after it', 'O fogo sobe antes da conversão e cai depois'),
          key: X('Years from conversion (0 = conversion year)', 'Anos em relação à conversão (0 = ano da conversão)'),
          t: TARGETS.map((tg, k) => barsOf({ x: ts, y: yr[k], marker: { color: C[tg] }, text: yr[k].map((v, n) => (ts[n] < 0 && v >= 4.5 ? `${sg(v)}%` : '')) })),
          L: { margin: { l: 10, r: 10, t: 22, b: 28 }, yaxis: { visible: false, range: [-86, 45] },
               xaxis: { tickvals: ts, ticktext: ts.map((t) => (t < 0 ? `−${-t}` : t > 0 ? `+${t}` : '<b>0</b>')), showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } },
               shapes: [{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: 0, y1: 0, line: { color: '#333', width: 1 } }] } },
        { h: X('The increase is largest in Forest', 'O aumento é maior na Floresta'),
          key: X('5 years before conversion, by native vegetation type (ns: not significant)', '5 anos antes da conversão, por fitofisionomia (ns: não significativo)'),
          t: TARGETS.map((tg, k) => barsOf({ orientation: 'h', y: TYPES.map(typeName), x: ty[k].map((r) => r.change), marker: { color: C[tg] }, text: ty[k].map((r) => `${sg(r.change)}%${nsOf(r)}`) })),
          L: { margin: { l: 95, r: 15, t: 10, b: 10 }, xaxis: { visible: false, range: [-90, 285] }, yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } },
               shapes: [{ type: 'line', x0: 0, x1: 0, yref: 'paper', y0: 0, y1: 1, line: { color: '#333', width: 1 } }] } },
    ];

    const sec = el('section', { class: 'section stories', id: 'highlights' });
    sec.append(el('h2', {}, X('Key messages (draft)', 'Mensagens-chave (rascunho)')));
    const list = el('ul', { class: 'spaced' });
    points.forEach(([h, d]) => list.append(el('li', {}, el('b', {}, h), el('br'), el('span', { class: 'source' }, d))));
    const grid = el('div', { class: 'story-grid', style: 'margin-top:1.1rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))' });
    const swatch = (tg) => `<span style="display:inline-block;width:.75em;height:.75em;border-radius:2px;background:${C[tg]};margin:0 .3em 0 .6em"></span>`;
    const note = el('p', { class: 'source', style: 'margin-top:.7rem' });
    note.innerHTML = X(`${swatch('pasture')}pasture ${swatch('agriculture')}agriculture. Change (%) from the baseline: native vegetation of the same type still 6 to 15 years from conversion, in the same years. Brackets: 95% confidence interval. All fires are counted, in every year; version 1 counted only the last fire before conversion, which inflated the increase.`,
        `${swatch('pasture')}pastagem ${swatch('agriculture')}agricultura. Mudança (%) em relação à linha de base: vegetação nativa da mesma fitofisionomia ainda a 6–15 anos da conversão, nos mesmos anos. Entre colchetes: intervalo de confiança de 95%. Todos os fogos são contados, em todos os anos; a versão 1 contava só o último fogo antes da conversão, o que inflava o aumento.`);
    const news = el('p', { class: 'source' });
    news.innerHTML = X('<b>New in the figures:</b> burned area also as % of the converted area (Figures 4 and 5), % change from the baseline (Figure 6), fire frequency as % of the converted area (Figure 7), and 95% confidence intervals.',
        '<b>Novidades nas figuras:</b> área queimada também em % da área convertida (Figuras 4 e 5), % de mudança em relação à linha de base (Figura 6), frequência do fogo em % da área convertida (Figura 7) e intervalos de confiança de 95%.');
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
    const [fE, f3, f9, fS, f7s, fO] = await Promise.all([getJSON('fig4-6-every-fire'), getJSON('fig3'), getJSON('fig9').catch(() => null), getJSON('fig4-same-year'), getJSON('fig7-share'), getJSON('fig6-own-baseline')]);
    keyMessages(fE, fS, f7s);
    figure3(f3);
    figure4(fE);
    figure5(fE, fS);
    figure6(fS, fO);
    figure7(f7s, fS);
    if (f9) figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
