// Improvements page: the problem found in the sample design, the correction
// already applied to the published figures, and the two further steps under
// evaluation. Figures and numbers come from analysis/n2c_fraction.py and
// analysis/n2d_balanced.py; the narrative lives here, in both languages.

const REPO_I = 'https://github.com/veralaisa/cerrado-fire-preconversion';
const SCRIPT_C = 'analysis/n2c_fraction.py';
const SCRIPT_D = 'analysis/n2d_balanced.py';
const pct = (v, d = 0) => (v === null || v === undefined || isNaN(v) ? '—' : v.toFixed(d) + '%');

const TEXT = {
    intro: {
        en: [
            'Several comments on the manuscript questioned the sample design behind Figures 4 to 6. Checking them turned up a real problem, which has been fixed, and raised two further choices that are still open.',
            'This page is the trail: <b>what the problem was</b>, <b>what has already been corrected</b> in the figures you see under “Current version”, and <b>the two steps under evaluation</b> — one as a possible replacement for Figures 4 to 6, the other as supplementary material.',
        ],
        pt: [
            'Vários comentários no manuscrito questionaram o desenho amostral por trás das Figuras 4 a 6. A verificação encontrou um problema real, que já foi corrigido, e levantou duas escolhas que seguem em aberto.',
            'Esta página é o caminho: <b>qual era o problema</b>, <b>o que já foi corrigido</b> nas figuras que aparecem em “Versão atual”, e <b>os dois passos em avaliação</b> — um como possível substituto das Figuras 4 a 6, o outro como material suplementar.',
        ],
    },

    problemTitle: { en: '1. The problem', pt: '1. O problema' },
    problem: {
        en: [
            'Every conversion year forms a <b>conversion group</b> (a cohort): all the pixels that changed from native vegetation to pasture or agriculture in that year. The fire history of a group is then read in <b>relative years</b> (t), counted from its own conversion year, so t = 0 is the year it converted, t = −5 is five years earlier, and so on.',
            'Alignment like this is what lets 40 different conversion years be compared on one chart. But there is a catch: the MapBiomas series only runs from 1985 to 2025. For the group that converted in 2025, t = −40 is 1985, which exists. For the group that converted in 1986, t = −40 would be 1946 — a year with no data, and no way to have any.',
            'So the further back the relative year, the fewer groups can say anything at all. At t = −40 only one group out of 40 has a value; at t = −1 all 40 do.',
        ],
        pt: [
            'Cada ano de conversão forma um <b>grupo de conversão</b> (uma coorte): todos os pixels que mudaram de vegetação nativa para pastagem ou agricultura naquele ano. O histórico de fogo de um grupo é então lido em <b>anos relativos</b> (t), contados a partir do próprio ano de conversão daquele grupo. Assim, t = 0 é o ano em que ele converteu, t = −5 é cinco anos antes, e assim por diante.',
            'É esse alinhamento que permite comparar 40 anos de conversão diferentes em um gráfico só. Mas existe um detalhe: a série do MapBiomas vai apenas de 1985 a 2025. Para o grupo que converteu em 2025, t = −40 é o ano de 1985, que existe. Para o grupo que converteu em 1986, t = −40 seria 1946 — um ano sem dado, e sem como ter.',
            'Ou seja: quanto mais fundo o ano relativo, menos grupos conseguem dizer alguma coisa. Em t = −40, só um grupo de 40 tem valor; em t = −1, todos os 40 têm.',
        ],
    },
    coverageCaption: {
        en: 'How many of the 40 conversion groups have a value at each relative year. The shaded band is the pre-conversion window (t = −5 to −1); the dashed line is the conversion year.',
        pt: 'Quantos dos 40 grupos de conversão têm valor em cada ano relativo. A faixa sombreada é a janela pré-conversão (t = −5 a −1); a linha tracejada é o ano da conversão.',
    },
    problem2: {
        en: [
            'The published code treated those empty cells as <b>zeros</b>, and then always divided by 40. A relative year that nobody could observe was being counted as a year in which nothing burned.',
            'That would be harmless if it hit both windows equally. It does not. The historical baseline (t = −40 to −6) is only <b>45% observed</b>, while the pre-conversion window (t = −5 to −1) is <b>95% observed</b>. The zeros pushed the baseline down and barely touched the pre-conversion window — and the reported increase is the ratio between the two.',
            'In short: the calculation was saying “almost nothing burned in those early years” when the honest statement is “in those early years we could not see”. A measured zero and a missing value are not the same thing.',
        ],
        pt: [
            'O código publicado tratava essas células vazias como <b>zeros</b>, e depois dividia sempre por 40. Um ano relativo que ninguém tinha como observar estava sendo contado como um ano em que nada queimou.',
            'Isso seria inofensivo se atingisse as duas janelas por igual. Mas não atinge. A linha de base histórica (t = −40 a −6) é observada em apenas <b>45%</b> das células, enquanto a janela pré-conversão (t = −5 a −1) é observada em <b>95%</b>. Os zeros afundaram a linha de base e quase não tocaram na janela pré-conversão — e o aumento relatado é justamente a razão entre as duas.',
            'Resumindo: a conta estava dizendo “naqueles anos antigos quase não queimou”, quando o correto seria “naqueles anos antigos a gente não tinha como enxergar”. Um zero medido e um dado ausente não são a mesma coisa.',
        ],
    },

    fixTitle: { en: '2. What has already been corrected', pt: '2. O que já foi corrigido' },
    fix: {
        en: [
            'A relative year outside the series is now simply left out of the average, instead of entering it as a zero. Each relative year is averaged over the groups that actually have a value there.',
            'This is already in <code>n2_trajectory.py</code>, so Figures 4, 5 and 6, Table S1 and every chart under “New version” are drawn from the corrected numbers. Nothing else changed: same data, same windows, same hectares.',
            'The surge before conversion is still there and is still significant. What changed is its size — it was being overstated by roughly a factor of two — and the baseline, which is now a flat line instead of a slope that rose out of nowhere.',
        ],
        pt: [
            'Um ano relativo fora da série agora simplesmente fica de fora da média, em vez de entrar como zero. Cada ano relativo passa a ser a média apenas dos grupos que de fato têm valor ali.',
            'Isso já está no <code>n2_trajectory.py</code>, então as Figuras 4, 5 e 6, a Tabela S1 e todos os gráficos da aba “Nova versão” são desenhados com os números corrigidos. Nada mais mudou: mesmos dados, mesmas janelas, mesmos hectares.',
            'O aumento antes da conversão continua existindo e continua significativo. O que mudou foi o tamanho dele — estava superestimado em cerca de duas vezes — e a linha de base, que agora é uma reta plana em vez de uma subida que vinha do nada.',
        ],
    },

    ladderTitle: { en: '3. The two steps under evaluation', pt: '3. Os dois passos em avaliação' },
    ladder: {
        en: ['Each row changes one thing relative to the row above it. B is what the figures already do; C and D are what this page is asking you to decide about.'],
        pt: ['Cada linha muda uma única coisa em relação à linha anterior. O B é o que as figuras já fazem; o C e o D são sobre o que esta página pede uma decisão.'],
    },
    ladderNames: {
        B: { en: 'Correction applied: unobserved relative years left out, hectares',
             pt: 'Correção já aplicada: anos relativos não observados ficam de fora, em hectares' },
        C: { en: 'Burned fraction instead of hectares',
             pt: 'Fração queimada em vez de hectares' },
        D: { en: 'Balanced panel and windows of fixed length',
             pt: 'Painel balanceado e janelas de tamanho fixo' },
    },
    ladderRole: {
        B: { en: 'in the figures now', pt: 'já está nas figuras' },
        C: { en: 'candidate replacement', pt: 'candidato a substituir' },
        D: { en: 'supplementary', pt: 'suplementar' },
    },

    cTitle: { en: '4. Step C — burned fraction', pt: '4. Passo C — fração queimada' },
    cWhy: {
        en: [
            'Hectares are hard to compare across groups, because the groups are wildly different in size: 1987 converted 2.26 million hectares to pasture, 2016 converted around 300 thousand. An average in hectares across groups is therefore dominated by the big conversion years of the late 1980s, and a curve drawn in hectares partly tracks how much land was converted rather than how intensely it burned.',
            'Step C divides the hectares burned on a group by the hectares that group converted. The y axis then reads as <b>the share of the converted area that burns per year</b>, which is comparable across groups and across vegetation types, and is the quantity the comment on Figure 4 asked for.',
            'Everything else is identical to the corrected figures: all 40 groups, same windows, nothing filled with zero.',
        ],
        pt: [
            'Hectares são difíceis de comparar entre grupos, porque os grupos têm tamanhos muito diferentes: 1987 converteu 2,26 milhões de hectares em pastagem, e 2016 converteu cerca de 300 mil. Uma média em hectares entre grupos acaba dominada pelos grandes anos de conversão do fim dos anos 1980, e uma curva em hectares acompanha em parte o quanto de terra foi convertido, e não o quanto aquilo queimou.',
            'O passo C divide os hectares queimados em um grupo pelos hectares que aquele grupo converteu. O eixo y passa a ser <b>a proporção da área convertida que queima por ano</b>, que é comparável entre grupos e entre fitofisionomias, e é exatamente a grandeza que o comentário da Figura 4 pedia.',
            'Todo o resto é igual às figuras corrigidas: os 40 grupos, as mesmas janelas, nada preenchido com zero.',
        ],
    },
    cFinding: {
        en: 'The pasture curve goes from <b>1.23%</b> of the converted area burning per year in the baseline to <b>3.68%</b> in the five years before conversion; agriculture goes from <b>1.16%</b> to <b>9.65%</b>. Those are numbers a reader can picture, which hectares never were. The ordering by vegetation type also becomes readable rather than a reflection of how much of each type was converted: for pasture, Forest leads at 293%, then Grassland at 224%; for agriculture, Savanna leads at 761% and Forest comes last at 466%. Every 95% interval sits far from zero.',
        pt: 'A curva da pastagem vai de <b>1,23%</b> da área convertida queimando por ano na linha de base para <b>3,68%</b> nos cinco anos anteriores à conversão; a agricultura vai de <b>1,16%</b> para <b>9,65%</b>. São números que o leitor consegue imaginar, o que os hectares nunca foram. A ordem entre as fitofisionomias também passa a ser legível, em vez de refletir o quanto de cada tipo foi convertido: na pastagem, a Floresta lidera com 293%, seguida do Campo com 224%; na agricultura, a Savana lidera com 761% e a Floresta fica por último, com 466%. Todos os intervalos de 95% ficam longe de zero.',
    },

    dTitle: { en: '5. Step D — balanced panel', pt: '5. Passo D — painel balanceado' },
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

    paperTitle: { en: '6. What this changes in the manuscript', pt: '6. O que isso muda no manuscrito' },
    paperItems: {
        en: [
            'Figures 4, 5 and 6 and Table S1 are already redrawn with the correction; the numbers in sections 3.2 and 3.3 need to follow.',
            'Section 2.3 gains a sentence saying that a relative year outside the 1985–2025 series is excluded from the average rather than counted as zero burned area.',
            'If step C is adopted, Figures 4 to 6 become C4 to C6, the y axis changes from hectares to share of converted area, and the discussion of vegetation-type sensitivity (4.2) follows the new ordering.',
            'Step D goes to the supplement, supporting the post-conversion discussion (4.3) and the choice of a five-year window in 2.3.',
            'Section 4.6 gains the remaining limitation: without a control group, the surge cannot be separated from the fire that would have occurred anyway.',
        ],
        pt: [
            'As Figuras 4, 5 e 6 e a Tabela S1 já estão redesenhadas com a correção; os números das seções 3.2 e 3.3 precisam acompanhar.',
            'A seção 2.3 ganha uma frase dizendo que um ano relativo fora da série de 1985 a 2025 é excluído da média, em vez de contado como zero de área queimada.',
            'Se o passo C for adotado, as Figuras 4 a 6 viram C4 a C6, o eixo y passa de hectares para proporção da área convertida, e a discussão sobre sensibilidade por fitofisionomia (4.2) acompanha a nova ordem.',
            'O passo D vai para o suplementar, dando apoio à discussão pós-conversão (4.3) e à escolha da janela de cinco anos na 2.3.',
            'A seção 4.6 ganha a limitação que resta: sem um grupo controle, não dá para separar o aumento do fogo que teria ocorrido de qualquer forma.',
        ],
    },

    pendingTitle: { en: '7. What still needs reprocessing', pt: '7. O que ainda depende de reprocessamento' },
    pendingIntro: {
        en: 'Everything above was done with the tables already in the repository. Three of the comments cannot be answered that way.',
        pt: 'Tudo o que está acima foi feito com as tabelas que já estão no repositório. Três dos comentários não podem ser respondidos assim.',
    },
    pendingItems: {
        en: [
            '<b>Control group.</b> Separating the land-preparation signal from the fire that would have occurred anyway needs native vegetation pixels that were not converted, matched by vegetation type, region and year, and aligned to a pseudo-conversion year. That is a new Earth Engine export.',
            '<b>Fire frequency on windows of equal length.</b> The −40 to −1 and +1 to +40 periods are fixed inside the Earth Engine export, and per-pixel frequency cannot be recovered from aggregated area.',
            '<b>Composition of the trajectories.</b> The share of native vegetation that converts directly, that passes through another class first, and that stays native needs a transition matrix the current tables do not carry, although it is a cheap export.',
        ],
        pt: [
            '<b>Grupo controle.</b> Separar o sinal de preparo da terra do fogo que teria ocorrido de qualquer forma exige pixels de vegetação nativa não convertidos, pareados por fitofisionomia, região e ano, e alinhados a um pseudo-ano de conversão. Isso é um novo export no Earth Engine.',
            '<b>Frequência de fogo em janelas de mesmo comprimento.</b> Os períodos −40 a −1 e +1 a +40 estão fixados dentro do export do Earth Engine, e a frequência por pixel não é recuperável a partir de área agregada.',
            '<b>Composição das trajetórias.</b> A proporção de vegetação nativa que converte direto, que passa antes por outra classe e que permanece nativa exige uma matriz de transição que as tabelas atuais não carregam, embora seja um export barato.',
        ],
    },

    figNote: {
        en: 'The figures are drawn in English so they can go straight into the paper and the supplement.',
        pt: 'As figuras são geradas em inglês, para seguirem direto para o artigo e o material suplementar.',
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

    sec('stepc', 'cTitle', [
        ...L(TEXT.cWhy).map((p) => html('p', p)),
        finding(L(TEXT.cFinding)),
        seeFigures('fraction', L({ en: 'See Figures C4 to C6 under New version',
                                   pt: 'Veja as Figuras C4 a C6 na aba Nova versão' })),
        cTable(C.table),
    ], SCRIPT_C);

    sec('stepd', 'dTitle', [
        ...L(TEXT.dWhy).map((p) => html('p', p)),
        finding(L(TEXT.dFinding)),
        seeFigures('balanced', L({ en: 'See Figures D0 to D3 under New version',
                                   pt: 'Veja as Figuras D0 a D3 na aba Nova versão' })),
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

function coverageChart(cov) {
    const W = 760, H = 200, PADL = 44, PADB = 32, PADT = 26;
    const ts = cov.pasture.t, ns = cov.pasture.n, nmax = cov.pasture.n_total;
    const x = (t) => PADL + ((t + 40) / 80) * (W - PADL - 10);
    const y = (n) => PADT + (1 - n / nmax) * (H - PADT - PADB);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cov-chart', role: 'img' });
    svg.append(svgEl('rect', { x: x(-5), y: PADT, width: x(0) - x(-5), height: H - PADT - PADB, fill: '#3d5a35', opacity: '.10' }));
    const bw = (W - PADL - 10) / 81;
    ts.forEach((t, i) => svg.append(svgEl('rect', {
        x: x(t) - bw / 2 + 0.4, y: y(ns[i]), width: Math.max(bw - 0.8, 1), height: H - PADB - y(ns[i]),
        fill: t < 0 ? '#3d5a35' : '#d4a328', opacity: ns[i] < nmax / 2 ? '.45' : '.9' })));
    svg.append(svgEl('line', { x1: x(0), x2: x(0), y1: PADT, y2: H - PADB, stroke: '#000', 'stroke-width': '1.4', 'stroke-dasharray': '5 4' }));
    svg.append(svgEl('line', { x1: PADL, x2: W - 10, y1: H - PADB, y2: H - PADB, stroke: '#999', 'stroke-width': '1' }));
    [-40, -30, -20, -10, -5, 0, 10, 20, 30, 40].forEach((t) =>
        svg.append(svgEl('text', { x: x(t), y: H - PADB + 15, 'text-anchor': 'middle', class: 'cov-tick' }, String(t))));
    [0, 10, 20, 30, 40].forEach((n) =>
        svg.append(svgEl('text', { x: PADL - 8, y: y(n) + 4, 'text-anchor': 'end', class: 'cov-tick' }, String(n))));
    svg.append(svgEl('text', { x: PADL, y: H - 4, class: 'cov-axis' },
        L({ en: 'Years relative to conversion (t)', pt: 'Anos relativos à conversão (t)' })));
    svg.append(svgEl('text', { x: 4, y: 11, class: 'cov-axis' },
        L({ en: 'groups observed', pt: 'grupos observados' })));
    return el('div', { class: 'cov-wrap' }, svg);
}

function ladderTable(ladder) {
    const head = [L({ en: 'Step', pt: 'Passo' }), L({ en: 'What changes', pt: 'O que muda' }),
        L({ en: 'Status', pt: 'Situação' }), L({ en: 'Groups', pt: 'Grupos' }),
        L({ en: 'To pasture', pt: 'Para pastagem' }), L({ en: 'To agriculture', pt: 'Para agricultura' })];
    const byId = {};
    ladder.forEach((e) => { (byId[e.id] = byId[e.id] || {})[e.target] = e; });
    const rows = ['B', 'C', 'D'].map((id) => [id, L(TEXT.ladderNames[id]), L(TEXT.ladderRole[id]),
        String(byId[id].Pasture.groups), pct(byId[id].Pasture.increase), pct(byId[id].Agriculture.increase)]);
    return table(head, rows, (r, i) => (i === 1 ? 'highlight' : ''));
}

function cTable(rows) {
    const cols = [
        ['Native Vegetation Class', { en: 'Native vegetation', pt: 'Vegetação nativa' }, vegName],
        ['Converted To', { en: 'Converted to', pt: 'Convertida em' }, vegName],
        ['Baseline burned fraction (% yr-1)', { en: 'Baseline (% yr⁻¹)', pt: 'Linha de base (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Pre-conversion burned fraction (% yr-1)', { en: 'Pre-conversion (% yr⁻¹)', pt: 'Pré-conversão (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Relative increase (%)', { en: 'Increase vs baseline', pt: 'Aumento vs linha de base' }, (v) => pct(+v)],
        ['95% CI', { en: '95% CI', pt: 'IC 95%' }, (v) => v],
        ['Conversion groups (n)', { en: 'Groups', pt: 'Grupos' }, (v) => v],
    ];
    return table(cols.map((c) => L(c[1])), rows.map((r) => cols.map((c) => c[2](r[c[0]]))));
}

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

function seeFigures(anchor, label) {
    return el('p', { class: 'see-figures' },
        el('a', { class: 'btn', href: `newversion.html#${anchor}` }, label));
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
