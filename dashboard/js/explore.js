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
    : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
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
        xaxis: { showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false },
        yaxis: { gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false,
                 separatethousands: true, exponentformat: 'none' },
        separators: ',.',
    };
    return deepMerge(base, extra);
}
function deepMerge(a, b) {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) {
        out[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object'
            ? deepMerge(a[k], v) : v;
    }
    return out;
}
function draw(div, traces, lay, name) {
    Plotly.react(div, traces, lay, {
        responsive: true, displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d'],
        toImageButtonOptions: { format: 'png', scale: 4, filename: name },
    });
}
// line with a shaded band (two traces)
function band(x, y, lo, hi, color, name, opts = {}) {
    return [
        { x: [...x, ...x.slice().reverse()], y: [...hi, ...lo.slice().reverse()], fill: 'toself',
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
    fig3: {
        stackbar: T('Bar height = year total; the purple part is agriculture. Compare (a) and (b) year by year.'),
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
const EVERY_NOTE = X(' Every fire is counted, in every year it happened. All conversions of 1986–2025.', ' Todos os fogos contam, em cada ano em que ocorreram. Todas as conversões de 1986–2025.');
const CURVE_NOTE = X(' The curve is drawn where at least 10 conversion years are observed (t = −31 to +30). Points far from t = 0 rest on fewer conversion years, so measure the change in Figure 6, which compares the same land in both windows.',
    ' A curva é desenhada onde há pelo menos 10 anos de conversão observados (t = −31 a +30). Pontos longe de t = 0 usam menos anos de conversão, então meça a mudança na Figura 6, que compara as mesmas áreas nas duas janelas.');

const curveNote = EVERY_NOTE + CURVE_NOTE;

// ---------------------------------------------------------------- cards
function card({ id, title, intro, controls = [], views, render }) {
    const sec = el('section', { class: 'section', id });
    sec.append(el('h2', {}, title));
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
        converted: { title: '(a) Native vegetation converted', y: 'Converted area (Mha)', div: 1e6 },
        burned: { title: '(b) Area burned in the conversion year', y: 'Burned area (thousand ha)', div: 1e3 },
    };
    const XTICKS = [1986, 1995, 2005, 2015, 2025];
    // one trace in the unit of its panel; the hover keeps hectares
    const inUnit = (ha, div) => ({ y: ha.map((v) => (v == null ? null : v / div)), customdata: ha });
    const views = {
        stackbar: { legend: true, label: T('Stacked bars (paper)'), desc: X(`(a) Area converted from native vegetation in each year. (b) Part of that area that burned in the same year. Values are stacked (agriculture at the bottom, pasture on top), so the top is the total. The two panels have different units. The first and last years are affected by the temporal filters of MapBiomas.`, `(a) Área convertida de vegetação nativa em cada ano. (b) Parte dessa área que queimou no mesmo ano. Os valores são empilhados (agricultura embaixo, pastagem em cima), então o topo é o total. Os dois painéis têm unidades diferentes. O primeiro e o último ano sofrem efeito dos filtros temporais do MapBiomas.`) },
        smallmult: { legend: true, label: T('Panel grid by vegetation type (supplement)'), desc: T('Candidate supplementary figure. One column per native vegetation type, with all native vegetation first, set apart by a vertical rule. Rows: (a) annual converted area and (b) annual burned area in the conversion year, agriculture stacked under pasture; (c) share of the converted area burned in the conversion year, with the 1986–2025 mean as a dashed line. Column headers give the 1986–2025 totals.') },
    };
    const xAx = (dom, anchor, title = 'Conversion year') => ({ domain: dom, anchor, range: [1985.4, 2025.6], tickvals: XTICKS, tickangle: 0, title: axisTitle(title), tickfont: { size: 12 },
        showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false });
    const yAx = (anchor, title, extra = {}) => ({ anchor, title: axisTitle(title), tickfont: { size: 12 }, rangemode: 'tozero', gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
        zeroline: false, separatethousands: true, exponentformat: 'none', ...extra });

    // two panels side by side; build(metric, axes) returns the traces of one panel
    function twoPanels(s, build) {
        const t = [], L = { height: 500, hovermode: 'x unified', margin: { l: 75, r: 30, t: 100, b: 70 }, annotations: [], separators: '.,',
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: 1.14, yanchor: 'bottom', traceorder: 'reversed' } };
        METRICS.forEach((m, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.56, 1] : [0, 0.44];
            t.push(...build(m, i).map((tr) => ({ ...tr, xaxis: xa, yaxis: ya, showlegend: i === 0 && tr.showlegend !== false })));
            L[i ? 'xaxis2' : 'xaxis'] = xAx(dom, ya);
            L[i ? 'yaxis2' : 'yaxis'] = yAx(xa, s.yscale === 'same' && i ? 'Burned area (Mha)' : PANEL[m].y, s.yscale === 'same' && i ? { matches: 'y' } : {});
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.04, xanchor: 'center', yanchor: 'bottom', showarrow: false,
                                 font: { size: 14, color: '#000' }, text: `<b>${PANEL[m].title}</b>` });
        });
        return { traces: t, lay: layout(L) };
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
                    line: { color: '#555', width: 1.4 } }));
            }
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 0.975, yanchor: 'bottom', showarrow: false,
                font: { size: 13, color: c === 'All' ? C.native : '#2f3437' },
                text: `<b>${c === 'All' ? 'All native vegetation' : c}</b><br><span style="font-size:11px;color:#666">${fmt(totC / 1e6, 1)} Mha ${T('converted, 1986–2025')}<br>${fmt(totB / 1e6, 2)} Mha ${T('burned, 1986–2025')}</span>` });
            rowDom.forEach((yd, r) => {
                const k = ax(r, ci), sx = k > 1 ? k : '', xn = 'x' + sx, yn = 'y' + sx;
                L['xaxis' + sx] = { domain: dom, anchor: yn, showgrid: false, linecolor: '#999', tickvals: [1986, 2005, 2025], range: [1985.5, 2025.5],
                                    showticklabels: r === 2, ticks: 'outside', ticklen: 3, tickfont: { size: 10 }, zeroline: false };
                L['yaxis' + sx] = { domain: yd, anchor: xn, gridcolor: '#eee', linecolor: '#999', rangemode: 'tozero', zeroline: false,
                    tickformat: r === 2 ? '' : '~s', tickfont: { size: 10 }, nticks: r === 2 ? 3 : 5, ticks: 'outside', ticklen: 3,
                    ...(s.yshare === 'shared' && ci > 0 ? { matches: 'y' + (ax(r, 0) > 1 ? ax(r, 0) : '') } : {}),
                    ...(r === 2 ? { ticksuffix: '%' } : {}) };
                if (r < 2) {
                    const metric = r === 0 ? 'converted' : 'burned';
                    for (const tg of ['agriculture', 'pasture']) {
                        t.push({ x, y: get(metric, tg, c), name: cap(tg), legendgroup: tg, showlegend: r === 0 && ci === 0, type: 'scatter', mode: 'lines',
                                 stackgroup: `s${k}`, line: { color: '#000', width: 0.4 }, fillcolor: C[tg], xaxis: xn, yaxis: yn,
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
        L.bargap = 0.2;
        return { traces: t, lay: layout(L) };
    }

    card({
        id: 'fig3', title: T('Figure 3 · Annual conversion and burned area'),
        intro: T('As in the paper: (a) area converted from native vegetation each year; (b) area burned in the year of conversion.'),
        views,
        controls: [
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (a) and (b)')], ['same', T('Same scale in (a) and (b)')]],
              when: ['stackbar'] },
            { key: 'yshare', label: T('Y scale'), options: [['free', T('Own scale per panel')], ['shared', T('Same scale along each row')]], when: ['smallmult'] },
        ],
        render(s) {
            if (s.view === 'smallmult') return smallMultiples(s);
            const hov = (name) => `${name}: %{customdata:,.0f} ha<extra></extra>`;
            const div = (m) => (s.yscale === 'same' ? 1e6 : PANEL[m].div);
            const r = twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, ...inUnit(d[m][k], div(m)), name: cap(k), type: 'bar', marker: { color: C[k] }, hovertemplate: hov(cap(k)) })));
            r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
            return r;
        },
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
    const x = [1, 2, 3, 4], ticks = ['1', '2', '3', '4+'], one = (v) => v.toFixed(1), cols = [[0, 0.42], [0.56, 0.98]], rows = [[0.58, 0.91], [0, 0.33]], all = d.classes.indexOf('1 or more');
    const t = [], L = { height: 880, hovermode: 'closest', bargap: 0.3, margin: { l: 75, r: 45, t: 20, b: 105 }, annotations: [], separators: '.,',
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.1, font: { size: 12 } },
        shapes: [{ type: 'line', xref: 'paper', yref: 'paper', x0: 0.495, x1: 0.495, y0: 0, y1: 1, line: { color: '#e0e0e0', width: 1.5 } },
                 { type: 'line', xref: 'paper', yref: 'paper', x0: 0, x1: 1, y0: 0.475, y1: 0.475, line: { color: '#e0e0e0', width: 1.5 } }] };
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
        L[c ? 'yaxis2' : 'yaxis'] = { ...axis, domain: rows[0], anchor: xa, range: [0, top], gridcolor: '#eee', griddash: 'dash', title: '<b>Converted area (%)</b>' };
        title(c, 0, 'ab'[c], `Before and after conversion to ${tg}<br><span style="font-size:11px;color:#555">Burned at least once: ${one(q.before[all])}% → ${one(q.after[all])}% (${sg(q.change[all])}% [${sg(q.lo[all])}, ${sg(q.hi[all])}])</span>`);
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

function figure7(dShare) {
    const views = {
        share: { legend: true, label: X('As in the paper (a–d), 5 years before and after', 'Como no artigo (a–d), 5 anos antes e depois'),
                 desc: X('(a, b) Share of the converted area by number of fires in the 5 years before and in the 5 years after conversion; the dots are the measured values (labels: before → after) and the curve only joins them. (c, d) Bars: change in percentage points (left axis, own scale in each panel). Line: change in % of the value before conversion (right axis), with its 95% confidence interval (block bootstrap over conversion years). All conversions of 1986–2025.',
                     '(a, b) Parte da área convertida por número de fogos nos 5 anos antes e nos 5 anos depois da conversão; os pontos são os valores medidos (rótulos: antes → depois) e a curva só os une. (c, d) Barras: mudança em pontos percentuais (eixo da esquerda, escala própria em cada painel). Linha: mudança em % do valor de antes da conversão (eixo da direita), com seu intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). Todas as conversões de 1986–2025.'),
                 read: () => X('Above, the distance between the two curves is the area that stopped burning that often. Below, the lower the line, the larger the relative drop.', 'Em cima, a distância entre as duas curvas é a área que deixou de queimar com aquela frequência. Embaixo, quanto mais baixa a linha, maior a queda relativa.') },
        paper: { image: 'figures/f7-fire-frequency-change-in-conversion-col11.png', label: X('Article figure (supplement)', 'Figura do artigo (suplemento)'),
                 desc: X('As in the paper: area by number of fires over all observed years before (up to t = −40) and after (up to t = +40) conversion, with the change below. The observed length differs among conversion years and between the two sides (area-weighted mean for pasture: 16 years before, 24 after).', 'Como no artigo: área por número de fogos em todos os anos observados antes (até t = −40) e depois (até t = +40) da conversão, com a mudança embaixo. O comprimento observado muda entre anos de conversão e entre os dois lados (média ponderada pela área, para pastagem: 16 anos antes, 24 depois).') },
    };
    card({
        id: 'fig7', title: T('Figure 7 · Burned area by fire frequency class'),
        intro: X('Converted land by number of fires, before and after conversion.', 'Terra convertida por número de fogos, antes e depois da conversão.'),
        views,
        controls: [],
        render() {
            return figure7Share(dShare);
        },
    });
}

// ================================================================ Figures 4 and 5
// Shared helpers: one trajectory (pre and post) for a destination and vegetation type.
const EVERY_R = 31; // half-width of the axis when every fire is counted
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
    return { series, bands, decor, windowLabels, ticks: [-30, -20, -10, -5, 0, 5, 10, 20, 30], fewTicks: [-30, -15, -5, 0, 15, 30] };
}
// the two units of Figures 4 and 5
function trajectorySources(dE) {
    const set = { ha: trajectoryTools(dE.ha), frac: trajectoryTools(dE.frac, ',.1f') };
    return (s) => set[s.unit];
}

// ---------------------------------------------------------------- Figure 4
// Figure 6, change per year: fire against the same-year baseline (analysis/n2g_same_year.py)
const BASE_NOTE = X(' Baseline: land of the same native vegetation type and same destination that was still 6 to 15 years away from conversion, in the same calendar years. This removes the effect of years with more or less fire in the whole biome. Every fire is counted; all conversions of 1986–2025 that have a baseline in the same year.',
    ' Linha de base: terra da mesma fitofisionomia e do mesmo destino que ainda estava a 6–15 anos da conversão, nos mesmos anos de calendário. Isso retira o efeito de anos com mais ou menos fogo em todo o bioma. Todos os fogos contam; todas as conversões de 1986–2025 que têm linha de base no mesmo ano.');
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
                error_y: { type: 'data', symmetric: false, array: R.map((r) => r.hi - r.change), arrayminus: R.map((r) => r.change - r.lo), color: '#555', thickness: 1, width: 2 },
                customdata: R.map((r) => [label(r), r.burned, r.expected, `${sg(r.change)}% [${sg(r.lo)}, ${sg(r.hi)}]${ns(r)}`]),
                hovertemplate: `t = %{customdata[0]}<br>${X('Burned', 'Queimado')}: %{customdata[1]:.2f}%/yr<br>${X('Baseline', 'Linha de base')}: %{customdata[2]:.2f}%/yr<br><b>%{customdata[3]}</b><extra></extra>` });
        }
        L.shapes.push({ type: 'rect', xref: xa, yref: yd, x0: -5.5, x1: -0.5, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.09), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: ya, x0: -10.6, x1: 10.6, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } });
        for (const [x, r, what, color] of [[-3, P(-5), '5 yr before', C.native], [5, P(1), '5 yr after', '#2f3437']]) {
            L.annotations.push({ xref: xa, yref: yd, x, y: 0.985, yanchor: 'top', showarrow: false, font: { size: 12, color },
                text: `${what}<br><b style="font-size:15px">${sg(r.change)}%</b>${ns(r)}<br><span style="font-size:11px">[${sg(r.lo)}, ${sg(r.hi)}]</span>` });
        }
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#555', ticks: 'outside', tickangle: 0,
            range: [-10.6, 10.6], tickvals: [-10, -5, 0, 5, 10], ticktext: ['−10', '−5', '0', '5', '10'] };
        // same range in both panels, so one axis title is enough
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false, range: [-90, 80], dtick: 20,
            title: i ? '' : '<b>Change from the baseline (%)</b>' };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.03, yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' }, text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
    });
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -28, showarrow: false, font: { size: 14 }, text: '<b>Years relative to conversion (t = 0)</b>' });
    return { traces: t, lay: layout(L) };
}

function figure4(dE) {
    const source = trajectorySources(dE);
    const views = {
        band: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('(A) conversion to pasture, (B) conversion to agriculture. Mean burned area in each year relative to conversion, without smoothing; band: 95% confidence interval (block bootstrap over conversion years). Dashed line: conversion (t = 0); dotted line: t = −5.', '(A) conversão para pastagem, (B) conversão para agricultura. Área queimada média em cada ano relativo à conversão, sem suavização; faixa: intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). Linha tracejada: conversão (t = 0); pontilhada: t = −5.') + curveNote,
            read: (s) => X('Left of the dashed line = before conversion, right = after. A short peak appears 1 to 2 years before conversion. This curve mixes calendar years with more and less fire, so measure the rise in Figure 6, against the baseline; the clearest change is the drop from t = 0 onwards, deeper in (B) agriculture.', 'À esquerda da linha tracejada = antes da conversão; à direita = depois. Há um pico curto 1 a 2 anos antes da conversão. Esta curva mistura anos de calendário com mais e com menos fogo, então meça o aumento na Figura 6, em relação à linha de base; a mudança mais clara é a queda a partir de t = 0, maior em (B) agricultura.') },
        bars: { legend: true, label: T('Bars per year'),
            desc: (s) => X('Same panels, unsmoothed mean for each year relative to conversion.', 'Mesmos painéis, média sem suavização para cada ano relativo à conversão.') + X(' The bar at t = 0 is the conversion year.', ' A barra em t = 0 é o ano da conversão.') + curveNote,
            read: () => X('Each bar is one year relative to conversion; compare the green bars (before) with the coloured ones (conversion year and after).', 'Cada barra é um ano relativo à conversão; compare as barras verdes (antes) com as coloridas (ano da conversão e depois).') },
        boxes: { image: 'figures/fE4-boxes.png', label: X('Distribution per year (as Ribeiro et al. 2024)', 'Distribuição por ano (como Ribeiro et al. 2024)'),
            desc: X('Share of the converted area that burns in each year relative to conversion, every fire counted, all conversions of 1986–2025. Each box shows the spread among conversion years; the line is the share for all of them together. Same measure and layout as Ribeiro et al. (2024, Communications Earth & Environment), where each point is a 2.5-degree cell.', 'Parte da área convertida que queima em cada ano relativo à conversão, com todos os fogos contados e todas as conversões de 1986–2025. Cada caixa mostra a variação entre anos de conversão; a linha é a proporção de todos juntos. Mesma medida e mesmo desenho de Ribeiro et al. (2024, Communications Earth & Environment), em que cada ponto é uma célula de 2,5 graus.'),
            read: () => X('Dashed line = conversion; dotted line = 5 years before. Look for the short peak just before conversion and the fall after it.', 'Linha tracejada = conversão; pontilhada = 5 anos antes. Procure o pico curto logo antes da conversão e a queda depois dela.') },
    };
    card({
        id: 'fig4', title: T('Figure 4 · Fire trajectories before and after conversion'),
        intro: T('Mean annual burned area in the years before (t < 0) and after (t > 0) conversion of native vegetation, for the whole biome.'),
        views,
        controls: [
            unitCtrl(['band', 'bars']),
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (A) and (B)')], ['same', T('Same scale in (A) and (B)')]], when: ['band', 'bars'] },
        ],
        render(s) {
            const t = [];
            const view = s.view, isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, ticks } = source(s);
            const xr = [-31.6, 31.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const L = { height: 540, hovermode: 'x unified', margin: { l: 100, r: 30, t: 100, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        title: { text: `<b>${T('Fire trajectories associated with native vegetation conversion to pasture and agriculture')}</b>`, x: 0.5, xanchor: 'center', font: { size: 17, color: '#000' } },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (view === 'band') {
                    t.push(...bands(series(tg, 'All'), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, true));
                } else {
                    const r = series(tg, 'All');
                    r.tPre = r.tPre.slice(0, -1); r.pre = r.pre.slice(0, -1); // t = 0 belongs to the bars after conversion
                    const hovertemplate = `%{y:${hf}}`;
                    t.push({ x: r.tPre, y: r.pre, hovertemplate, type: 'bar', name: T('Native vegetation (pre-conversion)'), marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: i === 0 });
                    t.push({ x: r.tPost, y: r.post, hovertemplate, type: 'bar', name: `${T(cap(tg))} (${T('post-conversion')})`, marker: { color: post }, xaxis: xa, yaxis: ya });
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: xr, tickvals: ticks,
                    title: `<b>${T('Years relative to transition (t = 0)')}</b>`, showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', title: `<b>${yTitle}</b>`, gridcolor: '#eee',
                    linecolor: '#555', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(s.yscale === 'same' && i ? { matches: 'y' } : {}) };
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
function figure5(dE) {
    const source = trajectorySources(dE);
    const views = {
        small: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => X('Top row: conversion to pasture; bottom row: conversion to agriculture; one column per native vegetation type (a–h). Mean of each year, without smoothing; band: 95% confidence interval.', 'Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura; uma coluna por fitofisionomia (a–h). Média de cada ano, sem suavização; faixa: intervalo de confiança de 95%.') + curveNote,
            read: (s) => X('Read across a row to compare vegetation types, preferably in % of the converted area: only Forest (a, e) climbs clearly before conversion. In hectares other panels, such as (g), also climb because conversion years of different sizes enter the mean; after t = 0 fire falls in every panel.', 'Leia uma linha para comparar as fitofisionomias, de preferência em % da área convertida: só Floresta (a, e) sobe claramente antes da conversão. Em hectares outros painéis, como (g), também sobem porque anos de conversão de tamanhos diferentes entram na média; depois de t = 0 o fogo cai em todos os painéis.') },
        periods: { image: 'figures/fE5p-boxes-by-period.png', label: X('By period of conversion, % of converted area', 'Por período de conversão, % da área convertida'),
            desc: X('Same measure, with the conversions split into five periods of 8 years, so each curve follows nearly the same land from start to end. Rows: all native vegetation and Forest, to pasture and to agriculture. Each point needs at least 4 conversion years.', 'Mesma medida, com as conversões divididas em cinco períodos de 8 anos, então cada curva acompanha quase as mesmas áreas do começo ao fim. Linhas: toda a vegetação nativa e Floresta, para pastagem e para agricultura. Cada ponto exige pelo menos 4 anos de conversão.'),
            read: () => X('The peak just before conversion in Forest (two lower rows) appears in every period; for all native vegetation it is smaller and not present in all of them.', 'O pico logo antes da conversão na Floresta (duas linhas de baixo) aparece em todos os períodos; para toda a vegetação nativa ele é menor e não aparece em todos.') },
    };
    card({
        id: 'fig5', title: T('Figure 5 · Fire trajectories by native vegetation type'),
        intro: T('Same trajectories as Figure 4, split by the native vegetation type converted.'),
        views,
        controls: [
            unitCtrl(['small']),
            { key: 'ylim', label: T('Y scale'), options: [['auto', T('Own scale per panel')], ['same', T('Same scale')]], when: ['small'] },
        ],
        render(s) {
            const t = [], isF = s.unit === 'frac';
            const { series, bands, decor, windowLabels, fewTicks } = source(s);
            const xr = [-31.6, 31.6];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
            const rowDom = [[0.58, 1], [0, 0.42]];
            const L = { height: 760, hovermode: 'x unified', margin: { l: 80, r: 20, t: 50, b: 100 }, annotations: [], shapes: [],
                  legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12 } };
            TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                t.push(...bands(series(tg, ty), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, ci === 0));
                L['xaxis' + sx] = { domain: dom, anchor: ya, range: xr, tickvals: fewTicks, title: T('Years from transition (t = 0)'),
                    showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false,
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
function figure6(dS) {
    card({
        id: 'fig6', title: T('Figure 6 · Pre-conversion fire intensification'),
        intro: X('Burned area before and after conversion, compared with similar land still far from conversion in the same years.', 'Área queimada antes e depois da conversão, comparada com terras parecidas ainda longe da conversão, nos mesmos anos.'),
        views: { change: { legend: true, label: '',
            desc: X('(A) conversion to pasture, (B) conversion to agriculture. How much more (above zero) or less (below zero) the land burned in each year relative to conversion, compared with the baseline. Lines on the bars: 95% confidence interval; ns: the interval includes zero.', '(A) conversão para pastagem, (B) conversão para agricultura. Quanto a terra queimou a mais (acima de zero) ou a menos (abaixo de zero) em cada ano relativo à conversão, em comparação com a linha de base. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + BASE_NOTE,
            read: () => X('Dark green bars above zero = more fire than expected before conversion. The peak comes 1 year before conversion to pasture and 2 years before conversion to agriculture; from the conversion year on, fire falls well below the baseline. The light bars are part of the baseline itself, so they stay close to zero.', 'Barras verde-escuras acima de zero = mais fogo que o esperado antes da conversão. O pico vem 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura; a partir do ano da conversão, o fogo cai bem abaixo da linha de base. As barras claras fazem parte da própria linha de base, por isso ficam perto de zero.') },
        },
        render: () => baselineBars(dS),
    });
    card({
        id: 'fig6s', title: X('Figure 6 · supplement, by native vegetation type', 'Figura 6 · suplemento, por fitofisionomia'),
        views: {
            years: { legend: true, label: X('Figure S3: change per year, by vegetation type', 'Figura S3: mudança por ano, por fitofisionomia'),
                desc: X('Same measure as Figure 6 for each native vegetation type. Top row: conversion to pasture; bottom row: conversion to agriculture. Forest (a, e) has its own scale in each panel, because its change is much larger; the other panels share one scale. The numbers are the mean change in the 5 years before and in the 5 years after conversion. Lines on the bars: 95% confidence interval; ns: the interval includes zero.',
                    'Mesma medida da Figura 6 para cada fitofisionomia. Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura. A Floresta (a, e) tem escala própria em cada painel, porque a mudança é muito maior; os outros painéis usam a mesma escala. Os números são a mudança média nos 5 anos antes e nos 5 anos depois da conversão. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + BASE_NOTE,
                read: () => X('Look at the dark green bars (5 years before). They rise strongly in Forest and, for agriculture, 2 years before conversion in Savanna; in Grassland and Wetlands converted to pasture they fall. Forest burned little in the baseline, so a large % there is a small area.',
                    'Olhe as barras verde-escuras (5 anos antes). Elas sobem muito na Floresta e, para agricultura, 2 anos antes da conversão na Savana; no Campo e nas Áreas úmidas convertidos para pastagem elas caem. A Floresta queimava pouco na linha de base, então uma % grande ali é uma área pequena.') },
            windows: { legend: true, label: X('Figure S4: 5 years before and after, by vegetation type', 'Figura S4: 5 anos antes e depois, por fitofisionomia'),
                desc: X('(A) conversion to pasture, (B) conversion to agriculture. Mean change from the baseline in the 5 years before and in the 5 years after conversion, for all native vegetation and for each type. Each panel has its own scale. Lines on the bars: 95% confidence interval; ns: the interval includes zero.',
                    '(A) conversão para pastagem, (B) conversão para agricultura. Mudança média em relação à linha de base nos 5 anos antes e nos 5 anos depois da conversão, para toda a vegetação nativa e para cada fitofisionomia. Cada painel tem sua escala. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + BASE_NOTE,
                read: () => X('Green = 5 years before, yellow or purple = 5 years after. Above zero = more fire than the baseline; below = less.', 'Verde = 5 anos antes; amarelo ou roxo = 5 anos depois. Acima de zero = mais fogo que a linha de base; abaixo = menos.') },
        },
        render: (s) => (s.view === 'years' ? typeYears(dS) : typeWindows(dS)),
    });
}
const nsOf = (r) => (r.lo <= 0 && r.hi >= 0 ? ' ns' : ''); // the 95% interval includes zero
const ciBars = (R) => ({ type: 'data', symmetric: false, array: R.map((r) => r.hi - r.change), arrayminus: R.map((r) => r.change - r.lo), color: '#555', thickness: 1, width: 2 });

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
        L['xaxis' + sx] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#555', ticks: 'outside', tickangle: 0, range: [-10.6, 10.6], tickvals: [-10, -5, 0, 5, 10], ticktext: ['−10', '−5', '0', '5', '10'], tickfont: { size: 11 } };
        L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false, tickfont: { size: 11 },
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
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -26, showarrow: false, font: { size: 14 }, text: '<b>Years relative to conversion (t = 0)</b>' });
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
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, zeroline: false, linecolor: '#555', ticks: '', range: [-0.55, rows.length - 0.45], tickvals: rows.map((_, k) => k), ticktext: names, tickangle: 'auto', autotickangles: [0, -45], tickfont: { size: 12 } };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false, range: [lo - span * 0.13, hi + span * 0.1], title: i ? '' : '<b>Change from the baseline (%)</b>' };
        L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: -0.55, x1: rows.length - 0.45, y0: 0, y1: 0, line: { color: '#000', width: 1.4 } },
            { type: 'line', xref: xa, yref: ya + ' domain', x0: 0.5, x1: 0.5, y0: 0, y1: 1, line: { color: '#999', width: 1, dash: 'dot' } });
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
    };
    card({
        id: 'fig9', title: T('Figure 9 · Fire seasonality before and after conversion'),
        intro: T('Monthly distribution of burned area within converted pixels, before and after conversion.'),
        views, controls: [],
        render() {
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
// Short "story" cards: a headline, one sentence with the numbers, and a small chart.
// Numbers are computed from the same data as the figures (dE: every fire; dA: article version).
function keyMessages(dE, dA, dS) {
    C = PAPER_COLORS.fig6;
    const B = 'Historical Baseline Burned Area (ha/year)', P = 'Pre-conversion Burned Area (ha/year)', A = 'Post-conversion Burned Area (ha/year)';
    const index = (d) => {
        const s1 = {}, inc = {};
        for (const r of d.table_s1) s1[`${r['Native Vegetation Class'].startsWith('Cerrado') ? 'All' : r['Native Vegetation Class']}|${r['Converted To']}`] = r;
        for (const r of d.increase) inc[`${r.LULC.startsWith('BIOME') ? 'All' : r.LULC}|${r.Target}`] = r;
        const sPost = {};
        for (const r of d.table_post || []) sPost[`${r['Native Vegetation Class'].startsWith('Cerrado') ? 'All' : r['Native Vegetation Class']}|${r['Converted To']}`] = r;
        const tot = TYPES.map((ty) => sum(TARGETS.map((tg) => s1[`${ty}|${cap(tg)}`][P])));
        return { s1, sPost, inc, share: tot.map((v) => v / sum(tot) * 100) };
    };
    const ha = index(dE.ha), fr = index(dE.frac), art = index(dA), inc = ha.inc, share = ha.share;
    const top = TYPES[share.indexOf(Math.max(...share))];
    const col = (ix, veg, k, tab = 's1') => Object.fromEntries(TARGETS.map((tg) => [tg, ix[tab][`${veg}|${cap(tg)}`][k]]));
    const chg = (r) => `${sg(r.Increase)}% [${sg(r.CI_lo)}, ${sg(r.CI_hi)}]`;
    const chgPost = (r) => `${sg(r.Post)}% [${sg(r.Post_lo)}, ${sg(r.Post_hi)}]`;

    // mini dumbbell: rows = destinations, from a (open) to b (filled)
    const mini = (a, b, fmtv, axisTitle, logx) => {
        const yl = TARGETS.map(cap), t = [];
        t.push({ x: TARGETS.flatMap((tg) => [a[tg], b[tg], null]), y: yl.flatMap((y) => [y, y, null]), mode: 'lines', line: { color: '#c9c9c9', width: 4 }, hoverinfo: 'skip' });
        for (const tg of TARGETS) {
            t.push({ x: [a[tg]], y: [cap(tg)], mode: 'markers+text', marker: { size: 13, color: '#fff', line: { color: a.color ? a.color : C[tg], width: 2.5 } },
                     text: [fmtv(a[tg])], textposition: 'bottom center', textfont: { size: 11, color: '#666' }, hoverinfo: 'skip', cliponaxis: false });
            t.push({ x: [b[tg]], y: [cap(tg)], mode: 'markers+text', marker: { size: 14, color: C[tg] },
                     text: [`<b>${fmtv(b[tg])}</b>`], textposition: 'top center', textfont: { size: 11, color: C[tg] }, hoverinfo: 'skip', cliponaxis: false });
        }
        const vals = TARGETS.flatMap((tg) => [a[tg], b[tg]]);
        const lo = Math.min(...vals), hi = Math.max(...vals);
        const range = logx ? [Math.log10(lo) - 0.25, Math.log10(hi) + 0.25] : [0, hi * 1.15];
        return { t, key: axisTitle, L: layout({ height: 170, showlegend: false, hovermode: false, margin: { l: 95, r: 25, t: 15, b: 15 },
            xaxis: { type: logx ? 'log' : 'linear', visible: false, range },
            yaxis: { showgrid: false, showline: false, ticks: '', autorange: 'reversed', tickfont: { size: 12 }, range: [-0.6, 1.6] } }) };
    };
    const allP = inc['All|Pasture'], allA = inc['All|Agriculture'], 
        // before conversion: against the same-year baseline (Figures 4 and 6)
        before = (veg, tg) => { const r = dS[tg].types.pre[veg]; return { Increase: r.change, CI_lo: r.lo, CI_hi: r.hi }; },
        forP = before('Forest', 'pasture'), forA = before('Forest', 'agriculture'),
        peak = (tg) => dS[tg].years.filter((r) => r.from < 0).reduce((a, r) => (r.change > a.change ? r : a)),
        ofForest = (j) => Object.fromEntries(TARGETS.map((tg) => [tg, dS[tg].types.pre.Forest.frac[j]]));
    const cards = [
        { h: X('Fire falls after conversion', 'O fogo cai depois da conversão'),
          p: X(`In the 5 years after conversion, burned area was ${fmt(-allP.Post)}% lower than in the 5 years before it on land converted to pasture and ${fmt(-allA.Post)}% lower on land converted to agriculture.`, `Nos 5 anos depois da conversão, a área queimada foi ${fmt(-allP.Post)}% menor que nos 5 anos anteriores na terra convertida para pastagem e ${fmt(-allA.Post)}% menor na convertida para agricultura.`),
          chart: () => mini({ ...col(ha, 'All', P, 'sPost'), color: C.native }, col(ha, 'All', A, 'sPost'), (v) => fmt(v), X('○ 5 years before  ● 5 years after conversion (ha/year)', '○ 5 anos antes  ● 5 anos depois da conversão (ha/ano)'), true) },
        { h: X('In Forest, fire rises before conversion', 'Na Floresta, o fogo aumenta antes da conversão'),
          p: X(`In the 5 years before conversion, Forest burned more than Forest still far from conversion in the same years: ${sg(forP.Increase)}% on land converted to pasture and ${sg(forA.Increase)}% on land converted to agriculture.`, `Nos 5 anos antes da conversão, a Floresta queimou mais que a Floresta ainda longe da conversão nos mesmos anos: ${sg(forP.Increase)}% na terra convertida para pastagem e ${sg(forA.Increase)}% na convertida para agricultura.`),
          chart: () => mini(ofForest(0), ofForest(1), (v) => `${fmt(v, 1)}%`, X('○ same-year baseline  ● 5 years before conversion (% burned per year)', '○ linha de base do mesmo ano  ● 5 anos antes da conversão (% queimada por ano)'), false) },
        { h: X('Fire peaks just before conversion', 'O fogo tem um pico logo antes da conversão'),
          p: X(`For all native vegetation together, fire was ${sg(peak('pasture').change)}% above the same-year baseline ${-peak('pasture').from} year before conversion to pasture and ${sg(peak('agriculture').change)}% above it ${-peak('agriculture').from} years before conversion to agriculture. Over the 5 years before: ${chg(before('All', 'pasture'))} and ${chg(before('All', 'agriculture'))} (95% CI).`, `Para toda a vegetação nativa junta, o fogo ficou ${sg(peak('pasture').change)}% acima da linha de base do mesmo ano ${-peak('pasture').from} ano antes da conversão para pastagem e ${sg(peak('agriculture').change)}% acima ${-peak('agriculture').from} anos antes da conversão para agricultura. Nos 5 anos antes: ${chg(before('All', 'pasture'))} e ${chg(before('All', 'agriculture'))} (IC 95%).`),
          chart: () => {
              const v = TARGETS.map((tg) => TYPES.map((ty) => before(ty, tg).Increase)), all = v.flat();
              return { key: X('5 years before conversion vs same-year baseline, by vegetation type (%): pasture (gold), agriculture (purple)', '5 anos antes da conversão vs linha de base do mesmo ano, por fitofisionomia (%): pastagem (dourado), agricultura (roxo)'),
                       t: TARGETS.map((tg, i) => ({ type: 'bar', orientation: 'h', y: TYPES, x: v[i], marker: { color: C[tg] }, text: v[i].map((q) => `${sg(q)}%`), textposition: 'outside', cliponaxis: false, hoverinfo: 'skip' })),
                       L: layout({ height: 230, barmode: 'group', bargap: 0.3, showlegend: false, hovermode: false, margin: { l: 95, r: 15, t: 10, b: 10 },
                           xaxis: { visible: false, zeroline: true, range: [Math.min(...all) - 75, Math.max(...all) + 60] }, yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } },
                           shapes: [{ type: 'line', x0: 0, x1: 0, yref: 'paper', y0: 0, y1: 1, line: { color: '#333', width: 1 } }] }) };
          } },
        { h: X(`${top} holds most of the fire before conversion`, `${T(top)} concentra a maior parte do fogo antes da conversão`),
          p: X(`${top} accounts for ${fmt(Math.max(...share))}% of the burned area in the 5 years before conversion (pasture and agriculture together).`, `${T(top)} responde por ${fmt(Math.max(...share))}% da área queimada nos 5 anos antes da conversão (pastagem e agricultura juntas).`),
          chart: () => {
              const order = TYPES.map((ty, i) => [ty, share[i]]).sort((x, y) => x[1] - y[1]);
              return { t: [{ type: 'bar', orientation: 'h', y: order.map((o) => o[0]), x: order.map((o) => o[1]), marker: { color: order.map((o) => C[o[0]]) },
                             text: order.map((o) => `${fmt(o[1])}%`), textposition: 'outside', cliponaxis: false, hoverinfo: 'skip' }],
                       L: layout({ height: 230, showlegend: false, hovermode: false, margin: { l: 95, r: 40, t: 15, b: 40 },
                           xaxis: { visible: false, range: [0, 100] }, yaxis: { showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } } }) };
          } },
    ];
    // article version against the new base, statement by statement
    function whatChanged() {
        const mw = (tg) => { const r = dA.trajectories[tg].All, w = (m, t, a, b) => mean(m.filter((_, j) => t[j] >= a && t[j] <= b));
            return (w(r.post_m, r.t_post, 1, 5) / w(r.pre_m, r.t_pre, -5, -1) - 1) * 100; };
        const both = (f) => TARGETS.map((tg) => `${X('to ', '')}${T(cap(tg)).toLowerCase()}: ${f(tg)}`).join('<br>');
        const k = (veg, tg) => `${veg}|${cap(tg)}`;
        const row = (what, a, b, verdict) => `<tr><td>${what}</td><td>${a}</td><td>${b}</td><td><b>${verdict}</b></td></tr>`;
        const box = el('div', { id: 'what-changed', style: 'margin-top:1.4rem' });
        box.innerHTML = `<h3 class="item-title">${X('What changed and what held', 'O que mudou e o que se manteve')}</h3>
            <p>${X('The article counted, for each pixel, only the last fire before conversion and the first one after. Older fires dropped out of the baseline, and that made most of the rise seen just before conversion. The new base counts every fire in every year.', 'O artigo contava, para cada pixel, só o último fogo antes da conversão e o primeiro depois. Os fogos mais antigos sumiam da linha de base, e isso criava a maior parte do aumento visto logo antes da conversão. A base nova conta todos os fogos em todos os anos.')}</p>
            <div class="table-container"><table class="data-table"><thead><tr><th>${X('Result', 'Resultado')}</th><th>${X('Current version (article)', 'Versão atual (artigo)')}</th><th>${X('Every fire [95% CI]', 'Todos os fogos [IC 95%]')}</th><th></th></tr></thead><tbody>
            ${row(X('Fire falls after conversion', 'O fogo cai depois da conversão'), both((tg) => `${sg(mw(tg))}%`), both((tg) => chgPost(inc[k('All', tg)])), X('Held', 'Manteve'))}
            ${row(X('Fire rises before conversion in Forest', 'O fogo aumenta antes da conversão na Floresta'), both((tg) => `${sg(art.inc[k('Forest', tg)].Increase)}%`), both((tg) => chg(before('Forest', tg))), X('Held, smaller', 'Manteve, menor'))}
            ${row(X('Savanna holds most of the fire before conversion', 'A Savana concentra o fogo antes da conversão'), `${fmt(art.share[1])}%`, `${fmt(ha.share[1])}%`, X('Held', 'Manteve'))}
            ${row(X('Fire rises before conversion in the whole biome', 'O fogo aumenta antes da conversão no bioma inteiro'), both((tg) => `${sg(art.inc[k('All', tg)].Increase)}%`), both((tg) => chg(before('All', tg))), X('Much smaller; not significant for pasture', 'Bem menor; não significativo para pastagem'))}
            </tbody></table></div>
            <p class="source">${X('Before = 5 to 1 years before conversion; after = 1 to 5 years after. The rise before conversion is measured against 6 or more years before in the article, and here against the same-year baseline (similar land still 6 to 15 years from conversion in the same years). The fall is after vs before in both. All conversions of 1986–2025 with data for each comparison.', 'Antes = 5 a 1 anos antes da conversão; depois = 1 a 5 anos depois. O aumento antes da conversão é medido contra 6 anos antes ou mais no artigo, e aqui contra a linha de base do mesmo ano (terras parecidas ainda a 6–15 anos da conversão, nos mesmos anos). A queda é depois vs antes nos dois. Todas as conversões de 1986–2025 com dado para cada comparação.')}</p>`;
        return box;
    }
    const sec = el('section', { class: 'section stories' });
    sec.append(el('h2', {}, L({ en: 'Key messages (draft)', pt: 'Mensagens-chave (rascunho)' })),
               el('p', { class: 'source', style: 'margin:-0.4rem 0 1rem' }, L({ en: 'Headlines written from the numbers behind Figures 4–6, for discussion with the co-authors.', pt: 'Frases-síntese escritas a partir dos números das Figuras 4–6, para discussão com os coautores.' })));
    const grid = el('div', { class: 'story-grid', style: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr))' });
    sec.append(grid);
    (document.getElementById('cards-keymsg') || document.getElementById('cards')).append(sec);
    sec.append(whatChanged());
    for (const c of cards) {
        const plot = el('div', { class: 'story-plot' });
        const box = el('div', { class: 'story' }, el('h3', {}, c.h), el('p', {}, c.p), plot);
        grid.append(box);
        const { t, L, key } = c.chart();
        if (key) box.append(el('p', { class: 'story-key' }, key));
        L.paper_bgcolor = 'rgba(0,0,0,0)'; L.plot_bgcolor = 'rgba(0,0,0,0)';
        L.autosize = false; L.width = plot.clientWidth || 260; // fixed to the card width (autosize drew them wider than the card)
        Plotly.newPlot(plot, t, L, { displayModeBar: false });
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
    const [fE, fArt, f3, f9, fS, f7s] = await Promise.all([getJSON('fig4-6-every-fire'), getJSON('fig4-6'), getJSON('fig3'), getJSON('fig9').catch(() => null), getJSON('fig4-same-year'), getJSON('fig7-share')]);
    keyMessages(fE, fArt, fS);
    figure3(f3);
    figure4(fE);
    figure5(fE);
    figure6(fS);
    figure7(f7s);
    if (f9) figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
