// Charts of the paper drawn with Plotly from build/data/*.json, which the scripts of analysis/ write.
// Shared by the Results, Methods and Highlights pages.

// ---------------------------------------------------------------- colors
// The colors come from figure-style.json (loadStyle, below), the same in every figure
const PAPER_COLORS = Object.fromEntries(['fig3', 'fig4', 'fig5', 'fig6', 'fig7', 'fig8', 'fig9', 'figS2', 'figS3', 'figS4'].map((id) => [id, {}]));
let C = PAPER_COLORS.fig4;
const TYPES = ['Forest', 'Savanna', 'Grassland', 'Wetlands'];
const TARGETS = ['pasture', 'agriculture'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// the same color mixed with white
const lighter = (hex, k = 0.45) => `rgb(${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k); }).join(',')})`;
function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- numbers
const fmt = (v, d = 0) => v == null || Number.isNaN(v) ? '–'
    : Number(v).toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const sum = (a) => a.reduce((s, v) => s + (v ?? 0), 0);
const valid = (a) => a.filter((v) => v != null && !Number.isNaN(v));
const mean = (a) => { const v = valid(a); return v.length ? sum(v) / v.length : null; };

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
// ---------------------------------------------------------------- the one style of every figure
// Fonts, sizes, lines, margins and colors come from figure-style.json, also read by the matplotlib figures
// (analysis/figure_style.py). Every chart is drawn 1000 px wide, which stands for the printed width (190 mm), on the page
// and in the PNG; the page only scales the finished drawing, so both have the same proportions.
let STYLE;
const FIG_W = 1000;
let PT; // px of the drawing in one printed point
async function loadStyle() {
    if (STYLE) return;
    const r = await fetch(fresh('figure-style.json'));
    if (!r.ok) throw new Error(`figure-style.json: HTTP ${r.status}`);
    STYLE = await r.json();
    PT = FIG_W / (STYLE.widthMm / 25.4 * 72);
    for (const p of Object.values(PAPER_COLORS)) Object.assign(p, STYLE.color);
    YEAR0 = STYLE.color.year0;
    await Promise.all([STYLE.weight.text, STYLE.weight.panelTitle].map((w) => document.fonts.load(`${w} 12px ${STYLE.font}`))).catch(() => null);
    await document.fonts.ready; // texts are measured with Montserrat, not with the fallback font
}
const SIG_LAST = ['^(?!<b>\\*|\\*)', '']; // legend in two rows: the colors, then the asterisk
const strong = (v) => v; // heading of a list of values
const plain = (v) => (typeof v === 'string' ? v.replace(/<\/?b>/g, '').replace(/<span style="[^"]*">/g, '').replace(/<\/span>/g, '') : v);
const step125 = (v) => { const e = 10 ** Math.floor(Math.log10(v)), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };

// lowest and highest value drawn on one y axis (error bars and stacked bars included)
function extent(traces, ya, stack) {
    const at = new Map(); let lo = 0, hi = 0;
    for (const t of traces) {
        if ((t.yaxis || 'y') !== ya || !t.y) continue;
        [...t.y].forEach((v, i) => {
            if (v == null || Number.isNaN(v)) return;
            const e = t.error_y && t.error_y.array ? [t.error_y.arrayminus[i], t.error_y.array[i]] : [0, 0];
            lo = Math.min(lo, v - e[0]); hi = Math.max(hi, v + e[1]);
            if (stack && t.type === 'bar') { at.set(t.x[i], (at.get(t.x[i]) || 0) + v); hi = Math.max(hi, at.get(t.x[i])); }
        });
    }
    return [lo, hi];
}
// numbers of a y axis: regular steps, the last one at or above the highest value, the same decimals in all of them
function numbered(ax, [lo, hi]) {
    if (ax.tickvals || ax.showticklabels === false || ax.type === 'log' || (hi === 0 && lo === 0)) return ax;
    const r = ax.range || [lo, hi], step = ax.dtick || step125((Math.max(r[1], hi) - Math.min(r[0], lo)) / 6), eps = 1e-9;
    const top = Math.max(Math.ceil(hi / step - eps), Math.floor(r[1] / step + eps)), low = Math.min(Math.floor(lo / step + eps), Math.ceil(r[0] / step - eps));
    const vals = Array.from({ length: top - low + 1 }, (_, i) => +((low + i) * step).toFixed(6)), d = Number.isInteger(step) ? 0 : `${+step.toFixed(4)}`.split('.')[1].length;
    const { dtick, nticks, rangemode, ...rest } = ax;
    return { ...rest, tickvals: vals, ticktext: vals.map((v) => `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}${ax.ticksuffix || ''}`), range: [Math.min(r[0], low * step), Math.max(r[1], top * step)] };
}
// (a) titles in bold, on the left edge of their panel; everything else in normal weight, dark gray
function paperStyle(traces, lay) {
    const { sizePt: z, weight: w, linePt: ln, color: k, marginPt: mg } = STYLE, px = (v) => +(v * PT).toFixed(2);
    const L = { ...lay, width: FIG_W, autosize: false, font: { family: STYLE.font, size: px(z.value), color: k.ink, weight: w.text } };
    const font = (pt, weight = w.text) => ({ family: STYLE.font, size: px(pt), color: k.ink, weight });
    const axes = Object.keys(L).filter((q) => /^[xy]axis/.test(q)), stack = lay.barmode === 'stack' || lay.barmode === 'relative';
    for (const q of axes) {
        const id = q[0] + q.slice(5), dense = (lay[q].tickfont || {}).size < 10.5;
        let ax = { ...lay[q], showgrid: false, zeroline: false, tickfont: font(dense ? z.small : z.tick) };
        delete ax.titlefont;
        if (q[0] === 'y') ax = numbered(ax, extent(traces, id, stack));
        if (ax.ticktext) ax.ticktext = ax.ticktext.map(plain);
        if (ax.showline !== false) Object.assign(ax, { linecolor: k.axis, linewidth: px(ln.axis), ...(ax.ticks === '' ? {} : { tickcolor: k.axis, tickwidth: px(ln.axis), ticklen: px(ln.tickLength) }) });
        if (ax.minor) ax.minor = { ...ax.minor, tickcolor: k.axis, tickwidth: px(ln.axis), ticklen: px(ln.tickLength * 0.6) };
        const title = typeof ax.title === 'string' ? ax.title : (ax.title || {}).text;
        ax.title = title ? { text: plain(title), standoff: 10, font: font(z.axisTitle) } : { text: '' };
        L[q] = ax;
    }
    const dom = (q) => (L[q] && L[q].domain) || [0, 1];
    const xs = axes.filter((q) => q[0] === 'x').map((q) => [dom(q), dom(`yaxis${(L[q].anchor || 'y').slice(1)}`)]); // [x domain, y domain] of each panel
    L.annotations = (L.annotations || []).map((q) => {
        const panel = /^<b>\(\w\)/.test(q.text), axis = /^<b>(Years relative|Years on each|Conversion year|Burned area)/.test(q.text), dense = (q.font || {}).size < 11, star = q.text === '*';
        const out = { ...q, text: plain(q.text), font: font(panel ? z.panelTitle : star ? z.panelTitle * 1.35 : axis ? z.axisTitle : dense ? z.small : z.value, panel ? w.panelTitle : w.text) };
        if (q.name === 'last line bold') out.text = out.text.replace(/([^>]*)$/, `<span style="font-weight:${w.panelTitle}">$1</span>`);
        if (!panel) return out;
        if (q.name === 'group') return { ...out, xref: 'paper', yref: 'paper', y: 1, xanchor: 'left', align: 'left', yanchor: 'bottom', yshift: px(mg.title) }; // title above several small panels
        if (/domain/.test(q.xref)) return { ...out, x: 0, y: 1, xanchor: 'left', yanchor: 'bottom', yshift: px(mg.title) };
        const near = xs.filter(([x]) => q.x >= x[0] - 0.01 && q.x <= x[1] + 0.01).sort((a, b) => Math.abs(a[1][1] - q.y) - Math.abs(b[1][1] - q.y))[0] || [[q.x, 1], [0, q.y]];
        return { ...out, text: `<b>${out.text}</b>`.replace(/<\/?b>/g, ''), xref: 'paper', yref: 'paper', x: near[0][0], y: near[1][1], xanchor: 'left', align: 'left', yanchor: 'bottom', yshift: px(mg.title) };
    });
    for (const q of Object.keys(L)) if (/^legend/.test(q)) L[q] = { ...L[q], font: font(z.legend) };
    L.hoverlabel = { font: { family: STYLE.font, size: 14 } };
    const T2 = traces.map((t) => ({ ...t, ...(t.name ? { name: plain(t.name) } : {}), ...(t.error_y ? { error_y: { ...t.error_y, color: k.ink, thickness: px(ln.error), width: 2.5 } } : {}),
        ...(Array.isArray(t.text) ? { text: t.text.map(plain) } : {}), ...(t.textfont ? { textfont: font(z.value) } : {}) }));
    return [T2, L];
}

// ---------------------------------------------------------------- PNG for the article
// 190 mm at 1000 dpi: the finished drawing (vectors) is drawn again at 7480 px; nothing is enlarged from a smaller image.
const pngWidth = () => Math.round(STYLE.widthMm / 25.4 * STYLE.dpi);
let fontCss;
async function embeddedFonts() { // an SVG drawn as an image cannot load web fonts, so they are embedded in it
    if (fontCss) return fontCss;
    const w = [...new Set(Object.values(STYLE.weight))].sort().join(';');
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${STYLE.font}:wght@${w}&display=swap`)).text();
    const latin = css.split('/*').filter((b) => /^ latin \*\//.test(b)).map((b) => b.replace(/^[^@]*/, ''));
    const url = [...new Set(latin.map((b) => /url\(([^)]+)\)/.exec(b)[1]))], data = {};
    if (!url.length) throw new Error('font');
    for (const u of url) {
        const blob = await (await fetch(u)).blob();
        data[u] = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    }
    fontCss = latin.map((b) => b.replace(/url\(([^)]+)\)/, (_, u) => `url(${data[u]})`)).join('');
    return fontCss;
}
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// writes the resolution in the file (pHYs, right after the header), so that Word and Google Docs open it 190 mm wide
async function withDpi(blob, dpi) {
    const src = new Uint8Array(await blob.arrayBuffer()), v = new DataView(src.buffer), parts = [src.slice(0, 33)];
    const chunk = new Uint8Array(21), c = new DataView(chunk.buffer), ppm = Math.round(dpi / 0.0254);
    c.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); c.setUint32(8, ppm); c.setUint32(12, ppm); chunk[16] = 1; c.setUint32(17, crc32(chunk.subarray(4, 17)));
    parts.push(chunk);
    for (let at = 33; at < src.length;) { const n = v.getUint32(at) + 12; if (String.fromCharCode(...src.subarray(at + 4, at + 8)) !== 'pHYs') parts.push(src.subarray(at, at + n)); at += n; }
    return new Blob(parts, { type: 'image/png' });
}
class TooLarge extends Error {}
async function chartPng(plot) {
    const copy = (v) => JSON.parse(JSON.stringify(v)), box = el('div', { style: `position:absolute;left:-9999px;top:0;width:${FIG_W}px`, 'aria-hidden': 'true' });
    await plot._ready;
    const W = pngWidth(), H = Math.round(plot._fullLayout.height * W / FIG_W);
    document.body.append(box);
    let uri;
    try {
        await Plotly.newPlot(box, copy(plot.data), copy(plot.layout), { staticPlot: true });
        uri = await Plotly.toImage(box, { format: 'svg', width: FIG_W, height: plot._fullLayout.height });
    } finally { Plotly.purge(box); box.remove(); }
    const svg = decodeURIComponent(uri.slice(uri.indexOf(',') + 1)).replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/ (width|height|viewBox)="[^"]*"/g, '')} width="${W}" height="${H}" viewBox="0 0 ${FIG_W} ${plot._fullLayout.height}"><style>${''}__FONTS__</style>`).replace('__FONTS__', await embeddedFonts());
    const img = new Image(), src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d', { alpha: false });
    if (!g) throw new TooLarge();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.drawImage(img, 0, 0, W, H);
    URL.revokeObjectURL(src);
    // some browsers (phones) return an empty canvas, without an error, when the image is too large
    let p; try { p = g.getImageData(W - 2, H - 2, 1, 1).data; } catch { throw new TooLarge(); }
    const blob = p[0] === 255 && p[3] === 255 ? await new Promise((ok) => c.toBlob(ok, 'image/png')) : null;
    c.width = c.height = 0;
    if (!blob) throw new TooLarge();
    return withDpi(blob, STYLE.dpi);
}
const pngError = (e) => (e instanceof TooLarge || e instanceof RangeError ? X('This browser cannot create an image this large (7480 px wide). Nothing was downloaded. Try on a computer.', 'Este navegador não consegue criar uma imagem deste tamanho (7480 px de largura). Nada foi baixado. Tente em um computador.')
    : X('Could not create the image. Nothing was downloaded. Check the connection and try again.', 'Não foi possível criar a imagem. Nada foi baixado. Confira a conexão e tente de novo.'));
const paperFile = (src) => src.replace('.png', '-1000dpi.png'); // same image, 190 mm at 1000 dpi (analysis/figure_style.py)
async function savePng(plot, name, status) {
    status.textContent = X('Preparing the image…', 'Preparando a imagem…');
    try {
        const url = URL.createObjectURL(await chartPng(plot));
        el('a', { href: url, download: `${name}.png` }).click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        status.textContent = '';
    } catch (e) { console.error(e); status.textContent = pngError(e); }
}

// ---------------------------------------------------------------- drawing on the page
// No empty space around a chart: the margins are measured from what is drawn (numbers, titles, labels and the
// legend below), and the height follows them. The height of the panels does not change.
async function compact(div) {
    const PAD = STYLE.marginPt.outer * PT;
    for (let pass = 0; pass < 2; pass++) {
        const F = div._fullLayout, svg = div.querySelector('.main-svg');
        if (!F || !svg) return;
        const g = F._size, o = svg.getBoundingClientRect(), W = F.width, u = W / o.width, below = !!(F.meta && F.meta.below);
        let x0 = g.l, x1 = g.l + g.w, y0 = g.t, y1 = g.t + g.h;
        for (const n of div.querySelectorAll('[class*="axislayer"] text, .infolayer .annotation, .infolayer [class^="g-"] text')) {
            const b = n.getBoundingClientRect();
            if (!b.width) continue;
            x0 = Math.min(x0, (b.left - o.left) * u); x1 = Math.max(x1, (b.right - o.left) * u); y0 = Math.min(y0, (b.top - o.top) * u); y1 = Math.max(y1, (b.bottom - o.top) * u);
        }
        const legs = below ? [...div.querySelectorAll('.infolayer > g')].map((n) => [(n.getAttribute('class') || '').split(' ')[0], n]).filter(([c]) => /^legend\d*$/.test(c))
            .map(([id, n]) => ({ id, h: n.getBoundingClientRect().height * u })).sort((a, b) => (+b.id.slice(6) || 1) - (+a.id.slice(6) || 1)) : []; // from the last row to the first
        const lh = legs.length ? legs.reduce((s, q) => s + q.h, 0) + STYLE.marginPt.legend * PT : 0;
        const m = { l: g.l - x0 + PAD, r: x1 - g.l - g.w + PAD, t: g.t - y0 + PAD, b: y1 - g.t - g.h + lh + PAD };
        const H = Math.round(g.h + m.t + m.b), place = {};
        m.b = H - g.h - m.t;
        let up = 0;
        for (const q of legs) { place[`${q.id}.x`] = (W / 2 - m.l) / (W - m.l - m.r); place[`${q.id}.y`] = up / H; up += q.h; }
        await Plotly.relayout(div, { 'margin.l': m.l, 'margin.r': m.r, 'margin.t': m.t, 'margin.b': m.b, height: H, ...place });
    }
}
// the drawing is scaled to the width of the page; on small screens "Enlarge" shows it at a readable size, with sideways scroll
function fitPlot(div) {
    const box = div.parentElement;
    if (!div._fullLayout || !box || !box.clientWidth) return;
    const s = box.classList.contains('zoomed') ? Math.max(0.9, box.clientWidth / FIG_W) : Math.min(1.15, box.clientWidth / FIG_W), H = div._fullLayout.height;
    div.style.transform = `scale(${s})`;
    div.style.marginBottom = `${H * (s - 1)}px`;
    div.style.marginRight = `${FIG_W * (s - 1)}px`;
}
const fitting = new WeakSet();
function draw(div, traces, lay) {
    const g = lay.legend || {}, below = lay.showlegend !== false && g.orientation === 'h' && g.y < 0;
    [traces, lay] = paperStyle(traces, lay);
    lay = { ...lay, margin: { ...lay.margin, autoexpand: false }, meta: { ...lay.meta, below }, ...(below ? { legend: { tracegroupgap: 14, ...lay.legend, yref: 'container', y: 0, yanchor: 'bottom' } } : {}) };
    const rows = below && lay.meta.rows; // meta.rows: one pattern per row of the legend; each row is centered below the chart
    if (rows) {
        traces = traces.map((t) => { const k = t.name && t.showlegend !== false ? rows.findIndex((r) => new RegExp(r).test(t.name)) : 0; return k > 0 ? { ...t, legend: `legend${k + 1}`, legendgroup: t.legendgroup || t.name } : t; });
        rows.forEach((_, k) => { if (k) lay[`legend${k + 1}`] = { ...lay.legend }; });
    }
    Object.assign(div.style, { width: `${FIG_W}px`, transform: 'none', transformOrigin: '0 0', margin: '0' });
    div._ready = Promise.resolve(Plotly.react(div, traces, lay, { responsive: false, displayModeBar: false })).then(() => document.fonts.ready).then(() => compact(div)).then(() => fitPlot(div));
    if (fitting.has(div)) return;
    fitting.add(div);
    new ResizeObserver(() => fitPlot(div)).observe(div.parentElement);
}
const X = (en, pt) => (LANG === 'pt' ? pt : en);
const sg = (v) => { const r = Math.round(v); return (r > 0 ? '+' : r < 0 ? '−' : '') + fmt(Math.abs(r)); };

// ---------------------------------------------------------------- cards
// Statistical tests of each figure (analysis/fig9_tableS4_tests.py): summary and tables below the chart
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
// number and short name; the full title opens the caption
function shortTitle(id, tag = 'h2') { const c = CAPTIONS[id]; return el(tag, { class: 'figure-title' }, el('span', { class: 'figure-n' }, LANG === 'pt' ? c.n.replace('Figure', 'Figura') : c.n), L(c.name)); }
// caption of the paper (English) and, in the Portuguese page, its translation folded below
function translation(text) { return LANG === 'pt' ? [rich('details', `<summary>Ver tradução</summary><p>${text}</p>`, { class: 'translation', lang: 'pt-BR' })] : []; }
// One figure: chart (render) or image, caption of the paper, buttons, notes and statistical tests. title: only for figures without a section of their own
// versions: images of the same figure to choose from, [{ image, name, note, file }]; the first is the proposed one
function card({ id, title = false, image, versions, render, read }) {
    let file = FILE_NAMES[id];
    if (versions) image = versions[0].image;
    const cap = CAPTIONS[id];
    const sec = el('section', { class: 'section', id });
    if (title) sec.append(shortTitle(id));
    const dl = el('button', { class: 'btn', type: 'button' }, T('Download PNG'));
    const plot = el('div', { class: 'plot' }), scroll = el('div', { class: 'plot-scroll' }, plot), status = el('p', { class: 'png-status', role: 'status' });
    const zoom = el('button', { class: 'btn zoom', type: 'button', 'aria-pressed': 'false' }, X('Enlarge', 'Ampliar')); // small screens only
    const caption = el('div', { class: 'paper-caption' }, rich('p', `<b>${cap.n}. ${cap.title}.</b> ${cap.caption}`, { lang: 'en' }), ...translation(`<b>${cap.n.replace('Figure', 'Figura')}. ${cap.titlePt}.</b> ${cap.captionPt}`));
    const copy = el('button', { class: 'btn', type: 'button' }, X('Copy caption', 'Copiar legenda'));
    const note = (head, body) => `<p><b>${head}</b> ${body}</p>`;
    const notes = rich('div', note(X('What it shows:', 'O que mostra:'), `${L(cap.shows)} ${read ? read() : ''}`) + note(X('How it was calculated:', 'Como foi calculado:'), L(cap.how)) + (cap.more ? L(cap.more) : ''), { class: 'notes' });
    if (versions) sec.append(versionPicker(versions, (v) => {
        image = v.image;
        file = FILE_NAMES[id] + (v.file || '');
        plot.querySelector('img').src = fresh(image);
    }));
    sec.append(scroll, caption, el('div', { class: 'card-tools' }, zoom, copy, dl), status, notes);
    if (TESTS[id]) sec.append(rich('div', `${testSummary(TESTS.summary[id])}<details class="options"><summary>${X('Tables of the statistical tests', 'Tabelas dos testes estatísticos')}</summary>${testTables(TESTS[id])}</details>`, { class: 'tests' }));
    (document.getElementById('cards-' + id) || document.getElementById('cards')).append(sec);

    C = PAPER_COLORS[id];
    if (image) {
        plot.classList.add('image');
        plot.append(el('img', { src: fresh(image), alt: `${cap.n}. ${cap.title}`, style: 'max-width:100%;height:auto;display:block;margin:0 auto' }));
    } else {
        inEnglish(() => {
            const { traces, lay, sig } = render();
            draw(plot, sig ? [...traces, ...sigTraces(sig)] : traces, lay);
        });
    }
    zoom.addEventListener('click', () => { const on = scroll.classList.toggle('zoomed'); zoom.setAttribute('aria-pressed', String(on)); zoom.textContent = on ? X('Fit to screen', 'Ajustar à tela') : X('Enlarge', 'Ampliar'); fitPlot(plot); });
    copy.addEventListener('click', async () => {
        await navigator.clipboard.writeText(`${cap.n}. ${cap.title}. ${cap.caption}`);
        copy.textContent = X('Copied', 'Copiada');
        setTimeout(() => { copy.textContent = X('Copy caption', 'Copiar legenda'); }, 1500);
    });
    dl.addEventListener('click', () => (image ? el('a', { href: paperFile(fresh(image)), download: `${file}.png` }).click() : savePng(plot, file, status)));
}

// buttons with the versions of a figure, and one sentence about the version shown
function versionPicker(versions, show) {
    const note = el('p', { class: 'version-note', 'aria-live': 'polite' }, L(versions[0].note));
    const buttons = versions.map((v, i) => {
        const b = el('button', { class: 'btn', type: 'button', 'aria-pressed': String(!i) }, L(v.name) + (i ? '' : X(' (proposed)', ' (proposta)')));
        b.addEventListener('click', () => { buttons.forEach((q) => q.setAttribute('aria-pressed', String(q === b))); note.textContent = L(v.note); show(v); });
        return b;
    });
    return el('div', { class: 'versions' }, el('div', { role: 'group', 'aria-label': X('Version of the figure', 'Versão da figura') }, ...buttons), note);
}

// ================================================================ Figure 3
// (a) area converted in each year | (b) % of it that burned in the same year. Figure S3: the same by native vegetation type
function figure3(d) {
    const x = d.years;
    const METRICS = ['converted', 'burned'];
    const PANEL = {
        converted: { title: '(a) Native vegetation converted', y: 'Converted area (Mha)' },
        burned: { title: '(b) Converted area burned in the same year', y: 'Burned (% of converted area)' },
    };
    const XTICKS = [1986, 1995, 2005, 2015, 2025], MINOR = [1990, 2000, 2010, 2020]; // first and last year of the data always numbered
    const xAx = (dom, anchor, title = 'Conversion year') => ({ domain: dom, anchor, range: [1985.4, 2025.6], tickvals: XTICKS, minor: { tickvals: MINOR, ticks: 'outside', ticklen: 3, showgrid: false }, tickangle: 0, title: axisTitle(title), tickfont: { size: 12 },
        showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false });
    const yAx = (anchor, title, extra = {}) => ({ anchor, title: axisTitle(title), tickfont: { size: 12 }, rangemode: 'tozero', gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside',
        zeroline: false, separatethousands: true, exponentformat: 'none', ...extra });

    // two panels side by side; build(metric, axes) returns the traces of one panel
    function twoPanels(build) {
        const t = [], L = { height: 500, hovermode: 'x unified', margin: { l: 75, r: 15, t: 50, b: 105 }, annotations: [], separators: '.,',
                            legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.19, traceorder: 'normal' } };
        METRICS.forEach((m, i) => {
            const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.55, 1] : [0, 0.45];
            t.push(...build(m, i).map((tr) => ({ ...tr, xaxis: xa, yaxis: ya, showlegend: i === 0 && tr.showlegend !== false })));
            L[i ? 'xaxis2' : 'xaxis'] = xAx(dom, ya);
            L[i ? 'yaxis2' : 'yaxis'] = yAx(xa, PANEL[m].y);
            L.annotations.push({ xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, y: 1.04, xanchor: 'center', yanchor: 'bottom', showarrow: false,
                                 font: { size: 14, color: '#000' }, text: `<b>${PANEL[m].title}</b>` });
        });
        return { traces: t, lay: layout(L) };
    }

    // (b) in each year: burned area / area converted to that land use, as lines
    function yearly(r) {
        const rate = (tg) => x.map((_, i) => 100 * d.burned[tg][i] / d.converted[tg][i]);
        TARGETS.forEach((tg, i) => r.traces.push({ y: rate(tg), customdata: d.burned[tg].map((v, k) => [v, x[k]]), name: cap(tg), legendgroup: tg, showlegend: false, xaxis: 'x2', yaxis: 'y2', hovertemplate: `${cap(tg)}, %{customdata[1]}: %{y:.1f}% (%{customdata[0]:,.0f} ha)<extra></extra>`,
            type: 'scatter', x, mode: 'lines+markers', line: { color: C[tg], width: STYLE.linePt.data * PT }, marker: { color: C[tg], symbol: STYLE.symbol[tg], size: 7 * (tg === 'agriculture' ? 1.15 : 1) } }));
        // area-weighted mean (total burned / total converted, 1986-2025): dashed line with the value at its end
        TARGETS.forEach((tg) => { const y = 100 * sum(d.burned[tg]) / sum(d.converted[tg]);
            r.traces.push({ type: 'scatter', mode: 'lines', x: [1985.4, 2025.6], y: [y, y], line: { color: lighter(C[tg]), width: STYLE.linePt.mean * PT, dash: 'dash' }, showlegend: false, hoverinfo: 'skip', xaxis: 'x2', yaxis: 'y2' });
            r.lay.annotations.push({ xref: 'x2', yref: 'y2', x: 2025.6, y, xanchor: 'left', xshift: 4, yanchor: 'middle', showarrow: false, text: `${cap(tg)}: ${fmt(y, 1)}%` }); });
        r.traces.push({ type: 'scatter', mode: 'lines', x: [null], y: [null], name: 'Area-weighted mean, 1986–2025', legendrank: 5, line: { color: '#9aa09c', width: STYLE.linePt.mean * PT, dash: 'dash' }, xaxis: 'x2', yaxis: 'y2' });
        return r;
    }
    // (b) as one small panel per type: % burned within each type in each year, same y scale, with its own slope
    function typePanels() {
        const r = twoPanels((m) => (m === 'burned' ? [] : TYPES.map((ty) => { const ha = x.map((_, i) => sum(TARGETS.map((tg) => d.converted_by_origin[tg][ty][i])));
            return { x, y: ha.map((v) => v / 1e6), customdata: ha, name: ty, legendgroup: ty, type: 'bar', marker: { color: C[ty] }, hovertemplate: `${ty}: %{customdata:,.0f} ha<extra></extra>` }; })));
        const L = r.lay, q = TESTS.figS3[1], slope = (k) => q.rows[k][q.rows[k].length - 3].split(' ')[0], corner = { x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'right', showarrow: false, bgcolor: 'rgba(255,255,255,0.85)' };
        Object.assign(L, { height: 640, barmode: 'stack', bargap: 0.15, hovermode: 'closest' });
        Object.assign(L.yaxis, { range: [0, 3.5], dtick: 0.5 }); // as in Figure 3
        Object.assign(L.annotations.find((o) => /^<b>\(b\)/.test(o.text)), { name: 'group', x: 0.55 });
        L.annotations.push({ ...corner, xref: 'x domain', yref: 'y domain', font: { size: 11.5, color: '#2f3437' }, text: `${strong('Sen’s slope')}<br>${strong('(% of series mean per year)')}<br>${TYPES.map((ty, k) => mark(`${ty} ${slope(2 * k)}%`, q.significant[2 * k])).join('<br>')}` });
        const COL = [[0.55, 0.742], [0.808, 1]], ROW = [[0.56, 0.86], [0, 0.3]];
        delete L.xaxis2; delete L.yaxis2;
        TYPES.forEach((ty, k) => {
            const xa = `x${k + 2}`, ya = `y${k + 2}`, dom = COL[k % 2], row = ROW[Math.floor(k / 2)], burned = x.map((_, i) => sum(TARGETS.map((tg) => d.burned_by_origin[tg][ty][i]))), area = x.map((_, i) => sum(TARGETS.map((tg) => d.converted_by_origin[tg][ty][i])));
            r.traces.push({ type: 'bar', name: ty, legendgroup: ty, showlegend: false, x, y: burned.map((v, i) => 100 * v / area[i]), customdata: burned, marker: { color: C[ty] }, xaxis: xa, yaxis: ya, hovertemplate: `${ty}, %{x}: <b>%{y:.1f}%</b> (%{customdata:,.0f} ha)<extra></extra>` });
            L[`xaxis${k + 2}`] = { ...xAx(dom, ya, k > 1 ? 'Conversion year' : ''), tickvals: [1986, 2005, 2025], minor: { tickvals: [1990, 1995, 2000, 2010, 2015, 2020], ticks: 'outside', ticklen: 3, showgrid: false }, ...(k > 1 ? {} : { title: '' }) };
            L[`yaxis${k + 2}`] = { ...yAx(xa, ''), title: '', domain: row, range: [0, 15], dtick: 5 };
            L.annotations.push({ xref: 'paper', yref: 'paper', x: dom[0], xanchor: 'left', y: row[1], yanchor: 'bottom', yshift: 46, showarrow: false, font: { size: 13, color: '#000' }, text: `<b>${ty}</b>` },
                { xref: 'paper', yref: 'paper', x: dom[0], xanchor: 'left', y: row[1], yanchor: 'bottom', yshift: 4, align: 'left', showarrow: false, font: { size: 11.5, color: '#2f3437' }, text: `1986–2025: ${fmt(100 * sum(burned) / sum(area), 1)}%<br>${mark(`${slope(2 * k + 1)} p.p. per year`, q.significant[2 * k + 1])}` });
        });
        L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.55, xanchor: 'right', xshift: -34, y: 0.43, yanchor: 'middle', textangle: -90, showarrow: false, font: { size: 13, color: '#000' }, text: '<b>Burned area (% of converted area of each type)</b>' });
        return { ...r, sig: true };
    }
    card({
        id: 'fig3',
        render() {
            // legendrank: pasture first in the legend, agriculture at the bottom of the bars in (a)
            const r = twoPanels((m) => (m === 'burned' ? [] : ['agriculture', 'pasture'].map((k) => ({ x, y: d.converted[k].map((v) => v / 1e6), customdata: d.converted[k], name: cap(k), legendgroup: k, legendrank: k === 'pasture' ? 1 : 2, type: 'bar', marker: { color: C[k] }, hovertemplate: `${cap(k)}: %{customdata:,.0f} ha<extra></extra>` }))));
            Object.assign(r.lay, { barmode: 'stack', bargap: 0.15 });
            r.lay.yaxis2.title = axisTitle('Burned area<br>(% of converted area)');
            Object.assign(r.lay.yaxis, { range: [0, 3.5], dtick: 0.5 });
            Object.assign(r.lay.yaxis2, { range: [0, 14], dtick: 2 });
            [[0, 0.43], [0.57, 1]].forEach((dom, i) => { r.lay[i ? 'xaxis2' : 'xaxis'].domain = dom; r.lay.annotations[i].x = (dom[0] + dom[1]) / 2; }); // space for the title of the y axis of (b)
            return yearly(r);
        },
    });
    card({ id: 'figS3', title: true, render: typePanels });
}

// ---------------------------------------------------------------- Figure 7
// Number of years with fire in all the years observed before and after conversion (analysis/fig7_frequency.py)
function figure7(d) {
    card({
        id: 'fig7',
        read: () => X('In (a, b), the distance between before and after is the area that stopped burning that many times. (c, d) give this change in % of the value before conversion.', 'Em (a, b), a distância entre antes e depois é a área que deixou de queimar aquele número de vezes. (c, d) dão essa mudança em % do valor de antes da conversão.'),
        render: () => frequencyChart(d.long),
    });
}
// (a, b) before and after conversion, as steps; (c, d) change of each class, with its value.
// The area burned in two or more years goes in the corner of (a, b); it is the first row of the data.
function frequencyChart(d) {
    const names = d.pasture.slice(1).map((r) => r.name), n = names.length, x = names.map((_, k) => k + 1), DOM = [[0, 0.47], [0.53, 1]], ROW = [[0.505, 1], [0, 0.3325]];
    const t = [], L = { height: 842, meta: { rows: SIG_LAST }, hovermode: 'closest', bargap: 0.25, separators: '.,', margin: { l: 90, r: 15, t: 50, b: 130 }, annotations: [], shapes: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.12 } };
    TARGETS.forEach((tg, i) => {
        const D = d[tg].slice(1), twice = d[tg][0], xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', xb = i ? 'x4' : 'x3', yb = i ? 'y4' : 'y3';
        for (const [w, name, color, show] of [['pre', 'Before conversion', C.native, !i], ['post', `After conversion (${tg})`, C[tg], true]]) {
            const y = D.map((q) => q[w].rate), own = { type: 'scatter', name, legendgroup: name, xaxis: xa, yaxis: ya }, area = { fill: 'tozeroy', fillcolor: rgba(color, w === 'pre' ? 0.25 : 0.45) };
            t.push({ ...own, ...area, mode: 'lines', showlegend: show, x: [0.5, ...x.flatMap((v) => [v - 0.5, v + 0.5]), n + 0.5], y: [0, ...y.flatMap((v) => [v, v]), 0], line: { color, width: 2.4 }, hoverinfo: 'skip' });
            t.push({ ...own, mode: 'markers', showlegend: false, x, y, marker: { size: 11, color, opacity: 0 }, customdata: D.map((q) => [q.name, q[w].lo, q[w].hi]),
                    hovertemplate: `${X('Years with fire', 'Anos com fogo')}: %{customdata[0]}<br><b>%{y:.1f}%</b> [%{customdata[1]:.1f}, %{customdata[2]:.1f}]<extra>${name}</extra>` });
        }
        L.annotations.push({ name: 'last line bold', xref: xa + ' domain', yref: ya + ' domain', x: 1, y: 1, xanchor: 'right', yanchor: 'top', align: 'right', showarrow: false, bgcolor: 'rgba(255,255,255,0.85)', font: { size: 14, color: '#2f3437' },
            text: `${strong('Burned in two or more years')}<br>Before ${fmt(twice.pre.rate, 1)}%, after ${fmt(twice.post.rate, 1)}%<br>${mark(`${sg(twice.change)}%`, twice.significant)}` });
        const hover = { customdata: D.map((q) => [q.name, sg(q.change), sg(q.lo), sg(q.hi)]), hovertemplate: `${X('Years with fire', 'Anos com fogo')}: %{customdata[0]}<br><b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<extra></extra>` };
        const own = { showlegend: false, x, xaxis: xb, yaxis: yb, ...hover }, change = D.map((q) => q.change), value = (q) => mark(sg(q.change), q.significant);
        const ci = (color) => ({ type: 'data', symmetric: false, array: D.map((q) => q.hi - q.change), arrayminus: D.map((q) => q.change - q.lo), color, thickness: 1.3, width: 3 });
        const write = (k, y, color, extra) => L.annotations.push({ xref: xb, yref: yb, x: x[k], y, showarrow: false, font: { size: 12, color }, text: value(D[k]), ...extra });
        t.push({ ...own, type: 'bar', y: change, marker: { color: C[tg] }, error_y: ci('#333') });
        D.forEach((q, k) => write(k, q.lo, '#000', { yanchor: 'top', yshift: -3, font: { size: 10.2, color: '#000' } }));
        L.shapes.push({ type: 'line', xref: xb + ' domain', yref: yb, x0: 0, x1: 1, y0: 0, y1: 0, line: { color: '#000', width: 1.2 } });
        const ax = { domain: DOM[i], range: [0.4, n + 0.6], tickvals: x, ticktext: names, tickangle: 0, linecolor: '#333', ticks: 'outside', zeroline: false, title: { text: '<b>Number of years with fire</b>', standoff: 12 } };
        L[i ? 'xaxis2' : 'xaxis'] = { ...ax, anchor: ya };
        L[i ? 'yaxis2' : 'yaxis'] = { domain: ROW[0], anchor: xa, range: [0, 20], dtick: 5, linecolor: '#333', ticks: 'outside', zeroline: false, title: i ? '' : { text: '<b>Converted area (%)</b>', standoff: 12 } };
        L[i ? 'xaxis4' : 'xaxis3'] = { ...ax, anchor: yb };
        L[i ? 'yaxis4' : 'yaxis3'] = { domain: ROW[1], anchor: xb, zeroline: false, title: i ? '' : { text: '<b>Relative change in<br>burned area (%)</b>', standoff: 12 }, range: [-118, 6], tickvals: [-100, -75, -50, -25, 0], linecolor: '#333', ticks: 'outside' };
        [`(${'ab'[i]}) Native vegetation to ${tg}`, `(${'cd'[i]}) Change after conversion to ${tg}`].forEach((text, r) => L.annotations.push({ xref: 'paper', yref: 'paper', x: (DOM[i][0] + DOM[i][1]) / 2, xanchor: 'center', y: ROW[r][1], yanchor: 'bottom', yshift: 10, showarrow: false, text: `<b>${text}</b>` }));
    });
    return { traces: t, lay: layout(L), sig: true };
}

// ================================================================ Figures 4 and 5
// Conversions of 1990-2020, all observed from t = -5 to +5 (darker bars); the other years are observed for only part of them (lighter).
// Figure 4 shows up to 31 years on each side; the small panels of Figure 5, up to 20.
const FAR = 31, FAR5 = 20, FOCUS = 5, FADED = 0.35, HF = ',.1f';
const seenAt = (t) => Math.min(31, 36 - Math.abs(t)); // conversion years observed at t
const faded = (t) => Math.abs(t) > FOCUS;
const Y_TITLE = 'Burned area<br>(% of converted area per year)';
function within(r, n) {
    const pre = r.tPre.map((t) => t >= -n), post = r.tPost.map((t) => t <= n), q = {};
    for (const k of ['tPre', 'pre', 'preLo', 'preHi']) q[k] = r[k].filter((_, i) => pre[i]);
    for (const k of ['tPost', 'post', 'postLo', 'postHi']) q[k] = r[k].filter((_, i) => post[i]);
    return q;
}
const fixTicks = [-31, -20, -10, -5, 0, 5, 10, 20, 31], fixText = fixTicks.map((v) => ([10, 20].includes(Math.abs(v)) ? '' : sg(v))); // ±10 and ±20: marks without numbers
// one trajectory (analysis/fig4_fig5_trajectories.py): the conversion year (t = 0) closes both halves
function trajectory(d, target, veg) {
    const r = d[target][veg];
    return { tPre: r.t_pre, pre: r.pre_m, preLo: r.pre_lo, preHi: r.pre_hi, tPost: r.t_post, post: r.post_m, postLo: r.post_lo, postHi: r.post_hi };
}
// dotted lines: limits of the two five-year periods (t = 0 belongs to neither)
const fiveYears = (xa, ya) => [-5.5, 5.5].map((x) => ({ type: 'line', xref: xa, yref: `${ya} domain`, x0: x, x1: x, y0: 0, y1: 1, line: { color: '#000', width: 1.1, dash: 'dot' } }));

// ---------------------------------------------------------------- Figure S2
// Decrease after conversion with windows of 3 to 15 years (analysis/figS2_windows.py)
const numbers = (v) => v.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g).map(Number);
// Change in burned area after conversion by length of the period, and the conversion years that each length keeps
function lengthChart(LEN, after) {
    const USED = '#e6e8e6', t = [], L = { height: 560, meta: { type: 1.1, rows: SIG_LAST }, hovermode: 'closest', barmode: 'group', bargap: 0.28, bargroupgap: 0.32, separators: '.,', margin: { l: 95, r: 25, t: 30, b: 165 }, annotations: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.32 },
        shapes: [{ type: 'rect', layer: 'below', xref: 'x', yref: 'paper', x0: 0.5, x1: 1.5, y0: 0, y1: 1, fillcolor: USED, line: { width: 0 } }] };
    TARGETS.forEach((tg, i) => {
        const Q = LEN.map((n) => after(tg, n)), x = LEN.map((_, k) => k), c = C[tg];
        t.push({ type: 'bar', name: `Conversion to ${tg}`, offsetgroup: tg, x, y: Q.map((q) => q.change), marker: { color: c },
            error_y: { type: 'data', symmetric: false, array: Q.map((q) => q.hi - q.change), arrayminus: Q.map((q) => q.change - q.lo), color: '#333', thickness: 1.3, width: 4 },
            customdata: Q.map((q, k) => [LEN[k], sg(q.change), sg(q.lo), sg(q.hi), q.n]), hovertemplate: `%{customdata[0]} ${X('years', 'anos')}: <b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<br>${X('Conversion years', 'Anos de conversão')}: %{customdata[4]}<extra>${cap(tg)}</extra>` });
        Q.forEach((q, k) => L.annotations.push({ xref: 'x', yref: 'y', x: k + (i ? 0.18 : -0.18), y: q.lo, yanchor: 'top', yshift: -3, showarrow: false, font: { size: 12, color: '#000' }, text: mark(`${sg(q.change)}%`, q.significant) }));
    });
    t.push({ type: 'scatter', mode: 'markers', x: [null], y: [null], name: 'Window used in this study', marker: { size: 16, symbol: 'square', color: USED, line: { color: USED, width: 1 } } });
    L.xaxis = { range: [-0.5, 4.5], tickvals: LEN.map((_, k) => k), ticktext: LEN.map((n) => { const q = after('pasture', n).n; return n === 5 ? `<b>5 years</b><br><b>(${q})</b>` : `${n} years<br>(${q})`; }), linecolor: '#333', zeroline: false, tickangle: 0 };
    L.shapes.push({ type: 'line', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0, y1: 0, line: { color: '#000', width: 1.2 } });
    L.yaxis = { range: [-100, 0], tickvals: [-100, -75, -50, -25, 0], ticktext: ['−100', '−75', '−50', '−25', '0'], linecolor: '#333', ticks: 'outside', zeroline: false, title: { text: '<b>Change in burned area (%)</b>', standoff: 10 } };
    L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -46, showarrow: false, text: '<b>Years on each side of conversion (number of conversion years)</b>' });
    return { traces: t, lay: layout(L), sig: true };
}
function figureS2(dW) {
    const after = (tg, n) => { const w = dW.windows.find((r) => r.window === n && r.target === cap(tg)), [change, lo, hi] = numbers(w.change); return { change, lo, hi, n: w.n, significant: hi < 0 }; };
    card({ id: 'figS2', title: true, render: () => lengthChart([3, 5, 7, 10, 15], after) });
    const box = document.getElementById('cards-figS2');
    box.append(rich('div', `<h3>${X('Conclusion', 'Conclusão')}</h3><p>${X('The decrease after conversion does not depend on the length of the period: it is significant and similar from 3 to 15 years (−53 to −57% in pasture and −77 to −83% in agriculture). Five years cover the stages of land preparation and keep 31 conversion years (1990–2020), with 72% of the area converted to pasture and 84% of the area converted to agriculture. Before conversion, the increase for all native vegetation is significant only with longer periods (15 years in pasture; 10 and 15 in agriculture). With five years, it is significant in Forest (Figure 5).', 'A queda depois da conversão não depende do tamanho do período: é significativa e parecida de 3 a 15 anos (−53 a −57% na pastagem e −77 a −83% na agricultura). Cinco anos cobrem as etapas de preparo da área e mantêm 31 anos de conversão (1990–2020), com 72% da área convertida em pastagem e 84% da convertida em agricultura. Antes da conversão, o aumento em toda a vegetação nativa só é significativo com períodos mais longos (15 anos na pastagem; 10 e 15 na agricultura). Com cinco anos, ele é significativo na Floresta (Figura 5).')}</p>`
        + `<h3>${X('Sentence for the paper', 'Frase para o artigo')}</h3><p lang="en">The decrease in burned area after conversion was significant and similar for all period lengths tested (3 to 15 years; −53 to −57% for pasture and −77 to −83% for agriculture; Figure S2). Five years covers the stages of land preparation and retains 31 of the 40 conversion years.</p>`, { class: 'finding' }));
    if (document.getElementById('m23')) { // Methods: only the figure, its caption and the conclusion stay open
        const fold = document.createElement('details'), last = box.lastElementChild;
        fold.className = 'more-notes'; fold.innerHTML = `<summary>${X('How to read, how it was calculated and sentence for the paper', 'Como ler, como foi calculado e frase para o artigo')}</summary>`;
        const notes = box.querySelector('.notes'); if (notes) fold.append(notes);
        fold.append(...[...last.querySelectorAll('h3')][1] ? [last.querySelectorAll('h3')[1], last.querySelectorAll('p')[1]] : []);
        box.append(fold);
    }
}

// ---------------------------------------------------------------- Figure 4
let YEAR0; // set by loadStyle
function figure4(d) {
    card({ id: 'figS4', title: true, image: 'figures/figure-S4-variability.png' });
    card({
        id: 'fig4',
        read: () => X('Compare the green bars (before) with the yellow or purple ones (after). In pasture, the percentage stays close to 5% until the year before conversion. In agriculture, it has its highest value (18.9%) 2 years before conversion.', 'Compare as barras verdes (antes) com as amarelas ou roxas (depois). Na pastagem, a porcentagem fica perto de 5% até o ano anterior à conversão. Na agricultura, tem o maior valor (18,9%) 2 anos antes da conversão.'),
        render() {
            const t = [], native = T('Native vegetation (before conversion)');
            const L = { height: 540, meta: { rows: ['before conversion|after conversion', ''] }, hovermode: 'x unified', margin: { l: 100, r: 30, t: 60, b: 125 }, annotations: [], shapes: [],
                        font: { family: FONT.family, size: 14, color: '#2f3437' },
                        legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.29, font: { size: 13 } } };
            TARGETS.forEach((tg, i) => {
                const xa = i ? 'x2' : 'x', ya = i ? 'y2' : 'y', dom = i ? [0.555, 1] : [0, 0.445], post = C[tg];
                const r = within(trajectory(d, tg, 'All'), FAR), zero = r.tPost.indexOf(0), part = (k0, k1) => [r.tPost, r.post].map((v) => v.slice(k0, k1));
                for (const [[xs, ys], name, color, show, rank] of [[[r.tPre.slice(0, -1), r.pre.slice(0, -1)], native, C.native, !i, 1], [part(zero, zero + 1), 'Conversion year (t = 0)', YEAR0, !i, 2], [part(zero + 1), `${T(cap(tg))} (${T('after conversion')})`, post, true, 3 + i]]) {
                    for (const few of [false, true]) {
                        const at = xs.map((x, k) => k).filter((k) => faded(xs[k]) === few), pick = (v) => at.map((k) => v[k]);
                        if (!at.length) continue;
                        t.push({ x: pick(xs), y: pick(ys), customdata: at.map((k) => ` (${seenAt(xs[k])} ${X('conversion years', 'anos de conversão')})`), hovertemplate: `%{y:${HF}}%{customdata}`,
                            type: 'bar', name, legendgroup: name, legendrank: rank, showlegend: show && !few, marker: { color, opacity: few ? FADED : 1 }, xaxis: xa, yaxis: ya });
                    }
                }
                if (!i) t.push({ x: [null], y: [null], type: 'bar', name: `Lighter bars: ${36 - FAR}–30 of the 31 conversion years`, legendrank: 9, marker: { color: '#c3cac4' }, xaxis: xa, yaxis: ya });
                L[i ? 'xaxis2' : 'xaxis'] = { domain: dom, anchor: ya, range: [-FAR - 0.6, FAR + 0.6], tickvals: fixTicks, ticktext: fixText, tickangle: 0,
                    title: { text: `<b>${'Years relative to conversion (t = 0)'}</b>`, font: { size: 12.5 } }, showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false };
                L[i ? 'yaxis2' : 'yaxis'] = { anchor: xa, rangemode: 'tozero', title: i ? '' : { text: `<b>${Y_TITLE}</b>`, font: { size: 13 } }, gridcolor: '#d5dad6',
                    linecolor: '#333', ticks: 'outside', zeroline: false, separatethousands: true, exponentformat: 'none', ...(i ? { matches: 'y' } : {}) };
                L.shapes.push(...fiveYears(xa, ya));
                L.annotations.push(...[[-1, T('Before conversion')], [1, `${T('After conversion')}<br>(${T(cap(tg))})`]].map(([side, text]) => ({ xref: xa, yref: `${ya} domain`, x: side * 18.4, y: 0.97, text: `<b>${text}</b>`, showarrow: false, bgcolor: 'rgba(0,0,0,0)', font: { size: 10, color: '#1f2326' } })),
                    { xref: 'paper', yref: 'paper', x: (dom[0] + dom[1]) / 2, xanchor: 'center', y: 1.04, yanchor: 'bottom', showarrow: false, font: { size: 14 },
                      text: `<b>(${'ab'[i]}) Native vegetation to ${tg}</b>` });
            });
            const top = Math.ceil(Math.max(...t.flatMap((tr) => tr.y.map((v) => v || 0))) / 5) * 5; // same scale in (a) and (b)
            for (const a of ['yaxis', 'yaxis2']) Object.assign(L[a], { range: [0, top], dtick: 5 });
            Object.assign(L, { bargap: 0.15, barmode: 'overlay' });
            return { traces: t, lay: layout(L) };
        },
    });
}

// ---------------------------------------------------------------- Figure 5
function figure5(d) {
    card({
        id: 'fig5',
        read: () => X('Compare the last green bars before t = 0 with the earlier ones: they rise in Forest (a, e) and in Savanna to agriculture (f).', 'Compare as últimas barras verdes antes de t = 0 com as anteriores: elas sobem na Floresta (a, e) e na Savana para agricultura (f).'),
        render() {
            const t = [], MARKS = [-20, -5, 0, 5, 20];
            const nc = TYPES.length, gap = 0.05, cw = (1 - gap * (nc - 1)) / nc;
            const rowDom = [[0.58, 1], [0, 0.42]];
            const L = { height: 760, meta: { rows: ['^Native|^Conversion year', 'after conversion', ''] }, hovermode: 'x unified', margin: { l: 115, r: 20, t: 50, b: 115 }, annotations: [], shapes: [],
                  legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.14 }, bargap: 0.12, barmode: 'overlay' };
            const stars = []; // panels with a significant slope
            TARGETS.forEach((tg, ri) => TYPES.forEach((ty, ci) => {
                const k = ri * nc + ci + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, post = C[tg];
                const dom = [ci * (cw + gap), ci * (cw + gap) + cw];
                const r = within(trajectory(d, tg, ty), FAR5), postName = `${T(cap(tg))} (${T('after conversion')})`;
                for (const [xs, ys, name, color] of [[r.tPre.slice(0, -1), r.pre.slice(0, -1), T('Native vegetation (before conversion)'), C.native], [r.tPost.slice(0, 1), r.post.slice(0, 1), 'Conversion year (t = 0)', YEAR0], [r.tPost.slice(1), r.post.slice(1), postName, post]])
                    t.push({ x: xs, y: ys, type: 'bar', name, marker: { color, opacity: xs.map((v) => (faded(v) ? FADED : 1)) }, xaxis: xa, yaxis: ya, showlegend: false, hovertemplate: `%{y:${HF}}` });
                if (ci === 0) for (const [name, color] of [[T('Native vegetation (before conversion)'), C.native], ['Conversion year (t = 0)', YEAR0], [postName, post]]) // full color in the legend
                    t.push({ x: [null], y: [null], type: 'bar', name, marker: { color }, xaxis: xa, yaxis: ya });
                const shown = (a, z) => Math.max(...[...r.tPre.slice(0, -1).map((x, n) => [x, r.pre[n]]), ...r.tPost.map((x, n) => [x, r.post[n]])].filter(([x, v]) => v != null && x >= a && x <= z).map((q) => q[1]));
                if (TESTS.fig5[0].significant[k - 1]) stars.push([k, xa, ya, shown(-6, 0)]);
                L['xaxis' + sx] = { domain: dom, anchor: ya, range: [-FAR5 - 0.6, FAR5 + 0.6], tickvals: MARKS, ticktext: MARKS.map((v) => sg(v)),
                    showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false, tickangle: 0, tickfont: { size: 10 }, titlefont: { size: 11 } };
                L['yaxis' + sx] = { domain: rowDom[ri], anchor: xa, gridcolor: '#d5dad6', linecolor: '#333', ticks: 'outside', zeroline: false,
                    separatethousands: true, exponentformat: 'none', title: ci ? '' : { text: `<b>To ${tg}</b><br>${Y_TITLE}`, font: { size: 12 }, standoff: 14 },
                    rangemode: 'tozero' };
                L.shapes.push(...fiveYears(xa, ya));
                L.annotations.push(
                    { xref: xa + ' domain', yref: ya + ' domain', x: 0, y: 1.02, xanchor: 'left', yanchor: 'bottom', showarrow: false, font: { size: 13 },
                      text: `<b>(${'abcdefgh'[k - 1]})</b> ${ty}` });
            }));
            L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: 0, yanchor: 'top', yshift: -34, showarrow: false, font: { size: 13, color: '#000' }, text: `<b>${'Years relative to conversion (t = 0)'}</b>` });
            // y range: one per row, 0-12 (pasture) and 0-25 (agriculture)
            const tops = [12, 12, 12, 12, 25, 25, 25, 25];
            tops.forEach((top, n) => Object.assign(L['yaxis' + (n ? n + 1 : '')], { range: [0, top], dtick: n < nc ? 2 : 5 }));
            stars.forEach(([k, xa, ya, m]) => { // bracket over t = -5 to -1 only where the slope is significant
                const top = tops[k - 1], y = m + top * 0.035;
                L.shapes.push({ type: 'path', xref: xa, yref: ya, path: `M -5.4 ${y - top * 0.015} L -5.4 ${y} L -0.6 ${y} L -0.6 ${y - top * 0.015}`, line: { color: '#000', width: 1.3 } });
                L.annotations.push({ xref: xa, yref: ya, x: -3, y, yanchor: 'bottom', yshift: -4, showarrow: false, font: { size: 20, color: '#000' }, text: '*' });
            });
            t.push({ x: [null], y: [null], type: 'bar', name: `Lighter bars: ${36 - FAR5}–30 of the 31 conversion years`, marker: { color: '#c3cac4' }, xaxis: 'x', yaxis: 'y' });
            let seen = false, seen0 = false;
            for (const tr of t) if (tr.name === 'Conversion year (t = 0)' && tr.showlegend !== false) { tr.showlegend = !seen0; seen0 = true; }
            for (const tr of t) if (tr.name === T('Native vegetation (before conversion)') && tr.showlegend !== false) { tr.showlegend = !seen; seen = true; }
            return { traces: t, lay: layout(L), sig: 'slope from t = −5 to t = −1' };
        },
    });
}

// ================================================================ Figure 6
function figure6(dB) {
    card({
        id: 'fig6',
        read: () => { const r = (tg, w) => `${fmt(dB[tg].Forest.three[w].rate, 1)}%`, g = (tg) => `${sg(dB[tg].All.three.change.change)}%`, h = (tg) => `${sg(dB[tg].All.change.change)}%`;
                    return X(`In forest, fire doubles before conversion to pasture (${r('pasture', 'early')} to ${r('pasture', 'pre')}), then falls, but stays above the level of the earlier years (${r('pasture', 'post')}). Before agriculture it triples (${r('agriculture', 'early')} to ${r('agriculture', 'pre')}) and then returns to about the same level (${r('agriculture', 'post')}). The three bars have the same areas, so only conversions of 1995–2020 are included (those with at least five earlier years observed). For this reason, the decrease after conversion (${g('pasture')} and ${g('agriculture')}) differs from that of the 31 conversion years in Table S3 (${h('pasture')} and ${h('agriculture')}).`,
                        `Na Floresta, o fogo dobra antes da conversão para pastagem (${r('pasture', 'early')} para ${r('pasture', 'pre')}), depois cai, mas fica acima do nível dos anos anteriores (${r('pasture', 'post')}). Antes da agricultura, triplica (${r('agriculture', 'early')} para ${r('agriculture', 'pre')}) e depois volta a cerca do mesmo nível (${r('agriculture', 'post')}). As três barras têm as mesmas áreas, então só entram as conversões de 1995–2020 (as que têm pelo menos cinco anos anteriores observados). Por isso, a queda depois da conversão (${g('pasture')} e ${g('agriculture')}) é diferente da dos 31 anos de conversão da Tabela S3 (${h('pasture')} e ${h('agriculture')}).`); },
        render: () => ({ ...periodPanels(dB), sig: true }),
    });
}
// * significant: Holm-corrected p < 0.05 of the test tables (analysis/fig9_tableS4_tests.py)
// significant values in semi-bold with an asterisk; the others in regular weight, without a mark
const mark = (text, on) => (on ? `<b>${text}*</b>` : text);
// entry of the legend, the same in every figure with a test on the chart
const sigTraces = (what) => [{ type: 'scatter', mode: 'markers', x: [null], y: [null], name: `<b>*</b> Significant${typeof what === 'string' ? ` ${what}` : ''} (p < 0.05)`, legendrank: 2000, hoverinfo: 'skip', marker: { size: 1, color: 'rgba(0,0,0,0)' } }];

// Two panels with the same scale, (a) pasture and (b) agriculture; colors only for the periods (analysis/fig6_tableS3_before_after.py).
// Burned % per year in the earlier years, the five years before and the five years after, always in the same areas
function periodPanels(dB) {
    const rows = ['All', ...TYPES], names = ['All native vegetation', ...TYPES], x = rows.map((_, n) => n), ROW = [[0.575, 1], [0, 0.425]], EARLY = C.earlier;
    const series = (tg) => [
        ['Earlier years (t = −31 to −6)', EARLY, (d) => ({ y: d.three.early.rate, ...d.three.early })],
        ['5 years before (label: vs earlier years)', C.native, (d) => ({ y: d.three.pre.rate, ...d.three.pre, test: d.earlier.mean })],
        [`5 years after, ${tg} (label: vs 5 years before)`, C[tg], (d) => ({ y: d.three.post.rate, ...d.three.post, test: d.three.change })],
    ];
    const t = [], ends = [0], L = { height: 830, meta: { rows: ['^Earlier|^5 years before', '^5 years after', ''] }, hovermode: 'closest', barmode: 'group', bargap: 0.2, separators: '.,', margin: { l: 95, r: 15, t: 45, b: 130 }, annotations: [], shapes: [], legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.1 } };
    TARGETS.forEach((tg, i) => {
        const sx = i ? 2 : '', xa = 'x' + sx, ya = 'y' + sx, S = series(tg), wide = (1 - L.bargap) / S.length;
        S.forEach(([name, color, value], k) => {
            const Q = rows.map((ty) => value(dB[tg][ty], ty)), common = k < S.length - 1, u = (v) => fmt(v, 1);
            ends.push(...Q.flatMap((q) => [q.lo, q.hi]));
            t.push({ type: 'bar', name, legendgroup: name, showlegend: !common || !i, legendrank: common ? k + 1 : 10 + i, offsetgroup: `${k}`, xaxis: xa, yaxis: ya, x, y: Q.map((q) => q.y), marker: { color },
                error_y: { type: 'data', symmetric: false, array: Q.map((q) => q.hi - q.y), arrayminus: Q.map((q) => q.y - q.lo), color: '#333', thickness: 1.2, width: 3 },
                customdata: Q.map((q, n) => [names[n], u(q.y), u(q.lo), u(q.hi)]), hovertemplate: `%{customdata[0]}, ${name.replace(/ \(label.*/, '')}: <b>%{customdata[1]}%</b> [%{customdata[2]}, %{customdata[3]}]<extra></extra>` });
            Q.forEach((q, n) => { if (!q.test) return; const down = q.y < 0;
                L.annotations.push({ xref: xa, yref: ya, x: n + (k - (S.length - 1) / 2) * wide, y: down ? q.lo : q.hi, yanchor: down ? 'top' : 'bottom', yshift: down ? -3 : 3, xshift: (k === 2 || dB[tg][rows[n]].three.early.hi > q.hi) ? 9 : 0, showarrow: false, font: { size: 14, color: '#000' }, text: mark(`${sg(q.test.change)}%`, q.test.significant) }); });
        });
        L.shapes.push({ type: 'line', xref: xa, yref: ya + ' domain', x0: 0.56, x1: 0.56, y0: 0, y1: 1, line: { color: '#5c625e', width: 1, dash: 'dot' } });
        L['xaxis' + sx] = { domain: [0, 1], anchor: ya, range: [-0.55, x.length - 0.45], tickvals: x, ticktext: rows.map((ty) => (ty === 'All' ? 'All native<br>vegetation' : ty)), tickangle: 0, linecolor: '#333', ticks: '', zeroline: false };
        L['yaxis' + sx] = { domain: ROW[i], anchor: xa, linecolor: '#333', ticks: 'outside', zeroline: false, title: { text: '<b>Burned area (% of<br>converted area per year)</b>', standoff: 10 } };
        L.annotations.push({ xref: 'paper', yref: 'paper', x: 0.5, xanchor: 'center', y: ROW[i][1], yanchor: 'bottom', yshift: 8, showarrow: false, text: `<b>(${'ab'[i]}) Native vegetation to ${tg}</b>` });
    });
    const lo = Math.min(...ends), hi = Math.max(...ends), pad = (hi - lo) * 0.1;
    for (const a of ['yaxis', 'yaxis2']) Object.assign(L[a], { range: [0, hi + pad] });
    return { traces: t, lay: layout(L) };
}
// ================================================================ Figure 8
// Maps of the fire frequency change per hexagon, in three versions (analysis/fig8_maps.py)
function figure8() {
    card({
        id: 'fig8',
        versions: [
            { image: 'figures/figure-8-maps-classes.png', name: { en: 'Annual fire rate, softer colors', pt: 'Taxa anual, cores suaves' },
              note: { en: 'Percentage of the converted area that burns per year, as in Section 2.4. Classes of 0.25, from −1 to +1.', pt: 'Porcentagem da área convertida que queima por ano, como na Seção 2.4. Classes de 0,25, de −1 a +1.' } },
            { image: 'figures/figure-8-maps-rate.png', file: '_original_colors', name: { en: 'Annual fire rate, original colors', pt: 'Taxa anual, cores originais' },
              note: { en: 'Same values as in the proposed version, with the colors of the Colab map: from −1 to 0.5, so values above 0.5 have the darkest red.', pt: 'Mesmos valores da versão proposta, com as cores do mapa do Colab: de −1 a 0,5, então valores acima de 0,5 têm o vermelho mais escuro.' } },
            { image: 'figures/figure-8-maps-previous.png', file: '_previous_index', name: { en: 'Previous index', pt: 'Índice antigo' },
              note: { en: 'Mean number of years with fire, only among the pixels that burned, with the colors of the Colab map.', pt: 'Número médio de anos com fogo, só entre os pixels que queimaram, com as cores do mapa do Colab.' } },
        ],
    });
}

// ================================================================ Figure 9
// (a, b) monthly share of the burned area before and after conversion, (c, d) after minus before. Pasture on the left,
// agriculture on the right, one y scale per row. Means and 95% CI across the conversion years 1990-2020 (analysis/fig9_tableS4_tests.py).
function figure9(d) {
    const M = d.months, idx = M.map((_, i) => i + 1), BIG = 2; // value and asterisk only for changes of at least 2 p.p.
    const read = () => X('Above, compare the peaks: a shifted peak means that the fire season changed. Below, above zero = months with a larger share of the fire after conversion; below zero = smaller share.',
        'Em cima, compare os picos: um pico deslocado quer dizer que a estação do fogo mudou. Embaixo, acima de zero = meses com proporção maior do fogo depois da conversão; abaixo de zero = proporção menor.');
    card({
        id: 'fig9',
        read,
        render() {
            const cols = [[0, 0.455], [0.545, 1]], rows = [[0.57, 1], [0, 0.4]];
            const t = [], L = { height: 780, meta: { rows: SIG_LAST }, hovermode: 'x unified', barmode: 'group', bargap: 0.18, bargroupgap: 0, margin: { l: 90, r: 20, t: 50, b: 125 }, annotations: [], shapes: [], showlegend: true, legend: { orientation: 'h', x: 0.5, xanchor: 'center', y: -0.13 } };
            const span = (keys) => { const v = TARGETS.flatMap((tg) => keys.flatMap((k) => [...d[tg][k].lo, ...d[tg][k].hi])); return [Math.min(...v), Math.max(...v)]; };
            const top = span(['pre', 'post'])[1], [lo, hi] = span(['delta']), pad = (hi - lo) * 0.13, range = [[0, Math.max(40, top * 1.05)], [lo - pad, hi + pad]];
            TARGETS.forEach((tg, c) => rows.forEach((yd, r) => {
                const k = r * 2 + c + 1, sx = k > 1 ? k : '', xa = 'x' + sx, ya = 'y' + sx, Q = d[tg], unit = r ? ' p.p.' : '%', hf = r ? '+.1f' : '.1f';
                const add = (q, color, name, show) => t.push({ type: 'bar', x: idx, y: q.c, name, marker: { color }, xaxis: xa, yaxis: ya, showlegend: show, offsetgroup: name,
                    error_y: { type: 'data', symmetric: false, array: q.c.map((v, i) => q.hi[i] - v), arrayminus: q.c.map((v, i) => v - q.lo[i]), color: '#333', thickness: 1, width: 2 },
                    customdata: idx.map((_, i) => [q.lo[i], q.hi[i]]), hovertemplate: `${name}: %{y:${hf}}${unit} [%{customdata[0]:${hf}}, %{customdata[1]:${hf}}]<extra></extra>` });
                if (r) {
                    add(Q.delta, C[tg], 'After minus before', false);
                    L.shapes.push({ type: 'line', xref: xa + ' domain', yref: ya, x0: 0, x1: 1, y0: 0, y1: 0, line: { color: '#333', width: 1 }, layer: 'above' });
                    Q.delta.c.forEach((v, i) => { if (Math.abs(v) >= BIG) L.annotations.push({ xref: xa, yref: ya, x: i + 1, y: v > 0 ? Q.delta.hi[i] : Q.delta.lo[i], yanchor: v > 0 ? 'bottom' : 'top', yshift: v > 0 ? 1 : -1,
                        showarrow: false, font: { size: 13, color: '#000' }, text: mark(sg(v), TESTS.fig9[1].significant[c * 12 + i]) }); });
                } else {
                    add(Q.pre, C.native, 'Before conversion', !c);
                    add(Q.post, C[tg], `After conversion (${tg})`, true);
                }
                const axis = { showgrid: false, linecolor: '#333', ticks: 'outside', zeroline: false, tickfont: { size: 12 } };
                L['xaxis' + sx] = { ...axis, domain: cols[c], anchor: ya, range: [0.4, 12.6], tickvals: idx, ticktext: M, tickangle: 0, title: r ? axisTitle('Month') : '' };
                L['yaxis' + sx] = { ...axis, domain: yd, anchor: xa, range: range[r], dtick: r ? 5 : 10, title: c ? '' : axisTitle(r ? 'Change in monthly share<br>(percentage points)' : 'Monthly share of<br>burned area (%)') };
                L.annotations.push({ xref: 'paper', yref: 'paper', x: (cols[c][0] + cols[c][1]) / 2, xanchor: 'center', y: yd[1], yanchor: 'bottom', yshift: 10, showarrow: false, font: { size: 14, color: '#000' },
                    text: `<b>(${'abcd'[k - 1]}) ${r ? 'Change after conversion' : 'Native vegetation'} to ${tg}</b>` });
            }));
            return { traces: t, lay: layout(L), sig: 'change of at least 2 percentage points' };
        },
    });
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
    await loadStyle();
    const [f3, f4, f6, f7, f9, tests] = await Promise.all(['fig3-figS3-conversion', 'fig4-fig5-trajectories', 'fig6-before-after', 'fig7-frequency', 'fig9-seasonality', 'tests'].map(getJSON));
    TESTS = tests;
    figure3(f3);
    figure4(f4);
    figure5(f4);
    figure6(f6);
    figure7(f7);
    figure8();
    figure9(f9);
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
