// Fixed-group panel (the balanced panel): the robustness check of the pre-conversion
// surge in which every window is read from the same conversion groups. Figures and
// numbers come from analysis/n2d_balanced.py; the narrative lives here, in both languages.

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion';
const SCRIPT_D = 'analysis/n2d_balanced.py';
const pct = (v, d = 0) => (v === null || v === undefined || isNaN(v) ? '—' : v.toFixed(d) + '%');

const TEXT = {
    intro: {
        en: [
            'The fixed-group panel asks one question: does the pre-conversion surge survive when every window is read from the same conversion groups? Only the groups observed in all three windows are kept, and each window has a fixed length.',
            'It is a robustness check for the supplement, not the headline estimate: it keeps 21 of the 40 groups, those that converted between 2000 and 2020.',
        ],
        pt: [
            'O painel de grupos fixos (o que a literatura chama de painel balanceado) faz uma pergunta: o aumento de fogo antes da conversão se mantém quando as três janelas são lidas a partir dos mesmos grupos de conversão? Ficam só os grupos observados em todas as janelas, e cada janela tem comprimento fixo.',
            'É um teste de robustez para o suplementar, não a estimativa principal: fica com 21 dos 40 grupos, os que converteram entre 2000 e 2020.',
        ],
    },
    heads: {
        'fD0-what-the-balancing-keeps': { en: '1. Which groups stay in the panel', pt: '1. Quais grupos permanecem no painel' },
        'fD1-balanced-event-study': { en: '2. The curve with fixed groups', pt: '2. A curva com grupos fixos' },
        'fD2-balanced-by-vegetation': { en: '3. By native vegetation type', pt: '3. Por fitofisionomia' },
        'fD3-balanced-sensitivity': { en: '4. Sensitivity to the choice of windows', pt: '4. Sensibilidade à escolha das janelas' },
    },
    tableTitle: { en: '5. Numbers behind the panel', pt: '5. Números do painel' },
    tableIntro: { en: 'Burned fraction per year (% of the hectares converted by the same group), with the increase against the baseline and the change after conversion.',
                  pt: 'Fração queimada por ano (% dos hectares convertidos pelo mesmo grupo), com o aumento em relação à linha de base e a variação após a conversão.' },
    sectionIntro: { en: 'Results', pt: 'Resultados' },
    figuresDownload: { en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' },
    dWhy: {
        en: [
            'Step C still has one loose end. Because each relative year averages whatever groups happen to have a value there, the <b>composition of the curve changes along the t axis</b>: the deep end rests on recent conversions only, the shallow end on all of them. Any difference between early and late conversions therefore leaks into the shape of the curve.',
            'Step D closes that by keeping only the groups observed right through every window, with the three windows given a fixed length: baseline t = −15 to −6, pre-conversion t = −5 to −1, post-conversion t = +1 to +5. Every point then rests on the same 21 groups, those that converted between 2000 and 2020.',
            'The price is coverage: the 1980s and 1990s conversion wave drops out, and with it most of the converted area. That is why this belongs in the supplement as a robustness check, not as the headline estimate.',
        ],
        pt: [
            'O passo C ainda deixa uma ponta solta. Como cada ano relativo é a média dos grupos que por acaso têm valor ali, a <b>composição da curva muda ao longo do eixo t</b>: a ponta mais funda se apoia só nas conversões recentes, e a ponta mais rasa em todas elas. Qualquer diferença entre conversões antigas e recentes acaba, portanto, vazando para o formato da curva.',
            'O passo D fecha isso mantendo apenas os grupos observados em todas as janelas, e dando às três janelas um comprimento fixo: linha de base t = −15 a −6, pré-conversão t = −5 a −1, pós-conversão t = +1 a +5. Cada ponto passa a se apoiar nos mesmos 21 grupos, os que converteram entre 2000 e 2020.',
            'O preço é a cobertura: a onda de conversão dos anos 1980 e 1990 sai, e com ela a maior parte da área convertida. É por isso que isso cabe no suplementar como teste de robustez, e não como a estimativa principal.',
        ],
    },
    dFinding: {
        en: 'The shape survives on a fixed set of groups, which is the point: the surge is not an artefact of changing composition. Two things only this step can show. First, the post-conversion window: fire drops 49% (pasture) and 77% (agriculture) against the pre-conversion peak, but against the historical baseline it splits by origin — Forest → pasture stays 149% above it, while Grassland → pasture ends 32% below. Both statements are true, at different moments and for different vegetation types, which answers the comment asking how fire can be said to decline while still sitting above the baseline. Second, the increase grows steadily with the depth of the baseline even with the groups held fixed, so there is no step at t = −5: there is a long ramp starting around t = −10, and the five-year window is a convention from the literature rather than a threshold these data show.',
        pt: 'O formato se mantém sobre um conjunto fixo de grupos, e é esse o ponto: o aumento não é artefato de composição mudando. Duas coisas só este passo consegue mostrar. Primeira, a janela pós-conversão: o fogo cai 49% (pastagem) e 77% (agricultura) em relação ao pico pré-conversão, mas em relação à linha de base histórica ele se divide por origem — Floresta → pastagem permanece 149% acima dela, enquanto Campo → pastagem termina 32% abaixo. As duas afirmações são verdadeiras, em momentos diferentes e para fitofisionomias diferentes, o que responde ao comentário que pergunta como se pode dizer que o fogo diminuiu se ele ainda está acima da linha de base. Segunda, o aumento cresce de forma consistente com a profundidade da linha de base mesmo com os grupos fixos, então não existe um degrau em t = −5: existe uma rampa longa, que começa por volta de t = −10, e a janela de cinco anos é uma convenção vinda da literatura, não um limiar que estes dados mostrem.',
    },

    findingLabel: { en: 'What it shows', pt: 'O que mostra' },
};

const VEG_PT = {
    'Cerrado (Native Vegetation Aggregate)': 'Cerrado (vegetação nativa agregada)',
    'All native\nvegetation': 'Toda a vegetação nativa',
    Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Campo alagado',
    Pasture: 'Pastagem', Agriculture: 'Agricultura',
};
const vegName = (v) => (LANG === 'pt' && VEG_PT[v] ? VEG_PT[v] : String(v).replace('\n', ' '));

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const manifest = await (await fetch('manifest.json', { cache: 'no-store' })).json();
        const ok = (name) => (manifest.find((nb) => nb.script === name) || {}).status === 'ok';
        if (!ok('n2c_fraction.py') || !ok('n2d_balanced.py')) {
            root.append(el('div', { class: 'pending' }, el('p', {}, L({
                en: 'The improvement scripts have not produced their outputs in this build yet.',
                pt: 'Os scripts das melhorias ainda não produziram suas saídas nesta compilação.' }))));
            return;
        }
        window.__D_ITEMS__ = (manifest.find((nb) => nb.script === 'n2d_balanced.py') || {}).items || [];
        const [c, d] = await Promise.all([
            fetch('data/figC.json', { cache: 'no-store' }).then((r) => r.json()),
            fetch('data/figD.json', { cache: 'no-store' }).then((r) => r.json()),
        ]);
        build(root, c, d);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

function build(root, C, D) {
    const toc = [];
    const sec = (id, titleKey, nodes, script) => {
        const s = el('section', { class: 'section', id });
        s.append(el('h2', {}, L(TEXT[titleKey])));
        nodes.filter(Boolean).forEach((n) => s.append(n));
        if (script) {
            s.append(el('p', { class: 'source' }, 'Script: ',
                el('a', { href: `${REPO_I}/blob/main/${script}` }, script)));
        }
        root.append(s);
        toc.push([id, L(TEXT[titleKey])]);
    };

    const intro = el('section', { class: 'section lead' });
    L(TEXT.intro).forEach((p) => intro.append(html('p', p)));
    root.append(intro);

    sec('problem', 'problemTitle', [
        ...L(TEXT.problem).map((p) => html('p', p)),
        coverageChart(C.coverage),
        el('p', { class: 'caption' }, L(TEXT.coverageCaption)),
        ...L(TEXT.problem2).map((p) => html('p', p)),
    ]);

    sec('fix', 'fixTitle', L(TEXT.fix).map((p) => html('p', p)), 'analysis/n2_trajectory.py');

    sec('ladder', 'ladderTitle', [
        ...L(TEXT.ladder).map((p) => html('p', p)),
        ladderTable(C.ladder),
    ]);

    const dItems = (window.__D_ITEMS__ || []);
    sec('stepd', 'dTitle', [
        ...L(TEXT.dWhy).map((p) => html('p', p)),
        ...dItems.map((it) => el('div', {},
            el('p', { class: 'fig-label' }, LANG === 'pt' && it.title_pt ? it.title_pt : it.title),
            it.type === 'figure' ? dFigure(it) : null)).filter(Boolean),
        finding(L(TEXT.dFinding)),
        dTable(D.table),
    ], SCRIPT_D);

    sec('paper', 'paperTitle', [el('ol', { class: 'spaced' }, ...L(TEXT.paperItems).map((t) => html('li', t)))]);
    sec('pending', 'pendingTitle', [
        html('p', L(TEXT.pendingIntro)),
        el('ul', { class: 'spaced' }, ...L(TEXT.pendingItems).map((t) => html('li', t))),
    ]);

    const nav = document.getElementById('toc');
    nav.append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })));
    const ol = el('ol');
    toc.forEach(([id, title]) => ol.append(el('li', {}, el('a', { href: '#' + id }, title))));
    nav.append(ol);
}

function build(root, D) {
    const toc = [];
    const sec = (id, title, nodes, script) => {
        const s = el('section', { class: 'section', id });
        s.append(el('h2', {}, title));
        nodes.filter(Boolean).forEach((n) => s.append(n));
        if (script) s.append(el('p', { class: 'source' }, 'Script: ', el('a', { href: `${REPO_I}/blob/main/${script}` }, script)));
        root.append(s);
        toc.push([id, title]);
    };

    const intro = el('section', { class: 'section lead' });
    L(TEXT.intro).forEach((p) => intro.append(html('p', p)));
    root.append(intro);

    const items = window.__D_ITEMS__ || [];
    const figs = items.filter((it) => it.type === 'figure');
    figs.forEach((it, k) => {
        const head = TEXT.heads[it.id] || { en: it.title, pt: it.title_pt || it.title };
        const nodes = [el('p', { class: 'fig-label' }, LANG === 'pt' && it.title_pt ? it.title_pt : it.title), dFigure(it)];
        if (it.id === 'fD0-what-the-balancing-keeps') nodes.unshift(...L(TEXT.dWhy).map((p) => html('p', p)));
        if (it.id === 'fD1-balanced-event-study') nodes.push(finding(L(TEXT.dFinding)));
        sec(`d-${k + 1}`, L(head), nodes);
    });

    sec('d-table', L(TEXT.tableTitle), [html('p', L(TEXT.tableIntro)), dTable(D.table)], SCRIPT_D);

    const nav = document.getElementById('toc');
    nav.append(el('h2', {}, L({ en: 'Contents', pt: 'Conteúdo' })));
    const ol = el('ol');
    toc.forEach(([id, title]) => ol.append(el('li', {}, el('a', { href: '#' + id }, L(title)))));
    nav.append(ol);
}

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const manifest = await (await fetch('manifest.json', { cache: 'no-store' })).json();
        const nb = manifest.find((n) => n.script === 'n2d_balanced.py') || {};
        if (nb.status !== 'ok') {
            root.append(el('div', { class: 'pending' }, el('p', {}, L({
                en: 'The fixed-group analysis has not produced its outputs in this build yet.',
                pt: 'A análise de grupos fixos ainda não produziu suas saídas nesta compilação.' }))));
            return;
        }
        window.__D_ITEMS__ = nb.items || [];
        const d = await fetch('data/figD.json', { cache: 'no-store' }).then((r) => r.json());
        build(root, d);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

function dTable(rows) {
    const cols = [
        ['Native Vegetation Class', { en: 'Native vegetation', pt: 'Vegetação nativa' }, vegName],
        ['Converted To', { en: 'Converted to', pt: 'Convertida em' }, vegName],
        ['Conversion groups (n)', { en: 'Groups', pt: 'Grupos' }, (v) => v],
        ['Baseline burned fraction (% yr-1)', { en: 'Baseline (% yr⁻¹)', pt: 'Linha de base (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Pre-conversion burned fraction (% yr-1)', { en: 'Pre-conversion (% yr⁻¹)', pt: 'Pré-conversão (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Post-conversion burned fraction (% yr-1)', { en: 'Post-conversion (% yr⁻¹)', pt: 'Pós-conversão (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Relative increase (%)', { en: 'Increase vs baseline', pt: 'Aumento vs linha de base' }, (v) => pct(+v)],
        ['95% CI', { en: '95% CI', pt: 'IC 95%' }, (v) => v],
        ['Post vs baseline (%)', { en: 'Post vs baseline', pt: 'Pós vs linha de base' }, (v) => pct(+v)],
        ['Post vs pre-conversion (%)', { en: 'Post vs pre-conversion', pt: 'Pós vs pré-conversão' }, (v) => pct(+v)],
    ];
    return table(cols.map((c) => L(c[1])), rows.map((r) => cols.map((c) => c[2](r[c[0]]))));
}

function table(head, rows, rowClass) {
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))));
    const tb = el('tbody');
    rows.forEach((r, i) => {
        const cls = rowClass && rowClass(r, i);
        const tr = el('tr', cls ? { class: cls } : {});
        r.forEach((c) => tr.append(el('td', {}, String(c))));
        tb.append(tr);
    });
    t.append(tb);
    return el('div', { class: 'table-container' }, t);
}

const D_UNITS = { fraction: { en: 'Burned fraction (%)', pt: 'Fração queimada (%)' },
                  hectares: { en: 'Burned area (ha)', pt: 'Área queimada (ha)' } };

function dFigure(it) {
    const wrap = el('figure', { class: 'figure' });
    const base = it.units ? `${it.id}-fraction` : it.id;
    const img = el('img', { src: `figures/${base}.png`, alt: it.id, loading: 'lazy' });
    const link = el('a', { href: `figures/${base}.png`, target: '_blank' }, img);
    const dl = el('a', { class: 'btn', href: `figures/${base}-800dpi.png`, download: '' },
        L({ en: 'Download PNG (800 dpi)', pt: 'Baixar PNG (800 dpi)' }));
    if (it.units) {
        const sw = el('div', { class: 'unit-switch', role: 'group' });
        for (const unit of ['fraction', 'hectares']) {
            const b = el('button', { type: 'button' }, L(D_UNITS[unit]));
            if (unit === 'fraction') b.className = 'active';
            b.addEventListener('click', () => {
                img.src = `figures/${it.id}-${unit}.png`;
                link.href = `figures/${it.id}-${unit}.png`;
                dl.href = `figures/${it.id}-${unit}-800dpi.png`;
                sw.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                b.classList.add('active');
            });
            sw.append(b);
        }
        wrap.append(sw);
    }
    wrap.append(link, el('figcaption', {}, dl));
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

function finding(text) {
    const box = el('div', { class: 'finding' });
    box.append(el('h3', {}, L(TEXT.findingLabel)));
    box.append(html('p', text));
    return box;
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

function svgEl(tag, attrs = {}, text) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
}
