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
    fig7:  { native: '#3d5a35', pasture: '#d4a328', agriculture: '#b574b1', ...TYPE_COLORS }, // same as Figures 4-6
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
        stack: T('Left panel: hectares converted each year; right panel: hectares of that converted land burned in the same year. The purple layer is agriculture, the top edge the total.'),
        lines: T('Each line starts at zero: compare the trends of pasture and agriculture in (a) conversion and (b) burning.'),
        stackbar: T('Bar height = year total; the purple part is agriculture. Compare (a) and (b) year by year.'),
        origin: T('Each layer is one vegetation type; the thicker the layer, the more of that type was converted (a) or burned (b).'),
        originshare: T('Read the width of each layer: the share of that vegetation type in the year total of (a) conversion and (b) burning.'),
        originlines: T('Compare the level and trend of each vegetation type in (a) conversion and (b) burning.'),
        smallmult: T('Read down a column for one vegetation type: (a) how much was converted, (b) how much of it burned, (c) what fraction burned. Read across a row to compare types.'),
    },
    fig4: {
        band: T('Left of the dashed line = before conversion, right = after. The rise between the dotted line (t = −5) and t = 0 is the pre-conversion fire surge; compare (A) pasture and (B) agriculture.'),
        bars: T('Each bar is one year relative to conversion; the tallest bars sit right before t = 0.'),
        overlay: T('Both curves are scaled to their own maximum: compare where they peak and how fast they fall, not their height.'),
    },
    fig5: {
        small: T('Read down a column to compare pasture (top) and agriculture (bottom) for one vegetation type; pasture panels keep the paper y limits, so compare shapes across columns, not heights.'),
        sparkgrid: T('In each panel: baseline → <b>pre-conversion</b> → post (ha/year). The bold number is the surge; compare it with the one on its left.'),
    },
    fig6: {
        dumbbell: T('Each row is a vegetation type; the further right a dot, the larger the increase in burned area before conversion.'),
        pairedh: T('Light bar = baseline, dark bar = pre-conversion, each labelled with its own mean in ha/year; the increase is in the column on the right.'),
        arrows: T('Each arrow goes from the mean burned area in the baseline (open circle) to the mean in the 5 years before conversion (filled circle); the bold number on the right is the % increase.'),
        slope2: T('Each line goes from the baseline (left) to the last 5 years before conversion (right); steeper lines mean larger increases, written in bold at the end.'),
        paired: T('Compare the two bars of each vegetation type, pasture on the left and agriculture on the right; the label gives the % increase.'),
    },
    fig9: {
        band: T('Each line shows how the annual burned area is spread across months; a shift of the peak means the fire season moved.'),
        delta: T('Above zero = the month gained share after conversion; below = lost share.'),
        deltabars: T('Bars above zero: months with more fire after conversion; below: less.'),
        polar: T('The further from the centre, the larger the share of the year burned in that month.'),
        bars: T('Compare the two bars of each month: before vs after conversion.'),
        heatmap: T('Each row is one conversion year; look for columns that stay dark (the usual fire months) and changes down the rows.'),
        compare: T('Compare where each post-conversion curve peaks with the shared pre-conversion curve.'),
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
// every   = each pixel counts in every year it burned (GEE script 45; analysis/n2e_every_fire.py)
// nearest = earlier version: only the last fire before and the first fire after conversion
const X = (en, pt) => (LANG === 'pt' ? pt : en);
const notImage = (views) => (s) => !views[s.view].image && !views[s.view].fixed; // fixed: view without unit or window options
const unitCtrl = (when) => ({ key: 'unit', label: X('Unit', 'Unidade'), when,
    options: [['ha', X('Burned area (ha/year)', 'Área queimada (ha/ano)')], ['frac', X('% of converted area per year', '% da área convertida por ano')]] });
const calcCtrl = (when) => ({ key: 'calc', label: X('Fires counted', 'Fogos contados'), when,
    options: [['every', X('Every fire (new base)', 'Todos os fogos (base nova)')], ['nearest', X('Nearest fire only (previous version)', 'Só o fogo mais próximo (versão anterior)')]] });
const UNIT = {
    ha: { un: 'ha/yr', d: 0, hf: ',.0f' },
    frac: { un: '%/yr', d: 1, hf: ',.1f' },
};
const sg = (v) => { const r = Math.round(v); return (r > 0 ? '+' : r < 0 ? '−' : '') + fmt(Math.abs(r)); };
const EVERY_NOTE = X(' Every fire is counted, in every year it happened. All conversions of 1986–2025.', ' Todos os fogos contam, em cada ano em que ocorreram. Todas as conversões de 1986–2025.');
const CURVE_NOTE = X(' The curve is drawn where at least 10 conversion years are observed (t = −31 to +30). Points far from t = 0 rest on fewer conversion years, so measure the change in Figure 6, which compares the same land in both windows.',
    ' A curva é desenhada onde há pelo menos 10 anos de conversão observados (t = −31 a +30). Pontos longe de t = 0 usam menos anos de conversão, então meça a mudança na Figura 6, que compara as mesmas áreas nas duas janelas.');
const NEAREST_NOTE = X(' Previous version: each pixel counts only its last fire before and its first fire after conversion, which empties the older years and piles fire up next to t = 0. Kept for comparison.',
    ' Versão anterior: cada pixel conta só o último fogo antes e o primeiro depois da conversão, o que esvazia os anos mais antigos e acumula fogo perto de t = 0. Mantida para comparação.');
const noteOf = (s) => (s.calc === 'every' ? EVERY_NOTE : NEAREST_NOTE);
const curveNote = (s) => noteOf(s) + (s.calc === 'every' ? CURVE_NOTE : '');

// ---------------------------------------------------------------- cards
function card({ id, title, intro, controls, views, render }) {
    const sec = el('section', { class: 'section', id });
    sec.append(el('h2', {}, title));
    if (intro) sec.append(el('p', { class: 'source', style: 'margin:-0.4rem 0 1rem' }, intro));
    const state = { view: Object.keys(views)[0] };
    const bar = el('div', { class: 'controls' });
    bar.append(select(T('Chart type'), Object.entries(views).map(([k, v]) => [k, v.label]), state, 'view'));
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
const TARGET_OPTS = [['pasture', T('Pasture')], ['agriculture', T('Agriculture')]];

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
        stack: { legend: true, label: T('Stacked area'), desc: X(`(a) Area converted from native vegetation in each year. (b) Part of that area that burned in the same year. Values are stacked (agriculture at the bottom, pasture on top), so the top is the total. The two panels have different units. The first and last years are affected by the temporal filters of MapBiomas.`, `(a) Área convertida de vegetação nativa em cada ano. (b) Parte dessa área que queimou no mesmo ano. Os valores são empilhados (agricultura embaixo, pastagem em cima), então o topo é o total. Os dois painéis têm unidades diferentes. O primeiro e o último ano sofrem efeito dos filtros temporais do MapBiomas.`) },
        origin: { legend: true, label: T('By vegetation type (stacked)'), desc: T('Four panels: pasture (top) and agriculture (bottom), each in (a) converted and (b) burned area, split by native vegetation type.') },
        originshare: { legend: true, label: T('By vegetation type (100%)'), desc: T('Four panels: pasture (top) and agriculture (bottom), each in (a) converted and (b) burned area, as the share of each native vegetation type per year.') },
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

    // By vegetation type: 2 x 2 grid, rows = destination (pasture, agriculture), columns = (a) converted, (b) burned
    function originGrid(s) {
        const share = s.view === 'originshare';
        const rowsDom = [[0.56, 0.92], [0.06, 0.42]];
        const colsDom = [[0.08, 0.46], [0.56, 0.94]];
        const t = [], L = { height: 780, hovermode: 'x unified', margin: { l: 95, r: 30, t: 70, b: 80 }, annotations: [], separators: '.,',
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.1 } };
        TARGETS.forEach((tg, r) => METRICS.forEach((m, c) => {
            const k = r * 2 + c, sx = k ? k + 1 : '', xn = 'x' + sx, yn = 'y' + sx;
            L['xaxis' + sx] = xAx(colsDom[c], yn);
            L['yaxis' + sx] = yAx(xn, share ? T('Share of yearly total (%)') : PANEL[m].y, { domain: rowsDom[r] });
            for (const ty of TYPES) {
                const y = d[m + '_by_origin'][tg][ty];
                t.push({ x, ...(share ? { y } : inUnit(y, PANEL[m].div)), name: ty, legendgroup: ty, showlegend: k === 0, xaxis: xn, yaxis: yn, type: 'scatter', mode: 'lines', stackgroup: 'o' + k,
                        groupnorm: share ? 'percent' : '', line: { color: '#000', width: 0.5 }, fillcolor: C[ty],
                        hovertemplate: share ? `${cap(tg)} · ${ty}: %{y:.1f}%<extra></extra>` : `${cap(tg)} · ${ty}: %{customdata:,.0f} ha<extra></extra>` });
            }
        }));
        METRICS.forEach((m, c) => L.annotations.push({ xref: 'paper', yref: 'paper', x: (colsDom[c][0] + colsDom[c][1]) / 2, y: 1.0, xanchor: 'center', yanchor: 'bottom',
            showarrow: false, font: { size: 14 }, text: `<b>${PANEL[m].title}</b>` }));
        TARGETS.forEach((tg, r) => L.annotations.push({ xref: 'paper', yref: 'paper', x: -0.075, y: (rowsDom[r][0] + rowsDom[r][1]) / 2, xanchor: 'center',
            yanchor: 'middle', textangle: -90, showarrow: false, font: { size: 14 }, text: `<b>${cap(tg)}</b>` }));
        return { traces: t, lay: layout(L) };
    }

    // Supplement views: converted and burned area per native vegetation type, in the conversion year
    const yearTotal = (metric, ty) => d.years.map((_, i) => TARGETS.reduce((a, tg) => a + d[metric + '_by_origin'][tg][ty][i], 0));
    const DOM = [[[0.06, 0.45], [0.56, 0.9]], [[0.55, 0.94], [0.56, 0.9]], [[0.06, 0.45], [0.06, 0.4]], [[0.55, 0.94], [0.06, 0.4]]];
    const keyOf = (p) => (p === 1 ? '' : String(p));
    const xAxisSup = (dom, anchor) => ({ domain: dom, anchor, range: [1985.5, 2025.5], tickvals: XTICKS, title: axisTitle(T('Year')),
        tickfont: { size: 12 }, showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false });

    card({
        id: 'fig3', title: T('Figure 3 · Annual conversion and burned area'),
        intro: T('As in the paper: (a) area converted from native vegetation each year; (b) area burned in the year of conversion.'),
        views,
        controls: [
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (a) and (b)')], ['same', T('Same scale in (a) and (b)')]],
              when: ['stack', 'stackbar'] },
            { key: 'yshare', label: T('Y scale'), options: [['free', T('Own scale per panel')], ['shared', T('Same scale along each row')]], when: ['smallmult'] },
        ],
        render(s) {
            if (s.view === 'smallmult') return smallMultiples(s);
            const hov = (name) => `${name}: %{customdata:,.0f} ha<extra></extra>`;
            const div = (m) => (s.yscale === 'same' ? 1e6 : PANEL[m].div);
            if (s.view === 'stack') return twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, ...inUnit(d[m][k], div(m)), name: cap(k), type: 'scatter', mode: 'lines',
                stackgroup: 'a', line: { color: '#000', width: 0.8 }, fillcolor: C[k], hovertemplate: hov(cap(k)) })));
            if (s.view === 'stackbar') {
                const r = twoPanels(s, (m) => ['agriculture', 'pasture'].map((k) => ({ x, ...inUnit(d[m][k], div(m)), name: cap(k), type: 'bar', marker: { color: C[k] }, hovertemplate: hov(cap(k)) })));
                r.lay.barmode = 'stack'; r.lay.bargap = 0.15;
                return r;
            }
            return originGrid(s);
        },
    });
}

// ---------------------------------------------------------------- Figure 7
function figure7Share(d) {
    const t = [], L = { height: 520, barmode: 'group', bargap: 0.25, margin: { l: 75, r: 20, t: 85, b: 110 }, annotations: [], separators: '.,', hovermode: 'closest',
        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2 } };
    const x = d.classes.slice(0, 3), one = (v) => v.toFixed(1);
    TARGETS.forEach((tg, i) => {
        const r = d[tg], xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445];
        for (const [k, name, color, show] of [['before', '5 years before conversion', C.native, !i], ['after', `5 years after (${tg})`, C[tg], true]]) {
            t.push({ type: 'bar', x, y: r[k].slice(0, 3), name, showlegend: show, legendgroup: name, marker: { color }, xaxis: xa, yaxis: ya, cliponaxis: false,
                text: r[k].slice(0, 3).map(one), textposition: 'outside', textfont: { size: 11 }, hovertemplate: `${name}<br>%{x}: %{y:.1f}%<extra></extra>` });
        }
        const top = Math.max(...r.before.slice(0, 3)) * 1.32;
        x.forEach((c, k) => L.annotations.push({ xref: xa, yref: ya, x: k, y: Math.max(r.before[k], r.after[k]) + top * 0.055, yanchor: 'bottom', showarrow: false, font: { size: 13 },
            text: `<b>${sg(r.change[k])}%</b><br><span style="font-size:10px;color:#666">[${sg(r.lo[k])}, ${sg(r.hi[k])}]</span>` }));
        L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, title: '<b>Fires in the five years</b>', linecolor: '#555', ticks: 'outside', showgrid: false };
        L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, title: i ? '' : '<b>Converted area (%)</b>', range: [0, top], gridcolor: '#eee', linecolor: '#555', ticks: 'outside' };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.03, xanchor: 'center', yanchor: 'bottom', showarrow: false, font: { size: 13.5, color: '#000' },
            text: `<b>(${'AB'[i]}) Converted to ${tg}</b><br><span style="font-size:11px;color:#555">Burned at least once: ${one(r.before[3])}% → ${one(r.after[3])}%</span>` });
    });
    return { traces: t, lay: layout(L) };
}

function figure7(b, dShare) {
    const views = {
        paper: { image: 'figures/f7-fire-frequency-change-in-conversion-col11.png', label: T('Article figure (windows as observed)'),
                 desc: X('As in the paper: area by number of fires over all observed years before (up to t = −40) and after (up to t = +40) conversion, with the change below. The observed length differs among conversion years and between the two sides (area-weighted mean for pasture: 16 years before, 24 after).', 'Como no artigo: área por número de fogos em todos os anos observados antes (até t = −40) e depois (até t = +40) da conversão, com a mudança embaixo. O comprimento observado muda entre anos de conversão e entre os dois lados (média ponderada pela área, para pastagem: 16 anos antes, 24 depois).') },
        share: { legend: true, label: X('Suggestion for the supplement: % of converted area', 'Sugestão para o suplemento: % da área convertida'),
                 desc: X('Share of the converted area that burned once, twice, or three or more times in the 5 years before and in the 5 years after conversion. The label is the change with its 95% confidence interval (block bootstrap over conversion years). All conversions of 1986–2025; using only those with five observed years on both sides (1990–2020) changes the result by at most 2 percentage points in these classes.', 'Parte da área convertida que queimou uma, duas, ou três ou mais vezes nos 5 anos antes e nos 5 anos depois da conversão. O rótulo é a mudança com seu intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). Todas as conversões de 1986–2025; usar só as que têm cinco anos observados dos dois lados (1990–2020) muda o resultado em no máximo 2 pontos percentuais nessas classes.'),
                 read: () => X('Compare the two bars of each class. The line under the title gives the land that burned at least once.', 'Compare as duas barras de cada classe. A linha embaixo do título traz a área que queimou pelo menos uma vez.') },
        equal: { legend: true, label: T('Complementary S7: equal windows'), desc: T('Candidate supplementary figure (S7): the same comparison with windows of equal length (5 years on each side of conversion), so each group contributes the same number of chances to burn. Chi-square falls from 541,731 to 33,368 for pasture and from 449,845 to 42,893 for agriculture.') },
        equalImg: { image: 'figures/fB7-fire-frequency-equal-windows.png', label: T('Complementary S7 (image)'), desc: T('Static version of the complementary figure S7, for the supplement.') },
    };
    card({
        id: 'fig7', title: T('Figure 7 · Burned area by fire frequency class'),
        intro: T('Burned area by number of fires in the window, before and after conversion.'),
        views,
        controls: [],
        render(s) {
            if (s.view === 'share') return figure7Share(dShare);
            const cls = b.classes.map(String), t = [];
            const panels = TARGETS.map((tg, i) => {
                const r = b.data[cap(tg)];
                t.push({ x: cls, y: r.before, name: T('5 years before conversion'), type: 'bar', marker: { color: C.native }, xaxis: i ? 'x2' : 'x', yaxis: i ? 'y2' : 'y', showlegend: i === 0,
                         hovertemplate: '%{y:,.0f} ha<extra></extra>' });
                t.push({ x: cls, y: r.after, name: T('5 years after conversion'), type: 'bar', marker: { color: C[tg] }, xaxis: i ? 'x2' : 'x', yaxis: i ? 'y2' : 'y', showlegend: i === 0,
                         hovertemplate: '%{y:,.0f} ha<extra></extra>' });
                return { tg, r, i };
            });
            const L = { height: 520, barmode: 'group', margin: { l: 95, r: 30, t: 80, b: 90 }, annotations: [], bargap: 0.2,
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2 } };
            panels.forEach(({ tg, r, i }) => {
                const dom = i ? [0.555, 1] : [0, 0.445];
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: i ? 'y2' : 'y', title: `<b>${T('Fires in the five-year window')}</b>`, linecolor: '#555', ticks: 'outside' };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: i ? 'x2' : 'x', domain: [0, 1], title: `<b>${T('Burned area (ha)')}</b>`, rangemode: 'tozero', gridcolor: '#eee', linecolor: '#555', separatethousands: true, exponentformat: 'none' };
                L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.06, xanchor: 'center', yanchor: 'bottom', showarrow: false, font: { size: 14 },
                    text: `<b>(${'AB'[i]}) ${T('Converted to')} ${T(cap(tg))}</b><br><span style="font-size:11px">χ² = ${fmt(r.chi2, 0)}, p < 0.001</span>` });
            });
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figures 4 and 5
// Shared helpers: one trajectory (pre and post) for a destination and vegetation type.
const EVERY_R = 31; // half-width of the axis when every fire is counted
function trajectoryTools(d, R = 40, hf = ',.0f') {
    const TR = d.trajectories;
    // full t axis -40..40 with t = 0 missing (as in the paper); band = ±½ SD
    function series(target, veg, w) {
        const r = TR[target][veg];
        const smooth = (a) => roll(a, w);
        if (r.pre_lo) { // every fire: 95% CI, no smoothing, t = 0 (last pre point) drawn once in the bars
            return { tPre: r.t_pre, pre: r.pre_m, preLo: r.pre_lo, preHi: r.pre_hi, tPost: r.t_post, post: r.post_m, postLo: r.post_lo, postHi: r.post_hi,
                     rawPre: r.pre_m, rawPost: r.post_m };
        }
        return {
            tPre: r.t_pre, pre: smooth(r.pre_m), preSd: smooth(r.pre_sd).map((v) => v * 0.5),
            tPost: r.t_post, post: smooth(r.post_m), postSd: smooth(r.post_sd).map((v) => v * 0.5),
            rawPre: r.pre_m, rawPost: r.post_m,
        };
    }
    // mean ± ½ SD bands of one panel
    function bands(r, post, postName, axes, showlegend) {
        const o = { alpha: 0.12, width: 3, xaxis: axes.x, yaxis: axes.y, hf };
        const lo = (h) => r[h + 'Lo'] || r[h].map((v, i) => v - r[h + 'Sd'][i]);
        const hi = (h) => r[h + 'Hi'] || r[h].map((v, i) => v + r[h + 'Sd'][i]);
        return [
            ...band(r.tPre, r.pre, lo('pre'), hi('pre'), C.native, T('Native vegetation (pre-conversion)'), { ...o, showlegend }),
            ...band(r.tPost, r.post, lo('post'), hi('post'), post, postName, { ...o, showlegend }),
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
    return { series, bands, decor, windowLabels, R, every: R === EVERY_R,
             ticks: R === EVERY_R ? [-30, -20, -10, -5, 0, 5, 10, 20, 30] : [-40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40],
             fewTicks: R === EVERY_R ? [-30, -15, -5, 0, 15, 30] : [-40, -20, -5, 0, 20, 40] };
}
// the four data sets behind Figures 4 and 5: how fire is counted x unit
function trajectorySources(dE, d, dF) {
    const fracD = { trajectories: Object.fromEntries(TARGETS.map((tg) => [tg, Object.fromEntries(['All', ...TYPES].map((ty) => [ty, splitWindows(dF.trajectories[tg][ty])]))])) };
    const set = { every: { ha: trajectoryTools(dE.ha, EVERY_R), frac: trajectoryTools(dE.frac, EVERY_R, ',.1f') },
                  nearest: { ha: trajectoryTools(d), frac: trajectoryTools(fracD, 40, ',.1f') } };
    return (s) => set[s.calc][s.unit];
}

// ---------------------------------------------------------------- Figure 4
// Burned fraction (figC) split into the same pre/post windows as the paper figures (t = 0 excluded, unobserved years dropped)
function splitWindows(r) {
    const pre = [], post = [];
    r.t.forEach((t, i) => { if (r.mean[i] === null || t === 0) return; (t < 0 ? pre : post).push(i); });
    return { t_pre: pre.map((i) => r.t[i]), pre_m: pre.map((i) => r.mean[i]), pre_sd: pre.map((i) => r.sd[i]),
             t_post: post.map((i) => r.t[i]), post_m: post.map((i) => r.mean[i]), post_sd: post.map((i) => r.sd[i]) };
}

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

function figure4(dE, d, dF) {
    const source = trajectorySources(dE, d, dF);
    const paper = T('As in the paper: (A) conversion to pasture, (B) conversion to agriculture. 5-year centered moving average of the mean burned area per year relative to conversion, band ±½ standard deviation across conversion cohorts. Dashed line: conversion (t = 0); dotted line: start of the 5-year pre-conversion window (t = −5).');
    const views = {
        band: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => (s.calc === 'every' ? X('(A) conversion to pasture, (B) conversion to agriculture. Mean burned area in each year relative to conversion, without smoothing; band: 95% confidence interval (block bootstrap over conversion years). Dashed line: conversion (t = 0); dotted line: t = −5.', '(A) conversão para pastagem, (B) conversão para agricultura. Área queimada média em cada ano relativo à conversão, sem suavização; faixa: intervalo de confiança de 95% (bootstrap em blocos de anos de conversão). Linha tracejada: conversão (t = 0); pontilhada: t = −5.') : paper) + curveNote(s),
            read: (s) => (s.calc === 'every' ? X('Left of the dashed line = before conversion, right = after. A short peak appears 1 to 2 years before conversion. This curve mixes calendar years with more and less fire, so measure the rise in Figure 6, against the baseline; the clearest change is the drop from t = 0 onwards, deeper in (B) agriculture.', 'À esquerda da linha tracejada = antes da conversão; à direita = depois. Há um pico curto 1 a 2 anos antes da conversão. Esta curva mistura anos de calendário com mais e com menos fogo, então meça o aumento na Figura 6, em relação à linha de base; a mudança mais clara é a queda a partir de t = 0, maior em (B) agricultura.')
                : X('The rise next to t = 0 comes largely from counting one fire per pixel; compare it with “Every fire”.', 'A subida perto de t = 0 vem em grande parte de contar um só fogo por pixel; compare com “Todos os fogos”.')) },
        bars: { legend: true, label: T('Bars per year'),
            desc: (s) => X('Same panels, unsmoothed mean for each year relative to conversion.', 'Mesmos painéis, média sem suavização para cada ano relativo à conversão.') + (s.calc === 'every' ? X(' The bar at t = 0 is the conversion year.', ' A barra em t = 0 é o ano da conversão.') : X(' The gap at t = 0 is the conversion year (shown in Figure 3).', ' O vazio em t = 0 é o ano da conversão (mostrado na Figura 3).')) + curveNote(s),
            read: () => X('Each bar is one year relative to conversion; compare the green bars (before) with the coloured ones (conversion year and after).', 'Cada barra é um ano relativo à conversão; compare as barras verdes (antes) com as coloridas (ano da conversão e depois).') },
        overlay: { label: T('Pasture vs agriculture (normalized)'), desc: (s) => T('Both destinations on one axis, each scaled to its own maximum (100%), so the shape of the trajectories can be compared regardless of the very different areas. Solid: before conversion; dashed: after.') + curveNote(s) },
        boxes: { image: 'figures/fE4-boxes.png', label: X('Distribution per year (as Ribeiro et al. 2024)', 'Distribuição por ano (como Ribeiro et al. 2024)'),
            desc: X('Share of the converted area that burns in each year relative to conversion, every fire counted, all conversions of 1986–2025. Each box shows the spread among conversion years; the line is the share for all of them together. Same measure and layout as Ribeiro et al. (2024, Communications Earth & Environment), where each point is a 2.5-degree cell.', 'Parte da área convertida que queima em cada ano relativo à conversão, com todos os fogos contados e todas as conversões de 1986–2025. Cada caixa mostra a variação entre anos de conversão; a linha é a proporção de todos juntos. Mesma medida e mesmo desenho de Ribeiro et al. (2024, Communications Earth & Environment), em que cada ponto é uma célula de 2,5 graus.'),
            read: () => X('Dashed line = conversion; dotted line = 5 years before. Look for the short peak just before conversion and the fall after it.', 'Linha tracejada = conversão; pontilhada = 5 anos antes. Procure o pico curto logo antes da conversão e a queda depois dela.') },
    };
    card({
        id: 'fig4', title: T('Figure 4 · Fire trajectories before and after conversion'),
        intro: T('Mean annual burned area in the years before (t < 0) and after (t > 0) conversion of native vegetation, for the whole biome.'),
        views,
        controls: [
            unitCtrl(['band', 'bars', 'overlay']), calcCtrl(['band', 'bars', 'overlay']),
            { key: 'w', label: T('Smoothing'), options: [['5', T('5-yr moving average (paper)')], ['3', T('3-yr')], ['1', T('None')]], when: (s) => s.calc === 'nearest' && ['band', 'overlay'].includes(s.view) },
            { key: 'yscale', label: T('Y scale'), options: [['own', T('Own scale in (A) and (B)')], ['same', T('Same scale in (A) and (B)')]], when: ['band', 'bars'] },
            { key: 'ylog', label: T('Y axis'), options: [['linear', T('Linear')], ['log', T('Log')]], when: ['band', 'bars'] },
        ],
        render(s) {
            const w = Number(s.w), t = [];
            const view = s.view, isF = s.unit === 'frac', { hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, R, every, ticks } = source(s);
            const xr = every ? [-31.6, 31.6] : [-40, 40];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            if (view === 'overlay') {
                for (const k of TARGETS) {
                    const r = series(k, 'All', w);
                    const mx = Math.max(...valid([...r.pre, ...r.post]));
                    t.push({ x: r.tPre, y: r.pre.map((v) => v / mx * 100), name: `${cap(k)}, pre`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3 } });
                    t.push({ x: r.tPost, y: r.post.map((v) => v / mx * 100), name: `${cap(k)}, post`, type: 'scatter', mode: 'lines', line: { color: C[k], width: 3, dash: 'dash' } });
                }
                return { traces: t, lay: layout({ hovermode: 'x unified', yaxis: { title: `<b>${T('% of maximum')}</b>`, ticksuffix: '%' },
                    xaxis: { title: `<b>${T('Years relative to transition (t = 0)')}</b>`, range: xr, tickvals: ticks },
                    shapes: decor('x', 'y', '#999').slice(2) }) };
            }
            const L = { height: 540, hovermode: 'x unified', margin: { l: 100, r: 30, t: 100, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        title: { text: `<b>${T('Fire trajectories associated with native vegetation conversion to pasture and agriculture')}</b>`, x: 0.5, xanchor: 'center', font: { size: 17, color: '#000' } },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                if (view === 'band') {
                    t.push(...bands(series(tg, 'All', w), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, true));
                } else {
                    const r = series(tg, 'All', 1);
                    if (every) { r.tPre = r.tPre.slice(0, -1); r.rawPre = r.rawPre.slice(0, -1); } // t = 0 belongs to the bars after conversion
                    const hovertemplate = `%{y:${hf}}`;
                    t.push({ x: r.tPre, y: r.rawPre, hovertemplate, type: 'bar', name: T('Native vegetation (pre-conversion)'), marker: { color: C.native }, xaxis: xa, yaxis: ya, showlegend: i === 0 });
                    t.push({ x: r.tPost, y: r.rawPost, hovertemplate, type: 'bar', name: `${T(cap(tg))} (${T('post-conversion')})`, marker: { color: post }, xaxis: xa, yaxis: ya });
                }
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: xr, tickvals: ticks,
                    title: `<b>${T('Years relative to transition (t = 0)')}</b>`, showgrid: false, linecolor: '#555', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, type: s.ylog, rangemode: 'tozero', title: `<b>${yTitle}</b>`, gridcolor: '#eee',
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
function figure5(dE, d, dF) {
    // labels of the grid: the two comparisons, each on the same land in both windows
    const pairText = (tg, veg, unit) => {
        const { d: nd } = UNIT[unit], is = (r) => (r['Native Vegetation Class'].startsWith('Cerrado') ? 'All' : r['Native Vegetation Class']) === veg && r['Converted To'] === cap(tg);
        const B = 'Historical Baseline Burned Area (ha/year)', P = 'Pre-conversion Burned Area (ha/year)', A = 'Post-conversion Burned Area (ha/year)';
        const q = dE[unit].table_s1.find(is), z = dE[unit].table_post.find(is);
        const c = dE[unit].increase.find((r) => (r.LULC.startsWith('BIOME') ? 'All' : r.LULC) === veg && r.Target === cap(tg));
        return `Baseline → before: ${fmt(q[B], nd)} → ${fmt(q[P], nd)} <b>(${sg(c.Increase)}%)</b><br>Before → after: ${fmt(z[P], nd)} → ${fmt(z[A], nd)} <b>(${sg(c.Post)}%)</b>`;
    };
    const source = trajectorySources(dE, d, dF);
    const views = {
        small: { legend: true, label: X('Trajectory, as in the paper', 'Trajetória, como no artigo'),
            desc: (s) => (s.calc === 'every' ? X('Top row: conversion to pasture; bottom row: conversion to agriculture; one column per native vegetation type (a–h). Mean of each year, without smoothing; band: 95% confidence interval.', 'Linha de cima: conversão para pastagem; linha de baixo: conversão para agricultura; uma coluna por fitofisionomia (a–h). Média de cada ano, sem suavização; faixa: intervalo de confiança de 95%.')
                : T('As in Figure 5 of the paper: top row conversion to pasture, bottom row conversion to agriculture, one column per native vegetation type (a–h). 5-year centered moving average, band ±½ SD across cohorts; each panel has its own y scale starting at zero, or one scale for all panels (Y scale).')) + curveNote(s),
            read: (s) => (s.calc === 'every' ? X('Read across a row to compare vegetation types, preferably in % of the converted area: only Forest (a, e) climbs clearly before conversion. In hectares other panels, such as (g), also climb because conversion years of different sizes enter the mean; after t = 0 fire falls in every panel.', 'Leia uma linha para comparar as fitofisionomias, de preferência em % da área convertida: só Floresta (a, e) sobe claramente antes da conversão. Em hectares outros painéis, como (g), também sobem porque anos de conversão de tamanhos diferentes entram na média; depois de t = 0 o fogo cai em todos os painéis.')
                : X('Every type seems to rise next to t = 0 because each pixel counts one fire only; compare with “Every fire”.', 'Todas as fitofisionomias parecem subir perto de t = 0 porque cada pixel conta um só fogo; compare com “Todos os fogos”.')) },
        boxes: { image: 'figures/fE5-boxes-by-vegetation.png', label: X('Distribution per year, % of converted area', 'Distribuição por ano, % da área convertida'),
            desc: X('Share of the converted area that burns in each year relative to conversion, every fire counted, all conversions of 1986–2025. Each box shows the spread among conversion years; the line is the share for all of them together. Same measure and layout as Ribeiro et al. (2024, Communications Earth & Environment), where each point is a 2.5-degree cell.', 'Parte da área convertida que queima em cada ano relativo à conversão, com todos os fogos contados e todas as conversões de 1986–2025. Cada caixa mostra a variação entre anos de conversão; a linha é a proporção de todos juntos. Mesma medida e mesmo desenho de Ribeiro et al. (2024, Communications Earth & Environment), em que cada ponto é uma célula de 2,5 graus.'),
            read: () => X('Forest (a, e) burns little until a few years before conversion, then peaks. Savanna and Grassland already burned often, without a rise of that size, and fall after conversion.', 'A Floresta (a, e) queima pouco até poucos anos antes da conversão e então tem um pico. Savana e Campo já queimavam com frequência, sem um aumento desse tamanho, e caem depois da conversão.') },
        periods: { image: 'figures/fE5p-boxes-by-period.png', label: X('By period of conversion, % of converted area', 'Por período de conversão, % da área convertida'),
            desc: X('Same measure, with the conversions split into five periods of 8 years, so each curve follows nearly the same land from start to end. Rows: all native vegetation and Forest, to pasture and to agriculture. Each point needs at least 4 conversion years.', 'Mesma medida, com as conversões divididas em cinco períodos de 8 anos, então cada curva acompanha quase as mesmas áreas do começo ao fim. Linhas: toda a vegetação nativa e Floresta, para pastagem e para agricultura. Cada ponto exige pelo menos 4 anos de conversão.'),
            read: () => X('The peak just before conversion in Forest (two lower rows) appears in every period; for all native vegetation it is smaller and not present in all of them.', 'O pico logo antes da conversão na Floresta (duas linhas de baixo) aparece em todos os períodos; para toda a vegetação nativa ele é menor e não aparece em todos.') },
        sparkgrid: { label: T('Grid with values (supplement)'),
            desc: (s) => X('One small panel per vegetation type (rows) and destination (columns), each with its own scale. The labels give the means of the windows: baseline (t ≤ −6), 5 years before (t −5 to −1), 5 years after (t 1 to 5).', 'Um painel pequeno por fitofisionomia (linhas) e destino (colunas), cada um com sua escala. Os rótulos trazem as médias das janelas: linha de base (t ≤ −6), 5 anos antes (t −5 a −1), 5 anos depois (t 1 a 5).')
                + (s.calc === 'every' ? X(' Each comparison uses the conversions that have data in both windows (1991–2025 and 1986–2024), so “before” differs between the two lines.', ' Cada comparação usa as conversões que têm dado nas duas janelas (1991–2025 e 1986–2024), por isso o “antes” muda entre as duas linhas.') : '') + curveNote(s),
            read: (s) => (s.calc === 'every' ? X('First line: baseline → before conversion. Second line: before → after. The bold % is the change.', 'Primeira linha: linha de base → antes da conversão. Segunda linha: antes → depois. A % em negrito é a mudança.')
                : X('In each panel: baseline → <b>before conversion</b> → after.', 'Em cada painel: linha de base → <b>antes da conversão</b> → depois.')) },
    };
    card({
        id: 'fig5', title: T('Figure 5 · Fire trajectories by native vegetation type'),
        intro: T('Same trajectories as Figure 4, split by the native vegetation type converted.'),
        views,
        controls: [
            unitCtrl(['small', 'sparkgrid']), calcCtrl(['small', 'sparkgrid']),
            { key: 'w', label: T('Smoothing'), options: [['5', T('5-yr moving average (paper)')], ['3', T('3-yr')], ['1', T('None')]], when: (s) => s.calc === 'nearest' && !views[s.view].image },
            { key: 'ylim', label: T('Y scale'), options: [['auto', T('Own scale per panel')], ['same', T('Same scale')]], when: ['small'] },
        ],
        render(s) {
            const w = Number(s.w), t = [];
            let L;
            const view = s.view, isF = s.unit === 'frac', { un, d, hf } = UNIT[s.unit];
            const { series, bands, decor, windowLabels, R, every, fewTicks } = source(s);
            const xr = every ? [-31.6, 31.6] : [-40, 40];
            const yTitle = isF ? X('% of converted area burned/yr', '% da área convertida queimada/ano') : T('Mean annual burned area (ha/year)');
            if (view === 'small') {
                const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
                const rowDom = [[0.58, 1], [0, 0.42]];
                L = { height: 760, hovermode: 'x unified', margin: { l: 80, r: 20, t: 50, b: 100 }, annotations: [], shapes: [],
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12 } };
                TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                    const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                    const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                    t.push(...bands(series(tg, ty, w), post, `${T(cap(tg))} (${T('post-conversion')})`, { x: xa, y: ya }, ci === 0));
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
                        L['xaxis' + sx] = { domain: [x0, x0 + cw], anchor: ya, range: xr, showgrid: false, zeroline: false, linecolor: '#ccc',
                                            tickvals: fewTicks.filter((v) => v !== -5), showticklabels: ri === nr - 1, ticks: '' };
                        L['yaxis' + sx] = { domain: [y0, y1], anchor: xa, rangemode: 'tozero', showgrid: false, zeroline: false, showline: false,
                                            showticklabels: false, ticks: '', range: [0, Math.max(...valid([...r.pre, ...r.post])) * (every ? 1.6 : 1.35)] };
                        L.shapes.push({ type: 'rect', xref: xa + ' domain', yref: ya + ' domain', x0: 0, x1: 1, y0: 0, y1: 1, fillcolor: '#f5f5f3', line: { width: 0 }, layer: 'below' },
                                      { type: 'line', xref: xa, yref: ya + ' domain', x0: 0, x1: 0, y0: 0, y1: 1, line: { color: '#999', width: 1, dash: 'dash' } });
                        t.push({ x: r.tPre, y: r.pre, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(C.native, 0.15),
                                 line: { color: C.native, width: 2 }, hovertemplate: `${veg} · pre · t = %{x}: %{y:${hf}} ${un}<extra></extra>` });
                        t.push({ x: r.tPost, y: r.post, xaxis: xa, yaxis: ya, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: rgba(C[tg], 0.2),
                                 line: { color: C[tg], width: 2 }, hovertemplate: `${veg} · ${tg} · t = %{x}: %{y:${hf}} ${un}<extra></extra>` });
                        const base = mw(r.rawPre, -99, -6, r.tPre), pre = mw(r.rawPre, -5, -1, r.tPre), pst = mw(r.rawPost, 1, 5, r.tPost);
                        L.annotations.push({ xref: xa + ' domain', yref: ya + ' domain', x: 0.02, y: 0.97, xanchor: 'left', yanchor: 'top', showarrow: false,
                                             font: { size: 11, color: '#444' }, align: 'left', text: every ? pairText(tg, veg, s.unit) : `${fmt(base, d)} → <b>${fmt(pre, d)}</b> → ${fmt(pst, d)} ${un}` });
                    });
                });
                TARGETS.forEach((tg, ci) => L.annotations.push({ xref: 'paper', yref: 'paper', x: left + ci * (cw + cg), y: 1.02, xanchor: 'left', yanchor: 'bottom',
                    showarrow: false, font: { size: 14 }, text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` }));
                L.annotations.push({ xref: 'paper', yref: 'paper', x: 1, y: -0.04, xanchor: 'right', yanchor: 'top', showarrow: false, font: { size: 11, color: '#777' },
                                     text: every ? `Years relative to transition · labels: ${un}` : `Years relative to transition · labels: baseline → pre-conversion → post (${un})` });
            }
            return { traces: t, lay: layout(L) };
        },
    });
}

// ================================================================ Figure 6
// comparisons of Figure 6 made against the same-year baseline -> window in fig4-same-year.json
const SAME_YEAR = { same: 'pre', same3: 'pre3', samepost: 'post' };
function figure6(dE, d, dF, dS) {
    const ORDER = ['BIOME (Mean)', 'Forest', 'Savanna', 'Grassland', 'Wetlands'];
    const LABEL = { 'BIOME (Mean)': 'All native vegetation', Forest: 'Forest', Savanna: 'Savanna', Grassland: 'Grassland', Wetlands: 'Wetlands' };
    const labels = ORDER.map((c) => LABEL[c]);
    const tools = (dd) => {
        const inc = {};
        for (const r of dd.increase) inc[`${r.LULC}|${r.Target}`] = r;
        const s1 = {}, sPost = {};
        for (const r of dd.table_post || []) sPost[`${r['Native Vegetation Class'].startsWith('Cerrado') ? 'BIOME (Mean)' : r['Native Vegetation Class']}|${r['Converted To']}`] = r;
        for (const r of dd.table_s1) {
            const cls = r['Native Vegetation Class'].startsWith('Cerrado') ? 'BIOME (Mean)' : r['Native Vegetation Class'];
            s1[`${cls}|${r['Converted To']}`] = r;
        }
        return { inc, s1, sPost };
    };
    // S6: the same increase in burned fraction (figC), mapped onto the column names used by the views
    const fracD6 = {
        increase: dF.increase,
        table_s1: dF.table.map((r) => ({ 'Native Vegetation Class': r['Native Vegetation Class'], 'Converted To': r['Converted To'],
            'Historical Baseline Burned Area (ha/year)': r['Baseline burned fraction (% yr-1)'],
            'Pre-conversion Burned Area (ha/year)': r['Pre-conversion burned fraction (% yr-1)'] })),
    };
    const set = { every: { ha: tools(dE.ha), frac: tools(dE.frac) }, nearest: { ha: tools(d), frac: tools(fracD6) } };
    const same = (s) => (s.calc === 'every' ? X(` Each comparison uses every conversion with data in both windows (${s.cmp === 'post' ? '1986–2024' : '1991–2025'}), so it compares the same land and the % change is the same in both units.`, ` Cada comparação usa todas as conversões com dado nas duas janelas (${s.cmp === 'post' ? '1986–2024' : '1991–2025'}), então compara as mesmas áreas e a mudança em % é a mesma nas duas unidades.`) : '');
    // same-year baseline, mapped onto the column names used by the views
    const sameYear = (win, unit) => {
        const inc = {}, s1 = {};
        for (const tg of TARGETS) for (const cls of ORDER) {
            const r = dS[tg].types[win][cls === 'BIOME (Mean)' ? 'All' : cls], k = `${cls}|${cap(tg)}`;
            inc[k] = { Increase: r.change, CI_lo: r.lo, CI_hi: r.hi, sig: r.lo > 0 || r.hi < 0 };
            s1[k] = { 'Historical Baseline Burned Area (ha/year)': r[unit][0], 'Pre-conversion Burned Area (ha/year)': r[unit][1] };
        }
        return { inc, s1 };
    };
    const isSY = (s) => s.calc === 'every' && s.cmp in SAME_YEAR;
    const nsNote = X(' * or no mark: the 95% confidence interval of the change excludes zero; ns: it includes zero.', ' * ou sem marca: o intervalo de confiança de 95% da mudança exclui o zero; ns: inclui o zero.');
    const v6 = (label, en, pt, readEn, readPt) => ({ legend: true, label, desc: (s) => X(en, pt) + nsNote + (isSY(s) ? BASE_NOTE : same(s) + noteOf(s)), read: () => X(readEn, readPt) });
    const views = {
        change: { legend: true, fixed: true, label: X('Bars: change from the baseline', 'Barras: mudança em relação à linha de base'),
            desc: X('(A) conversion to pasture, (B) conversion to agriculture. How much more (above zero) or less (below zero) the land burned in each year relative to conversion, compared with the baseline. Lines on the bars: 95% confidence interval; ns: the interval includes zero.', '(A) conversão para pastagem, (B) conversão para agricultura. Quanto a terra queimou a mais (acima de zero) ou a menos (abaixo de zero) em cada ano relativo à conversão, em comparação com a linha de base. Traços nas barras: intervalo de confiança de 95%; ns: o intervalo inclui o zero.') + BASE_NOTE,
            read: () => X('Dark green bars above zero = more fire than expected before conversion. The peak comes 1 year before conversion to pasture and 2 years before conversion to agriculture; from the conversion year on, fire falls well below the baseline. The light bars are part of the baseline itself, so they stay close to zero.', 'Barras verde-escuras acima de zero = mais fogo que o esperado antes da conversão. O pico vem 1 ano antes da conversão para pastagem e 2 anos antes da conversão para agricultura; a partir do ano da conversão, o fogo cai bem abaixo da linha de base. As barras claras fazem parte da própria linha de base, por isso ficam perto de zero.') },
        dumbbell: v6(T('Dumbbell (paper)'), 'As in the paper: change in burned area between the two windows chosen in “Compare”, pasture and agriculture joined by a line.', 'Como no artigo: mudança na área queimada entre as duas janelas escolhidas em “Comparar”, pastagem e agricultura unidas por uma linha.',
            'Each row is a vegetation type. Right of zero = more fire, left = less.', 'Cada linha é uma fitofisionomia. À direita do zero = mais fogo; à esquerda = menos.'),
        arrows: v6(T('Before → after arrows, % highlighted'), 'Mean of the first window (open circle) and of the second (filled circle), joined by an arrow; one panel per destination, each with its own scale. The % change is in the column on the right.', 'Média da primeira janela (círculo aberto) e da segunda (círculo cheio), unidas por uma seta; um painel por destino, cada um com sua escala. A mudança em % está na coluna da direita.',
            'Arrow to the right = more fire in the second window; to the left = less.', 'Seta para a direita = mais fogo na segunda janela; para a esquerda = menos.'),
        pairedh: v6(T('Paired bars with change labels'), 'Light bar = first window, dark bar = second window, each labelled with its mean; the % change is in the column on the right. Each destination has its own scale.', 'Barra clara = primeira janela, barra escura = segunda janela, cada uma com sua média; a mudança em % está na coluna da direita. Cada destino tem sua escala.',
            'Compare the two bars of each vegetation type, then read the % on the right.', 'Compare as duas barras de cada fitofisionomia e leia a % à direita.'),
        slope2: v6(T('Slope chart, pasture | agriculture'), 'First window (left) and second window (right), one line per vegetation type, one panel per destination. The % change is at the end of each line. Log axis by default, so the slope compares ratios.', 'Primeira janela (esquerda) e segunda janela (direita), uma linha por fitofisionomia, um painel por destino. A mudança em % está no fim de cada linha. Eixo log por padrão, então a inclinação compara razões.',
            'Lines going up = more fire in the second window; going down = less.', 'Linhas que sobem = mais fogo na segunda janela; que descem = menos.'),
        paired: v6(T('Baseline vs pre-conversion bars'), 'The two windows side by side, per vegetation type, with conversion to pasture and to agriculture in their own panels.', 'As duas janelas lado a lado, por fitofisionomia, com a conversão para pastagem e para agricultura em painéis próprios.',
            'Compare the two bars of each vegetation type; the label gives the % change.', 'Compare as duas barras de cada fitofisionomia; o rótulo traz a mudança em %.'),
    };
    card({
        id: 'fig6', title: T('Figure 6 · Pre-conversion fire intensification'),
        intro: X('Burned area in the years before conversion compared with similar land still far from conversion in the same years; other comparisons in “Compare”.', 'Área queimada nos anos antes da conversão comparada com terras parecidas ainda longe da conversão, nos mesmos anos; outras comparações em “Comparar”.'),
        views,
        controls: [unitCtrl(notImage(views)), calcCtrl(notImage(views)),
                   { key: 'cmp', label: X('Compare', 'Comparar'), when: (s) => notImage(views)(s) && s.calc === 'every',
                     options: [['same', X('5 years before vs same-year baseline', '5 anos antes vs linha de base do mesmo ano')],
                               ['same3', X('3 years before vs same-year baseline', '3 anos antes vs linha de base do mesmo ano')],
                               ['samepost', X('5 years after vs same-year baseline', '5 anos depois vs linha de base do mesmo ano')],
                               ['pre', X('5 years before vs 6 or more years before (paper)', '5 anos antes vs 6 anos antes ou mais (artigo)')], ['post', X('After vs before conversion', 'Depois vs antes da conversão')]] },
                   { key: 'ylog', label: T('Y axis'), options: [['log', T('Log')], ['linear', T('Linear')]], when: ['paired', 'slope2'] },
                   { key: 'xlog', label: T('X axis'), options: [['linear', T('Linear')], ['log', T('Log')]], when: ['arrows'] }],
        render(s) {
            if (s.view === 'change') return baselineBars(dS);
            const view = s.view, every = s.calc === 'every', after = every && s.cmp === 'post';
            const { un, d: nd, hf } = UNIT[s.unit], sy = isSY(s) && SAME_YEAR[s.cmp], src = sy ? sameYear(sy, s.unit) : set[s.calc][s.unit], inc = src.inc, s1 = after ? src.sPost : src.s1;
            const BASE = 'Historical Baseline Burned Area (ha/year)', PRE = 'Pre-conversion Burned Area (ha/year)';
            const KA = after ? PRE : BASE, KB = after ? 'Post-conversion Burned Area (ha/year)' : PRE; // columns of the two windows
            const wB = 't ≤ −6';
            const nA = sy ? 'Same-year baseline' : after ? 'Pre-conversion' : 'Historical baseline', nB = after || sy === 'post' ? 'Post-conversion' : 'Pre-conversion';
            const NA = sy ? 'Same-year baseline (6–15 yr from conversion)' : after ? 'Pre-conversion (t −5 to −1)' : `Historical baseline (${wB})`,
                NB = after || sy === 'post' ? 'Post-conversion (t 1 to 5)' : `Pre-conversion (t −${sy === 'pre3' ? 3 : 5} to −1)`;
            const fv = (v) => fmt(v, nd), changeLabel = X('Change', 'Mudança');
            const axT = s.unit === 'frac' ? T('Burned fraction (% of converted area per year)') : T('Mean burned area (ha/year)');
            const get = (cls, tg) => {
                const r = inc[`${cls}|${cap(tg)}`];
                return after ? { Increase: r.Post, CI_lo: r.Post_lo, CI_hi: r.Post_hi, sig: r.Post_lo > 0 || r.Post_hi < 0 } : r;
            };
            const hoverInc = (cls, tg) => {
                const r = get(cls, tg), q = s1[`${cls}|${cap(tg)}`];
                return `<b>${LABEL[cls]} → ${cap(tg)}</b><br>Change: ${sg(r.Increase)}% (95% CI ${sg(r.CI_lo)}% to ${sg(r.CI_hi)}%)<br>${nA}: ${fv(q[KA])} ${un}<br>${nB}: ${fv(q[KB])} ${un}`;
            };
            const t = [];
            let L = { hovermode: 'closest' };
            if (view === 'dumbbell') {
                ORDER.forEach((cls, i) => {
                    const a = get(cls, 'pasture'), b = get(cls, 'agriculture');
                    t.push({ x: [a.Increase, b.Increase], y: [labels[i], labels[i]], mode: 'lines', line: { color: '#777', width: 2.2 }, showlegend: false, hoverinfo: 'skip' });
                });
                TARGETS.forEach((tg, j) => t.push({
                    x: ORDER.map((c) => get(c, tg).Increase), y: labels, name: `to ${cap(tg)}`, mode: 'markers+text', type: 'scatter',
                    marker: { size: 15, color: C[tg], line: { color: '#000', width: 1.1 } },
                    text: ORDER.map((c) => (get(c, tg).sig ? '*' : 'ns')), textposition: j ? 'bottom center' : 'top center',
                    textfont: { color: C[tg], size: 13, family: FONT.family }, hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' }));
                L = { ...L, xaxis: { title: `Change in burned area (%): ${nB.toLowerCase()} vs. ${nA.toLowerCase()}`, ticksuffix: '%', gridcolor: '#ddd', griddash: 'dot', showgrid: true, zeroline: true, zerolinecolor: '#333', zerolinewidth: 1.4 },
                      yaxis: { autorange: 'reversed', showgrid: false }, margin: { l: 170 },
                      shapes: [{ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: -0.45, y1: 0.45, fillcolor: '#f0f0f0', line: { width: 0 }, layer: 'below' },
                               { type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0.5, y1: 0.5, line: { color: '#888', dash: 'dash', width: 1.2 } }],
                      legend: { title: { text: 'Target land use' } } };
            } else if (view === 'pairedh') {
                L = { ...L, barmode: 'group', bargap: 0.3, bargroupgap: 0.05, height: 500, margin: { l: 170, r: 30, t: 90, b: 100 }, annotations: [],
                      legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.25 } };
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y';
                    const rows = ORDER.map((c) => s1[`${c}|${cap(tg)}`]);
                    const b = rows.map((r) => r[KA]), p = rows.map((r) => r[KB]);
                    t.push({ type: 'bar', orientation: 'h', y: labels, x: b, xaxis: xa, yaxis: ya, offsetgroup: 'base', marker: { color: rgba(C[tg], 0.35) },
                             name: NA, showlegend: false, cliponaxis: false,
                             textposition: 'outside', textfont: { size: 11, color: '#888' }, text: b.map((v) => fv(v)),
                             hovertemplate: `%{y} → ${tg}<br>${nA}: %{x:${hf}} ${un}<extra></extra>` });
                    t.push({ type: 'bar', orientation: 'h', y: labels, x: p, xaxis: xa, yaxis: ya, offsetgroup: 'pre', marker: { color: C[tg] },
                             name: NB, showlegend: false, cliponaxis: false,
                             textposition: 'outside', textfont: { size: 12, color: C[tg] }, text: p.map((v) => `<b>${fv(v)}</b>`),
                             hovertemplate: `%{y} → ${tg}<br>${nB}: %{x:${hf}} ${un}<extra></extra>` });
                    // the increase sits in a column of its own, clear of the bars
                    ORDER.forEach((c, k) => {
                        const r = get(c, tg);
                        L.annotations.push({ xref: 'paper', yref: ya, x: (i ? 0.95 : 0.41), y: labels[k], xanchor: 'left', showarrow: false,
                                             font: { size: k ? 12.5 : 14, color: C[tg] },
                                             text: `<b>${sg(r.Increase)}%</b>${r.sig ? '' : '<span style="font-size:10px;color:#888"> ns</span>'}` });
                    });
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: (i ? 0.95 : 0.41), y: 1.02, xanchor: 'left', showarrow: false,
                                         font: { size: 10, color: '#666' }, text: changeLabel });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: i ? [0.54, 0.93] : [0, 0.39], anchor: ya, range: [0, Math.max(...p, ...b) * 1.45], title: axT,
                        showgrid: true, gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true, exponentformat: 'none', nticks: 4 };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, autorange: 'reversed', showgrid: false, linecolor: '#555', ticks: '', showticklabels: !i,
                        tickfont: { size: 13 }, ...(i ? { matches: 'y' } : {}) };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: i ? 0.54 : 0, y: 1.16, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: i ? 0.54 : 0, y: 1.07, xanchor: 'left', showarrow: false, font: { size: 11, color: '#666' },
                                         text: `All native vegetation: ${fv(b[0])} → ${fv(p[0])} ${un} (${sg(get(ORDER[0], tg).Increase)}%)` });
                });
                t.push({ type: 'bar', x: [null], y: [null], name: NA, marker: { color: '#c9c9c9' }, hoverinfo: 'skip' },
                       { type: 'bar', x: [null], y: [null], name: NB, marker: { color: '#555' }, hoverinfo: 'skip' });
            } else if (view === 'arrows') {
                const lg = s.xlog === 'log', X = (v) => (lg ? Math.log10(v) : v);
                L = { ...L, height: 540, showlegend: false, margin: { l: 170, r: 30, t: 80, b: 120 }, annotations: [] };
                const yi = ORDER.map((_, i) => i);
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 0.9] : [0, 0.35];
                    const rows = ORDER.map((c) => s1[`${c}|${cap(tg)}`]);
                    const b = rows.map((r) => r[KA]), p = rows.map((r) => r[KB]);
                    t.push({ x: b, y: yi, xaxis: xa, yaxis: ya, mode: 'markers+text', marker: { size: 12, color: '#fff', line: { color: C[tg], width: 2.5 } },
                             text: b.map((v) => fv(v)), textposition: 'bottom center', textfont: { size: 10, color: '#777' }, cliponaxis: false,
                             hovertemplate: `%{customdata} → ${tg}<br>${nA}: %{x:${hf}} ${un}<extra></extra>`, customdata: labels });
                    t.push({ x: p, y: yi, xaxis: xa, yaxis: ya, mode: 'markers+text', marker: { size: 14, color: C[tg] },
                             text: p.map((v) => `<b>${fv(v)}</b>`), textposition: 'top center', textfont: { size: 11, color: C[tg] }, cliponaxis: false,
                             hovertext: ORDER.map((c) => hoverInc(c, tg)), hoverinfo: 'text' });
                    ORDER.forEach((c, k) => {
                        L.annotations.push({ xref: xa, yref: ya, axref: xa, ayref: ya, x: X(p[k]), y: k, ax: X(b[k]), ay: k, text: '', showarrow: true,
                                             arrowhead: 2, arrowsize: 1, arrowwidth: 2.5, arrowcolor: rgba(C[tg], 0.55), standoff: 8, startstandoff: 7 });
                        const r = get(c, tg);
                        L.annotations.push({ xref: 'paper', yref: ya, x: dom[1] + 0.015, y: k, xanchor: 'left', showarrow: false, font: { size: k ? 14 : 16, color: C[tg] },
                                             text: `<b>${sg(r.Increase)}%</b>${r.sig ? '' : '<span style="font-size:11px;color:#888"> ns</span>'}` });
                    });
                    const hi = Math.max(...p, ...b), lo = Math.min(...b, ...p);
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, type: lg ? 'log' : 'linear', title: axT + (lg ? ', log' : ''),
                        range: lg ? [Math.log10(lo) - 0.2, Math.log10(hi) + 0.15] : [-hi * 0.05, hi * 1.1], showgrid: true, gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
                        separatethousands: true, exponentformat: 'none', nticks: 5, zeroline: false };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, autorange: 'reversed', range: [-0.6, 4.6], tickvals: yi, ticktext: ORDER.map((c, k) => (k ? labels[k] : `<b>${labels[k]}</b>`)),
                        showticklabels: !i, showgrid: false, showline: false, ticks: '', tickfont: { size: 13 }, zeroline: false };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], y: 1.1, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` },
                                       { xref: 'paper', yref: 'paper', x: dom[1] + 0.015, y: 1.03, xanchor: 'left', showarrow: false, font: { size: 11, color: '#666' }, text: changeLabel });
                });
                L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, y: -0.27, xanchor: 'center', showarrow: false, font: { size: 12 },
                                     text: `○ ${NA}  →  ● ${NB}, mean ${un}` });
            } else if (view === 'slope2') {
                const XL = [NA.replace(' (', '<br>('), NB.replace(' (', '<br>(')];
                L = { ...L, height: 540, showlegend: false, margin: { l: 90, r: 10, t: 80, b: 60 }, annotations: [] };
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.53, 0.78] : [0, 0.25];
                    // label positions at the line ends, pushed apart so they do not overlap
                    const lg = s.ylog === 'log', ends = ORDER.map((c) => s1[`${c}|${cap(tg)}`][KB]);
                    const pos = ends.map((v) => (lg ? Math.log10(v) : v)), shared = TARGETS.flatMap((g) => ORDER.flatMap((c) => [KA, KB].map((q) => s1[`${c}|${cap(g)}`][q]))).map((v) => (lg ? Math.log10(v) : v)),
                          gapY = (Math.max(...shared) - (lg ? Math.min(...shared) : 0)) * 0.055; // both panels share the y axis
                    const ord = pos.map((v, k) => k).sort((a2, b2) => pos[b2] - pos[a2]), ly = pos.slice();
                    ord.forEach((k, j) => { if (j && ly[ord[j - 1]] - ly[k] < gapY) ly[k] = ly[ord[j - 1]] - gapY; });
                    ORDER.forEach((c, k) => {
                        const q = s1[`${c}|${cap(tg)}`], r = get(c, tg), col = k ? C[TYPES[k - 1]] : C[tg];
                        const yv = [q[KA], q[KB]];
                        t.push({ x: [0, 1], y: yv, xaxis: xa, yaxis: ya, mode: 'lines+markers', line: { color: col, width: k ? 2.5 : 4.5 },
                                 marker: { size: [9, 11], color: [ '#fff', col ], line: { color: col, width: 2 } },
                                 hovertemplate: `${labels[k]} → ${tg}: %{y:${hf}} ${un}<extra></extra>` });
                        L.annotations.push({ xref: xa, yref: ya, x: 1, y: ly[k], xanchor: 'left', xshift: 10, showarrow: false,
                            font: { size: 12, color: col }, text: `<b>${sg(r.Increase)}%</b>${r.sig ? '' : ' ns'} <span style="color:#555">${labels[k]}</span>` });
                    });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: [-0.15, 1.05], tickvals: [0, 1], ticktext: XL, showgrid: false, linecolor: '#555', zeroline: false };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, type: s.ylog, title: i ? '' : axT, gridcolor: '#eee', linecolor: '#555', ticks: 'outside',
                        separatethousands: true, exponentformat: 'none', ...(lg && s.unit === 'ha' ? { tickvals: [10, 100, 1000, 10000, 100000], ticktext: ['10', '100', '1.000', '10.000', '100.000'] } : {}),
                        ...(i ? { matches: 'y' } : {}) };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], y: 1.1, xanchor: 'left', showarrow: false, font: { size: 15 },
                                         text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
                });
            } else if (view === 'paired') {
                // pasture and agriculture side by side, each with its own scale
                L = { ...L, barmode: 'group', height: 520, showlegend: false,
                      margin: { l: 80, r: 20, t: 80, b: 110 }, annotations: [] };
                TARGETS.forEach((tg, i) => {
                    const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.56, 1] : [0, 0.44];
                    const rows = ORDER.map((c) => s1[`${c}|${cap(tg)}`]);
                    const base = rows.map((r) => r[KA]);
                    const pre = rows.map((r) => r[KB]);
                    t.push({ type: 'bar', x: labels, y: base, xaxis: xa, yaxis: ya, offsetgroup: 'base',
                             marker: { color: rgba(C.native, 0.45) }, name: NA,
                             hovertemplate: `%{x} → ${tg}<br>${nA}: %{y:${hf}} ${un}<extra></extra>` });
                    t.push({ type: 'bar', x: labels, y: pre, xaxis: xa, yaxis: ya, offsetgroup: 'pre',
                             marker: { color: C[tg] }, name: NB, cliponaxis: false,
                             text: ORDER.map((c) => { const r = get(c, tg);
                                 return `<b>${sg(r.Increase)}%</b>${r.sig ? '' : ' ns'}`; }),
                             textposition: 'outside', textfont: { size: 11, color: C[tg] },
                             hovertemplate: `%{x} → ${tg}<br>${nB}: %{y:${hf}} ${un}<extra></extra>` });
                    L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, showgrid: false, linecolor: '#555',
                        tickangle: -30, tickfont: { size: 11 } };
                    L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, type: s.ylog, title: i ? '' : axT,
                        gridcolor: '#eee', linecolor: '#555', ticks: 'outside', separatethousands: true,
                        exponentformat: 'none', rangemode: 'tozero' };
                    L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], y: 1.1, xanchor: 'left',
                        showarrow: false, font: { size: 15 }, text: `<span style="color:${C[tg]}">▌</span><b>To ${tg}</b>` });
                });
                L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, y: -0.3, xanchor: 'center', showarrow: false,
                    font: { size: 12, color: '#555' },
                    text: '▌ ' + NA + '   ▌ ' + NB });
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
    const xa = { tickvals: idx, ticktext: M, title: T('Month'), range: [1, 12] };
    const views = {
        band: { label: T('Seasonality lines (paper, A/B)'), desc: T('As in panels A and B of the paper: mean monthly share of the annual burned area before and after conversion, 3-month moving average, band ±0.6 SD across conversion years.') },
        delta: { label: T('Change post − pre (paper, C/D)'), desc: T('As in panels C and D: post-conversion minus pre-conversion monthly share, with ±0.6 SD band.') },
        deltabars: { label: T('Change as diverging bars'), desc: T('Same post − pre difference as bars: months gaining share above zero, months losing share below.') },
        polar: { label: T('Circular calendar'), desc: T('Months around a circle (January at the top, clockwise). Makes the shift of the fire season easy to see, and December connects to January.') },
        bars: { label: T('Grouped bars pre vs post'), desc: T('Mean monthly share before and after conversion, side by side.') },
        heatmap: { label: T('Heatmap year × month'), desc: T('Each row is a conversion year, each column a month; color is that month\'s share of the year\'s burned area. Shows whether the seasonal pattern changes over the decades.') },
        compare: { label: T('Pasture vs agriculture'), desc: T('Post-conversion seasonality of both destinations and the shared pre-conversion pattern, on one chart.') },
    };
    // one destination's chart as raw traces and layout (the body of the single-panel charts)
    function single(s) {
            const st = stats(s.target, s.smooth === '1');
            const post = C[s.target];
            const t = [];
            let L = { xaxis: xa, yaxis: { title: T('Monthly share of annual burned area (%)') } };
            if (s.view === 'band') {
                t.push(...band(idx, st.pre, st.pre.map((v, i) => v - st.preSd[i]), st.pre.map((v, i) => v + st.preSd[i]), C.native, 'Pre conversion (native vegetation)', { alpha: 0.18, width: 2.6 }));
                t.push(...band(idx, st.post, st.post.map((v, i) => v - st.postSd[i]), st.post.map((v, i) => v + st.postSd[i]), post, `Post conversion (${s.target})`, { alpha: 0.18, width: 2.6 }));
                t.forEach((tr) => { if (tr.hovertemplate) tr.hovertemplate = tr.name + ': %{y:.1f}%<extra></extra>'; });
            } else if (s.view === 'delta') {
                t.push(...band(idx, st.d, st.d.map((v, i) => v - st.dSd[i]), st.d.map((v, i) => v + st.dSd[i]), post, 'Post − pre', { alpha: 0.18, width: 2.6 }));
                t[1].hovertemplate = 'Post − pre: %{y:.1f} p.p.<extra></extra>';
                L.yaxis = { title: T('Monthly share difference (post minus pre, %)'), zeroline: true, zerolinecolor: '#333' };
            } else if (s.view === 'deltabars') {
                t.push({ x: idx, y: st.d, type: 'bar', marker: { color: st.d.map((v) => (v >= 0 ? post : C.native)) }, name: 'Post − pre',
                         hovertemplate: '%{y:+.1f} p.p.<extra></extra>' });
                L.yaxis = { title: T('Post minus pre (percentage points)'), zeroline: true, zerolinecolor: '#333' };
                L.showlegend = false; L.xaxis = { ...xa, range: [0.5, 12.5] };
            } else if (s.view === 'polar') {
                const close = (a) => [...a, a[0]];
                t.push({ type: 'scatterpolar', r: close(st.pre), theta: close(M), name: 'Pre conversion (native vegetation)', fill: 'toself', fillcolor: rgba(C.native, 0.2), line: { color: C.native, width: 2.5 } });
                t.push({ type: 'scatterpolar', r: close(st.post), theta: close(M), name: `Post conversion (${s.target})`, fill: 'toself', fillcolor: rgba(post, 0.25), line: { color: post, width: 2.5 } });
                L = { polar: { angularaxis: { direction: 'clockwise', rotation: 90, gridcolor: '#ddd' }, radialaxis: { ticksuffix: '%', gridcolor: '#ddd' } }, hovermode: 'closest' };
            } else if (s.view === 'bars') {
                t.push({ x: M, y: st.pre, type: 'bar', name: 'Pre conversion', marker: { color: C.native }, error_y: { type: 'data', array: st.preSd, color: '#888', thickness: 1 } });
                t.push({ x: M, y: st.post, type: 'bar', name: `Post conversion (${s.target})`, marker: { color: post }, error_y: { type: 'data', array: st.postSd, color: '#888', thickness: 1 } });
                L = { barmode: 'group', yaxis: { title: T('Monthly share of annual burned area (%)'), ticksuffix: '%' }, xaxis: { title: T('Month') } };
            } else if (s.view === 'heatmap') {
                const rows = s.period === 'pre' ? st.preRows : st.postRows;
                const col = s.period === 'pre' ? C.native : post;
                t.push({ type: 'heatmap', x: M, y: st.years, z: rows.map((r) => r.map((v) => (v == null ? null : v * 100))),
                         colorscale: [[0, '#fbfaf7'], [1, col]], colorbar: { title: T('Share (%)'), ticksuffix: '%' },
                         hovertemplate: 'Conversion year %{y}, %{x}: %{z:.1f}%<extra></extra>', xgap: 1, ygap: 1 });
                L = { xaxis: { title: T('Month') }, yaxis: { title: T('Conversion year'), autorange: 'reversed', dtick: 5 }, hovermode: 'closest' };
            } else if (s.view === 'compare') {
                const p = stats('pasture', s.smooth === '1'), a = stats('agriculture', s.smooth === '1');
                t.push({ x: idx, y: p.pre, name: 'Pre (native → pasture)', mode: 'lines', line: { color: C.native, width: 2, dash: 'dot' } });
                t.push({ x: idx, y: a.pre, name: 'Pre (native → agriculture)', mode: 'lines', line: { color: C.native, width: 2, dash: 'dash' } });
                t.push({ x: idx, y: p.post, name: 'Post: pasture', mode: 'lines', line: { color: C.pasture, width: 3 } });
                t.push({ x: idx, y: a.post, name: 'Post: agriculture', mode: 'lines', line: { color: C.agriculture, width: 3 } });
            }
            return { t, L };
    }

    // Both destinations always shown: pasture and agriculture as two panels, side by side
    const PAIRED = ['band', 'delta', 'deltabars', 'bars', 'heatmap', 'polar'];
    function panels(s) {
        const parts = TARGETS.map((tg) => single({ ...s, target: tg }));
        const t = [], L = { height: 540, margin: { l: 95, r: 40, t: 90, b: 90 }, annotations: [], shapes: [],
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.2 }, ...parts[0].L, xaxis: undefined, yaxis: undefined, polar: undefined };
        delete L.xaxis; delete L.yaxis; delete L.polar;
        const polar = s.view === 'polar';
        TARGETS.forEach((tg, i) => {
            const dom = i ? [0.555, 1] : [0, 0.445], sx = i ? '2' : '';
            const P = parts[i];
            for (const tr of P.t) {
                const tt = { ...tr };
                if (polar) tt.subplot = 'polar' + sx; else { tt.xaxis = 'x' + sx; tt.yaxis = 'y' + sx; }
                if (i) { tt.showlegend = false; if (tt.marker && tt.marker.colorbar) tt.marker = { ...tt.marker, showscale: false }; }
                if (i && tt.type === 'heatmap') tt.showscale = false;
                t.push(tt);
            }
            if (polar) L['polar' + sx] = { ...P.L.polar, domain: { x: dom, y: [0.02, 0.9] } };
            else {
                L['xaxis' + sx] = { ...(P.L.xaxis || {}), domain: dom, anchor: 'y' + sx };
                L['yaxis' + sx] = { ...(P.L.yaxis || {}), anchor: 'x' + sx };
            }
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.06, xanchor: 'center', yanchor: 'bottom', showarrow: false, font: { size: 14 },
                text: `<b>(${'AB'[i]}) ${T('Converted to')} ${T(cap(tg))}</b>` });
        });
        if (L.hovermode === undefined) L.hovermode = 'closest';
        return { traces: t, lay: layout(L) };
    }
    card({
        id: 'fig9', title: T('Figure 9 · Fire seasonality before and after conversion'),
        intro: T('Monthly distribution of burned area within converted pixels, before and after conversion.'),
        views,
        controls: [
            { key: 'period', label: T('Period'), options: [['post', T('Post-conversion')], ['pre', T('Pre-conversion')]], when: ['heatmap'] },
            { key: 'smooth', label: T('Smoothing'), options: [['1', T('3-month moving average (paper)')], ['0', T('None')]], when: ['band', 'delta', 'deltabars', 'polar', 'bars', 'compare'] },
        ],
        render(s) {
            if (PAIRED.includes(s.view)) return panels(s);
            const r = single({ ...s, target: 'pasture' });
            return { traces: r.t, lay: layout(r.L) };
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
    const [fE, fArt, f3, f46, f9, fC, f7, fS, f7s] = await Promise.all([getJSON('fig4-6-every-fire'), getJSON('fig4-6'), getJSON('fig3'), getJSON('fig4-6-corrected'), getJSON('fig9').catch(() => null), getJSON('figC'), getJSON('figB7'), getJSON('fig4-same-year'), getJSON('fig7-share')]);
    keyMessages(fE, fArt, fS);
    figure3(f3);
    figure4(fE, f46, fC);
    figure5(fE, f46, fC);
    figure6(fE, f46, fC, fS);
    figure7(f7, f7s);
    if (f9) figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
