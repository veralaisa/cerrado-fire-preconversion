// Exploratory page: the data behind the paper figures (build/data/*.json, written
// by the analysis scripts) drawn in alternative ways with Plotly.

// ---------------------------------------------------------------- colors
// Only the paper's colors, taken from each notebook (they differ slightly between
// figures). Vegetation types have no color in the notebooks; the MapBiomas legend
// colors are used for them.
const TYPE_COLORS = { Forest: '#1f8d49', Savanna: '#7dc975', Grassland: '#d6bc74', Wetlands: '#519799' };
const PAPER_COLORS = {
    fig3:  { native: '#3d5a35', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 1
    fig45: { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig6:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // notebook 2
    fig9:  { native: '#446b3c', pasture: '#d49b00', agriculture: '#bd73b8', ...TYPE_COLORS }, // notebook 4
};
let C = PAPER_COLORS.fig45;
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
        stack: 'The height of the whole band is the total; the purple layer is agriculture. A falling top edge means less conversion (or less burning) each year.',
        lines: 'Compare the slope of each line over time; the gap between the lines is the difference between destinations in hectares.',
        facets: 'Read each panel on its own axis: the shapes are comparable, the heights are not.',
        bars: 'Each pair of bars is one year; follow the tops of one colour to see its trend.',
        stackbar: 'The bar height is the year total; the purple part is agriculture.',
        share: 'Ignore the totals: a purple layer that widens means agriculture takes a growing share of the year.',
        cumulative: 'The steeper the curve, the faster the area accumulates; the end value is the 1986–2025 total.',
        rate: 'Higher = a larger fraction of the converted area burned in the year it was converted (fire used in the conversion itself).',
        combo: 'Bars give the area (left axis); lines give the burning rate (right axis, %).',
        origin: 'Each layer is one vegetation type; the thicker the layer, the more of that type was converted (or burned).',
        originshare: 'Read the width of each layer: the share of that vegetation type in the year total.',
        originlines: 'Compare the level and trend of each vegetation type; names are written at the end of each line.',
        trajectory: 'Follow the arrow from 1986 to 2025: moving left = less conversion, moving down = less burning; points above a dashed guide burned a larger share of the converted area.',
        smallmult: 'Read across a row to compare vegetation types and down a column to compare conversion, burning and burning rate for one type.',
    },
    fig45: {
        band: 'Left of the dashed line = before conversion, right = after. The rise between the dotted line (t = −5) and t = 0 is the pre-conversion fire surge.',
        bars: 'Each bar is one year relative to conversion; the tallest bars sit right before t = 0.',
        index: 'The dotted line at 1 is the historical baseline: a value of 5 means five times the baseline burned area.',
        overlay: 'Both curves are scaled to their own maximum: compare where they peak and how fast they fall, not their height.',
        types: 'Solid lines before conversion, dashed after; compare when each vegetation type starts to rise.',
        heatmap: 'Darker cells = the years that concentrate the fire of that vegetation type; look for the dark band just left of t = 0.',
        cumulative: 'A curve that jumps near t = 0 means much of the fire history happens in the last years before conversion.',
        sparkgrid: 'In each panel: baseline → <b>pre-conversion</b> → post (ha/year). The bold number is the surge; compare it with the one on its left.',
        small: 'Each panel has its own y scale: compare the shape (when fire rises and falls), not the height.',
    },
    fig6: {
        dumbbell: 'Each row is a vegetation type; the further right a dot, the larger the increase in burned area before conversion.',
        dumbpct: 'Read the % next to each dot: how much more burned in the 5 years before conversion than in the baseline. "ns" = not significant.',
        bars: 'Bar height = % increase before conversion; * marks significant increases.',
        hbars: 'Rows are sorted: the top row has the largest increase.',
        lollipop: 'The end of each stem is the % increase; compare the lengths.',
        heatmap: 'Darker = larger increase; the text gives the value and significance.',
        slope: 'Each line joins baseline (left) and pre-conversion (right) burned area; steeper = stronger surge. Note the log axis.',
        pairedh: 'Light bar = baseline, dark bar = pre-conversion; the label gives the added hectares per year and the % increase.',
        paired: 'Compare the two bars of each vegetation type; the label gives the % increase.',
        fold: '1× = no change, 2× = doubled, 10× = ten times the baseline burned area.',
        rankedtable: 'Rows are ranked by the increase; the darker a cell, the higher the value within its column.',
        radar: 'The further from the centre, the larger the increase; compare the two polygons.',
        violin: 'Each shape is the spread across conversion cohorts; a wide part means many cohorts with that ratio. Values above 1 = more fire before conversion.',
        box: 'Each point is a conversion cohort; the box holds the middle half of the cohorts. Values above 1 = more fire before conversion.',
    },
    fig9: {
        band: 'Each line shows how the annual burned area is spread across months; a shift of the peak means the fire season moved.',
        delta: 'Above zero = the month gained share after conversion; below = lost share.',
        deltabars: 'Bars above zero: months with more fire after conversion; below: less.',
        polar: 'The further from the centre, the larger the share of the year burned in that month.',
        bars: 'Compare the two bars of each month: before vs after conversion.',
        cumulative: 'The month where a curve crosses 50% is when half of the year\'s fire has happened; a curve further left = earlier fire season.',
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
function figure3(d) {
    const x = d.years;
    const views = {
        stack: { label: 'Stacked area (paper)', desc: 'As in the paper: agriculture at the bottom, pasture stacked on top; the top edge is the total.' },
        lines: { label: 'Lines', desc: 'Pasture and agriculture as separate lines on the same axis, not stacked: easier to read each trajectory, but agriculture is compressed at the bottom.' },
        facets: { label: 'Two panels, own scales', desc: 'Each destination in its own panel with its own y-axis, so the agriculture trend is readable despite being ~10× smaller.' },
        bars: { label: 'Grouped bars', desc: 'One pair of bars per year.' },
        stackbar: { label: 'Stacked bars', desc: 'Bars stacked by destination; the bar height is the total.' },
        share: { label: '100% stacked (share)', desc: 'Share of each destination in the yearly total, removing the effect of the total declining over time.' },
        cumulative: { label: 'Cumulative', desc: 'Running total since 1986.' },
        rate: { label: 'Burning rate (burned ÷ converted)', desc: 'Burned area in the conversion year as a percentage of the area converted that year, for each destination. Same quantity as the "burning rate" in Table 1.' },
        combo: { label: 'Bars + burning rate', desc: 'Bars: area of the selected metric; line (right axis): burning rate (%).' },
        origin: { label: 'By vegetation type (stacked)', desc: 'The selected metric and destination split by the native vegetation type converted.' },
        originshare: { label: 'By vegetation type (100%)', desc: 'Share of each native vegetation type in the yearly total of the selected metric and destination.' },
        originlines: { label: 'By vegetation type (lines)', desc: 'One line per native vegetation type, for the selected metric and destination.' },
        trajectory: { label: 'Trajectory: converted × burned', desc: 'Connected scatter, one point per year: converted area (x) against area burned in the conversion year (y). Open circle = 1986, arrow = 2025; points get darker with time. Dashed guides mark 2%, 5% and 10% of the converted area burned. Each destination has its own scale. Layout inspired by Conciani et al. (forest exposure in Brazil), Fig. 3a.' },
        smallmult: { label: 'Panel grid by vegetation type', desc: 'One column per native vegetation type (all native vegetation shaded on the left). Rows: converted area and burned area in the conversion year (agriculture stacked under pasture), and a strip with the share of the converted area burned that year. Layout inspired by Conciani et al. (forest exposure in Brazil), Fig. 1.' },
    };

    // Panel grid: columns = all native vegetation + each type; rows = converted,
    // burned (stacked agriculture + pasture) and a thin strip with the burned share.
    function smallMultiples(s) {
        const cols = ['All', ...TYPES];
        const nc = cols.length, gap = 0.05, w = (1 - gap * (nc - 1)) / nc;
        const rowDom = [[0.56, 0.9], [0.2, 0.5], [0, 0.11]];
        const rowTitle = ['a) Converted area (ha)', 'b) Burned area in the conversion year (ha)', 'Burned in the conversion year (% of converted)'];
        const accent = [C.pasture, C.agriculture, C.native];
        const get = (metric, tg, c) => (c === 'All' ? d[metric][tg] : d[metric + '_by_origin'][tg][c]);
        const t = [], L = { height: 640, hovermode: 'x unified', margin: { l: 75, r: 20, t: 70, b: 70 }, annotations: [], shapes: [] };
        const ax = (r, c) => r * nc + c + 1;
        cols.forEach((c, ci) => {
            const x0 = ci * (w + gap), dom = [x0, x0 + w];
            if (c === 'All') L.shapes.push({ type: 'rect', xref: 'paper', yref: 'paper', x0: dom[0] - 0.045, x1: dom[1] + 0.008, y0: -0.01, y1: 0.99, fillcolor: '#f1f1f1', line: { width: 0 }, layer: 'below' });
            L.annotations.push({ text: c === 'All' ? '<b>All native<br>vegetation</b>' : c, xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.02, showarrow: false, font: { size: 14 }, yanchor: 'bottom' });
            rowDom.forEach((yd, r) => {
                const k = ax(r, ci), xn = 'x' + (k > 1 ? k : ''), yn = 'y' + (k > 1 ? k : '');
                L['xaxis' + (k > 1 ? k : '')] = { domain: dom, anchor: yn, showgrid: false, linecolor: '#bbb', tickvals: [1990, 2020],
                    showticklabels: r === 2, ticks: r === 2 ? 'outside' : '', range: [1985.5, 2025.5] };
                L['yaxis' + (k > 1 ? k : '')] = { domain: yd, anchor: xn, gridcolor: '#eee', linecolor: '#bbb', rangemode: 'tozero',
                    separatethousands: true, exponentformat: 'none', tickfont: { size: 10 },
                    ...(s.yshare === 'shared' && ci > 0 ? { matches: 'y' + (ax(r, 0) > 1 ? ax(r, 0) : '') } : {}),
                    ...(r === 2 ? { ticksuffix: '%', nticks: 3 } : {}) };
                if (r < 2) {
                    const metric = r === 0 ? 'converted' : 'burned';
                    for (const tg of ['agriculture', 'pasture']) {
                        t.push({ x, y: get(metric, tg, c), name: cap(tg), legendgroup: tg, showlegend: r === 0 && ci === 0, type: 'scatter', mode: 'lines',
                                 stackgroup: `s${k}`, line: { color: '#000', width: 0.5 }, fillcolor: C[tg], xaxis: xn, yaxis: yn,
                                 hovertemplate: `${c} · ${cap(tg)}: %{y:,.0f} ha<extra></extra>` });
                    }
                } else {
                    const conv = TARGETS.map((tg) => get('converted', tg, c)), burn = TARGETS.map((tg) => get('burned', tg, c));
                    const rate = x.map((_, i) => { const cv = conv[0][i] + conv[1][i]; return cv ? (burn[0][i] + burn[1][i]) / cv * 100 : null; });
                    t.push({ x, y: rate, type: 'bar', marker: { color: C.native }, xaxis: xn, yaxis: yn, showlegend: false,
                             hovertemplate: `${c}: %{y:.1f}%<extra></extra>` });
                }
            });
        });
        rowDom.forEach((yd, r) => L.annotations.push({
            text: `<span style="color:${accent[r]}">▌</span><b>${rowTitle[r]}</b>`, xref: 'paper', yref: 'paper',
            x: 0, y: yd[1] + 0.012, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: r === 2 ? 12 : 14 } }));
        L.bargap = 0.25;
        return { traces: t, lay: layout(L) };
    }

    function trajectory(s) {
        const c = s.veg3, n = x.length;
        const src = (metric, tg) => (c === 'All' ? d[metric][tg] : d[metric + '_by_origin'][tg][c]);
        const t = [], L = { hovermode: 'closest', showlegend: false, height: 540, margin: { l: 90, r: 40, t: 110, b: 70 }, annotations: [], shapes: [] };
        TARGETS.forEach((tg, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y';
            const cx = src('converted', tg), by = src('burned', tg);
            const mx = Math.max(...cx) * 1.08, my = Math.max(...by) * 1.12;
            L[i ? 'xaxis2' : 'xaxis'] = { domain: i ? [0.56, 1] : [0, 0.44], anchor: ya, range: [0, mx], title: 'Converted area (ha)',
                showgrid: true, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none' };
            L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, range: [0, my], title: i ? '' : 'Burned area in the conversion year (ha)',
                gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none' };
            for (const r of [0.02, 0.05, 0.1]) {
                const xe = Math.min(mx, my / r);
                L.shapes.push({ type: 'line', xref: xa, yref: ya, x0: 0, y0: 0, x1: xe, y1: xe * r, line: { color: '#bbb', width: 1, dash: 'dash' }, layer: 'below' });
                L.annotations.push({ xref: xa, yref: ya, x: xe, y: xe * r, text: `${r * 100}%`, showarrow: false, xanchor: 'right', yanchor: 'bottom', font: { size: 10, color: '#999' } });
            }
            t.push({ x: cx, y: by, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'lines', line: { color: rgba(C[tg], 0.5), width: 1.5 }, hoverinfo: 'skip' });
            t.push({ x: cx, y: by, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'markers+text', customdata: x,
                     marker: { size: 7, color: x.map((_, k) => rgba(C[tg], 0.15 + 0.85 * k / (n - 1))) },
                     text: x.map((yr) => (yr % 10 === 0 ? String(yr) : '')), textposition: 'top center', textfont: { size: 10, color: '#888' },
                     hovertemplate: `<b>%{customdata}</b> · to ${tg}<br>Converted: %{x:,.0f} ha<br>Burned: %{y:,.0f} ha<extra></extra>` });
            t.push({ x: [cx[0]], y: [by[0]], xaxis: xa, yaxis: ya, type: 'scatter', mode: 'markers+text', hoverinfo: 'skip',
                     marker: { size: 13, color: '#fff', line: { color: C[tg], width: 2.5 } }, text: [x[0]], textposition: 'bottom center', textfont: { size: 12, color: '#555' } });
            L.annotations.push({ xref: xa, yref: ya, axref: xa, ayref: ya, x: cx[n - 1], y: by[n - 1], ax: cx[n - 2], ay: by[n - 2],
                                 showarrow: true, arrowhead: 2, arrowsize: 1.6, arrowwidth: 2, arrowcolor: C[tg], text: '' });
            L.annotations.push({ xref: xa, yref: ya, x: cx[n - 1], y: by[n - 1], text: `<b>${x[n - 1]}</b>`, showarrow: false, xanchor: 'left', xshift: 8, yshift: 10, font: { size: 12, color: C[tg] } });
            L.annotations.push({ xref: 'paper', yref: 'paper', x: i ? 0.56 : 0, y: 1.1, xanchor: 'left', showarrow: false, font: { size: 15 },
                                 text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
        });
        L.annotations.push({ xref: 'paper', yref: 'paper', x: 0, y: 1.19, xanchor: 'left', showarrow: false, font: { size: 11, color: '#777' },
                             text: `${c === 'All' ? 'All native vegetation' : c} · ○ 1986, arrowhead 2025, darker = later` });
        return { traces: t, lay: layout(L) };
    }

    card({
        id: 'fig3', title: 'Figure 3 · Annual conversion and burned area',
        intro: 'Area converted from native vegetation each year, and area burned in the year of conversion.',
        views,
        controls: [
            { key: 'metric', label: 'Metric', options: [['converted', 'Converted area'], ['burned', 'Burned area']],
              when: ['stack', 'lines', 'facets', 'bars', 'stackbar', 'share', 'cumulative', 'combo', 'origin', 'originshare', 'originlines'] },
            { key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['origin', 'originshare', 'originlines'] },
            { key: 'veg3', label: 'Vegetation', options: [['All', 'All native vegetation'], ...TYPES.map((v) => [v, v])], when: ['trajectory'] },
            { key: 'yshare', label: 'Y axis', options: [['free', 'Own scale per panel'], ['shared', 'Shared per row']], when: ['smallmult'] },
        ],
        render(s) {
            const m = d[s.metric];
            const yTitle = s.metric === 'converted' ? 'Land-use transition area (ha)' : 'Burned area (ha)';
            const t = [], L = { yaxis: { title: yTitle }, xaxis: { title: 'Year', dtick: 5 } };
            const areaTrace = (y, k, extra = {}) => ({ x, y, name: cap(k), type: 'scatter', mode: 'lines',
                line: { color: '#000', width: 0.8 }, fillcolor: C[k], hovertemplate: `${cap(k)}: %{y:,.0f} ha<extra></extra>`, ...extra });
            if (s.view === 'smallmult') return smallMultiples(s);
            if (s.view === 'trajectory') return trajectory(s);
            if (s.view === 'stack') {
                t.push(areaTrace(m.agriculture, 'agriculture', { stackgroup: 'a' }), areaTrace(m.pasture, 'pasture', { stackgroup: 'a' }));
            } else if (s.view === 'lines') {
                for (const k of TARGETS) t.push({ x, y: m[k], name: cap(k), type: 'scatter', mode: 'lines+markers', line: { color: C[k], width: 2.5 }, marker: { size: 5 } });
            } else if (s.view === 'facets') {
                TARGETS.forEach((k, i) => t.push({ x, y: m[k], name: cap(k), type: 'scatter', mode: 'lines', fill: 'tozeroy',
                    fillcolor: rgba(C[k], 0.35), line: { color: C[k], width: 2.5 }, xaxis: i ? 'x2' : 'x', yaxis: i ? 'y2' : 'y' }));
                Object.assign(L, { grid: { rows: 1, columns: 2, pattern: 'independent' },
                    xaxis: { title: 'Year', dtick: 5 }, xaxis2: { title: 'Year', dtick: 5, showgrid: false, linecolor: '#555', ticks: 'outside' },
                    yaxis2: { gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none' },
                    annotations: TARGETS.map((k, i) => ({ text: `<b>${cap(k)}</b>`, xref: 'paper', yref: 'paper', x: i ? 0.78 : 0.22, y: 1.07, showarrow: false })) });
            } else if (s.view === 'bars' || s.view === 'stackbar') {
                for (const k of ['agriculture', 'pasture']) t.push({ x, y: m[k], name: cap(k), type: 'bar', marker: { color: C[k] } });
                L.barmode = s.view === 'bars' ? 'group' : 'stack';
            } else if (s.view === 'share') {
                t.push(areaTrace(m.agriculture, 'agriculture', { stackgroup: 'a', groupnorm: 'percent', hovertemplate: 'Agriculture: %{y:.1f}%<extra></extra>' }),
                       areaTrace(m.pasture, 'pasture', { stackgroup: 'a', hovertemplate: 'Pasture: %{y:.1f}%<extra></extra>' }));
                L.yaxis = { title: 'Share of yearly total (%)', ticksuffix: '%', range: [0, 100] };
            } else if (s.view === 'cumulative') {
                for (const k of TARGETS) t.push({ x, y: cumsum(m[k]), name: cap(k), type: 'scatter', mode: 'lines', line: { color: C[k], width: 3 } });
                L.yaxis.title = 'Cumulative ' + yTitle.toLowerCase();
            } else if (s.view === 'rate') {
                for (const k of TARGETS) t.push({ x, y: d.burned[k].map((b, i) => d.converted[k][i] ? b / d.converted[k][i] * 100 : null),
                    name: cap(k), type: 'scatter', mode: 'lines+markers', line: { color: C[k], width: 2.5 }, marker: { size: 5 },
                    hovertemplate: `${cap(k)}: %{y:.2f}%<extra></extra>` });
                L.yaxis = { title: 'Burned in conversion year (% of converted)', ticksuffix: '%' };
            } else if (s.view === 'combo') {
                for (const k of TARGETS) {
                    t.push({ x, y: m[k], name: `${cap(k)} (${s.metric})`, type: 'bar', marker: { color: rgba(C[k], 0.55) } });
                    t.push({ x, y: d.burned[k].map((b, i) => d.converted[k][i] ? b / d.converted[k][i] * 100 : null),
                        name: `${cap(k)} burning rate`, type: 'scatter', mode: 'lines', yaxis: 'y2', line: { color: C[k], width: 3 },
                        hovertemplate: `${cap(k)} rate: %{y:.2f}%<extra></extra>` });
                }
                Object.assign(L, { barmode: 'group', yaxis2: { title: 'Burning rate (%)', overlaying: 'y', side: 'right', ticksuffix: '%', showgrid: false } });
                L.margin = { r: 70 };
            } else {
                const by = d[s.metric + '_by_origin'][s.target];
                for (const ty of TYPES) {
                    if (s.view === 'originlines') {
                        t.push({ x, y: by[ty], name: ty, type: 'scatter', mode: 'lines', line: { color: C[ty], width: 2.5 } });
                    } else {
                        t.push({ x, y: by[ty], name: ty, type: 'scatter', mode: 'lines', stackgroup: 'o', line: { color: '#000', width: 0.5 },
                            fillcolor: C[ty], groupnorm: s.view === 'originshare' ? 'percent' : '',
                            hovertemplate: s.view === 'originshare' ? `${ty}: %{y:.1f}%<extra></extra>` : `${ty}: %{y:,.0f} ha<extra></extra>` });
                    }
                }
                L.yaxis.title = `${yTitle} — native vegetation to ${s.target}`;
                if (s.view === 'originshare') L.yaxis = { title: 'Share of yearly total (%)', ticksuffix: '%', range: [0, 100] };
            }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figures 4 and 5
function figures45(d) {
    const T = d.trajectories;
    // Values for one target / vegetation type: full t axis -40..40 with t=0 missing (as in the paper).
    function series(target, veg, w) {
        const r = T[target][veg];
        const smooth = (a) => roll(a, w);
        const sdScale = 0.5; // band = ±½ SD, as in the paper
        return {
            tPre: r.t_pre, pre: smooth(r.pre_m), preSd: smooth(r.pre_sd).map((v) => v * sdScale),
            tPost: r.t_post, post: smooth(r.post_m), postSd: smooth(r.post_sd).map((v) => v * sdScale),
            rawPre: r.pre_m, rawPost: r.post_m,
        };
    }
    const baseline = (r) => mean(r.rawPre.filter((_, i) => r.tPre[i] <= -6));
    const shapes = (ymaxFrac = 1) => [
        { type: 'rect', xref: 'x', yref: 'paper', x0: -40, x1: 0, y0: 0, y1: ymaxFrac, fillcolor: rgba(C.native, 0.06), line: { width: 0 }, layer: 'below' },
        { type: 'line', xref: 'x', yref: 'paper', x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#000', width: 1.5, dash: 'dash' } },
        { type: 'line', xref: 'x', yref: 'paper', x0: -5, x1: -5, y0: 0, y1: 1, line: { color: '#000', width: 1.2, dash: 'dot' } },
    ];
    const xAxis = { title: 'Years relative to transition (t = 0)', range: [-40, 40],
                    tickvals: [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40] };
    const views = {
        band: { label: 'Mean ± ½ SD (paper)', desc: 'As in the paper: 5-year centered moving average of the mean burned area per year relative to conversion, with a band of ±½ standard deviation across conversion cohorts. Dashed line: conversion; dotted line: start of the 5-year pre-conversion window.' },
        bars: { label: 'Bars per year', desc: 'Mean burned area for each year relative to conversion, without the band; the gap at t = 0 is the conversion year (shown in Figure 3).' },
        index: { label: 'Relative to historical baseline', desc: 'Mean burned area divided by the historical baseline (mean of t ≤ −6). 1 = baseline level; values above 1 show intensification. Log scale, so pasture and agriculture are directly comparable.' },
        overlay: { label: 'Pasture vs agriculture (normalized)', desc: 'Both destinations on one axis, each scaled to its own maximum (100%). Compares the shape of the trajectories regardless of the very different areas.' },
        types: { legend: true, label: 'Vegetation types overlaid', desc: 'One line per native vegetation type for the selected destination (pre: solid, post: dashed). Use the scale control to compare shapes (normalized) or magnitudes (absolute).' },
        heatmap: { label: 'Heatmap (type × year)', desc: 'Rows: vegetation types; columns: years relative to conversion. Color: burned area as % of the row maximum, so each row shows where its fire concentrates in time.' },
        cumulative: { label: 'Cumulative', desc: 'Running total of the mean burned area from t = −40, showing how much of the fire history happens in the last pre-conversion years.' },
        sparkgrid: { label: 'Grid: type × destination, with values', desc: 'One small panel per vegetation type (rows) and destination (columns), each with its own scale. The label in each panel gives the mean burned area (ha/year) in the historical baseline (t ≤ −6) → pre-conversion window (t −5 to −1) → first 5 years after conversion, from the unsmoothed means. Layout inspired by Conciani et al. (forest exposure in Brazil), graphical abstract.' },
        small: { label: 'Small multiples (Figure 5 layout)', desc: 'As in Figure 5: one panel per vegetation type for the selected destination, each with its own y-axis.' },
    };
    card({
        id: 'fig45', title: 'Figures 4 and 5 · Fire trajectories before and after conversion',
        intro: 'Mean annual burned area in the years before (t < 0) and after (t > 0) conversion. Figure 4 is the whole biome; Figure 5 splits it by native vegetation type.',
        views,
        controls: [
            { key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['band', 'bars', 'index', 'types', 'heatmap', 'cumulative', 'small'] },
            { key: 'veg', label: 'Vegetation', options: [['All', 'All native vegetation (Fig. 4)'], ...TYPES.map((v) => [v, v + ' (Fig. 5)'])],
              when: ['band', 'bars', 'index', 'overlay', 'cumulative'] },
            { key: 'w', label: 'Smoothing', options: [['5', '5-yr moving average (paper)'], ['3', '3-yr'], ['1', 'None']],
              when: ['band', 'index', 'overlay', 'types', 'cumulative', 'small', 'sparkgrid'] },
            { key: 'scale', label: 'Scale', options: [['norm', 'Normalized (% of max)'], ['abs', 'Absolute (ha)'], ['log', 'Absolute, log']], when: ['types'] },
            { key: 'ylog', label: 'Y axis', options: [['linear', 'Linear'], ['log', 'Log']], when: ['band', 'bars', 'cumulative', 'small'] },
        ],
        render(s) {
            const w = Number(s.w);
            const t = [];
            let L = { xaxis: xAxis, yaxis: { title: 'Mean annual burned area (ha/year)', type: s.ylog }, shapes: shapes(), hovermode: 'x unified' };
            const post = C[s.target];
            if (s.view === 'band') {
                const r = series(s.target, s.veg, w);
                t.push(...band(r.tPre, r.pre, r.pre.map((v, i) => v - r.preSd[i]), r.pre.map((v, i) => v + r.preSd[i]), C.native, 'Native vegetation (pre-conversion)', { alpha: 0.12, width: 3.5 }));
                t.push(...band(r.tPost, r.post, r.post.map((v, i) => v - r.postSd[i]), r.post.map((v, i) => v + r.postSd[i]), post, `${cap(s.target)} (post-conversion)`, { alpha: 0.12, width: 3.5 }));
                L.shapes.push({ type: 'rect', xref: 'x', yref: 'paper', x0: 0, x1: 40, y0: 0, y1: 1, fillcolor: rgba(post, 0.06), line: { width: 0 }, layer: 'below' });
            } else if (s.view === 'bars') {
                const r = series(s.target, s.veg, 1);
                t.push({ x: r.tPre, y: r.rawPre, type: 'bar', name: 'Pre-conversion', marker: { color: C.native } });
                t.push({ x: r.tPost, y: r.rawPost, type: 'bar', name: `${cap(s.target)} (post)`, marker: { color: post } });
                L.bargap = 0.15;
            } else if (s.view === 'index') {
                for (const k of TARGETS) {
                    const r = series(k, s.veg, w), b = baseline(series(k, s.veg, 1));
                    t.push({ x: [...r.tPre, 0, ...r.tPost], y: [...r.pre, null, ...r.post].map((v) => (v == null ? null : v / b)),
                        name: cap(k), type: 'scatter', mode: 'lines', line: { color: C[k], width: 3 }, connectgaps: false,
                        hovertemplate: `${cap(k)}: %{y:.2f}× baseline<extra></extra>` });
                }
                t.push({ x: [-40, 40], y: [1, 1], mode: 'lines', line: { color: '#999', width: 1, dash: 'dash' }, showlegend: false, hoverinfo: 'skip' });
                L.yaxis = { title: 'Burned area ÷ historical baseline (t ≤ −6)', type: 'log' };
            } else if (s.view === 'overlay') {
                for (const k of TARGETS) {
                    const r = series(k, s.veg, w);
                    const mx = Math.max(...valid([...r.pre, ...r.post]));
                    t.push({ x: r.tPre, y: r.pre.map((v) => v / mx * 100), name: `${cap(k)}: pre`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3 } });
                    t.push({ x: r.tPost, y: r.post.map((v) => v / mx * 100), name: `${cap(k)}: post`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3, dash: 'dash' } });
                }
                L.yaxis = { title: '% of maximum', ticksuffix: '%' };
            } else if (s.view === 'types') {
                for (const ty of TYPES) {
                    const r = series(s.target, ty, w);
                    const mx = s.scale === 'norm' ? Math.max(...valid([...r.pre, ...r.post])) / 100 : 1;
                    t.push({ x: r.tPre, y: r.pre.map((v) => v / mx), name: ty, legendgroup: ty, type: 'scatter', mode: 'lines', line: { color: C[ty], width: 3 } });
                    t.push({ x: r.tPost, y: r.post.map((v) => v / mx), name: ty, legendgroup: ty, showlegend: false, type: 'scatter', mode: 'lines', line: { color: C[ty], width: 3, dash: 'dash' } });
                }
                L.yaxis = s.scale === 'norm' ? { title: '% of maximum (per type)', ticksuffix: '%' }
                    : { title: 'Mean annual burned area (ha/year)', type: s.scale === 'log' ? 'log' : 'linear' };
            } else if (s.view === 'heatmap') {
                const rows = ['All', ...TYPES];
                const z = rows.map((v) => {
                    const r = T[s.target][v];
                    const vals = [...r.pre_m, null, ...r.post_m];
                    const mx = Math.max(...valid(vals));
                    return vals.map((x) => x == null ? null : x / mx * 100);
                });
                const xs = [...T[s.target].All.t_pre, 0, ...T[s.target].All.t_post];
                t.push({ type: 'heatmap', x: xs, y: rows.map((r) => r === 'All' ? 'All native vegetation' : r), z,
                    colorscale: [[0, '#fbfaf7'], [0.35, rgba(C.native, 0.45)], [1, C[s.target]]],
                    colorbar: { title: '% of row max', ticksuffix: '%' },
                    hovertemplate: '%{y}, t = %{x}: %{z:.0f}% of max<extra></extra>', xgap: 1, ygap: 3 });
                L = { xaxis: xAxis, yaxis: { autorange: 'reversed', title: '' }, shapes: shapes().slice(1), margin: { l: 160 }, hovermode: 'closest' };
            } else if (s.view === 'cumulative') {
                const r = series(s.target, s.veg, w);
                const all = cumsum([...r.pre, ...r.post]);
                t.push({ x: r.tPre, y: all.slice(0, r.pre.length), name: 'Pre-conversion', type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(C.native, 0.25), line: { color: C.native, width: 3 } });
                t.push({ x: r.tPost, y: all.slice(r.pre.length), name: `${cap(s.target)} (post)`, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(post, 0.25), line: { color: post, width: 3 } });
                L.yaxis.title = 'Cumulative mean burned area (ha)';
            } else if (s.view === 'sparkgrid') {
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
            } else if (s.view === 'small') {
                const axes = {};
                TYPES.forEach((ty, i) => {
                    const r = series(s.target, ty, w);
                    const xa = i ? `x${i + 1}` : 'x', ya = i ? `y${i + 1}` : 'y';
                    t.push(...band(r.tPre, r.pre, r.pre.map((v, j) => v - r.preSd[j]), r.pre.map((v, j) => v + r.preSd[j]), C.native, 'Native vegetation (pre)', { xaxis: xa, yaxis: ya, showlegend: i === 0, alpha: 0.12 }));
                    t.push(...band(r.tPost, r.post, r.post.map((v, j) => v - r.postSd[j]), r.post.map((v, j) => v + r.postSd[j]), post, `${cap(s.target)} (post)`, { xaxis: xa, yaxis: ya, showlegend: i === 0, alpha: 0.12 }));
                    axes['xaxis' + (i ? i + 1 : '')] = { range: [-40, 40], tickvals: [-40, -20, -5, 0, 20, 40], showgrid: false, linecolor: '#555', ticks: 'outside', title: 'Years from transition' };
                    axes['yaxis' + (i ? i + 1 : '')] = { gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none', type: s.ylog, rangemode: 'tozero', title: i ? '' : 'Mean annual burned area (ha/year)' };
                });
                L = { ...axes, grid: { rows: 1, columns: 4, pattern: 'independent' }, hovermode: 'closest',
                      annotations: TYPES.map((ty, i) => ({ text: `<b>${ty}</b>`, xref: 'paper', yref: 'paper', x: 0.11 + i * 0.26, y: 1.08, showarrow: false })),
                      shapes: TYPES.flatMap((_, i) => {
                          const xr = i ? `x${i + 1}` : 'x', yr = (i ? `y${i + 1}` : 'y') + ' domain';
                          return [{ type: 'line', xref: xr, yref: yr, x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#000', width: 1.2, dash: 'dash' } },
                                  { type: 'line', xref: xr, yref: yr, x0: -5, x1: -5, y0: 0, y1: 1, line: { color: '#000', width: 1, dash: 'dot' } }];
                      }) };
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
        dumbpct: { label: 'Dumbbell with % labels', desc: 'Clean dumbbell with the increase written next to each dot (pasture and agriculture), rows sorted by the agriculture increase, all native vegetation on top. "ns": not significant (p ≥ 0.05, Welch t-test).' },
        bars: { label: 'Grouped bars', desc: 'Same values as bars, with significance above each bar.' },
        hbars: { label: 'Horizontal bars, sorted', desc: 'Horizontal bars sorted by the increase, one panel per destination.' },
        lollipop: { label: 'Lollipop', desc: 'Stems from zero to each value: lighter than bars, keeps the magnitude reading.' },
        heatmap: { label: 'Heatmap with values', desc: 'Compact table-like view: color is the increase, text shows the value and significance.' },
        slope: { label: 'Slope chart (baseline → pre-conversion)', desc: 'Absolute burned area (ha/year) in the historical baseline and in the pre-conversion window, one line per vegetation type. Shows that the percentage increase sits on very different absolute amounts.' },
        pairedh: { label: 'Paired bars with change labels', desc: 'Per destination: light bar = historical baseline, dark bar = pre-conversion window (ha/year), labelled with the absolute and relative change. Each destination has its own scale. Layout inspired by Conciani et al. (forest exposure in Brazil), Box 2b.' },
        paired: { label: 'Baseline vs pre-conversion bars', desc: 'Absolute burned area (ha/year) in the two windows side by side, per vegetation type.' },
        fold: { label: 'Fold change (log)', desc: 'Pre-conversion ÷ baseline on a log scale (2× = doubled, 10× = tenfold). Equivalent to the % increase but reads symmetrically.' },
        rankedtable: { label: 'Ranked table (heatmap per column)', desc: 'Vegetation types ranked by the increase (choose the destination used for ranking). Columns: mean burned area in the historical baseline and in the pre-conversion window (ha/year) and the increase (%), for each destination; each column has its own color scale. All native vegetation on top, not ranked. Layout inspired by Conciani et al. (forest exposure in Brazil), Fig. 4.' },
        radar: { label: 'Radar', desc: 'Increase (%) per vegetation type, one polygon per destination.' },
        violin: { label: 'Distribution across cohorts (violin)', desc: 'Each conversion year is a cohort: ratio of its mean burned area in the 5 pre-conversion years to its mean in t ≤ −6 (computed in the script as calculate_relative_increase). Shows the spread behind the averages. Log scale; ratios of 0 are left out.' },
        box: { label: 'Distribution across cohorts (box + points)', desc: 'Same cohort ratios as the violin, as box plots with every cohort shown as a point.' },
    };
    card({
        id: 'fig6', title: 'Figure 6 · Pre-conversion fire intensification',
        intro: 'Burned area in the 5 years before conversion compared with the historical baseline (6 or more years before).',
        views,
        controls: [{ key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['slope', 'paired'] },
                   { key: 'rankby', label: 'Rank by increase to', options: [['agriculture', 'Agriculture'], ['pasture', 'Pasture']], when: ['rankedtable'] },
                   { key: 'ylog', label: 'Y axis', options: [['log', 'Log'], ['linear', 'Linear']], when: ['slope', 'paired'] }],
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
                             name: 'Pre-conversion (t −5 to −1)', showlegend: false, cliponaxis: false, textposition: 'outside', textfont: { size: 11, color: '#2f3437' },
                             text: rows.map((r, k) => `+${fmt(p[k] - b[k])} (+${fmt(r['Relative Fire Increase (%)'])}%)${get(ORDER[k], tg).p_val >= 0.05 ? ' ns' : ''}`),
                             hovertemplate: `%{y} → ${tg}<br>Pre-conversion: %{x:,.0f} ha/yr<extra></extra>` });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: i ? [0.54, 1] : [0, 0.46], anchor: ya, range: [0, Math.max(...p) * 1.75], title: 'Mean burned area (ha/year)',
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
            } else if (s.view === 'rankedtable') {
                const ranked = TYPES.slice().sort((a, b) => get(b, s.rankby).Increase - get(a, s.rankby).Increase);
                const rows = ['BIOME (Mean)', ...ranked];
                const ylab = rows.map((c, i) => (i ? `${i}    <b>${c}</b>` : '–    <b>All native vegetation</b>'));
                const COLS = [
                    ['base', 'Baseline<br>(ha/year)', (q) => q['Historical Baseline Burned Area (ha/year)'], (v) => fmt(v)],
                    ['pre', 'Pre-conversion<br>(ha/year)', (q) => q['Pre-conversion Burned Area (ha/year)'], (v) => fmt(v)],
                    ['inc', 'Increase<br>(%)', null, (v) => `${fmt(v)}%`],
                ];
                const ticktext = [];
                TARGETS.forEach((tg) => COLS.forEach(([key, label, pick, show]) => {
                    const xi = ticktext.length;  // numeric column position, one per destination × metric
                    ticktext.push(label);
                    const vals = rows.map((c) => (pick ? pick(s1[`${c}|${cap(tg)}`]) : get(c, tg).Increase));
                    const zmax = Math.max(...vals.slice(1));  // scale on the vegetation types; the all-vegetation row may saturate
                    t.push({ type: 'heatmap', x: [xi], y: ylab, z: vals.map((v) => [v]), zmin: 0, zmax,
                             colorscale: [[0, '#ffffff'], [1, C[tg]]], showscale: false, xgap: 4, ygap: 4,
                             text: rows.map((c, i) => [show(vals[i]) + (key === 'inc' && get(c, tg).p_val >= 0.05 ? ' (ns)' : '')]),
                             texttemplate: '%{text}', textfont: { size: 14, color: '#2f3437' },
                             hovertext: rows.map((c) => [hoverInc(c, tg)]), hoverinfo: 'text' });
                }));
                L = { ...L, height: 430, margin: { l: 200, t: 110, r: 20, b: 20 },
                      xaxis: { side: 'top', tickvals: ticktext.map((_, i) => i), ticktext, tickangle: 0, range: [-0.5, ticktext.length - 0.5],
                               showline: false, showgrid: false, ticks: '', tickfont: { size: 12 } },
                      yaxis: { autorange: 'reversed', showgrid: false, showline: false, ticks: '', tickfont: { size: 13 } },
                      annotations: TARGETS.map((tg, i) => ({ text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>`, xref: 'paper', yref: 'paper',
                          x: i ? 0.5 : 0, y: 1.27, xanchor: 'left', showarrow: false, font: { size: 15 } })),
                      shapes: [{ type: 'line', xref: 'paper', yref: 'paper', x0: 0.5, x1: 0.5, y0: 0, y1: 1.3, line: { color: '#ddd', width: 1 } }] };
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
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: 1.12 }, margin: { l: 180, r: 30, t: 60, b: 30 },
                      title: { text: '<b>Burned area increase before conversion (%)</b>', x: 0.5, font: { size: 16 } } };
            } else if (s.view === 'bars') {
                for (const tg of TARGETS) t.push({ x: labels, y: ORDER.map((c) => get(c, tg).Increase), type: 'bar', name: cap(tg),
                    marker: { color: C[tg], line: { color: '#000', width: 0.8 } }, text: ORDER.map((c) => sig(get(c, tg).p_val)), textposition: 'outside',
                    hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' });
                L = { ...L, barmode: 'group', yaxis: { title: 'Burned area increase (%)', ticksuffix: '%' } };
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
                    ORDER.forEach((c, i) => t.push({ x: [0, get(c, tg).Increase], y: [i + off, i + off], mode: 'lines', line: { color: C[tg], width: 2.5 }, showlegend: false, hoverinfo: 'skip' }));
                    t.push({ x: ORDER.map((c) => get(c, tg).Increase), y: ORDER.map((_, i) => i + off), mode: 'markers+text', name: cap(tg),
                        marker: { size: 13, color: C[tg], line: { color: '#000', width: 1 } }, text: ORDER.map((c) => '  ' + sig(get(c, tg).p_val)),
                        textposition: 'middle right', hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' });
                });
                L = { ...L, xaxis: { title: 'Burned area increase (%)', ticksuffix: '%', rangemode: 'tozero' },
                      yaxis: { tickvals: ORDER.map((_, i) => i), ticktext: labels, autorange: 'reversed', showgrid: false }, margin: { l: 170 } };
            } else if (s.view === 'heatmap') {
                const z = ORDER.map((c) => TARGETS.map((tg) => get(c, tg).Increase));
                t.push({ type: 'heatmap', x: TARGETS.map(cap), y: labels, z,
                    colorscale: [[0, '#fbf6ea'], [0.5, rgba(C.pasture, 0.8)], [1, C.agriculture]],
                    text: ORDER.map((c) => TARGETS.map((tg) => `${fmt(get(c, tg).Increase)}% ${sig(get(c, tg).p_val)}`)),
                    texttemplate: '%{text}', textfont: { size: 15 }, colorbar: { title: 'Increase (%)', ticksuffix: '%' }, xgap: 4, ygap: 4,
                    hovertemplate: '%{y} → %{x}: %{z:.0f}%<extra></extra>' });
                L = { ...L, yaxis: { autorange: 'reversed', showgrid: false }, xaxis: { side: 'top' }, margin: { l: 170, t: 50 } };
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
            } else if (s.view === 'fold') {
                TARGETS.forEach((tg, j) => t.push({ x: ORDER.map((c) => 1 + get(c, tg).Increase / 100), y: ORDER.map((_, i) => i + (j ? 0.12 : -0.12)),
                    mode: 'markers+text', name: cap(tg), marker: { size: 14, color: C[tg], line: { color: '#000', width: 1 } },
                    text: ORDER.map((c) => `  ${fmt(1 + get(c, tg).Increase / 100, 1)}×`), textposition: 'middle right',
                    hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' }));
                L = { ...L, xaxis: { type: 'log', title: 'Pre-conversion ÷ baseline (fold change, log)', tickvals: [1, 2, 5, 10, 20], ticktext: ['1×', '2×', '5×', '10×', '20×'], range: [0, Math.log10(30)] },
                      yaxis: { tickvals: ORDER.map((_, i) => i), ticktext: labels, autorange: 'reversed', showgrid: false }, margin: { l: 170 },
                      shapes: [{ type: 'line', xref: 'x', yref: 'paper', x0: 1, x1: 1, y0: 0, y1: 1, line: { color: '#999', dash: 'dash' } }] };
            } else if (s.view === 'radar') {
                for (const tg of TARGETS) t.push({ type: 'scatterpolar', r: [...ORDER, ORDER[0]].map((c) => get(c, tg).Increase), theta: [...labels, labels[0]],
                    name: cap(tg), fill: 'toself', fillcolor: rgba(C[tg], 0.25), line: { color: C[tg], width: 2.5 } });
                L = { ...L, polar: { radialaxis: { ticksuffix: '%', gridcolor: '#ddd' }, angularaxis: { gridcolor: '#ddd' } } };
            } else {
                const cohortLabel = { Forest: 'Forest', Savanna: 'Savanna', Grassland: 'Grassland', Wetlands: 'Wetlands' };
                for (const tg of TARGETS) {
                    const rows = d.cohorts.filter((r) => r.Target === cap(tg) && r.rel_increase > 0 && cohortLabel[r.origin_label]);
                    const common = { x: rows.map((r) => r.origin_label), y: rows.map((r) => r.rel_increase), name: cap(tg), legendgroup: tg,
                                     hovertemplate: `${cap(tg)} · %{x}: %{y:.2f}×<extra></extra>` };
                    if (s.view === 'violin') {
                        t.push({ ...common, type: 'violin', side: tg === 'pasture' ? 'negative' : 'positive', line: { color: C[tg] }, fillcolor: rgba(C[tg], 0.45),
                                 meanline: { visible: true }, points: false, spanmode: 'hard', scalegroup: tg });
                    } else {
                        t.push({ ...common, type: 'box', marker: { color: C[tg], size: 5, opacity: 0.7 }, line: { color: C[tg] }, fillcolor: rgba(C[tg], 0.3),
                                 boxpoints: 'all', jitter: 0.5, pointpos: 0 });
                    }
                }
                L = { ...L, yaxis: { type: 'log', title: 'Cohort ratio: pre-conversion ÷ baseline (log)', tickvals: [0.1, 1, 10, 100, 1000], ticktext: ['0.1×', '1×', '10×', '100×', '1000×'] },
                      xaxis: { categoryorder: 'array', categoryarray: TYPES }, violinmode: 'overlay', violingap: 0.1, boxmode: 'group',
                      shapes: [{ type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 1, y1: 1, line: { color: '#999', dash: 'dash' } }] };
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
        cumulative: { label: 'Cumulative share through the year', desc: 'Running share of the annual burned area by the end of each month. A curve to the left means fire happens earlier in the year.' },
        absolute: { label: 'Absolute burned area by month', desc: 'Total burned area (ha) in each month, summed over all conversion years — not normalized, so it also shows how much more fire there was before conversion.' },
        heatmap: { label: 'Heatmap year × month', desc: 'Each row is a conversion year, each column a month; color is that month\'s share of the year\'s burned area. Shows whether the seasonal pattern changes over the decades.' },
        compare: { label: 'Pasture vs agriculture', desc: 'Post-conversion seasonality of both destinations and the shared pre-conversion pattern, on one chart.' },
    };
    card({
        id: 'fig9', title: 'Figure 9 · Fire seasonality before and after conversion',
        intro: 'Monthly distribution of burned area within converted pixels, before and after conversion.',
        views,
        controls: [
            { key: 'target', label: 'Destination', options: TARGET_OPTS, when: ['band', 'delta', 'deltabars', 'polar', 'bars', 'cumulative', 'absolute', 'heatmap'] },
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
            } else if (s.view === 'cumulative') {
                const raw = stats(s.target, false);
                t.push({ x: idx, y: cumsum(raw.pre), name: 'Pre conversion', mode: 'lines+markers', line: { color: C.native, width: 3 } });
                t.push({ x: idx, y: cumsum(raw.post), name: `Post conversion (${s.target})`, mode: 'lines+markers', line: { color: post, width: 3 } });
                L.yaxis = { title: 'Cumulative share of annual burned area (%)', ticksuffix: '%', range: [0, 102] };
                L.shapes = [{ type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 50, y1: 50, line: { color: '#aaa', dash: 'dot' } }];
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
        figure3(f3);
        figures45(f46);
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
