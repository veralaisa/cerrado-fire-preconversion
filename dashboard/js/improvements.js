// Fixed groups: one robustness check for the supplement. Numbers and figure come
// from analysis/n2d_balanced.py (every fire, same-year baseline, as in Figure 6).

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
    caption: '<b>Figure S9.</b> Change in burned area from the same-year baseline when the same 20 conversion years (1995–2014) are used at every relative year (bars, with 95% confidence intervals), compared with all conversions of 1986–2025 (circles), for native vegetation converted to (A) pasture and (B) agriculture.',
    numbers: { en: 'Numbers', pt: 'Números' },
    numbersIntro: { en: 'Change from the same-year baseline (%), with the 95% confidence interval. For all native vegetation the two columns nearly coincide. By type, the largest differences are in conversion to agriculture from forest, grassland and wetlands, where the converted area is small.',
                    pt: 'Mudança em relação à linha de base do mesmo ano (%), com intervalo de confiança de 95%. Para toda a vegetação nativa, as duas colunas quase coincidem. Por tipo, as maiores diferenças estão na conversão para agricultura a partir de floresta, campo e áreas úmidas, em que a área convertida é pequena.' },
    use: { en: 'Use in the paper', pt: 'Uso no artigo' },
    useText: { en: ['Suggestion: one supplementary figure (S9) and one sentence in the Results. It answers a reviewer’s question about the method and adds no new finding, so it does not belong in the main text.'],
               pt: ['Sugestão: uma figura no material suplementar (S9) e uma frase nos Resultados. Ela responde a uma dúvida de método que um revisor pode ter e não traz um resultado novo, por isso não cabe no texto principal.'] },
    sentence: 'Results were similar when the same conversion years (1995–2014) were used at every relative year: in the five years before conversion, burned area was 11% above the baseline for agriculture (95% CI 6 to 20%) and did not differ significantly from it for pasture (+2%, −1 to +5%); in the five years after conversion, it was 51% (48 to 53%) and 79% (75 to 82%) below the baseline for pasture and agriculture, respectively (Figure S9).',
    note: { en: 'The earlier version of this page counted only the fire nearest to conversion. That counting concentrates fire close to conversion, and fixing the groups did not correct it, so the large increases shown before were removed.',
            pt: 'A versão anterior desta página contava só o fogo mais próximo da conversão. Essa contagem concentra o fogo perto da conversão, e fixar os grupos não corrigia isso; por isso os aumentos grandes que apareciam aqui foram retirados.' },
};
const NAMES = { 'All native vegetation': 'Toda a vegetação nativa', Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Áreas úmidas', Pasture: 'Pastagem', Agriculture: 'Agricultura' };
const name = (v) => (LANG === 'pt' && NAMES[v]) || v;

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const r = await fetch('data/fixed-groups.json', { cache: 'no-store' });
        if (!r.ok) throw new Error('fixed-groups.json: ' + r.status);
        const D = await r.json();
        const list = el('ol');
        const add = (id, title, ...kids) => {
            root.append(el('section', { class: 'section', id }, el('h2', {}, title), ...kids));
            list.append(el('li', {}, el('a', { href: '#' + id }, title)));
        };
        root.append(el('section', { class: 'section lead' }, ...L(TX.lead).map((p) => rich('p', p))));

        add('d-figure', L(TX.figure),
            el('figure', { class: 'figure' },
                el('a', { href: 'figures/fS-fixed-groups.png', target: '_blank' }, el('img', { src: 'figures/fS-fixed-groups.png', alt: 'Figure S9' })),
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
        document.getElementById('toc').append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })), list);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});
