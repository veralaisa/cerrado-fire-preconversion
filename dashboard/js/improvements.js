// Fixed groups, two options:
//   31  every conversion year with 5 years before and 5 after (1990-2020), analysis/n2l_fixed_groups_31.py
//   20  conversions of 1995-2014 against the year-corrected baseline, analysis/n2d_balanced.py

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion/blob/main/';
const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
};
const rich = (tag, markup, attrs = {}) => { const n = el(tag, attrs); n.innerHTML = markup; return n; };

const TX = {
    lead: { en: ['<b>Question.</b> Each year relative to conversion rests on a different set of conversion years: areas converted in 1986 have no t = −5, and areas converted in 2025 have no t = +5. Could this alone create the change seen around conversion?',
                 '<b>Test.</b> Repeat Figure 6 with the same 20 conversion years (1995–2014) at every point from t = −10 to +5. They hold 45% of the area converted to pasture and 58% of the area converted to agriculture.',
                 '<b>Answer.</b> No. The result is the same: a small rise just before conversion and a large drop from the conversion year on.'],
            pt: ['<b>Pergunta.</b> Cada ano relativo à conversão se apoia em um conjunto diferente de anos de conversão: a área convertida em 1986 não tem t = −5, e a convertida em 2025 não tem t = +5. Só isso poderia criar a mudança vista em torno da conversão?',
                 '<b>Teste.</b> Repetir a Figura 6 com os mesmos 20 anos de conversão (1995–2014) em todos os pontos, de t = −10 a +5. Eles têm 45% da área convertida em pastagem e 58% da convertida em agricultura.',
                 '<b>Resposta.</b> Não. O resultado é o mesmo: um pequeno aumento logo antes da conversão e uma queda grande a partir do ano da conversão.'] },
    figure: { en: 'Fixed groups and all conversions', pt: 'Grupos fixos e todas as conversões' },
    caption: '<b>Figure S5.</b> Change in burned area from the baseline when the same 20 conversion years (1995–2014) are used at every relative year (bars, with 95% confidence intervals), compared with all conversions of 1991–2025 (circles), for native vegetation converted to (A) pasture and (B) agriculture.',
    numbers: { en: 'Numbers', pt: 'Números' },
    numbersIntro: { en: 'Change from the baseline (%), with the 95% confidence interval. For all native vegetation the two columns nearly coincide. By type, the direction of the change before conversion is the same; the values differ most in Forest.',
                    pt: 'Mudança em relação à linha de base (%), com intervalo de confiança de 95%. Para toda a vegetação nativa, as duas colunas quase coincidem. Por fitofisionomia, a direção da mudança antes da conversão é a mesma; os valores diferem mais na Floresta.' },
    use: { en: 'Use in the paper', pt: 'Uso no artigo' },
    useText: { en: ['Suggestion: one supplementary figure (S5) and one sentence in the Results. It answers a reviewer’s question about the method and adds no new finding, so it does not belong in the main text.'],
               pt: ['Sugestão: uma figura no material suplementar (S5) e uma frase nos Resultados. Ela responde a uma dúvida de método que um revisor pode ter e não traz um resultado novo, por isso não cabe no texto principal.'] },
    sentence: 'Results were similar when the same conversion years (1995–2014) were used at every relative year: in the five years before conversion, burned area was 7% above the baseline for pasture (95% CI 3 to 11%) and 13% above it for agriculture (8 to 19%); in the five years after conversion, it was 46% (43 to 49%) and 79% (76 to 82%) below the baseline, respectively (Figure S5).',
    note: { en: 'The earlier version of this page counted only the fire nearest to conversion. That counting concentrates fire close to conversion, and fixing the groups did not correct it, so the large increases shown before were removed.',
            pt: 'A versão anterior desta página contava só o fogo mais próximo da conversão. Essa contagem concentra o fogo perto da conversão, e fixar os grupos não corrigia isso; por isso os aumentos grandes que apareciam aqui foram retirados.' },
};
const NAMES = { 'All native vegetation': 'Toda a vegetação nativa', Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas', Pasture: 'Pastagem', Agriculture: 'Agricultura' };
const name = (v) => (LANG === 'pt' && NAMES[v]) || v;


// Option with every conversion year that has 5 years before and 5 after
const T31 = {
    lead: { en: ['<b>Question.</b> Does the result change when every year is compared using exactly the same areas?',
                 '<b>How.</b> We keep only the conversion years with the 5 years before and the 5 years after inside the fire record (1985–2025). They are 31, from 1990 to 2020, and hold 72% of the area converted to pasture and 84% of the area converted to agriculture.'],
            pt: ['<b>Pergunta.</b> O resultado muda quando todos os anos são comparados com exatamente as mesmas áreas?',
                 '<b>Como.</b> Ficam só os anos de conversão que têm os 5 anos antes e os 5 anos depois dentro do registro de fogo (1985–2025). São 31, de 1990 a 2020, com 72% da área convertida em pastagem e 84% da convertida em agricultura.'] },
    scheme: { en: 'Which conversion years are compared', pt: 'Quais anos de conversão são comparados' },
    results: { en: 'Results', pt: 'Resultados' },
    points: { en: ['<b>Forest burns more in the 3 years before conversion:</b> +88% [+51, +131] before pasture (in 28 of the 31 conversion years) and +227% [+134, +363] before agriculture (30 of 31), compared with 5 and 4 years before.',
                   '<b>After conversion, fire falls</b> by 53% in pasture and 77% in agriculture, in all the 31 conversion years.'],
              pt: ['<b>A Floresta queima mais nos 3 anos antes da conversão:</b> +88% [+51, +131] antes da pastagem (em 28 dos 31 anos de conversão) e +227% [+134, +363] antes da agricultura (30 de 31), em comparação com 5 e 4 anos antes.',
                   '<b>Depois da conversão, o fogo cai</b> 53% na pastagem e 77% na agricultura, em todos os 31 anos de conversão.'] },
    caption: '<b>Figure S5.</b> Fire in the five years before and after conversion, for the same 31 conversion years (1990–2020) at every relative year. (A–D) Percentage of the converted area burned in each year, for all native vegetation and for Forest; black lines: mean of the five years; error bars: 95% confidence intervals; values: change after conversion compared with before. (E, F) Mean of the five years before (green) and after (colored) for each conversion year. Values are not corrected for the calendar year.',
    numbersIntro: { en: 'Burned % per year, and changes with the 95% confidence interval (ns: the interval includes zero). In parentheses: in how many of the 31 conversion years the change has this direction.',
                    pt: '% queimada por ano e mudanças com intervalo de confiança de 95% (ns: o intervalo inclui o zero). Entre parênteses: em quantos dos 31 anos de conversão a mudança tem essa direção.' },
};

// Why fixed groups, and why five years (analysis/n2m_windows.py)
const WHY = {
    title: { en: 'Why fixed groups, and why five years', pt: 'Por que grupos fixos e por que 5 anos' },
    groups: { en: '<b>Why fixed groups.</b> To compare fire before and after conversion, the areas have to be the same on both sides. Areas converted in 1987 have only 2 observed years before conversion, and areas converted in 2023 have only 2 after it. If they entered, part of the difference between before and after would come from comparing different areas. With fixed groups, only conversion years with every year observed enter.',
              pt: '<b>Por que grupos fixos.</b> Para comparar o fogo antes e depois da conversão, as áreas precisam ser as mesmas nos dois lados. As áreas convertidas em 1987 têm só 2 anos observados antes da conversão, e as convertidas em 2023 têm só 2 depois. Se elas entrassem, parte da diferença entre antes e depois viria de comparar áreas diferentes. Com grupos fixos, só entram os anos de conversão com todos os anos observados.' },
    years: { en: '<b>Why five years.</b> The length of the window is a choice between two needs: cover the whole increase in fire before conversion, and keep as many conversion years as possible. Two tests support five years.',
             pt: '<b>Por que 5 anos.</b> O tamanho da janela equilibra duas necessidades: cobrir todo o aumento do fogo antes da conversão e manter o maior número possível de anos de conversão. Dois testes apoiam os 5 anos.' },
    t1: { en: 'Test 1. When does the increase begin?', pt: 'Teste 1. Quando o aumento começa?' },
    t1p: { en: 'Each year before conversion was compared with the past of the same areas, 11 years or more before conversion, corrected for the calendar year. In Forest to pasture and Savanna to agriculture, the increase appears only from 3 years before, so five years cover it and leave two years (5 and 4 before) without an increase. In Forest to agriculture, fire was already above the past 10 to 6 years before: there, five years do not cover the whole increase.',
           pt: 'Cada ano antes da conversão foi comparado com o passado das mesmas áreas, 11 anos ou mais antes da conversão, corrigido pelo ano do calendário. Na Floresta para pastagem e na Savana para agricultura, o aumento só aparece a partir de 3 anos antes: 5 anos cobrem esse aumento e ainda deixam dois anos (5 e 4 antes) sem aumento. Na Floresta para agricultura, o fogo já estava acima do passado de 10 a 6 anos antes: ali, 5 anos não cobrem todo o aumento.' },
    t1n: { en: 'Change (%) [95% CI]. Bold: increase whose interval does not include zero. Conversions from 1996 on. All vegetation types: Table S8, in Methodology.', pt: 'Mudança (%) [IC 95%]. Negrito: aumento cujo intervalo não inclui o zero. Conversões a partir de 1996. Todas as fitofisionomias: Tabela S8, na Metodologia.' },
    t2: { en: 'Test 2. Does the length of the window change the result?', pt: 'Teste 2. O tamanho da janela muda o resultado?' },
    t2p: { en: 'The drop after conversion was calculated with fixed groups of 3, 5, 7, 10 and 15 years. The last column tests each window against five years, in the same conversion years. In agriculture, no window differs from five years. In pasture, longer windows give a larger drop, but only 15 years differs significantly (8.9 points). Five years therefore do not exaggerate the drop, and they keep 31 conversion years; with 15 years only 11 remain.',
           pt: 'A queda depois da conversão foi calculada com grupos fixos de 3, 5, 7, 10 e 15 anos. A última coluna testa cada janela contra a de 5 anos, nos mesmos anos de conversão. Na agricultura, nenhuma janela difere da de 5 anos. Na pastagem, janelas maiores dão uma queda maior, mas só a de 15 anos difere de forma significativa (8,9 pontos). Ou seja, 5 anos não exageram a queda e mantêm 31 anos de conversão; com 15 anos sobram só 11.' },
    t2n: { en: 'Not corrected for the calendar year. *: p < 0.05, corrected for multiple tests (Holm).', pt: 'Sem correção pelo ano do calendário. *: p < 0,05, corrigido para vários testes (Holm).' },
    end: { en: '<b>Conclusion.</b> No test proves that five is the only valid number. Five years are the choice that best meets the two needs, and the main result, a large drop after conversion, appears with every window.',
           pt: '<b>Conclusão.</b> Nenhum teste prova que 5 é o único número válido. A janela de 5 anos é a que melhor atende às duas necessidades, e o resultado principal, uma queda grande depois da conversão, aparece com todas as janelas.' },
};
function why(W) {
    const dec = (v) => (LANG === 'pt' ? v.replace(/(\d)\.(\d)/g, '$1,$2') : v), tr = (en, pt) => (LANG === 'pt' ? pt : en);
    const table = (head, rows) => el('div', { class: 'table-container' }, el('table', { class: 'data-table' }, el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))),
        el('tbody', {}, ...rows.map(([on, ...r]) => el('tr', on ? { class: 'highlight' } : {}, ...r.map((c) => el('td', {}, c)))))));
    const keep = W.onset.filter((r) => r.type.startsWith('All') || r.type === 'Forest' || r.type === 'Savanna');
    const years = (n) => tr(`${n} before`, `${n} antes`);
    return [rich('p', L(WHY.groups)), rich('p', L(WHY.years)),
        el('h3', { class: 'item-title' }, L(WHY.t1)), el('p', {}, L(WHY.t1p)),
        table([tr('Native vegetation', 'Vegetação nativa'), tr('Converted to', 'Convertida em'), tr('10 to 6 before', '10 a 6 antes'), ...[5, 4, 3, 2, 1].map(years)],
            keep.map((r) => [false, name(r.type), name(r.target), ...r.cells.map((c) => (c.up ? el('b', {}, c.text) : c.text))])),
        el('p', { class: 'source' }, L(WHY.t1n)),
        el('h3', { class: 'item-title' }, L(WHY.t2)), el('p', {}, L(WHY.t2p)),
        table([tr('Window', 'Janela'), tr('Converted to', 'Convertida em'), tr('Conversion years in the group', 'Anos de conversão no grupo'), tr('Converted area included (%)', 'Área convertida incluída (%)'), tr('After vs before (%) [95% CI]', 'Depois × antes (%) [IC 95%]'), tr('Difference from 5 years (points) [95% CI]', 'Diferença para 5 anos (pontos) [IC 95%]')],
            W.windows.map((r) => [r.window === 5, tr(`${r.window} years`, `${r.window} anos`), name(r.target), `${r.n} (${r.first}–${r.last})`, r.share.toFixed(0), r.change, dec(r.diff) + (r.significant ? '*' : '')])),
        el('p', { class: 'source' }, L(WHY.t2n)), rich('p', L(WHY.end)),
        el('p', { class: 'source' }, 'Script: ', el('a', { href: REPO_I + 'analysis/n2m_windows.py' }, 'analysis/n2m_windows.py'))];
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

function option31(add, D, W) {
    add('d-why', L(WHY.title), ...why(W));
    add('d-scheme', L(T31.scheme),
        el('p', {}, L({ en: 'Each row is one conversion year. Example: areas converted in 2000 are observed from 1995 to 2005. Areas converted in 1987 would need fire data from 1982, which do not exist, so they are left out.', pt: 'Cada linha é um ano de conversão. Exemplo: as áreas convertidas em 2000 são observadas de 1995 a 2005. As convertidas em 1987 precisariam de dados de fogo desde 1982, que não existem, por isso ficam de fora.' })), scheme(),
        el('p', { class: 'source' }, L({ en: 'With all conversions, a change between two years could come from the set of areas and not from fire. With fixed groups, the 31 conversion years are the same in every column, so only fire can change.', pt: 'Com todas as conversões, uma mudança entre dois anos pode vir do conjunto de áreas, e não do fogo. Com grupos fixos, os 31 anos de conversão são os mesmos em todas as colunas, então só o fogo pode mudar.' })));
    add('d-figure', L(T31.results), el('ul', { class: 'spaced' }, ...L(T31.points).map((p) => rich('li', p))),
        el('figure', { class: 'figure' }, el('a', { href: 'figures/fS-fixed-groups-31.png', target: '_blank' }, el('img', { src: 'figures/fS-fixed-groups-31.png', alt: 'Figure S5' })),
            rich('p', T31.caption, { class: 'caption', lang: 'en' }),
            el('figcaption', {}, el('a', { class: 'btn', href: 'figures/fS-fixed-groups-31-800dpi.png', download: '' }, L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' })))));
    const dec = (v) => (LANG === 'pt' ? v.replace('.', ',') : v);
    const head = [L({ en: 'Native vegetation', pt: 'Vegetação nativa' }), L({ en: 'Converted to', pt: 'Convertida em' }), L({ en: '5 years before (%/year)', pt: '5 anos antes (%/ano)' }), L({ en: '5 years after (%/year)', pt: '5 anos depois (%/ano)' }),
        L({ en: 'Rise before: last 3 years vs 5 and 4 before, %', pt: 'Aumento antes: últimos 3 anos × 5 e 4 antes, %' }), L({ en: 'After vs before, %', pt: 'Depois × antes, %' })];
    add('d-numbers', L(TX.numbers), el('p', {}, L(T31.numbersIntro)), el('div', { class: 'table-container' }, el('table', { class: 'data-table' }, el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))),
        el('tbody', {}, ...D.table.map((d) => el('tr', d['Native vegetation type'].startsWith('All') ? { class: 'highlight' } : {},
            ...[name(d['Native vegetation type']), name(d['Converted to']), dec(d.pre), dec(d.post), `${d.rise} (${d.rise.startsWith('−') ? 31 - d.n_rise : d.n_rise}/31)`, `${d.change} (${d.n_fall}/31)`].map((v) => el('td', {}, v))))))),
        el('p', { class: 'source' }, 'Script: ', el('a', { href: REPO_I + 'analysis/n2l_fixed_groups_31.py' }, 'analysis/n2l_fixed_groups_31.py')));
}

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const get = async (f) => { const r = await fetch(`data/${f}.json`, { cache: 'no-store' }); if (!r.ok) throw new Error(`${f}.json: ${r.status}`); return r.json(); };
        const [D, D31, W] = await Promise.all([get('fixed-groups'), get('fixed-groups-31'), get('window-choice')]);
        const pick = el('select', {}, el('option', { value: '31' }, L({ en: '1990–2020 (31 years): every one with 5 years before and 5 after', pt: '1990–2020 (31 anos): todos com 5 anos antes e 5 depois' })),
            el('option', { value: '20' }, L({ en: '1995–2014 (20 years): change from the baseline', pt: '1995–2014 (20 anos): mudança em relação à linha de base' })));
        const body = el('div'), toc = document.getElementById('toc');
        root.append(el('section', { class: 'section' }, el('div', { class: 'controls', style: 'margin:0' }, el('span', { class: 'control' }, el('label', {}, L({ en: 'Conversion years in the group', pt: 'Anos de conversão no grupo' })), pick))), body);
        const show = () => { body.innerHTML = ''; toc.innerHTML = ''; build(body, toc, pick.value === '31' ? null : D, D31, W); };
        pick.addEventListener('change', show);
        show();
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // the sections did not exist when the page opened
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

function build(root, toc, D, D31, W) {
        const list = el('ol');
        const add = (id, title, ...kids) => {
            root.append(el('section', { class: 'section', id }, el('h2', {}, title), ...kids));
            list.append(el('li', {}, el('a', { href: '#' + id }, title)));
        };
        root.append(el('section', { class: 'section lead' }, ...L((D ? TX : T31).lead).map((p) => rich('p', p))));
        const contents = () => toc.append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
        if (!D) { option31(add, D31, W); contents(); return; }

        add('d-figure', L(TX.figure),
            el('figure', { class: 'figure' },
                el('a', { href: 'figures/fS-fixed-groups.png', target: '_blank' }, el('img', { src: 'figures/fS-fixed-groups.png', alt: 'Figure S5' })),
                rich('p', TX.caption, { class: 'caption', lang: 'en' }),
                el('figcaption', {}, el('a', { class: 'btn', href: 'figures/fS-fixed-groups-800dpi.png', download: '' }, L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' })))));

        const cols = [['5 years before', { en: '5 years before', pt: '5 anos antes' }], ['3 years before', { en: '3 years before', pt: '3 anos antes' }], ['5 years after', { en: '5 years after', pt: '5 anos depois' }]];
        const all = L({ en: 'all', pt: 'todas' }), fixed = L({ en: 'fixed', pt: 'fixos' });
        const head = [L({ en: 'Native vegetation', pt: 'Vegetação nativa' }), L({ en: 'Converted to', pt: 'Convertida em' }), ...cols.flatMap(([, c]) => [`${L(c)}: ${all}`, `${L(c)}: ${fixed}`])];
        const t = el('table', { class: 'data-table' }, el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))),
            el('tbody', {}, ...D.table.map((d) => el('tr', d['Native vegetation type'].startsWith('All') ? { class: 'highlight' } : {},
                ...[name(d['Native vegetation type']), name(d['Converted to']), ...cols.flatMap(([k]) => [d[`${k}: all conversions`], d[`${k}: fixed groups`]])].map((v) => el('td', {}, v))))));
        add('d-numbers', L(TX.numbers), el('p', {}, L(TX.numbersIntro)), el('div', { class: 'table-container' }, t),
            el('p', { class: 'source' }, 'Script: ', el('a', { href: REPO_I + 'analysis/n2d_balanced.py' }, 'analysis/n2d_balanced.py')));

        add('d-use', L(TX.use), ...L(TX.useText).map((p) => el('p', {}, p)),
            el('div', { class: 'finding' }, el('h3', {}, L({ en: 'Sentence for the Results', pt: 'Frase para os Resultados' })), el('p', { lang: 'en' }, TX.sentence)),
            el('p', { class: 'source' }, L(TX.note)));
        contents();
}
