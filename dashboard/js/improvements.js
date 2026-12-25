// Fixed groups: the 31 conversion years with 5 years before and 5 after (analysis/n2l_fixed_groups_31.py).
// The test of the length of the period is Figure S2, in the Results page.

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion/blob/main/';
const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
};
const rich = (tag, markup, attrs = {}) => { const n = el(tag, attrs); n.innerHTML = markup; return n; };

const TX = {
    lead: { en: ['<b>Fixed groups.</b> To compare fire before and after conversion, the areas have to be the same on both sides. Only conversion years with every year of the period observed enter. With 5 years on each side they are 31, from 1990 to 2020, and hold 72% of the area converted to pasture and 84% of the area converted to agriculture.',
                 '<b>Why five years?</b> It is the shortest period that detects the increase before conversion and the decrease after it: <a href="index.html#fig-S2">Figure S2, in Results</a>.'],
            pt: ['<b>Grupos fixos.</b> Para comparar o fogo antes e depois da conversão, as áreas precisam ser as mesmas nos dois lados. Só entram os anos de conversão com todos os anos do período observados. Com 5 anos de cada lado são 31, de 1990 a 2020, com 72% da área convertida em pastagem e 84% da convertida em agricultura.',
                 '<b>Por que cinco anos?</b> É o menor período que detecta o aumento antes da conversão e a queda depois dela: <a href="index.html#fig-S2">Figura S2, nos Resultados</a>.'] },
    scheme: { en: 'Which conversion years are compared', pt: 'Quais anos de conversão são comparados' },
    results: { en: 'Result with 5 years', pt: 'Resultado com 5 anos' },
    result: { en: 'After conversion, burned area falls by 53% in pasture (A) and 77% in agriculture (B). These are the values of Figure 6A, B.', pt: 'Depois da conversão, a área queimada cai 53% na pastagem (A) e 77% na agricultura (B). São os valores da Figura 6A, B.' },
    caption: 'Percentage of the converted area that burned in each year relative to conversion to (A) pasture and (B) agriculture, for the 31 conversion years of 1990–2020. Black lines: means of the five years before and after conversion. Error bars: 95% confidence intervals. *: p < 0.05 (block bootstrap over conversion years, with Holm correction for multiple tests).',
};

const png = (id, caption, alt) => el('figure', { class: 'figure' }, el('a', { href: `figures/${id}.png`, target: '_blank' }, el('img', { src: `figures/${id}.png`, alt })),
    rich('p', caption, { class: 'caption', lang: 'en' }), el('figcaption', {}, el('a', { class: 'btn', href: `figures/${id}-800dpi.png`, download: '' }, L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }))));

// Diagram: one row per conversion year, one cell per calendar year from t = -5 to +5
function scheme() {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), G = '#3d5a35', POST = '#c98b2b', GREY = '#8f9692';
    const W = 900, x0 = 86, cw = 12.9, rh = 9.4, y0 = 62, xOf = (y) => x0 + (y - 1981) * cw, yOf = (g) => y0 + (g - 1986) * rh;
    const o = [], txt = (x, y, t, a = '') => o.push(`<text x="${x}" y="${y}" ${a}>${t}</text>`);
    o.push(`<rect x="${xOf(1985)}" y="${y0 - 6}" width="${41 * cw}" height="${40 * rh + 10}" fill="#f1f5f1"/>`);
    txt(xOf(2005.5), 18, tr('Fire record: 1985 to 2025', 'Registro de fogo: 1985 a 2025'), 'text-anchor="middle" font-weight="700"');
    for (let y = 1985; y <= 2025; y += 5) { txt(xOf(y) + cw / 2, 40, y, 'text-anchor="middle"'); o.push(`<line x1="${xOf(y) + cw / 2}" x2="${xOf(y) + cw / 2}" y1="45" y2="${y0 - 6}" stroke="#8f9692"/>`); }
    for (let g = 1986; g <= 2025; g++) {
        const ok = g >= 1990 && g <= 2020;
        for (let t = -5; t <= 5; t++) {
            const y = g + t, seen = y >= 1985 && y <= 2025, c = t < 0 ? G : t > 0 ? POST : GREY;
            o.push(`<rect x="${(xOf(y) + 0.7).toFixed(1)}" y="${yOf(g).toFixed(1)}" width="${cw - 1.4}" height="${rh - 1.6}" ${seen ? `fill="${c}" opacity="${ok ? 1 : 0.28}"` : 'fill="#fff" stroke="#b3261e" stroke-dasharray="2 1.5"'}/>`);
        }
        if (g % 5 === 0 || g === 1986) txt(x0 - 8, yOf(g) + rh - 1.6, g, `text-anchor="end"${ok ? ' font-weight="700"' : ''}`);
    }
    o.push(`<text transform="translate(20 ${yOf(2005)}) rotate(-90)" text-anchor="middle" font-weight="700">${tr('Conversion year', 'Ano da conversão')}</text>`);
    const xb = xOf(2031) + 12;
    for (const [a, b, col, l] of [[1986, 1989, '#b3261e', tr(['Out: 4 years', 'years before', 'are missing'], ['Fora: 4 anos', 'faltam anos', 'antes'])],
        [1990, 2020, '#1f2321', tr(['In: 31 years', '5 before and', '5 after, all', 'observed'], ['Entram: 31 anos', '5 antes e', '5 depois, todos', 'observados'])],
        [2021, 2025, '#b3261e', tr(['Out: 5 years', 'years after', 'are missing'], ['Fora: 5 anos', 'faltam anos', 'depois'])]]) {
        const ya = yOf(a), yb = yOf(b) + rh - 2, m = (ya + yb) / 2;
        o.push(`<path d="M${xb} ${ya}h6V${yb}h-6" fill="none" stroke="${col}" stroke-width="1.5"/>`);
        l.forEach((q, i) => txt(xb + 13, m + 5 + (i - (l.length - 1) / 2) * 15, q, `fill="${col}"${i ? '' : ' font-weight="700"'}`));
    }
    const yl = yOf(2026) + 26;
    [[G, tr('5 years before', '5 anos antes')], [GREY, tr('conversion year', 'ano da conversão')], [POST, tr('5 years after', '5 anos depois')], [null, tr('outside the record', 'fora do registro')]].forEach(([c, l], i) => {
        const x = x0 + 20 + i * 165;
        o.push(`<rect x="${x}" y="${yl - 11}" width="14" height="12" ${c ? `fill="${c}"` : 'fill="#fff" stroke="#b3261e" stroke-dasharray="2 1.5"'}/>`);
        txt(x + 20, yl, l);
    });
    // second part: conversion years behind each relative year
    const yt = yl + 40, cx = (t) => 330 + (t + 5) * 46;
    txt(20, yt, tr('Conversion years behind each year relative to conversion', 'Anos de conversão em cada ano relativo à conversão'), 'font-weight="700"');
    for (let t = -5; t <= 5; t++) txt(cx(t) + 21, yt + 24, t === 0 ? 't = 0' : t > 0 ? `+${t}` : `−${-t}`, 'text-anchor="middle"');
    [[tr('All conversions', 'Todas as conversões'), tr('the set changes', 'o conjunto muda'), (t) => 40 - (t < 0 ? -t - 1 : t), 0.45],
        [tr('Fixed groups', 'Grupos fixos'), tr('always the same 31', 'sempre os mesmos 31'), () => 31, 1]].forEach(([l, sub, f, op], r) => {
        const y = yt + 34 + r * 46;
        txt(300, y + 16, l, 'text-anchor="end" font-weight="700"'); txt(300, y + 32, sub, 'text-anchor="end" fill="#5c625e"');
        for (let t = -5; t <= 5; t++) {
            o.push(`<rect x="${cx(t)}" y="${y}" width="42" height="36" rx="3" fill="${t < 0 ? G : t > 0 ? POST : GREY}" opacity="${op}"/>`);
            txt(cx(t) + 21, y + 23, f(t), `text-anchor="middle" font-weight="700" fill="${op === 1 ? '#fff' : '#1f2321'}"`);
        }
    });
    const H = yt + 34 + 2 * 46 + 6;
    const box = rich('div', `<svg viewBox="0 0 ${W} ${H}" role="img" style="width:100%;min-width:720px;height:auto;font:13px Montserrat,'Segoe UI',sans-serif" fill="#1f2321"><title>${tr('Conversion years with 5 years before and 5 years after inside the fire record', 'Anos de conversão com 5 anos antes e 5 depois dentro do registro de fogo')}</title>${o.join('')}</svg>`);
    box.style.overflowX = 'auto';
    return box;
}

document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('content');
    try {
        const list = el('ol');
        const add = (id, title, ...kids) => {
            root.append(el('section', { class: 'section', id }, el('h2', {}, title), ...kids));
            list.append(el('li', {}, el('a', { href: '#' + id }, title)));
        };
        root.append(el('section', { class: 'section lead' }, ...L(TX.lead).map((p) => rich('p', p))));
        add('d-scheme', L(TX.scheme),
            el('p', {}, L({ en: 'Each row is one conversion year. Example: areas converted in 2000 are observed from 1995 to 2005. Areas converted in 1987 would need fire data from 1982, which do not exist, so they are left out.', pt: 'Cada linha é um ano de conversão. Exemplo: as áreas convertidas em 2000 são observadas de 1995 a 2005. As convertidas em 1987 precisariam de dados de fogo desde 1982, que não existem, por isso ficam de fora.' })), scheme(),
            el('p', { class: 'source' }, L({ en: 'With all conversions, a change between two years could come from the set of areas and not from fire. With fixed groups, the 31 conversion years are the same in every column, so only fire can change.', pt: 'Com todas as conversões, uma mudança entre dois anos pode vir do conjunto de áreas, e não do fogo. Com grupos fixos, os 31 anos de conversão são os mesmos em todas as colunas, então só o fogo pode mudar.' })));
        add('d-figure', L(TX.results), el('p', {}, L(TX.result)), png('fS-fixed-groups-31', TX.caption, 'Fire five years before and after conversion'),
            el('p', { class: 'source' }, 'Script: ', el('a', { href: `${REPO_I}analysis/n2l_fixed_groups_31.py` }, 'analysis/n2l_fixed_groups_31.py')));
        document.getElementById('toc').append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // the sections did not exist when the page opened
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});
