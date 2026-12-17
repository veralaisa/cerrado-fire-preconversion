// Exploratory page: the data behind the paper figures (build/data/*.json, written
// by the analysis scripts) drawn in alternative ways with Plotly.

// ---------------------------------------------------------------- colors
// Only the paper's colors, taken from each notebook (they differ slightly between
// figures). Vegetation types have no color in the notebooks; the MapBiomas legend
// colors are used for them.
const TYPE_COLORS = { Forest: '#1f8d49', Savanna: '#7dc975', Grassland: '#d6bc74', Wetlands: '#519799' };
const PAPER_COLORS = {
    fig3:  { native: '#3d5a35', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 1
    fig4:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig5:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig6:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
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
          hovertemplate: `${name}: %{y:,.0f}<extra></extra>` },
    ];
}

// ---------------------------------------------------------------- reading aids
// One line per view telling the reader what to look at (shown under the description).
const READ = {
    fig3: {
        stack: 'Left panel: hectares converted each year; right panel: hectares of that converted land burned in the same year. The purple layer is agriculture, the top edge the total.',
        lines: 'Each line starts at zero: compare the trends of pasture and agriculture in (a) conversion and (b) burning.',
        stackbar: 'Bar height = year total; the purple part is agriculture. Compare (a) and (b) year by year.',
        origin: 'Each layer is one vegetation type; the thicker the layer, the more of that type was converted (a) or burned (b).',
        originshare: 'Read the width of each layer: the share of that vegetation type in the year total of (a) conversion and (b) burning.',
        originlines: 'Compare the level and trend of each vegetation type in (a) conversion and (b) burning.',
        smallmult: 'Read down a column for one vegetation type: (a) how much was converted, (b) how much of it burned, (c) what fraction burned. Read across a row to compare types.',
    },
    fig4: {
        band: 'Left of the dashed line = before conversion, right = after. The rise between the dotted line (t = −5) and t = 0 is the pre-conversion fire surge; compare (A) pasture and (B) agriculture.',
        bars: 'Each bar is one year relative to conversion; the tallest bars sit right before t = 0.',
        overlay: 'Both curves are scaled to their own maximum: compare where they peak and how fast they fall, not their height.',
    },
    fig5: {
        small: 'Read down a column to compare pasture (top) and agriculture (bottom) for one vegetation type; pasture panels keep the paper y limits, so compare shapes across columns, not heights.',
        sparkgrid: 'In each panel: baseline → <b>pre-conversion</b> → post (ha/year). The bold number is the surge; compare it with the one on its left.',
    },
    fig6: {
        dumbbell: 'Each row is a vegetation type; the further right a dot, the larger the increase in burned area before conversion.',
        dumbpct: 'Read the % next to each dot: how much more burned in the 5 years before conversion than in the baseline. "ns" = not significant.',
        hbars: 'Rows are sorted: the top row has the largest increase.',
        lollipop: 'The end of each stem is the % increase; compare the lengths.',
        slope: 'Each line joins baseline (left) and pre-conversion (right) burned area; steeper = stronger surge. Note the log axis.',
        dumbrows: 'Read each row from the open circle (baseline) to the filled one (last 5 years before conversion): the longer the line, the stronger the surge. On the log axis, one grid step = ten times more.',
        pairedh: 'Light bar = baseline, dark bar = pre-conversion; the label gives the % increase in bold and the two means (ha/year).',
        arrows: 'Each arrow goes from the mean burned area in the baseline (open circle) to the mean in the 5 years before conversion (filled circle); the bold number on the right is the % increase.',
        slope2: 'Each line goes from the baseline (left) to the last 5 years before conversion (right); steeper lines mean larger increases, written in bold at the end.',
        paired: 'Compare the two bars of each vegetation type; the label gives the % increase.',
    },
    fig9: {
        band: 'Each line shows how the annual burned area is spread across months; a shift of the peak means the fire season moved.',
        delta: 'Above zero = the month gained share after conversion; below = lost share.',
        deltabars: 'Bars above zero: months with more fire after conversion; below: less.',
        polar: 'The further from the centre, the larger the share of the year burned in that month.',
        bars: 'Compare the two bars of each month: before vs after conversion.',
        absolute: 'Heights are hectares, not shares: they show both when and how much burned.',
        heatmap: 'Each row is one conversion year; look for columns that stay dark (the usual fire months) and changes down the rows.',
        compare: 'Compare where each post-conversion curve peaks with the shared pre-conversion curve.',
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

// ---------------------------------------------------------------- cards
function card({ id, title, intro, controls, views, render }) {
    const sec = el('section', { class: 'section', id });
    sec.append(el('h2', {}, title));
    if (intro) sec.append(el('p', { class: 'source', style: 'margin:-0.4rem 0 1rem' }, intro));
    const state = { view: Object.keys(views)[0] };
    const bar = el('div', { class: 'controls' });
    bar.append(select('Chart type', Object.entries(views).map(([k, v]) => [k, v.label]), state, 'view'));
    for (const c of controls) bar.append(select(c.label, c.options, state, c.key, c.when));
    state._bar = bar;
    const dl = el('button', { class: 'btn', type: 'button' }, 'Download PNG');
    bar.append(dl);
    const desc = el('div', { class: 'chart-desc' });
    const howto = el('div', { class: 'chart-read' });
    const plot = el('div', { class: 'plot' });
    sec.append(bar, desc, howto, plot);
    document.getElementById('cards').append(sec);
    const update = () => {
        desc.textContent = views[state.view].desc;
        const r = (READ[id] || {})[state.view];
        howto.innerHTML = r ? `<b>How to read:</b> ${r}` : '';
        howto.style.display = r ? '' : 'none';
        for (const node of bar.querySelectorAll('[data-when]')) {
            node.style.display = node.dataset.when.split(',').includes(state.view) ? '' : 'none';
        }
        C = PAPER_COLORS[id];
        const { traces, lay } = render(state);
        draw(plot, traces, views[state.view].legend ? lay : directLabels(traces, lay), `${id}-${state.view}`);
    };
    bar.addEventListener('change', update);
    dl.addEventListener('click', () => Plotly.downloadImage(plot, { format: 'png', scale: 4, filename: `${id}-${state.view}`,
        width: plot.clientWidth, height: plot.clientHeight }));
    update();
}
function select(label, options, state, key, when) {
    const s = el('select');
    for (const [v, t] of options) s.append(el('option', { value: v }, t));
    if (state[key] === undefined) state[key] = options[0][0];
    s.value = state[key];
    s.addEventListener('change', () => { state[key] = s.value; });
    const wrap = el('span', { class: 'control' }, el('label', {}, label), s);
    if (when) wrap.dataset.when = when.join(',');
    return wrap;
}
const TARGET_OPTS = [['pasture', 'Pasture'], ['agriculture', 'Agriculture']];

// ================================================================ Figure 3
// Always the paper layout: (a) annual converted area | (b) annual burned area.
function figure3(d) {
    const x = d.years;
    const METRICS = ['converted', 'burned'];
    const PANEL = {
        converted: { title: '(a) Annual area converted<br>from native vegetation', y: 'Land-use transition area (ha)' },
        burned: { title: '(b) Annual burned area on land<br>converted from native vegetation', y: 'Burned area (ha)' },
    };
    const XTICKS = [1986, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025];
    const views = {
        stack: { legend: true, label: 'Stacked area (paper)', desc: 'As in the paper: (a) converted area and (b) burned area in the conversion year, agriculture at the bottom and pasture stacked on top; the top edge is the total.' },
        lines: { legend: true, label: 'Lines', desc: 'Same panels with pasture and agriculture as separate lines (not stacked), so each destination can be read from zero.' },
        stackbar: { legend: true, label: 'Stacked bars', desc: 'Same panels as bars stacked by destination; the bar height is the year total.' },
        origin: { legend: true, label: 'By vegetation type (stacked)', desc: 'Same panels for one destination, split by the native vegetation type converted.' },
        originshare: { legend: true, label: 'By vegetation type (100%)', desc: 'Share of each native vegetation type in the yearly converted (a) and burned (b) area, for one destination.' },
        originlines: { legend: true, label: 'By vegetation type (lines)', desc: 'One line per native vegetation type, for one destination.' },
        smallmult: { legend: true, label: 'Panel grid by vegetation type (supplement)', desc: 'Candidate supplementary figure. One column per native vegetation type, with all native vegetation first, set apart by a vertical rule. Rows: (a) annual converted area and (b) annual burned area in the conversion year, agriculture stacked under pasture; (c) share of the converted area burned in the conversion year, with the 1986–2025 mean as a dashed line. Column headers give the 1986–2025 totals. Layout inspired by Conciani et al. (forest exposure in Brazil), Fig. 1.' },
    };
    const xAx = (dom, anchor, title = 'Year') => ({ domain: dom, anchor, range: [1985.5, 2025.5], tickvals: XTICKS, title,
        showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false });
    const yAx = (anchor, title, extra = {}) => ({ anchor, title, rangemode: 'tozero', gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
        zeroline: false, separatethousands: true, exponentformat: 'none', ...extra });

    // two panels side by side; build(metric, axes) returns the traces of one panel
    function twoPanels(s, build, yTitle) {
        const t = [], L = { height: 520, hovermode: 'x unified', margin: { l: 95, r: 30, t: 90, b: 90 }, annotations: [],
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2 } };
        METRICS.forEach((m, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445];
            t.push(...build(m, i).map((tr) => ({ ...tr, xaxis: xa, yaxis: ya, showlegend: i === 0 && tr.showlegend !== false })));
            L[i ? 'xaxis2' : 'xaxis'] = xAx(dom, ya);
            L[i ? 'yaxis2' : 'yaxis'] = yAx(xa, yTitle ? yTitle(m) : PANEL[m].y, s.yscale === 'same' && i ? { matches: 'y' } : {});
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.04, xanchor: 'center', yanchor: 'bottom', showarrow: false,
                                 font: { size: 14 }, text: `<b>${PANEL[m].title}</b>` });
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
                if (s.nat === 'box') segs.forEach(([y0, y1]) => L.shapes.push({ type: 'rect', xref: 'paper', yref: 'paper', x0: -0.05, x1: dom[1] + sep * 0.4, y0, y1,
                    line: { color: rgba(C.native, 0.7), width: 1.2 }, fillcolor: 'rgba(0,0,0,0)', layer: 'below' }));
                else segs.forEach(([y0, y1]) => L.shapes.push({ type: 'line', xref: 'paper', yref: 'paper', x0: xr, x1: xr, y0, y1,
                    line: s.nat === 'gray' ? { color: '#9a9a9a', width: 1.2 } : { color: C.native, width: 2.5 } }));
            }
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 0.975, yanchor: 'bottom', showarrow: false,
                font: { size: 13, color: c === 'All' ? C.native : '#2f3437' },
                text: `<b>${c === 'All' ? 'All native vegetation' : c}</b><br><span style="font-size:11px;color:#666">${fmt(totC / 1e6, 1)} Mha converted<br>${fmt(totB / 1e6, 2)} Mha burned</span>` });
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
                    t.push({ x, y: rate, type: 'bar', marker: { color: s.nat === 'greenbars' ? (c === 'All' ? C.native : rgba(C.native, 0.45)) : rgba(C.native, 0.75) }, xaxis: xn, yaxis: yn, showlegend: false,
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
        id: 'fig3', title: 'Figure 3 · Annual conversion and burned area',
        intro: 'As in the paper: (a) area converted from native vegetation each year; (b) area burned in the year of conversion.',
        views,
        controls: [
            { key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['origin', 'originshare', 'originlines'] },
            { key: 'yscale', label: 'Y scale', options: [['own', 'Own scale in (a) and (b)'], ['same', 'Same scale in (a) and (b)']],
              when: ['stack', 'lines', 'stackbar', 'origin', 'originlines'] },
            { key: 'yshare', label: 'Y scale', options: [['free', 'Own scale per panel'], ['shared', 'Same scale along each row']], when: ['smallmult'] },
            { key: 'nat', label: 'Native column', options: [['gray', 'Gray rule (current)'], ['green', 'Option 1 · green rule'], ['box', 'Option 2 · green outline'],
              ['greenbars', 'Option 3 · green rule + darker bars in (c)']], when: ['smallmult'] },
        ],
        render(s) {
            if (s.view === 'smallmult') return smallMultiples(s);
            const hov = (name) => `${name}: %{y:,.0f} ha<extra></extra>`;
            if (s.view === 'stack') return twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, y: d[m][k], name: cap(k), type: 'scatter', mode: 'lines',
                stackgroup: 'a', line: { color: '#000', width: 0.8 }, fillcolor: C[k], hovertemplate: hov(cap(k)) })));
            if (s.view === 'lines') return twoPanels(s, (m) => TARGETS.map((k) => ({ x, y: d[m][k], name: cap(k), type: 'scatter', mode: 'lines+markers',
                line: { color: C[k], width: 2.5 }, marker: { size: 4 }, hovertemplate: hov(cap(k)) })));
            if (s.view === 'stackbar') {
                const r = twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, y: d[m][k], name: cap(k), type: 'bar', marker: { color: C[k] }, hovertemplate: hov(cap(k)) })));
                r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
                return r;
            }
            // by vegetation type, one destination
            const share = s.view === 'originshare';
            return twoPanels(s, (m) => TYPES.map((ty) => {
                const y = d[m + '_by_origin'][s.target][ty];
                return s.view === 'originlines'
                    ? { x, y, name: ty, type: 'scatter', mode: 'lines', line: { color: C[ty], width: 2.5 }, hovertemplate: hov(ty) }
                    : { x, y, name: ty, type: 'scatter', mode: 'lines', stackgroup: 'o', groupnorm: share ? 'percent' : '', line: { color: '#000', width: 0.5 },
                        fillcolor: C[ty], hovertemplate: share ? `${ty}: %{y:.1f}%<extra></extra>` : hov(ty) };
            }), share ? (() => 'Share of yearly total (%)') : (m) => `${PANEL[m].y} — to ${s.target}`);
        },
    });
}

// ================================================================ Figures 4 and 5
// Shared helpers: one trajectory (pre and post) for a destination and vegetation type.
function trajectoryTools(d) {
    const T = d.trajectories;
    // full t axis -40..40 with t = 0 missing (as in the paper); band = ±½ SD
    function series(target, veg, w) {
        const r = T[target][veg];
        const smooth = (a) => roll(a, w);
        return {
            tPre: r.t_pre, pre: smooth(r.pre_m), preSd: smooth(r.pre_sd).map((v) => v * 0.5),
            tPost: r.t_post, post: smooth(r.post_m), postSd: smooth(r.post_sd).map((v) => v * 0.5),
            rawPre: r.pre_m, rawPost: r.post_m,
        };
    }
    // mean ± ½ SD bands of one panel
    function bands(r, post, postName, axes, showlegend) {
        const o = { alpha: 0.12, width: 3, xaxis: axes.x, yaxis: axes.y };
        return [
            ...band(r.tPre, r.pre, r.pre.map((v, i) => v - r.preSd[i]), r.pre.map((v, i) => v + r.preSd[i]), C.native, 'Native vegetation (pre-conversion)', { ...o, showlegend }),
            ...band(r.tPost, r.post, r.post.map((v, i) => v - r.postSd[i]), r.post.map((v, i) => v + r.postSd[i]), post, postName, { ...o, showlegend }),
        ];
    }
    // paper decorations of one panel: shaded windows, t = 0 (dashed), t = −5 (dotted)
    function decor(xa, ya, post) {
        const yd = ya + ' domain';
        return [
            { type: 'rect', xref: xa, yref: yd, x0: -40, x1: 0, y0: 0, y1: 1, fillcolor: rgba(C.native, 0.06), line: { width: 0 }, layer: 'below' },
            { type: 'rect', xref: xa, yref: yd, x0: 0, x1: 40, y0: 0, y1: 1, fillcolor: rgba(post, 0.06), line: { width: 0 }, layer: 'below' },
            { type: 'line', xref: xa, yref: yd, x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#000', width: 1.5, dash: 'dash' } },
            { type: 'line', xref: xa, yref: yd, x0: -5, x1: -5, y0: 0, y1: 1, line: { color: '#000', width: 1.1, dash: 'dot' } },
        ];
    }
    function windowLabels(xa, ya, post, postText) {
        const yd = ya + ' domain';
        return [
            { xref: xa, yref: yd, x: -20, y: 0.97, text: '<b>Pre-conversion</b>', showarrow: false, font: { size: 11, color: C.native } },
            { xref: xa, yref: yd, x: 20, y: 0.97, text: `<b>${postText}</b>`, showarrow: false, font: { size: 11, color: post } },
        ];
    }
    return { series, bands, decor, windowLabels };
}

// ---------------------------------------------------------------- Figure 4
function figure4(d) {
    const { series, bands, decor, windowLabels } = trajectoryTools(d);
    const views = {
        band: { legend: true, label: 'Mean ± ½ SD (paper)', desc: 'As in the paper: (A) conversion to pasture, (B) conversion to agriculture. 5-year centered moving average of the mean burned area per year relative to conversion, band ±½ standard deviation across conversion cohorts. Dashed line: conversion (t = 0); dotted line: start of the 5-year pre-conversion window (t = −5).' },
        bars: { legend: true, label: 'Bars per year', desc: 'Same panels, unsmoothed mean burned area for each year relative to conversion. The gap at t = 0 is the conversion year (shown in Figure 3).' },
        overlay: { label: 'Pasture vs agriculture (normalized)', desc: 'Both destinations on one axis, each scaled to its own maximum (100%), so the shape of the trajectories can be compared regardless of the very different areas. Solid: before conversion; dashed: after.' },
    };
    card({
        id: 'fig4', title: 'Figure 4 · Fire trajectories before and after conversion',
        intro: 'Mean annual burned area in the years before (t < 0) and after (t > 0) conversion of native vegetation, for the whole biome.',
        views,
        controls: [
            { key: 'w', label: 'Smoothing', options: [['5', '5-yr moving average (paper)'], ['3', '3-yr'], ['1', 'None']], when: ['band', 'overlay'] },
            { key: 'yscale', label: 'Y scale', options: [['own', 'Own scale in (A) and (B)'], ['same', 'Same scale in (A) and (B)']], when: ['band', 'bars'] },
            { key: 'ylog', label: 'Y axis', options: [['linear', 'Linear'], ['log', 'Log']], when: ['band', 'bars'] },
        ],
        render(s) {
            const w = Number(s.w), t = [];
            if (s.view === 'overlay') {
                for (const k of TARGETS) {
                    const r = series(k, 'All', w);
                    const mx = Math.max(...valid([...r.pre, ...r.post]));
                    t.push({ x: r.tPre, y: r.pre.map((v) => v / mx * 100), name: `${cap(k)}, pre`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3 } });
                    t.push({ x: r.tPost, y: r.post.map((v) => v / mx * 100), name: `${cap(k)}, post`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3, dash: 'dash' } });
                }
                return { traces: t, lay: layout({ hovermode: 'x unified', yaxis: { title: '% of maximum', ticksuffix: '%' },
                    xaxis: { title: 'Years relative to transition (t = 0)', range: [-40, 40], tickvals: [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40] },
                    shapes: decor('x', 'y', '#999').slice(2) }) };
            }
            const L = { height: 520, hovermode: 'x unified', margin: { l: 95, r: 30, t: 70, b: 100 }, annotations: [], shapes: [],
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.22 } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (s.view === 'band') {
                    t.push(...bands(series(tg, 'All', w), post, `${cap(tg)} (post-conversion)`, { x: xa, y: ya }, true));
                } else {
                    const r = series(tg, 'All', 1);
                    t.push({ x: r.tPre, y: r.rawPre, type: 'bar', name: 'Native vegetation (pre-conversion)', marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: i === 0 });
                    t.push({ x: r.tPost, y: r.rawPost, type: 'bar', name: `${cap(tg)} (post-conversion)`, marker: { color: post }, xaxis: xa, yaxis: ya });
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: [-40, 40], tickvals: [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40],
                    title: 'Years relative to transition (t = 0)', showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, type: s.ylog, rangemode: 'tozero', title: 'Mean annual burned area (ha/year)', gridcolor: '#eee',
                    linecolor: '#555', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(s.yscale === 'same' && i ? { matches: 'y' } : {}) };
                L.shapes.push(...decor(xa, ya, post));
                L.annotations.push(...windowLabels(xa, ya, post, `Post-conversion (${tg})`),
                    { xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.04, yanchor: 'bottom', showarrow: false, font: { size: 14 },
                      text: `<b>(${'AB'[i]}) Native vegetation to ${tg}</b>` });
            });
            if (s.view === 'bars') L.bargap = 0.15;
            // de-duplicate legend: native vegetation once
            let seen = false;
            for (const tr of t) if (tr.name === 'Native vegetation (pre-conversion)' && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- Figure 5
function figure5(d) {
    const { series, bands, decor, windowLabels } = trajectoryTools(d);
    const views = {
        small: { legend: true, label: 'Panel grid (paper)', desc: 'As in Figure 5 of the paper: top row conversion to pasture, bottom row conversion to agriculture, one column per native vegetation type (a–h). 5-year centered moving average, band ±½ SD across cohorts; each panel has its own y scale starting at zero, or one scale for all panels (Y scale).' },
        sparkgrid: { label: 'Grid with values (supplement)', desc: 'Candidate supplementary figure. One small panel per vegetation type (rows) and destination (columns), each with its own scale. The label in each panel gives the mean burned area (ha/year) in the historical baseline (t ≤ −6) → pre-conversion window (t −5 to −1) → first 5 years after conversion, from the unsmoothed means. Layout inspired by Conciani et al. (forest exposure in Brazil), graphical abstract.' },
    };
    card({
        id: 'fig5', title: 'Figure 5 · Fire trajectories by native vegetation type',
        intro: 'Same trajectories as Figure 4, split by the native vegetation type converted.',
        views,
        controls: [
            { key: 'w', label: 'Smoothing', options: [['5', '5-yr moving average (paper)'], ['3', '3-yr'], ['1', 'None']], when: ['small', 'sparkgrid'] },
            { key: 'ylim', label: 'Y scale', options: [['auto', 'Own scale per panel'], ['same', 'Same scale']], when: ['small'] },
        ],
        render(s) {
            const w = Number(s.w), t = [];
            let L;
            if (s.view === 'small') {
                const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
                const rowDom = [[0.58, 1], [0, 0.42]];
                L = { height: 760, hovermode: 'x unified', margin: { l: 80, r: 20, t: 50, b: 100 }, annotations: [], shapes: [],
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12 } };
                TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                    const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                    const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                    t.push(...bands(series(tg, ty, w), post, `${cap(tg)} (post-conversion)`, { x: xa, y: ya }, ci === 0));
                    L['xaxis' + sx] = { domain: dom, anchor: ya, range: [-40, 40], tickvals: [-40, -20, -5, 0, 20, 40], title: 'Years from transition (t = 0)',
                        showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                    L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', zeroline: false,
                        separatethousands: true, exponentformat: 'none', title: ci ? '' : 'Mean annual burned area (ha/year)',
                        rangemode: 'tozero', ...(s.ylim === 'same' && k > 1 ? { matches: 'y' } : {}) };
                    L.shapes.push(...decor(xa, ya, post));
                    L.annotations.push(...windowLabels(xa, ya, post, 'Post').map((a) => ({ ...a, text: a.text.replace('Pre-conversion', 'Pre'), font: { ...a.font, size: 10 } })),
                        { xref: xa + ' domain', yref: ya + ' domain', x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13 },
                          text: `<b>(${'abcdefgh'[k - 1]})</b> ${ty} to ${tg}` });
                }));
                let seen = false;
                for (const tr of t) if (tr.name === 'Native vegetation (pre-conversion)' && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            } else {
                const rows = ['All', ...TYPES], nr = rows.length, nc = TARGETS.length;
                const left = 0.16, cg = 0.04, rg = 0.035, cw = (1 - left - cg * (nc - 1)) / nc, rh = (1 - rg * (nr - 1)) / nr;
                const mw = (a, t0, t1, tt) => mean(a.filter((_, j) => tt[j] >= t0 && tt[j] <= t1));
                L = { height: 170 * nr + 80, hovermode: 'closest', showlegend: false, margin: { l: 20, r: 20, t: 60, b: 50 }, annotations: [], shapes: [] };
                rows.forEach((veg, ri) => {
                    const y1 = 1 - ri * (rh + rg), y0 = y1 - rh;
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: left - 0.015, y: (y0 + y1) / 2, xanchor: 'right', showarrow: false, font: { size: 13 },
                                         text: veg === 'All' ? '<b>All native<br>vegetation</b>' : veg });
                    TARGETS.forEach((tg, ci) => {
                        const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx;
                        const x0 = left + ci * (cw + cg);
                        const r = series(tg, veg, w);
                        L['xaxis' + sx] = { domain: [x0, x0 + cw], anchor: ya, range: [-40, 40], showgrid: false, zeroline: false, linecolor: '#ccc',
                                            tickvals: [-40, -20, 0, 20, 40], showticklabels: ri === nr - 1, ticks: '' };
                        L['yaxis' + sx] = { domain: [y0, y1], anchor: xa, rangemode: 'tozero', showgrid: false, zeroline: false, showline: false,
                                            showticklabels: false, ticks: '', range: [0, Math.max(...valid([...r.pre, ...r.post])) * 1.35] };
                        L.shapes.push({ type: 'rect', xref: xa + ' domain', yref: ya + ' domain', x0: 0, x1: 1, y0: 0, y1: 1, fillcolor: '#f5f5f3', line: { width: 0 }, layer: 'below' },
                                      { type: 'line', xref: xa, yref: ya + ' domain', x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#999', width: 1, dash: 'dash' } });
                        t.push({ x: r.tPre, y: r.pre, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(C.native, 0.15),
                                 line: { color: C.native, width: 2 }, hovertemplate: `${veg} · pre · t = %{x}: %{y:,.0f} ha<extra></extra>` });
                        t.push({ x: r.tPost, y: r.post, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(C[tg], 0.2),
                                 line: { color: C[tg], width: 2 }, hovertemplate: `${veg} · ${tg} · t = %{x}: %{y:,.0f} ha<extra></extra>` });
                        const base = mw(r.rawPre, -99, -6, r.tPre), pre = mw(r.rawPre, -5, -1, r.tPre), pst = mw(r.rawPost, 1, 5, r.tPost);
                        L.annotations.push({ xref: xa + ' domain', yref: ya + ' domain', x: 0.02, y: 0.97, xanchor: 'left', yanchor: 'top', showarrow: false,
                                             font: { size: 11, color: '#444' }, text: `${fmt(base)} → <b>${fmt(pre)}</b> → ${fmt(pst)} ha/yr` });
                    });
                });
                TARGETS.forEach((tg, ci) => L.annotations.push({ xref: 'paper', yref: 'paper', x: left + ci * (cw + cg), y: 1.02, xanchor: 'left', yanchor: 'bottom',
                    showarrow: false, font: { size: 14 }, text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` }));
                L.annotations.push({ xref: 'paper', yref: 'paper', x: 1, y: -0.04, xanchor: 'right', yanchor: 'top', showarrow: false, font: { size: 11, color: '#777' },
                                     text: 'Years relative to transition · labels: baseline → pre-conversion → post (ha/yr)' });
            }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figure 6
function figure6(d) {
    const ORDER = ['BIOME (Mean)', 'Forest', 'Savanna', 'Grassland', 'Wetlands'];
    const LABEL = { 'BIOME (Mean)': 'All native vegetation', Forest: 'Forest', Savanna: 'Savanna', Grassland: 'Grassland', Wetlands: 'Wetlands' };
    const inc = {};
    for (const r of d.increase) inc[`${r.LULC}|${r.Target}`] = r;
    const s1 = {};
    for (const r of d.table_s1) {
        const cls = r['Native Vegetation Class'].startsWith('Cerrado') ? 'BIOME (Mean)' : r['Native Vegetation Class'];
        s1[`${cls}|${r['Converted To']}`] = r;
    }
    const sig = (p) => (p < 0.05 ? '*' : 'ns');
    const get = (cls, tg) => inc[`${cls}|${cap(tg)}`];
    const labels = ORDER.map((c) => LABEL[c]);
    const hoverInc = (cls, tg) => {
        const r = get(cls, tg), q = s1[`${cls}|${cap(tg)}`];
        return `<b>${LABEL[cls]} → ${cap(tg)}</b><br>Increase: ${fmt(r.Increase)}% (${sig(r.p_val)}, p = ${fmt(r.p_val, 3)})` +
               (q ? `<br>Baseline: ${fmt(q['Historical Baseline Burned Area (ha/year)'])} ha/yr<br>Pre-conversion: ${fmt(q['Pre-conversion Burned Area (ha/year)'])} ha/yr` : '');
    };
    const views = {
        dumbbell: { label: 'Dumbbell (paper)', desc: 'As in the paper: increase in burned area in the 5 years before conversion relative to the historical baseline (t ≤ −6), pasture and agriculture joined by a line. * p < 0.05 (Welch t-test), ns not significant.' },
        arrows: { legend: true, label: 'Before → after arrows, % highlighted', desc: 'Mean burned area (ha/year) in the historical baseline (t ≤ −6, open circle) and in the 5 years before conversion (t −5 to −1, filled circle), joined by an arrow; one panel per destination, each with its own scale. The % increase is written in the column on the right of each panel ("ns": not significant, p ≥ 0.05, Welch t-test).' },
        dumbrows: { legend: true, label: 'Baseline → pre-conversion (ha/year), type · destination', desc: 'One row per vegetation type and destination. Open circle: mean burned area in the historical baseline (t ≤ −6); filled circle: mean burned area in the 5 years before conversion (t −5 to −1), both in ha/year on a log axis, so equal distances mean equal ratios. The label gives the % increase ("ns": not significant).' },
        pairedh: { label: 'Paired bars with change labels', desc: 'Per destination: light bar = historical baseline, dark bar = pre-conversion window (ha/year), labelled with the absolute and relative change. Each destination has its own scale. Layout inspired by Conciani et al. (forest exposure in Brazil), Box 2b.' },
        slope2: { legend: true, label: 'Slope chart, pasture | agriculture', desc: 'Mean burned area (ha/year) in the historical baseline (left) and the pre-conversion window (right), one line per vegetation type, one panel per destination. The % increase is written at the end of each line. Log axis by default, so the slope compares ratios.' },
        slope: { label: 'Slope chart (baseline → pre-conversion)', desc: 'Absolute burned area (ha/year) in the historical baseline and in the pre-conversion window, one line per vegetation type. Shows that the percentage increase sits on very different absolute amounts.' },
        dumbpct: { label: 'Dumbbell with % labels', desc: 'Clean dumbbell with the increase written next to each dot (pasture and agriculture), rows sorted by the agriculture increase, all native vegetation on top. "ns": not significant (p ≥ 0.05, Welch t-test).' },
        hbars: { label: 'Horizontal bars, sorted', desc: 'Horizontal bars sorted by the increase, one panel per destination.' },
        lollipop: { label: 'Lollipop', desc: 'Stems from zero to each value: lighter than bars, keeps the magnitude reading.' },
        paired: { label: 'Baseline vs pre-conversion bars', desc: 'Absolute burned area (ha/year) in the two windows side by side, per vegetation type.' },
    };
    card({
        id: 'fig6', title: 'Figure 6 · Pre-conversion fire intensification',
        intro: 'Burned area in the 5 years before conversion compared with the historical baseline (6 or more years before).',
        views,
        controls: [{ key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['slope', 'paired'] },
                   { key: 'ylog', label: 'Y axis', options: [['log', 'Log'], ['linear', 'Linear']], when: ['slope', 'paired', 'slope2'] },
                   { key: 'xlog', label: 'X axis', options: [['linear', 'Linear'], ['log', 'Log']], when: ['arrows'] }],
        render(s) {
            const t = [];
            let L = { hovermode: 'closest' };
            if (s.view === 'dumbbell') {
                ORDER.forEach((cls, i) => {
                    const a = get(cls, 'pasture'), b = get(cls, 'agriculture');
                    t.push({ x: [a.Increase, b.Increase], y: [labels[i], labels[i]], mode: 'lines', line: { color: '#777', width: 2.2 }, showlegend: false, hoverinfo: 'skip' });
                });
                TARGETS.forEach((tg, j) => t.push({
                    x: ORDER.map((c) => get(c, tg).Increase), y: labels, name: `to ${cap(tg)}`, mode: 'markers+text', type: 'scatter',
                    marker: { size: 15, color: C[tg], line: { color: '#000', width: 1.1 } },
                    text: ORDER.map((c) => sig(get(c, tg).p_val)), textposition: j ? 'bottom center' : 'top center',
                    textfont: { color: C[tg], size: 13, family: FONT.family }, hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' }));
                L = { ...L, xaxis: { title: 'Burned area increase (%): pre-conversion vs. historical baseline', ticksuffix: '%', gridcolor: '#ddd', griddash: 'dot', showgrid: true },
                      yaxis: { autorange: 'reversed', showgrid: false }, margin: { l: 170 },
                      shapes: [{ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: -0.45, y1: 0.45, fillcolor: '#f0f0f0', line: { width: 0 }, layer: 'below' },
                               { type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0.5, y1: 0.5, line: { color: '#888', dash: 'dash', width: 1.2 } }],
                      legend: { title: { text: 'Target land use' } } };
            } else if (s.view === 'pairedh') {
                L = { ...L, barmode: 'group', bargap: 0.3, bargroupgap: 0.05, height: 500, margin: { l: 170, r: 30, t: 90, b: 100 }, annotations: [],
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.25 } };
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y';
                    const rows = ORDER.map((c) => s1[`${c}|${cap(tg)}`]);
                    const b = rows.map((r) => r['Historical Baseline Burned Area (ha/year)']), p = rows.map((r) => r['Pre-conversion Burned Area (ha/year)']);
                    t.push({ type: 'bar', orientation: 'h', y: labels, x: b, xaxis: xa, yaxis: ya, offsetgroup: 'base', marker: { color: rgba(C[tg], 0.35) },
                             name: 'Historical baseline (t ≤ −6)', showlegend: false, hovertemplate: `%{y} → ${tg}<br>Baseline: %{x:,.0f} ha/yr<extra></extra>` });
                    t.push({ type: 'bar', orientation: 'h', y: labels, x: p, xaxis: xa, yaxis: ya, offsetgroup: 'pre', marker: { color: C[tg] },
                             name: 'Pre-conversion (t −5 to −1)', showlegend: false, cliponaxis: false, textposition: 'outside', textfont: { size: 12, color: C[tg] },
                             text: rows.map((r, k) => `<b>+${fmt(r['Relative Fire Increase (%)'])}%</b>${get(ORDER[k], tg).p_val >= 0.05 ? ' ns' : ''}  <span style="color:#777">${fmt(b[k])} → ${fmt(p[k])}</span>`),
                             hovertemplate: `%{y} → ${tg}<br>Pre-conversion: %{x:,.0f} ha/yr<extra></extra>` });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: i ? [0.54, 1] : [0, 0.46], anchor: ya, range: [0, Math.max(...p) * 2.0], title: 'Mean burned area (ha/year)',
                        showgrid: true, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none', nticks: 4 };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, autorange: 'reversed', showgrid: false, linecolor: '#555', ticks: '', showticklabels: !i,
                        tickfont: { size: 13 }, ...(i ? { matches: 'y' } : {}) };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: i ? 0.54 : 0, y: 1.16, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: i ? 0.54 : 0, y: 1.07, xanchor: 'left', showarrow: false, font: { size: 11, color: '#666' },
                                         text: `All native vegetation: ${fmt(b[0])} → ${fmt(p[0])} ha/yr (+${fmt(rows[0]['Relative Fire Increase (%)'])}%)` });
                });
                t.push({ type: 'bar', x: [null], y: [null], name: 'Historical baseline (t ≤ −6)', marker: { color: '#c9c9c9' }, hoverinfo: 'skip' },
                       { type: 'bar', x: [null], y: [null], name: 'Pre-conversion (t −5 to −1)', marker: { color: '#555' }, hoverinfo: 'skip' });
            } else if (s.view === 'arrows') {
                const lg = s.xlog === 'log', X = (v) => (lg ? Math.log10(v) : v);
                L = { ...L, height: 540, showlegend: false, margin: { l: 170, r: 30, t: 80, b: 120 }, annotations: [] };
                const yi = ORDER.map((_, i) => i);
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 0.9] : [0, 0.35];
                    const rows = ORDER.map((c) => s1[`${c}|${cap(tg)}`]);
                    const b = rows.map((r) => r['Historical Baseline Burned Area (ha/year)']), p = rows.map((r) => r['Pre-conversion Burned Area (ha/year)']);
                    t.push({ x: b, y: yi, xaxis: xa, yaxis: ya, mode: 'markers+text', marker: { size: 12, color: '#fff', line: { color: C[tg], width: 2.5 } },
                             text: b.map((v) => fmt(v)), textposition: 'bottom center', textfont: { size: 10, color: '#777' }, cliponaxis: false,
                             hovertemplate: `%{customdata} → ${tg}<br>Baseline: %{x:,.0f} ha/yr<extra></extra>`, customdata: labels });
                    t.push({ x: p, y: yi, xaxis: xa, yaxis: ya, mode: 'markers+text', marker: { size: 14, color: C[tg] },
                             text: p.map((v) => `<b>${fmt(v)}</b>`), textposition: 'top center', textfont: { size: 11, color: C[tg] }, cliponaxis: false,
                             hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' });
                    ORDER.forEach((c, k) => {
                        L.annotations.push({ xref: xa, yref: ya, axref: xa, ayref: ya, x: X(p[k]), y: k, ax: X(b[k]), ay: k, text: '', showarrow: true,
                                             arrowhead: 2, arrowsize: 1, arrowwidth: 2.5, arrowcolor: rgba(C[tg], 0.55), standoff: 8, startstandoff: 7 });
                        const r = get(c, tg);
                        L.annotations.push({ xref: 'paper', yref: ya, x: dom[1] + 0.015, y: k, xanchor: 'left', showarrow: false, font: { size: k ? 14 : 16, color: C[tg] },
                                             text: `<b>+${fmt(r.Increase)}%</b>${r.p_val >= 0.05 ? '<span style="font-size:11px;color:#888"> ns</span>' : ''}` });
                    });
                    const hi = Math.max(...p), lo = Math.min(...b);
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, type: lg ? 'log' : 'linear', title: 'Mean burned area (ha/year)' + (lg ? ', log' : ''),
                        range: lg ? [Math.log10(lo) - 0.2, Math.log10(hi) + 0.15] : [-hi * 0.05, hi * 1.1], showgrid: true, gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
                        separatethousands: true, exponentformat: 'none', nticks: 5, zeroline: false };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, autorange: 'reversed', range: [-0.6, 4.6], tickvals: yi, ticktext: ORDER.map((c, k) => (k ? labels[k] : `<b>${labels[k]}</b>`)),
                        showticklabels: !i, showgrid: false, showline: false, ticks: '', tickfont: { size: 13 }, zeroline: false };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], y: 1.1, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` },
                                       { xref: 'paper', yref: 'paper', x: dom[1] + 0.015, y: 1.03, xanchor: 'left', showarrow: false, font: { size: 11, color: '#666' }, text: 'Increase' });
                });
                L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, y: -0.27, xanchor: 'center', showarrow: false, font: { size: 12 },
                                     text: '○ historical baseline (t ≤ −6)  →  ● 5 years before conversion (t −5 to −1), mean ha/year' });
            } else if (s.view === 'slope2') {
                const XL = ['Historical baseline<br>(t ≤ −6)', 'Pre-conversion<br>(t −5 to −1)'];
                L = { ...L, height: 540, showlegend: false, margin: { l: 90, r: 10, t: 80, b: 60 }, annotations: [] };
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.53, 0.78] : [0, 0.25];
                    // label positions at the line ends, pushed apart so they do not overlap
                    const lg = s.ylog === 'log', ends = ORDER.map((c) => s1[`${c}|${cap(tg)}`]['Pre-conversion Burned Area (ha/year)']);
                    const pos = ends.map((v) => (lg ? Math.log10(v) : v)), span = Math.max(...pos) - Math.min(...pos, lg ? 1 : 0), gapY = span * 0.075;
                    const ord = pos.map((v, k) => k).sort((a2, b2) => pos[b2] - pos[a2]), ly = pos.slice();
                    ord.forEach((k, j) => { if (j && ly[ord[j - 1]] - ly[k] < gapY) ly[k] = ly[ord[j - 1]] - gapY; });
                    ORDER.forEach((c, k) => {
                        const q = s1[`${c}|${cap(tg)}`], r = get(c, tg), col = k ? C[TYPES[k - 1]] : C[tg];
                        const yv = [q['Historical Baseline Burned Area (ha/year)'], q['Pre-conversion Burned Area (ha/year)']];
                        t.push({ x: [0, 1], y: yv, xaxis: xa, yaxis: ya, mode: 'lines+markers', line: { color: col, width: k ? 2.5 : 4.5 },
                                 marker: { size: [9, 11], color: [ '#fff', col ], line: { color: col, width: 2 } },
                                 hovertemplate: `${labels[k]} → ${tg}: %{y:,.0f} ha/yr<extra></extra>` });
                        L.annotations.push({ xref: xa, yref: ya, x: 1, y: ly[k], xanchor: 'left', xshift: 10, showarrow: false,
                            font: { size: 12, color: col }, text: `<b>+${fmt(r.Increase)}%</b>${r.p_val >= 0.05 ? ' ns' : ''} <span style="color:#555">${labels[k]}</span>` });
                    });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: [-0.15, 1.05], tickvals: [0, 1], ticktext: XL, showgrid: false, linecolor: '#555', zeroline: false };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, type: s.ylog, title: i ? '' : 'Mean burned area (ha/year)', gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
                        separatethousands: true, exponentformat: 'none', ...(lg ? { tickvals: [10, 100, 1000, 10000, 100000], ticktext: ['10', '100', '1.000', '10.000', '100.000'] } : {}),
                        ...(i ? { matches: 'y' } : {}) };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], y: 1.1, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
                });
            } else if (s.view === 'dumbrows') {
                const rows = ORDER.flatMap((c) => TARGETS.map((tg) => ({ c, tg, q: s1[`${c}|${cap(tg)}`] })));
                const yl = rows.map(({ c, tg }) => (c === 'BIOME (Mean)' ? `<b>${LABEL[c]} · ${tg}</b>` : `${LABEL[c]} · ${tg}`));
                const base = rows.map((r) => r.q['Historical Baseline Burned Area (ha/year)']);
                const pre = rows.map((r) => r.q['Pre-conversion Burned Area (ha/year)']);
                t.push({ x: rows.flatMap((_, i) => [base[i], pre[i], null]), y: rows.flatMap((_, i) => [yl[i], yl[i], null]), mode: 'lines',
                         line: { color: '#c9c9c9', width: 3 }, showlegend: false, hoverinfo: 'skip' });
                for (const tg of TARGETS) {
                    const idx = rows.map((r, i) => (r.tg === tg ? i : -1)).filter((i) => i >= 0);
                    t.push({ x: idx.map((i) => base[i]), y: idx.map((i) => yl[i]), mode: 'markers', showlegend: false,
                             marker: { size: 12, color: '#fff', line: { color: C[tg], width: 2.5 } },
                             hovertemplate: `%{y}<br>Baseline: %{x:,.0f} ha/yr<extra></extra>` });
                    t.push({ x: idx.map((i) => pre[i]), y: idx.map((i) => yl[i]), mode: 'markers+text', name: cap(tg),
                             marker: { size: 13, color: C[tg] }, textposition: 'middle right', cliponaxis: false,
                             text: idx.map((i) => `  +${fmt(get(rows[i].c, tg).Increase)}%${get(rows[i].c, tg).p_val >= 0.05 ? ' (ns)' : ''}`),
                             textfont: { size: 12, color: C[tg] }, hovertext: idx.map((i) => hoverInc(rows[i].c, tg)), hoverinfo: 'text' });
                }
                const a = s1['BIOME (Mean)|Pasture'], b = s1['BIOME (Mean)|Agriculture'];
                L = { ...L, height: 560, showlegend: false, margin: { l: 230, r: 90, t: 30, b: 120 },
                      xaxis: { type: 'log', title: 'Mean burned area (ha/year, log scale)', range: [1, 5.1], tickvals: [10, 100, 1000, 10000, 100000],
                               ticktext: ['10', '100', '1.000', '10.000', '100.000'], gridcolor: '#eee', showgrid: true, linecolor: '#555', ticks: 'outside' },
                      yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 13 } },
                      annotations: [
                        { xref: 'paper', yref: 'paper', x: -0.3, y: -0.13, xanchor: 'left', showarrow: false, font: { size: 12 },
                          text: '○ historical baseline (t ≤ −6)   ● pre-conversion (t −5 to −1)' },
                        { xref: 'paper', yref: 'paper', x: -0.3, y: -0.23, xanchor: 'left', align: 'left', showarrow: false, font: { size: 12, color: '#555' },
                          text: `Across all native vegetation, burned area rose from ${fmt(a['Historical Baseline Burned Area (ha/year)'])} to ${fmt(a['Pre-conversion Burned Area (ha/year)'])} ha/yr before conversion to pasture,<br>and from ${fmt(b['Historical Baseline Burned Area (ha/year)'])} to ${fmt(b['Pre-conversion Burned Area (ha/year)'])} ha/yr before conversion to agriculture.` }] };
            } else if (s.view === 'dumbpct') {
                // Style of the "native vegetation 1985 vs 2025" dumbbell: light connector,
                // values written beside the dots (outer side), no x axis.
                const rows = [ORDER[0], ...ORDER.slice(1).sort((a, b) => get(b, 'agriculture').Increase - get(a, 'agriculture').Increase)];
                const ys = rows.map((c) => LABEL[c]);
                const mx = Math.max(...rows.flatMap((c) => TARGETS.map((tg) => get(c, tg).Increase)));
                rows.forEach((c) => {
                    const a = get(c, 'pasture').Increase, b = get(c, 'agriculture').Increase;
                    t.push({ x: [0, mx * 1.12], y: [LABEL[c], LABEL[c]], mode: 'lines', line: { color: '#f2f2f2', width: 1 }, showlegend: false, hoverinfo: 'skip' });
                    t.push({ x: [a, b], y: [LABEL[c], LABEL[c]], mode: 'lines', line: { color: '#d9d9d9', width: 4 }, showlegend: false, hoverinfo: 'skip' });
                });
                TARGETS.forEach((tg) => {
                    const other = tg === 'pasture' ? 'agriculture' : 'pasture';
                    t.push({
                        x: rows.map((c) => get(c, tg).Increase), y: ys, name: cap(tg), type: 'scatter', mode: 'markers+text',
                        marker: { size: 16, color: C[tg] },
                        text: rows.map((c) => `${fmt(get(c, tg).Increase)}%${get(c, tg).p_val < 0.05 ? '' : ' (ns)'}`),
                        textposition: rows.map((c) => (get(c, tg).Increase <= get(c, other).Increase ? 'middle left' : 'middle right')),
                        textfont: { color: tg === 'agriculture' ? '#2f3437' : C[tg], size: 13, family: FONT.family },
                        hovertext: rows.map((c) => hoverInc(c, tg)), hoverinfo: 'text', cliponaxis: false });
                });
                L = { ...L, xaxis: { visible: false, range: [0, mx * 1.12] },
                      yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 14 } },
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', yanchor: 'bottom', y: 1.01 }, margin: { l: 180, r: 30, t: 95, b: 30 },
                      title: { text: '<b>Burned area increase before conversion (%)</b>', x: 0.5, y: 0.97, yanchor: 'top', font: { size: 16 } } };
            } else if (s.view === 'hbars') {
                TARGETS.forEach((tg, i) => {
                    const sorted = ORDER.slice().sort((a, b) => get(a, tg).Increase - get(b, tg).Increase);
                    t.push({ y: sorted.map((c) => LABEL[c]), x: sorted.map((c) => get(c, tg).Increase), type: 'bar', orientation: 'h', name: cap(tg),
                        marker: { color: C[tg] }, text: sorted.map((c) => `${fmt(get(c, tg).Increase)}% ${sig(get(c, tg).p_val)}`), textposition: 'outside',
                        xaxis: i ? 'x2' : 'x', yaxis: i ? 'y2' : 'y', hovertext: sorted.map((c) => hoverInc(c, tg)), hoverinfo: 'text', cliponaxis: false });
                });
                L = { ...L, grid: { rows: 1, columns: 2, pattern: 'independent' }, margin: { l: 170, r: 80 },
                      xaxis: { title: 'Increase (%) — to pasture', ticksuffix: '%' }, xaxis2: { title: 'Increase (%) — to agriculture', ticksuffix: '%', showgrid: false, linecolor: '#555' },
                      yaxis2: { showgrid: false }, showlegend: false };
            } else if (s.view === 'lollipop') {
                TARGETS.forEach((tg, j) => {
                    const off = j ? 0.15 : -0.15;
                    ORDER.forEach((c, i) => t.push({ x: [0, get(c, tg).Increase], y: [i + off, i + off], mode: 'lines', line: { color: C[tg], width: 6 }, showlegend: false, hoverinfo: 'skip' }));
                    t.push({ x: ORDER.map((c) => get(c, tg).Increase), y: ORDER.map((_, i) => i + off), mode: 'markers+text', name: cap(tg),
                        marker: { size: 16, color: C[tg], line: { color: '#000', width: 1 } }, text: ORDER.map((c) => '  ' + sig(get(c, tg).p_val)),
                        textposition: 'middle right', hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' });
                });
                L = { ...L, xaxis: { title: 'Burned area increase (%)', ticksuffix: '%', rangemode: 'tozero' },
                      yaxis: { tickvals: ORDER.map((_, i) => i), ticktext: labels, autorange: 'reversed', showgrid: false }, margin: { l: 170 } };
            } else if (s.view === 'slope' || s.view === 'paired') {
                const tg = cap(s.target);
                const rows = ORDER.map((c) => s1[`${c}|${tg}`]).filter(Boolean);
                const colorOf = (i) => (i === 0 ? C[s.target] : C[TYPES[i - 1]]);
                if (s.view === 'slope') {
                    rows.forEach((r, i) => t.push({ x: ['Historical baseline (t ≤ −6)', 'Pre-conversion (t −5 to −1)'],
                        y: [r['Historical Baseline Burned Area (ha/year)'], r['Pre-conversion Burned Area (ha/year)']],
                        name: LABEL[ORDER[i]], mode: 'lines+markers+text', line: { color: colorOf(i), width: i ? 2.5 : 4 }, marker: { size: 10 },
                        text: ['', `  ${fmt(r['Relative Fire Increase (%)'])}%`], textposition: 'middle right', hovertemplate: `${LABEL[ORDER[i]]}: %{y:,.0f} ha/yr<extra></extra>` }));
                    L = { ...L, yaxis: { title: 'Mean burned area (ha/year)', type: s.ylog }, xaxis: { range: [-0.25, 1.45] }, margin: { r: 60 } };
                } else {
                    t.push({ x: rows.map((_, i) => labels[i]), y: rows.map((r) => r['Historical Baseline Burned Area (ha/year)']), type: 'bar', name: 'Historical baseline (t ≤ −6)', marker: { color: rgba(C.native, 0.45) } });
                    t.push({ x: rows.map((_, i) => labels[i]), y: rows.map((r) => r['Pre-conversion Burned Area (ha/year)']), type: 'bar', name: 'Pre-conversion (t −5 to −1)', marker: { color: C[s.target] },
                        text: rows.map((r) => `+${fmt(r['Relative Fire Increase (%)'])}%`), textposition: 'outside' });
                    L = { ...L, barmode: 'group', yaxis: { title: `Mean burned area (ha/year) — to ${s.target}`, type: s.ylog } };
                }
            }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figure 9
function figure9(d) {
    const M = d.months, idx = M.map((_, i) => i + 1);
    function stats(tg, smooth) {
        const r = d[tg];
        const w = smooth ? 3 : 1, band = 0.6;
        const delta = r.post_share.map((row, i) => row.map((v, j) => v == null || r.pre_share[i][j] == null ? null : v - r.pre_share[i][j]));
        const f = (a) => roll(a, w);
        return {
            pre: f(colMeans(r.pre_share)).map((v) => v * 100), post: f(colMeans(r.post_share)).map((v) => v * 100),
            preSd: f(colSds(r.pre_share)).map((v) => v * band * 100), postSd: f(colSds(r.post_share)).map((v) => v * band * 100),
            d: f(colMeans(delta)).map((v) => v * 100), dSd: f(colSds(delta)).map((v) => v * band * 100),
            preHa: r.pre_ha, postHa: r.post_ha, years: r.years, preRows: r.pre_share, postRows: r.post_share,
        };
    }
    const xa = { tickvals: idx, ticktext: M, title: 'Month', range: [1, 12] };
    const views = {
        band: { label: 'Seasonality lines (paper, A/B)', desc: 'As in panels A and B of the paper: mean monthly share of the annual burned area before and after conversion, 3-month moving average, band ±0.6 SD across conversion years.' },
        delta: { label: 'Change post − pre (paper, C/D)', desc: 'As in panels C and D: post-conversion minus pre-conversion monthly share, with ±0.6 SD band.' },
        deltabars: { label: 'Change as diverging bars', desc: 'Same post − pre difference as bars: months gaining share above zero, months losing share below.' },
        polar: { label: 'Circular calendar', desc: 'Months around a circle (January at the top, clockwise). Makes the shift of the fire season easy to see, and December connects to January.' },
        bars: { label: 'Grouped bars pre vs post', desc: 'Mean monthly share before and after conversion, side by side.' },
        absolute: { label: 'Absolute burned area by month', desc: 'Total burned area (ha) in each month, summed over all conversion years — not normalized, so it also shows how much more fire there was before conversion.' },
        heatmap: { label: 'Heatmap year × month', desc: 'Each row is a conversion year, each column a month; color is that month\'s share of the year\'s burned area. Shows whether the seasonal pattern changes over the decades.' },
        compare: { label: 'Pasture vs agriculture', desc: 'Post-conversion seasonality of both destinations and the shared pre-conversion pattern, on one chart.' },
    };
    card({
        id: 'fig9', title: 'Figure 9 · Fire seasonality before and after conversion',
        intro: 'Monthly distribution of burned area within converted pixels, before and after conversion.',
        views,
        controls: [
            { key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['band', 'delta', 'deltabars', 'polar', 'bars', 'absolute', 'heatmap'] },
            { key: 'period', label: 'Period', options: [['post', 'Post-conversion'], ['pre', 'Pre-conversion']], when: ['heatmap'] },
            { key: 'smooth', label: 'Smoothing', options: [['1', '3-month moving average (paper)'], ['0', 'None']], when: ['band', 'delta', 'deltabars', 'polar', 'bars', 'compare'] },
        ],
        render(s) {
            const st = stats(s.target, s.smooth === '1');
            const post = C[s.target];
            const t = [];
            let L = { xaxis: xa, yaxis: { title: 'Monthly share of annual burned area (%)' } };
            if (s.view === 'band') {
                t.push(...band(idx, st.pre, st.pre.map((v, i) => v - st.preSd[i]), st.pre.map((v, i) => v + st.preSd[i]), C.native, 'Pre conversion (native vegetation)', { alpha: 0.18, width: 2.6 }));
                t.push(...band(idx, st.post, st.post.map((v, i) => v - st.postSd[i]), st.post.map((v, i) => v + st.postSd[i]), post, `Post conversion (${s.target})`, { alpha: 0.18, width: 2.6 }));
                t.forEach((tr) => { if (tr.hovertemplate) tr.hovertemplate = tr.name + ': %{y:.1f}%<extra></extra>'; });
            } else if (s.view === 'delta') {
                t.push(...band(idx, st.d, st.d.map((v, i) => v - st.dSd[i]), st.d.map((v, i) => v + st.dSd[i]), post, 'Post − pre', { alpha: 0.18, width: 2.6 }));
                t[1].hovertemplate = 'Post − pre: %{y:.1f} p.p.<extra></extra>';
                L.yaxis = { title: 'Monthly share difference (post minus pre, %)', zeroline: true, zerolinecolor: '#333' };
            } else if (s.view === 'deltabars') {
                t.push({ x: idx, y: st.d, type: 'bar', marker: { color: st.d.map((v) => (v >= 0 ? post : C.native)) }, name: 'Post − pre',
                         hovertemplate: '%{y:+.1f} p.p.<extra></extra>' });
                L.yaxis = { title: 'Post minus pre (percentage points)', zeroline: true, zerolinecolor: '#333' };
                L.showlegend = false; L.xaxis = { ...xa, range: [0.5, 12.5] };
            } else if (s.view === 'polar') {
                const close = (a) => [...a, a[0]];
                t.push({ type: 'scatterpolar', r: close(st.pre), theta: close(M), name: 'Pre conversion (native vegetation)', fill: 'toself', fillcolor: rgba(C.native, 0.2), line: { color: C.native, width: 2.5 } });
                t.push({ type: 'scatterpolar', r: close(st.post), theta: close(M), name: `Post conversion (${s.target})`, fill: 'toself', fillcolor: rgba(post, 0.25), line: { color: post, width: 2.5 } });
                L = { polar: { angularaxis: { direction: 'clockwise', rotation: 90, gridcolor: '#ddd' }, radialaxis: { ticksuffix: '%', gridcolor: '#ddd' } }, hovermode: 'closest' };
            } else if (s.view === 'bars') {
                t.push({ x: M, y: st.pre, type: 'bar', name: 'Pre conversion', marker: { color: C.native }, error_y: { type: 'data', array: st.preSd, color: '#888', thickness: 1 } });
                t.push({ x: M, y: st.post, type: 'bar', name: `Post conversion (${s.target})`, marker: { color: post }, error_y: { type: 'data', array: st.postSd, color: '#888', thickness: 1 } });
                L = { barmode: 'group', yaxis: { title: 'Monthly share of annual burned area (%)', ticksuffix: '%' }, xaxis: { title: 'Month' } };
            } else if (s.view === 'absolute') {
                t.push({ x: M, y: st.preHa, type: 'bar', name: 'Pre conversion', marker: { color: C.native } });
                t.push({ x: M, y: st.postHa, type: 'bar', name: `Post conversion (${s.target})`, marker: { color: post } });
                L = { barmode: 'group', yaxis: { title: 'Burned area, all conversion years (ha)' }, xaxis: { title: 'Month' } };
            } else if (s.view === 'heatmap') {
                const rows = s.period === 'pre' ? st.preRows : st.postRows;
                const col = s.period === 'pre' ? C.native : post;
                t.push({ type: 'heatmap', x: M, y: st.years, z: rows.map((r) => r.map((v) => (v == null ? null : v * 100))),
                         colorscale: [[0, '#fbfaf7'], [1, col]], colorbar: { title: 'Share (%)', ticksuffix: '%' },
                         hovertemplate: 'Conversion year %{y}, %{x}: %{z:.1f}%<extra></extra>', xgap: 1, ygap: 1 });
                L = { xaxis: { title: 'Month' }, yaxis: { title: 'Conversion year', autorange: 'reversed', dtick: 5 }, hovermode: 'closest' };
            } else if (s.view === 'compare') {
                const p = stats('pasture', s.smooth === '1'), a = stats('agriculture', s.smooth === '1');
                t.push({ x: idx, y: p.pre, name: 'Pre (native → pasture)', mode: 'lines', line: { color: C.native, width: 2, dash: 'dot' } });
                t.push({ x: idx, y: a.pre, name: 'Pre (native → agriculture)', mode: 'lines', line: { color: C.native, width: 2, dash: 'dash' } });
                t.push({ x: idx, y: p.post, name: 'Post: pasture', mode: 'lines', line: { color: C.pasture, width: 3 } });
                t.push({ x: idx, y: a.post, name: 'Post: agriculture', mode: 'lines', line: { color: C.agriculture, width: 3 } });
            }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- key messages
// Short "story" cards: a headline, one sentence with the numbers, and a small chart.
// Numbers are computed from the same data as the figures.
function keyMessages(f46) {
    C = PAPER_COLORS.fig6;
    const s1 = {};
    for (const r of f46.table_s1) {
        const cls = r['Native Vegetation Class'].startsWith('Cerrado') ? 'All' : r['Native Vegetation Class'];
        s1[`${cls}|${r['Converted To']}`] = r;
    }
    const B = 'Historical Baseline Burned Area (ha/year)', P = 'Pre-conversion Burned Area (ha/year)', R = 'Relative Fire Increase (%)';
    const win = (a, t, t0, t1) => mean(a.filter((_, j) => t[j] >= t0 && t[j] <= t1));
    const post = Object.fromEntries(TARGETS.map((tg) => {
        const r = f46.trajectories[tg].All;
        return [tg, { pre: win(r.pre_m, r.t_pre, -5, -1), post: win(r.post_m, r.t_post, 1, 5) }];
    }));
    const preTot = TYPES.map((ty) => sum(TARGETS.map((tg) => s1[`${ty}|${cap(tg)}`][P])));
    const share = preTot.map((v) => v / sum(preTot) * 100);
    const top = TYPES[share.indexOf(Math.max(...share))];
    const drop = (tg) => (1 - post[tg].post / post[tg].pre) * 100;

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
    const ap = s1['All|Pasture'], aa = s1['All|Agriculture'];
    const cards = [
        { h: 'Fire surges before conversion',
          p: `In the 5 years before conversion, burned area on land later converted was ${fmt(1 + ap[R] / 100, 1)}× its historical baseline for pasture (+${fmt(ap[R])}%) and ${fmt(1 + aa[R] / 100, 1)}× for agriculture (+${fmt(aa[R])}%).`,
          chart: () => mini({ pasture: ap[B], agriculture: aa[B] }, { pasture: ap[P], agriculture: aa[P] }, (v) => fmt(v), '○ historical baseline  ● 5 years before conversion (ha/year)', true) },
        { h: 'Fire falls after conversion',
          p: `In the first 5 years after conversion, burned area was ${fmt(drop('pasture'))}% lower than in the last 5 years before it for pasture and ${fmt(drop('agriculture'))}% lower for agriculture.`,
          chart: () => mini({ pasture: post.pasture.pre, agriculture: post.agriculture.pre, color: C.native }, { pasture: post.pasture.post, agriculture: post.agriculture.post },
                            (v) => fmt(v), '○ 5 years before  ● 5 years after conversion (ha/year)', false) },
        { h: `${top} holds most of the pre-conversion fire`,
          p: `${top} accounts for ${fmt(Math.max(...share))}% of the burned area in the 5 years before conversion (pasture and agriculture together).`,
          chart: () => {
              const order = TYPES.map((ty, i) => [ty, share[i]]).sort((x, y) => x[1] - y[1]);
              return { t: [{ type: 'bar', orientation: 'h', y: order.map((o) => o[0]), x: order.map((o) => o[1]), marker: { color: order.map((o) => C[o[0]]) },
                             text: order.map((o) => `${fmt(o[1])}%`), textposition: 'outside', cliponaxis: false, hoverinfo: 'skip' }],
                       L: layout({ height: 190, showlegend: false, hovermode: false, margin: { l: 95, r: 40, t: 15, b: 40 },
                           xaxis: { visible: false, range: [0, 100] }, yaxis: { showgrid: false, showline: false, ticks: '', tickfont: { size: 12 } } }) };
          } },
    ];
    const sec = el('section', { class: 'section stories' });
    sec.append(el('h2', {}, 'Key messages (draft)'),
               el('p', { class: 'source', style: 'margin:-0.4rem 0 1rem' }, 'Headlines written from the numbers behind Figures 4–6, for discussion with the co-authors.'));
    const grid = el('div', { class: 'story-grid' });
    sec.append(grid);
    document.getElementById('cards').before(sec); // in the page first, so the charts take the card width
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

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await document.fonts.ready; // legends are measured with Montserrat, not the fallback font
        const [f3, f46, f9] = await Promise.all([getJSON('fig3'), getJSON('fig4-6'), getJSON('fig9')]);
        keyMessages(f46);
        figure3(f3);
        figure4(f46);
        figure5(f46);
        figure6(f46);
        figure9(f9);
    } catch (err) {
        console.error(err);
        const box = document.getElementById('error');
        box.textContent = 'Could not load the data: ' + err.message;
        box.style.display = 'block';
    }
});

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
