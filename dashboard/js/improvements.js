// Fixed groups: the 31 conversion years with 5 years before and 5 after (analysis/n2l_fixed_groups_31.py).
// The test of the length of the period is Figure S2: the same chart of the Methods page (figureP in explore.js, loaded before this file).

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion/blob/main/';
const TX = {
    lead: { en: ['<b>Fixed groups.</b> To compare fire before and after conversion, the areas have to be the same on both sides. Only conversion years with every year of the period observed enter. With 5 years on each side they are 31, from 1990 to 2020, and hold 72% of the area converted to pasture and 84% of the area converted to agriculture.',
                 '<b>Why five years?</b> It is the shortest period that detects the increase before conversion and the decrease after it: <a href="#d-why">figure below</a>.'],
            pt: ['<b>Grupos fixos.</b> Para comparar o fogo antes e depois da conversão, as áreas precisam ser as mesmas nos dois lados. Só entram os anos de conversão com todos os anos do período observados. Com 5 anos de cada lado são 31, de 1990 a 2020, com 72% da área convertida em pastagem e 84% da convertida em agricultura.',
                 '<b>Por que cinco anos?</b> É o menor período que detecta o aumento antes da conversão e a queda depois dela: <a href="#d-why">figura abaixo</a>.'] },
    why: { en: 'Why 5 years before and after, and why 31 conversion years', pt: 'Por que 5 anos antes e depois, e por que 31 anos de conversão' },
    tests: { en: 'Results of the tests for 3 to 15 years', pt: 'Resultados dos testes de 3 a 15 anos' },
    results: { en: 'Result with 5 years', pt: 'Resultado com 5 anos' },
    result: { en: 'After conversion, burned area falls by 53% in pasture (A) and 77% in agriculture (B). These are the values of Figure 6A, B.', pt: 'Depois da conversão, a área queimada cai 53% na pastagem (A) e 77% na agricultura (B). São os valores da Figura 6A, B.' },
    caption: 'Percentage of the converted area that burned in each year relative to conversion to (A) pasture and (B) agriculture, for the 31 conversion years of 1990–2020. Black lines: means of the five years before and after conversion. Error bars: 95% confidence intervals. *: p < 0.05 (block bootstrap over conversion years, with Holm correction for multiple tests).',
};

const png = (id, caption, alt) => el('figure', { class: 'figure' }, el('a', { href: `figures/${id}.png`, target: '_blank' }, el('img', { src: `figures/${id}.png`, alt })),
    rich('p', caption, { class: 'caption', lang: 'en' }), el('figcaption', {}, el('a', { class: 'btn', href: `figures/${id}-800dpi.png`, download: '' }, L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }))));

// Diagram: one row per length of the period, with the years compared, the conversion years left and the result of the two tests
function ranges(P, W) {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), G = '#3d5a35', EARLY = '#a9bda3', POST = '#c98b2b', GREY = '#8f9692', RED = '#b3261e';
    const cw = 12.4, x = (t) => 92 + (t + 15) * cw, rh = 40, y0 = 58, COL = [548, 660, 762, 850], o = [];
    const txt = (a, b, t, q = '') => o.push(`<text x="${a}" y="${b}" ${q}>${t}</text>`), mid = 'text-anchor="middle"', bold = `${mid} font-weight="600"`;
    const heads = tr([['Conversion', 'years in group'], ['Area included', 'past. / agric.'], ['Increase', 'before?'], ['Decrease', 'after?']], [['Anos de conv.', 'no grupo'], ['Área incluída', 'past. / agric.'], ['Aumento', 'antes?'], ['Queda', 'depois?']]);
    heads.forEach((h, i) => h.forEach((v, k) => txt(COL[i], 20 + 16 * k, v, bold)));
    txt(x(-7.5) + cw / 2, 36, tr('before conversion', 'antes da conversão'), bold); txt(x(8) + cw / 2, 36, tr('after conversion', 'depois da conversão'), bold);
    [3, 5, 7, 10, 15].forEach((n, r) => {
        const y = y0 + r * rh, w = W.windows.filter((q) => q.window === n), up = P.rows.filter((q) => q.years === n && q.type === 'All native vegetation'), pick = n === 5, late = n > 3 ? 3 : 2;
        if (pick) o.push(`<rect x="4" y="${y - 7}" width="892" height="${rh - 3}" rx="6" fill="#e6ece4"/>`);
        txt(80, y + 16, tr(`${n} years`, `${n} anos`), `text-anchor="end" font-weight="${pick ? 700 : 500}"`);
        for (let t = -n; t <= n; t++) o.push(`<rect x="${x(t) + 0.7}" y="${y}" width="${cw - 1.4}" height="22" fill="${t === 0 ? GREY : t > 0 ? POST : t >= -late ? G : EARLY}"/>`);
        const f = pick ? 700 : 500, at = (tg) => w.find((q) => q.target === tg);
        txt(COL[0], y + 16, `${w[0].n} (${w[0].first}–${w[0].last})`, `${mid} font-weight="${f}"`);
        txt(COL[1], y + 16, `${at('Pasture').share.toFixed(0)}% / ${at('Agriculture').share.toFixed(0)}%`, `${mid} font-weight="${f}"`);
        [up.every((q) => q.rise.significant && q.rise.change > 0), w.every((q) => +q.change.replace(/−/g, '-').split(', ')[1].replace(']', '') < 0)].forEach((ok, k) =>
            txt(COL[2 + k], y + 16, ok ? tr('✓ yes', '✓ sim') : tr('✗ no', '✗ não'), `${mid} font-weight="700" fill="${ok ? G : RED}"`));
    });
    const ya = y0 + 5 * rh + 6;
    for (const t of [-15, -10, -5, 0, 5, 10, 15]) txt(x(t) + cw / 2, ya, `${t}`.replace('-', '−'), mid);
    txt(x(0) + cw / 2, ya + 20, tr('Years relative to conversion', 'Anos relativos à conversão'), bold);
    const items = [[EARLY, tr('earlier years', 'anos anteriores')], [G, tr('last 3 years before', '3 últimos anos antes')], [GREY, tr('conversion year', 'ano da conversão')], [POST, tr('years after', 'anos depois')]];
    items.forEach(([c, l], i) => { o.push(`<rect x="${92 + i * 185}" y="${ya + 38}" width="13" height="13" fill="${c}"/>`); txt(111 + i * 185, ya + 49, l); });
    return [o.join(''), ya + 58];
}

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
    const yt = yl + 50, cx = (t) => 330 + (t + 5) * 46;
    txt(4, yt, tr('(C) Conversion years behind each year relative to conversion', '(C) Anos de conversão em cada ano relativo à conversão'), 'font-size="15.5" font-weight="700"');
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
    return [o.join(''), H];
}

// One figure: (A) length of the period, (B) conversion years that fit it, (C) the same conversion years in every relative year
function diagram(P, W) {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), [a, ha] = ranges(P, W), [b, hb] = scheme(), top = 40, gap = 36;
    const head = (y, t) => `<text x="4" y="${y}" font-size="15.5" font-weight="700">${t}</text>`;
    const yb = top + ha + gap, H = yb + top + hb;
    const box = rich('div', `<svg viewBox="0 0 900 ${H}" role="img" style="width:100%;min-width:760px;height:auto;font:13.5px Montserrat,'Segoe UI',sans-serif" fill="#1f2321"><title>${tr('Why 5 years before and after conversion, and why 31 conversion years', 'Por que 5 anos antes e depois da conversão, e por que 31 anos de conversão')}</title>
        ${head(18, tr('(A) Why 5 years before and 5 after: comparison of periods of 3 to 15 years', '(A) Por que 5 anos antes e 5 depois: comparação de períodos de 3 a 15 anos'))}<g transform="translate(0 ${top})">${a}</g>
        <line x1="4" x2="896" y1="${yb - gap / 2 - 4}" y2="${yb - gap / 2 - 4}" stroke="#d5dad6"/>
        ${head(yb + 18, tr('(B) Why 31 conversion years: those with 5 years before and 5 after inside the record', '(B) Por que 31 anos de conversão: os que têm 5 anos antes e 5 depois dentro do registro'))}<g transform="translate(0 ${yb + top})">${b}</g></svg>`);
    box.style.overflowX = 'auto';
    return box;
}

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const list = el('ol');
        const add = (id, title, ...kids) => {
            root.append(el('section', { class: 'section', id }, el('h2', {}, title), ...kids));
            list.append(el('li', {}, el('a', { href: '#' + id }, title)));
        };
        root.append(el('section', { class: 'section lead' }, ...L(TX.lead).map((p) => rich('p', p))));
        const get = async (f) => { const r = await fetch(`data/${f}.json`, { cache: 'no-store' }); if (!r.ok) throw new Error(`${f}.json: ${r.status}`); return r.json(); };
        const [P, W] = await Promise.all([get('period-length'), get('window-choice')]);
        add('d-why', L(TX.why),
            el('p', {}, L({ en: 'The number of years on each side defines which conversion years can be compared, because the fire record goes from 1985 to 2025. Long periods leave out many conversion years, and three years are too few to detect the increase before conversion. With 5 years, both changes are detected and 31 conversion years remain, from 1990 to 2020.', pt: 'O número de anos de cada lado define quais anos de conversão podem ser comparados, porque o registro de fogo vai de 1985 a 2025. Períodos longos deixam de fora muitos anos de conversão, e três anos são poucos para detectar o aumento antes da conversão. Com 5 anos, as duas mudanças são detectadas e ficam 31 anos de conversão, de 1990 a 2020.' })), diagram(P, W),
            rich('p', L({ en: '<b>(A)</b> Increase before: last three years before conversion compared with the earlier years of the period (with 3 years, the last two with the first), corrected for the calendar year; only conversions up to 2012 enter this test. Decrease after: years after compared with years before. “Yes”: significant in pasture and in agriculture.', pt: '<b>(A)</b> Aumento antes: três últimos anos antes da conversão em comparação com os anos anteriores do período (com 3 anos, os dois últimos com o primeiro), com correção pelo ano do calendário; só conversões até 2012 entram nesse teste. Queda depois: anos depois em comparação com anos antes. “Sim”: significativo na pastagem e na agricultura.' }), { class: 'source' }),
            rich('p', L({ en: '<b>(B)</b> Each row is one conversion year. Areas converted in 2000 are observed from 1995 to 2005. Areas converted in 1987 would need fire data from 1982, which do not exist, so they are left out.', pt: '<b>(B)</b> Cada linha é um ano de conversão. As áreas convertidas em 2000 são observadas de 1995 a 2005. As convertidas em 1987 precisariam de dados de fogo desde 1982, que não existem, por isso ficam de fora.' }), { class: 'source' }),
            rich('p', L({ en: '<b>(C)</b> With all conversions, a change between two years could come from the set of areas and not from fire. With fixed groups, the 31 conversion years are the same in every column.', pt: '<b>(C)</b> Com todas as conversões, uma mudança entre dois anos pode vir do conjunto de áreas, e não do fogo. Com grupos fixos, os 31 anos de conversão são os mesmos em todas as colunas.' }), { class: 'source' }));
        add('d-tests', L(TX.tests), el('div', { id: 'cards-figP', class: 'inline-cards' }));
        add('d-figure', L(TX.results), el('p', {}, L(TX.result)), png('fS-fixed-groups-31', TX.caption, 'Fire five years before and after conversion'),
            el('p', { class: 'source' }, 'Script: ', el('a', { href: `${REPO_I}analysis/n2l_fixed_groups_31.py` }, 'analysis/n2l_fixed_groups_31.py')));
        await document.fonts.ready;
        figureP(P, W);
        document.getElementById('toc').append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // the sections did not exist when the page opened
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});
