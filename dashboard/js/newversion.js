// New version page: the manuscript figures redrawn with the zero correction,
// then the two complementary sets (burned fraction and balanced panel).
// Driven by the manifest entries whose page is "new"; the short introductions
// live here, in both languages.

const REPO_N = 'https://github.com/veralaisa/cerrado-fire-preconversion';

const GROUPS = {
    corrected: {
        title: { en: 'Corrected figures of the manuscript',
                 pt: 'Figuras corrigidas do manuscrito' },
        intro: {
            en: ['Figures 4, 5 and 6 and Table S1, with one change: a relative year that the 1985–2025 series does not cover is left out of the average instead of entering it as a year with zero burned area. Same data, same windows, still hectares.',
                 'These replace the figures under “Current version”, which are kept as submitted.'],
            pt: ['As Figuras 4, 5 e 6 e a Tabela S1, com uma mudança: um ano relativo que a série de 1985 a 2025 não cobre fica de fora da média, em vez de entrar como um ano com zero de área queimada. Mesmos dados, mesmas janelas, ainda em hectares.',
                 'Estas substituem as figuras da aba “Versão atual”, que ficam como foram enviadas.'],
        },
    },
    fraction: {
        title: { en: 'Complementary: burned fraction instead of hectares',
                 pt: 'Complementar: fração queimada em vez de hectares' },
        intro: {
            en: ['The hectares burned on a conversion group divided by the hectares that group converted. The denominator is the area of a fixed set of pixels, so it does not change along the t axis — what changes is what that land was at the time.',
                 'It makes groups of very different size comparable: 1987 converted 2.26 Mha to pasture, 2024 converted 0.56 Mha.'],
            pt: ['Os hectares queimados em um grupo de conversão divididos pelos hectares que aquele grupo converteu. O denominador é a área de um conjunto fixo de pixels, então ele não muda ao longo do eixo t — o que muda é o que aquela terra era na época.',
                 'Isso torna comparáveis grupos de tamanhos muito diferentes: 1987 converteu 2,26 Mha em pastagem, e 2024 converteu 0,56 Mha.'],
        },
    },
    frequency: {
        title: { en: 'Complementary: fire frequency on windows of equal length',
                 pt: 'Complementar: frequência de fogo em janelas de mesmo comprimento' },
        intro: {
            en: ['Figure 7 compares t = −40 to −1 with t = +1 to +40. Those windows are the same length on paper but not in the data: a group that converted in 1990 has 5 observed years before and 35 after, and one that converted in 2020 has the opposite. Counting fires over unequal windows makes the classes depend on when the group converted, so part of the post-conversion drop is just the shorter observed period.',
                 'The export now also carries the same count over the five years either side of conversion. Same length, same number of chances to burn.'],
            pt: ['A Figura 7 compara t = −40 a −1 com t = +1 a +40. Essas janelas têm o mesmo comprimento no papel, mas não nos dados: um grupo que converteu em 1990 tem 5 anos observados antes e 35 depois, e um que converteu em 2020 tem o contrário. Contar fogos em janelas desiguais faz as classes dependerem de quando o grupo converteu, então parte da queda depois da conversão é só o período observado mais curto.',
                 'O export agora traz também a mesma contagem nos cinco anos de cada lado da conversão. Mesmo comprimento, mesmo número de chances de queimar.'],
        },
    },
    balanced: {
        title: { en: 'Complementary: balanced panel with fixed windows',
                 pt: 'Complementar: painel balanceado com janelas fixas' },
        intro: {
            en: ['Only the conversion groups observed right through every window are kept, so every point of the curve rests on the same groups. Figure D0 shows exactly which groups that leaves.',
                 'Fewer groups, so this is a robustness check for the supplement rather than a replacement.'],
            pt: ['Só ficam os grupos de conversão observados em todas as janelas, de modo que cada ponto da curva se apoia nos mesmos grupos. A Figura D0 mostra exatamente quais grupos isso deixa.',
                 'São menos grupos, então isto é um teste de robustez para o suplementar, e não um substituto.'],
        },
    },
};

const UNIT_LABELS = {
    fraction: { en: 'Burned fraction (%)', pt: 'Fração queimada (%)' },
    hectares: { en: 'Burned area (ha)', pt: 'Área queimada (ha)' },
};

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        const manifest = await res.json();
        const modified = res.headers.get('last-modified');
        const built = document.getElementById('built');
        if (built) built.textContent = modified ? new Date(modified).toLocaleString('en-GB') : '';
        render(root, manifest.filter((nb) => nb.page === 'new'));
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

async function render(root, groups) {
    const toc = [];
    for (const nb of groups) {
        const g = GROUPS[nb.group] || { title: { en: nb.script, pt: nb.script }, intro: { en: [], pt: [] } };
        const sec = el('section', { class: 'section', id: nb.group });
        sec.append(el('h2', {}, L(g.title)));
        L(g.intro).forEach((t) => sec.append(html('p', t)));
        if (nb.status !== 'ok') {
            sec.append(pending(nb));
        } else {
            for (const item of nb.items) {
                sec.append(el('h3', { class: 'item-title', id: item.id }, itemTitle(item)));
                sec.append(item.type === 'figure'
                    ? (item.units ? unitFigure(item.id) : figure(item.id))
                    : await table(item.id));
            }
        }
        sec.append(el('p', { class: 'source' }, 'Script: ',
            el('a', { href: `${REPO_N}/blob/main/analysis/${nb.script}` }, `analysis/${nb.script}`)));
        root.append(sec);
        toc.push([nb.group, L(g.title), nb.items]);
    }
    const nav = document.getElementById('toc');
    nav.append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })));
    for (const [id, title, items] of toc) {
        nav.append(el('h3', { class: 'toc-group' }, el('a', { href: '#' + id }, title)));
        const ol = el('ol');
        items.forEach((it) => ol.append(el('li', {}, el('a', { href: '#' + it.id }, itemTitle(it)))));
        nav.append(ol);
    }
}

const itemTitle = (item) => (LANG === 'pt' && item.title_pt ? item.title_pt : item.title);

// A figure that exists in two units: a small switch swaps the image.
function unitFigure(id) {
    const wrap = el('figure', { class: 'figure' });
    const img = el('img', { src: `figures/${id}-fraction.png`, alt: id, loading: 'lazy' });
    const link = el('a', { href: `figures/${id}-fraction.png`, target: '_blank' }, img);
    const dl = el('a', { class: 'btn', href: `figures/${id}-fraction-800dpi.png`, download: '' },
        L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }));
    const sw = el('div', { class: 'unit-switch', role: 'group' });
    for (const unit of ['fraction', 'hectares']) {
        const b = el('button', { type: 'button' }, L(UNIT_LABELS[unit]));
        if (unit === 'fraction') b.className = 'active';
        b.addEventListener('click', () => {
            img.src = `figures/${id}-${unit}.png`;
            link.href = `figures/${id}-${unit}.png`;
            dl.href = `figures/${id}-${unit}-800dpi.png`;
            sw.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
            b.classList.add('active');
        });
        sw.append(b);
    }
    wrap.append(sw, link, el('figcaption', {}, dl));
    return wrap;
}

function figure(id) {
    const wrap = el('figure', { class: 'figure' });
    wrap.append(el('a', { href: `figures/${id}.png`, target: '_blank' },
        el('img', { src: `figures/${id}.png`, alt: id, loading: 'lazy' })));
    wrap.append(el('figcaption', {}, el('a', { class: 'btn', href: `figures/${id}-800dpi.png`, download: '' },
        L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }))));
    return wrap;
}

async function table(id) {
    const url = `tables/${id}.csv`;
    const rows = parseCSV((await (await fetch(url, { cache: 'no-store' })).text()).trim());
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, ...rows[0].map((h) => el('th', {}, h)))));
    const tb = el('tbody');
    rows.slice(1).forEach((r) => tb.append(el('tr', {}, ...r.map((c) => el('td', {}, c)))));
    t.append(tb);
    return el('div', {}, el('div', { class: 'table-container' }, t),
        el('p', { class: 'source' }, el('a', { class: 'btn', href: url, download: '' },
            L({ en: 'Download CSV', pt: 'Baixar CSV' }))));
}

function pending(nb) {
    const box = el('div', { class: 'pending' });
    if (nb.status === 'missing') {
        const files = (nb.message || '').replace('MISSING DATA: ', '').split(', ').filter(Boolean);
        box.append(el('p', {}, L({ en: 'These figures will appear once these files are added:',
                                   pt: 'Estas figuras aparecerão quando estes arquivos forem adicionados:' })));
        box.append(el('ul', {}, ...files.map((f) => el('li', {}, el('code', {}, f)))));
    } else {
        box.append(el('p', {}, L({ en: 'The script failed: ', pt: 'O script falhou: ' }),
            el('code', {}, nb.message || 'unknown error')));
    }
    return box;
}

function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
            else if (c === '"') quoted = false;
            else field += c;
        } else if (c === '"') quoted = true;
        else if (c === ',') { row.push(field); field = ''; }
        else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(field); rows.push(row); row = []; field = '';
        } else field += c;
    }
    row.push(field); rows.push(row);
    return rows;
}

function html(tag, markup) {
    const n = document.createElement(tag);
    n.innerHTML = markup;
    return n;
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
