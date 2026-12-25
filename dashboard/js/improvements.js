// Fixed groups: the 31 conversion years with 5 years before and 5 after (analysis/n2l_fixed_groups_31.py),
// and how many years are needed to detect a change in fire (analysis/n2n_period_length.py, n2m_windows.py)

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion/blob/main/';
const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
};
const rich = (tag, markup, attrs = {}) => { const n = el(tag, attrs); n.innerHTML = markup; return n; };

const NAMES = { 'All native vegetation': 'Toda a vegetação nativa', Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas', Pasture: 'Pastagem', Agriculture: 'Agricultura' };
const name = (v) => (LANG === 'pt' && NAMES[v]) || v;


const TX = {
    lead: { en: ['<b>Fixed groups.</b> To compare fire before and after conversion, the areas have to be the same on both sides. Only conversion years with every year of the period observed enter. With 5 years on each side they are 31, from 1990 to 2020, and hold 72% of the area converted to pasture and 84% of the area converted to agriculture.',
                 '<b>Question of the test.</b> Are 5 years before and 5 years after enough to say that fire increased before conversion and decreased after it?',
                 '<b>Answer.</b> Yes. With 5, 7, 10 and 15 years, both changes appear in pasture and in agriculture. With 3 years, the increase before conversion is not significant. Five years is the shortest period tested that supports both statements.'],
            pt: ['<b>Grupos fixos.</b> Para comparar o fogo antes e depois da conversão, as áreas precisam ser as mesmas nos dois lados. Só entram os anos de conversão com todos os anos do período observados. Com 5 anos de cada lado são 31, de 1990 a 2020, com 72% da área convertida em pastagem e 84% da convertida em agricultura.',
                 '<b>Pergunta do teste.</b> 5 anos antes e 5 anos depois bastam para dizer que o fogo aumentou antes da conversão e diminuiu depois?',
                 '<b>Resposta.</b> Sim. Com 5, 7, 10 e 15 anos, as duas mudanças aparecem na pastagem e na agricultura. Com 3 anos, o aumento antes da conversão não é significativo. Cinco anos é o menor período testado que sustenta as duas afirmações.'] },
    scheme: { en: 'Which conversion years are compared', pt: 'Quais anos de conversão são comparados' },
    results: { en: 'Result with 5 years', pt: 'Resultado com 5 anos' },
    result: { en: 'After conversion, burned area falls by 53% in pasture (A) and 77% in agriculture (B). These are the values of Figure 6A, B.', pt: 'Depois da conversão, a área queimada cai 53% na pastagem (A) e 77% na agricultura (B). São os valores da Figura 6A, B.' },
    caption: 'Percentage of the converted area that burned in each year relative to conversion to (A) pasture and (B) agriculture, for the 31 conversion years of 1990–2020. Black lines: means of the five years before and after conversion. Error bars and brackets: 95% confidence intervals.',
};

// How many years are needed: the test of the length of the period
const WHY = {
    title: { en: 'How many years are enough?', pt: 'Quantos anos bastam?' },
    intro: { en: 'The same tests were repeated with periods of 3, 5, 7, 10 and 15 years. The two statements were tested separately, because they need different comparisons.',
             pt: 'Os mesmos testes foram repetidos com períodos de 3, 5, 7, 10 e 15 anos. As duas afirmações foram testadas em separado, porque precisam de comparações diferentes.' },
    figure: '<b>Figure S5.</b> Change in burned area for periods of 3 to 15 years, for all native vegetation converted to pasture (yellow) and agriculture (purple) in the Cerrado. (A) Last three years before conversion compared with the earlier years of the period, corrected for the calendar year (with three years, the last two years compared with the first). Open circles show the placebo test, with a false conversion 11 years before the real one. (B) Years after conversion compared with the same number of years before it. Each length includes only the conversion years observed in the whole period. Error bars are 95% confidence intervals. Asterisks in (A) indicate p < 0.05 (block bootstrap over conversion years, with Holm correction for multiple tests).',
    t1: { en: 'Statement 1. Fire increases before conversion', pt: 'Afirmação 1. O fogo aumenta antes da conversão' },
    t1p: { en: ['<b>Comparison.</b> Last 3 years before conversion against the earlier years of the same period (with 5 years: t = −3 to −1 against t = −5 and −4). Dry and wet years are discounted using similar areas, converted 11 to 20 years later. The test uses conversions up to 2012, the last year with areas to compare.',
                  '<b>Result.</b> The increase is significant with 5, 7, 10 and 15 years: 11–17% before pasture and 15–20% before agriculture. With 3 years it is not. In the same 13 conversion years (2000–2012), the values are also similar among lengths, but with fewer years the interval for agriculture with 5 years touches zero.',
                  '<b>Placebo.</b> With a false conversion 11 years before the real one, no length shows a significant change. This supports the link between the increase and the real conversion.'],
           pt: ['<b>Comparação.</b> Últimos 3 anos antes da conversão contra os anos anteriores do mesmo período (com 5 anos: t = −3 a −1 contra t = −5 e −4). Anos secos e chuvosos são descontados com áreas parecidas, convertidas 11 a 20 anos depois. O teste usa conversões até 2012, último ano com áreas para comparar.',
                '<b>Resultado.</b> O aumento é significativo com 5, 7, 10 e 15 anos: 11–17% antes da pastagem e 15–20% antes da agricultura. Com 3 anos, não é. Nos mesmos 13 anos de conversão (2000–2012), os valores também são parecidos entre os períodos, mas com menos anos o intervalo da agricultura com 5 anos encosta no zero.',
                '<b>Placebo.</b> Com uma conversão falsa 11 anos antes da verdadeira, nenhum período mostra mudança significativa. Isso apoia que o aumento está ligado à conversão real.'] },
    t1n: { en: 'Change (%) [95% CI]. *: p < 0.05, corrected for multiple tests (Holm).', pt: 'Mudança (%) [IC 95%]. *: p < 0,05, corrigido para vários testes (Holm).' },
    t2: { en: 'Statement 2. Fire decreases after conversion', pt: 'Afirmação 2. O fogo diminui depois da conversão' },
    t2p: { en: 'The decrease appears with every length, including 3 years: 53–57% in pasture and 77–83% in agriculture. The last column tests each length against 5 years, in the same conversion years. Only 15 years in pasture differs (8.9 points more), so 5 years do not exaggerate the decrease.',
           pt: 'A queda aparece com todos os períodos, inclusive 3 anos: 53–57% na pastagem e 77–83% na agricultura. A última coluna testa cada período contra o de 5 anos, nos mesmos anos de conversão. Só o de 15 anos na pastagem difere (8,9 pontos a mais), então 5 anos não exageram a queda.' },
    t2n: { en: 'Not corrected for the calendar year. *: p < 0.05, corrected for multiple tests (Holm).', pt: 'Sem correção pelo ano do calendário. *: p < 0,05, corrigido para vários testes (Holm).' },
    t3: { en: 'When does the increase begin?', pt: 'Quando o aumento começa?' },
    t3p: { en: 'Each year before conversion was compared with the past of the same areas, 11 years or more before conversion. In Forest to pasture and Savanna to agriculture, the increase appears only from 3 years before, so 5 years cover it. In Forest to agriculture, fire was already higher 10 to 6 years before: there, 5 years detect the increase but may underestimate it, and 10 years are safer.',
           pt: 'Cada ano antes da conversão foi comparado com o passado das mesmas áreas, 11 anos ou mais antes da conversão. Na Floresta para pastagem e na Savana para agricultura, o aumento só aparece a partir de 3 anos antes, então 5 anos o cobrem. Na Floresta para agricultura, o fogo já estava mais alto 10 a 6 anos antes: ali, 5 anos detectam o aumento, mas podem subestimá-lo, e 10 anos são mais seguros.' },
    t3n: { en: 'Change (%) [95% CI]. Bold: increase whose interval does not include zero. Conversions from 1996 on. All vegetation types: Table S8, in Methods.', pt: 'Mudança (%) [IC 95%]. Negrito: aumento cujo intervalo não inclui o zero. Conversões a partir de 1996. Todas as fitofisionomias: Tabela S8, na Metodologia.' },
    say: { en: 'What can be stated in the paper', pt: 'O que dá para afirmar no artigo' },
    rows: { en: [['Fire decreases after conversion', 'Yes, with 5 years', 'All native vegetation and every type, in both destinations'],
                 ['Fire increases before conversion, all native vegetation', 'Yes, with 5 years', 'With the correction for the calendar year. Without it, the increase is not significant with 5 years'],
                 ['Fire increases before conversion, Forest', 'Yes, with 5 years', 'Both destinations. For agriculture, the increase may have started earlier'],
                 ['Fire increases before conversion, Savanna', 'Only to agriculture', 'Significant with 5, 7 and 10 years; with 15 years only 13 conversion years remain. No increase to pasture'],
                 ['Fire increases before conversion, Grassland and Wetlands', 'No', 'In Grassland to pasture, fire decreases before conversion. In Wetlands, the intervals are wide']],
            pt: [['O fogo diminui depois da conversão', 'Sim, com 5 anos', 'Toda a vegetação nativa e todas as fitofisionomias, nos dois destinos'],
                 ['O fogo aumenta antes da conversão, toda a vegetação nativa', 'Sim, com 5 anos', 'Com a correção pelo ano do calendário. Sem ela, o aumento não é significativo com 5 anos'],
                 ['O fogo aumenta antes da conversão, Floresta', 'Sim, com 5 anos', 'Nos dois destinos. Para agricultura, o aumento pode ter começado antes'],
                 ['O fogo aumenta antes da conversão, Savana', 'Só para agricultura', 'Significativo com 5, 7 e 10 anos; com 15 anos restam só 13 anos de conversão. Sem aumento para pastagem'],
                 ['O fogo aumenta antes da conversão, Campo e Áreas úmidas', 'Não', 'No Campo para pastagem, o fogo diminui antes da conversão. Nas Áreas úmidas, os intervalos são largos']] },
    sentence: 'Five years was the shortest period that detected both changes: burned area was higher in the last three years before conversion than in the two preceding years (pasture, @P@; agriculture, @A@), and decreased after conversion for all period lengths tested (3 to 15 years; Figure S5).',
};
function why(W, P) {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), dec = (v) => (LANG === 'pt' ? v.replace(/(\d)\.(\d)/g, '$1,$2') : v);
    const table = (head, rows, wrap) => el('div', { class: 'table-container', style: 'margin-top:.9rem' }, el('table', { class: 'data-table' }, el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))),
        el('tbody', {}, ...rows.map(([on, ...r]) => el('tr', on ? { class: 'highlight' } : {}, ...r.map((c) => el('td', wrap ? { style: 'white-space:normal;text-align:left' } : {}, c)))))));
    const five = (t) => { const r = P.rows.find((q) => q.type.startsWith('All') && q.target === t && q.years === 5).rise, f = (v) => Math.round(v); return `+${f(r.change)}%, 95% CI ${f(r.lo)} to ${f(r.hi)}%`; };
    const keep = W.onset.filter((r) => r.type.startsWith('All') || r.type === 'Forest' || r.type === 'Savanna');
    const script = (f) => el('a', { href: `${REPO_I}analysis/${f}` }, `analysis/${f}`), yrs = (n) => tr(`${n} years`, `${n} anos`);
    const types = [...new Set(P.rows.map((r) => r.type))], lengths = [...new Set(P.rows.map((r) => r.years))];
    return [el('p', {}, L(WHY.intro)), png('fS-period-length', WHY.figure, 'Figure S5'),
        el('h3', { class: 'item-title' }, L(WHY.t1)), ...L(WHY.t1p).map((p) => rich('p', p)),
        table([tr('Native vegetation', 'Vegetação nativa'), tr('Converted to', 'Convertida em'), ...lengths.map(yrs)],
            types.flatMap((ty) => ['Pasture', 'Agriculture'].map((tg) => [ty.startsWith('All'), name(ty), name(tg), ...lengths.map((n) => P.rows.find((r) => r.type === ty && r.target === tg && r.years === n).rise.text)]))),
        el('p', { class: 'source' }, `${L(WHY.t1n)} ${tr('Placebo and same conversion years: Table S11, in Methods.', 'Placebo e mesmos anos de conversão: Tabela S11, na Metodologia.')}`),
        el('h3', { class: 'item-title' }, L(WHY.t3)), el('p', {}, L(WHY.t3p)),
        table([tr('Native vegetation', 'Vegetação nativa'), tr('Converted to', 'Convertida em'), tr('10 to 6 before', '10 a 6 antes'), ...[5, 4, 3, 2, 1].map((n) => tr(`${n} before`, `${n} antes`))],
            keep.map((r) => [false, name(r.type), name(r.target), ...r.cells.map((c) => (c.up ? el('b', {}, c.text) : c.text))])),
        el('p', { class: 'source' }, L(WHY.t3n)),
        el('h3', { class: 'item-title' }, L(WHY.t2)), el('p', {}, L(WHY.t2p)),
        table([tr('Period', 'Período'), tr('Converted to', 'Convertida em'), tr('Conversion years in the group', 'Anos de conversão no grupo'), tr('Converted area included (%)', 'Área convertida incluída (%)'), tr('After vs before (%) [95% CI]', 'Depois × antes (%) [IC 95%]'), tr('Difference from 5 years (points) [95% CI]', 'Diferença para 5 anos (pontos) [IC 95%]')],
            W.windows.map((r) => [r.window === 5, yrs(r.window), name(r.target), `${r.n} (${r.first}–${r.last})`, r.share.toFixed(0), r.change, dec(r.diff) + (r.significant ? '*' : '')])),
        el('p', { class: 'source' }, L(WHY.t2n)),
        el('h3', { class: 'item-title' }, L(WHY.say)),
        table([tr('Statement', 'Afirmação'), tr('Supported?', 'Sustentada?'), tr('Condition', 'Condição')], L(WHY.rows).map((r) => [false, ...r]), true),
        el('div', { class: 'finding' }, el('h3', {}, tr('Sentence for the Results', 'Frase para os Resultados')), el('p', { lang: 'en' }, WHY.sentence.replace('@P@', five('Pasture')).replace('@A@', five('Agriculture')))),
        el('p', { class: 'source' }, 'Scripts: ', script('n2n_period_length.py'), ' · ', script('n2m_windows.py'))];
}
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

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const get = async (f) => { const r = await fetch(`data/${f}.json`, { cache: 'no-store' }); if (!r.ok) throw new Error(`${f}.json: ${r.status}`); return r.json(); };
        const [W, P] = await Promise.all([get('window-choice'), get('period-length')]);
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
        add('d-why', L(WHY.title), ...why(W, P));
        document.getElementById('toc').append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); // the sections did not exist when the page opened
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});
