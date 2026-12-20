// Robustness page: what was tested after the co-authors' comments on the sample
// design, and what changed. Figures and numbers come from the build produced by
// analysis/n2b_balanced.py; the narrative lives here, in both languages.

const REPO_R = 'https://github.com/veralaisa/cerrado-fire-preconversion';
const SCRIPT_R = 'analysis/n2b_balanced.py';
const pct = (v, d = 0) => (v === null || v === undefined || isNaN(v) ? '—' : v.toFixed(d) + '%');

// ------------------------------------------------------------------ narrative
const TEXT = {
    intro: {
        en: [
            'Three comments on the manuscript questioned the sample design behind Figures 4 to 6: whether the trajectories are built on a fixed set of pixels, whether the reported increases are inflated because older conversions have less history, and whether the post-conversion decline is an artefact of a shorter window. This page answers them with the data already in the repository, without reprocessing anything in Earth Engine.',
            'The short version: <b>the pre-conversion fire surge is real and highly significant, but the published magnitudes are inflated by roughly three to ten times</b>, and the ranking of vegetation types changes once the design is corrected.',
        ],
        pt: [
            'Três comentários no manuscrito questionaram o desenho amostral por trás das Figuras 4 a 6: se as trajetórias são construídas sobre um conjunto fixo de pixels, se os aumentos relatados estão inflados porque conversões mais antigas têm menos histórico, e se a queda depois da conversão é um artefato de uma janela mais curta. Esta página responde a esses pontos usando apenas os dados que já estão no repositório, sem reprocessar nada no Earth Engine.',
            'Em resumo: <b>o aumento do fogo antes da conversão é real e altamente significativo, mas as magnitudes publicadas estão infladas em cerca de três a dez vezes</b>, e a ordem entre as fitofisionomias muda quando o desenho é corrigido.',
        ],
    },
    problemTitle: { en: '1. The problem: the baseline window is mostly unobserved', pt: '1. O problema: a janela de referência quase não é observada' },
    problem: {
        en: [
            'Each conversion year is a <b>cohort</b>: all the pixels that changed from native vegetation to pasture or agriculture in that year. The fire history of a cohort is then read in <b>relative years</b> (t), where t = 0 is the conversion year.',
            'Because the series only runs from 1985 to 2025, a cohort can only be observed over part of the t axis. The 2025 cohort is the only one with data at t = −40; the 1986 cohort has no data before t = −1. The chart below counts, for each relative year, how many of the 40 cohorts actually have an observation.',
            'In <code>n2_trajectory.py</code> the matrix of cohorts by relative year is built with <code>unstack(fill_value=0)</code> and <code>reindex(…, fill_value=0)</code>, so <b>a relative year that the series does not cover is treated as a year with zero burned area</b>, and the mean is always divided by 40. The deep baseline (t = −40 to −6) is therefore mostly structural zeros, while the pre-conversion window (t = −5 to −1) is almost fully observed. That alone pushes the baseline down and the ratio up.',
        ],
        pt: [
            'Cada ano de conversão forma um <b>grupo de conversão</b> (ou coorte): todos os pixels que mudaram de vegetação nativa para pastagem ou agricultura naquele ano. O histórico de fogo de um grupo é então lido em <b>anos relativos</b> (t), em que t = 0 é o ano da conversão.',
            'Como a série vai apenas de 1985 a 2025, cada grupo só pode ser observado em parte do eixo t. O grupo de 2025 é o único com dado em t = −40; o grupo de 1986 não tem nenhum dado antes de t = −1. O gráfico abaixo conta, para cada ano relativo, quantos dos 40 grupos de fato têm observação.',
            'No <code>n2_trajectory.py</code>, a matriz de grupos por ano relativo é montada com <code>unstack(fill_value=0)</code> e <code>reindex(…, fill_value=0)</code>. Ou seja, <b>um ano relativo que a série não cobre é tratado como um ano com zero de área queimada</b>, e a média é sempre dividida por 40. A linha de base profunda (t = −40 a −6) fica então composta majoritariamente por zeros estruturais, enquanto a janela pré-conversão (t = −5 a −1) é quase totalmente observada. Só isso já derruba a linha de base e infla a razão.',
        ],
    },
    coverageCaption: {
        en: 'Number of conversion cohorts with an observation at each relative year. The shaded band is the pre-conversion window (t = −5 to −1); the dashed line is the conversion year.',
        pt: 'Número de grupos de conversão com observação em cada ano relativo. A faixa sombreada é a janela pré-conversão (t = −5 a −1); a linha tracejada é o ano da conversão.',
    },
    ladderTitle: { en: '2. How much each choice is worth', pt: '2. Quanto cada escolha pesa' },
    ladder: {
        en: ['Each row changes one thing relative to the row above it, so the distance between the published number and the corrected one can be attributed step by step.'],
        pt: ['Cada linha muda uma única coisa em relação à linha anterior, de modo que a distância entre o número publicado e o corrigido pode ser atribuída passo a passo.'],
    },
    ladderAfter: {
        en: ['Step B removes the structural zeros. Step C replaces hectares with the <b>burned fraction</b>: the hectares burned on a cohort divided by the hectares that cohort converted. This matters because cohorts differ enormously in size, and a mean over cohorts in hectares is dominated by the large conversion years of the late 1980s. Step D keeps only the cohorts observed across every window, with windows of fixed length.'],
        pt: ['O passo B remove os zeros estruturais. O passo C troca hectares pela <b>fração queimada</b>: os hectares queimados em um grupo divididos pelos hectares que aquele grupo converteu. Isso importa porque os grupos têm tamanhos muito diferentes, e uma média de hectares entre grupos acaba dominada pelos grandes anos de conversão do fim dos anos 1980. O passo D mantém apenas os grupos observados em todas as janelas, com janelas de comprimento fixo.'],
    },
    specTitle: { en: '3. The corrected specification', pt: '3. A especificação corrigida' },
    spec: {
        en: [
            'The balanced panel keeps only the cohorts that have a complete observation in all three windows, so every point on the curve is computed on <b>the same cohorts</b>. Nothing is filled with zero: a year outside the series is simply absent, not counted as no fire.',
            'The test unit also changes. The published Welch t-test compares relative years (n ≈ 5 against n ≈ 35), but consecutive relative years of the same cohorts are not independent observations. Here the unit is the cohort: a <b>paired Wilcoxon test</b> and a <b>95% confidence interval by bootstrap over cohorts</b>.',
        ],
        pt: [
            'O painel balanceado mantém apenas os grupos com observação completa nas três janelas, de modo que cada ponto da curva é calculado sobre <b>os mesmos grupos</b>. Nada é preenchido com zero: um ano fora da série simplesmente não entra, em vez de ser contado como ausência de fogo.',
            'A unidade do teste também muda. O teste t de Welch publicado compara anos relativos (n ≈ 5 contra n ≈ 35), mas anos relativos consecutivos dos mesmos grupos não são observações independentes. Aqui a unidade é o grupo de conversão: um <b>teste de Wilcoxon pareado</b> e um <b>intervalo de confiança de 95% por bootstrap sobre os grupos</b>.',
        ],
    },
    figATitle: { en: '4. Corrected trajectory', pt: '4. Trajetória corrigida' },
    figARead: {
        en: 'The upper panels show the burned area as a percentage of the area each cohort converted. The coloured line is the balanced panel; the grey dashed line is the same calculation over every observed cohort, for comparison. The lower panels show how many cohorts each point rests on.',
        pt: 'Os painéis de cima mostram a área queimada como porcentagem da área que cada grupo converteu. A linha colorida é o painel balanceado; a linha cinza tracejada é o mesmo cálculo sobre todos os grupos observados, para comparação. Os painéis de baixo mostram sobre quantos grupos cada ponto se apoia.',
    },
    figAFind: {
        en: 'The surge survives: pasture goes from <b>1.59%</b> of the cohort area burning per year in the baseline to <b>3.75%</b> in the five years before conversion; agriculture goes from <b>1.99%</b> to <b>10.1%</b>. The peak is at t = −1 for pasture and t = −2 for agriculture, not at t = 0. After conversion the curve falls steeply, but the excess over the baseline is concentrated in t = +1 and +2, which is residual clearing fire, and then crosses below the baseline. That is the answer to the comment asking how fire can be said to decline while still sitting above the baseline: both are true, at different moments and for different vegetation types.',
        pt: 'O aumento se confirma: a pastagem vai de <b>1,59%</b> da área do grupo queimando por ano na linha de base para <b>3,75%</b> nos cinco anos anteriores à conversão; a agricultura vai de <b>1,99%</b> para <b>10,1%</b>. O pico está em t = −1 na pastagem e em t = −2 na agricultura, e não em t = 0. Depois da conversão a curva cai de forma acentuada, mas o excedente em relação à linha de base se concentra em t = +1 e +2, que é fogo residual de limpeza, e em seguida cruza para baixo da linha de base. Essa é a resposta ao comentário que pergunta como se pode dizer que o fogo diminuiu se ele ainda está acima da linha de base: as duas coisas são verdadeiras, em momentos diferentes e para fitofisionomias diferentes.',
    },
    figBTitle: { en: '5. By native vegetation type', pt: '5. Por fitofisionomia' },
    figBRead: {
        en: 'The same balanced panel, split by the native vegetation that was converted. The dash-dotted line in each panel is that panel\u2019s own historical baseline.',
        pt: 'O mesmo painel balanceado, separado pela vegetação nativa que foi convertida. A linha traço-ponto em cada painel é a linha de base histórica daquele painel.',
    },
    figBFind: {
        en: 'This is the result that most affects the text: <b>the ranking of vegetation types changes</b>. Under the current method Forest → pasture (797%) sat just above Savanna (538%); on the balanced panel Forest stands clearly apart and Grassland falls to last. For agriculture, Wetlands move to the top. Forest → agriculture, reported as non-significant (p = 0.099) under the Welch test, becomes highly significant once the test unit is the cohort, so the sentence in section 3.3 about high variance in high-biomass areas no longer applies. The post-conversion behaviour also splits: Forest → pasture stays <b>149% above</b> its baseline, while Grassland → pasture ends <b>32% below</b> it.',
        pt: 'Este é o resultado que mais afeta o texto: <b>a ordem entre as fitofisionomias muda</b>. Pelo método atual, Floresta → pastagem (797%) ficava logo acima de Savana (538%); no painel balanceado, a Floresta se destaca com clareza e o Campo cai para último. Na agricultura, o Campo alagado passa a liderar. Floresta → agricultura, relatada como não significativa (p = 0,099) no teste de Welch, torna-se altamente significativa quando a unidade do teste é o grupo de conversão, de modo que a frase da seção 3.3 sobre alta variância em áreas de alta biomassa deixa de se aplicar. O comportamento pós-conversão também se divide: Floresta → pastagem permanece <b>149% acima</b> da sua linha de base, enquanto Campo → pastagem termina <b>32% abaixo</b> dela.',
    },
    rankCaption: {
        en: 'Increase in burned area in the pre-conversion window relative to the baseline: published estimate against the balanced panel.',
        pt: 'Aumento da área queimada na janela pré-conversão em relação à linha de base: estimativa publicada contra o painel balanceado.',
    },
    figCTitle: { en: '6. Sensitivity to the choice of baseline', pt: '6. Sensibilidade à escolha da linha de base' },
    figCRead: {
        en: 'Panel A repeats the estimate with baselines of different depths, each with its 95% confidence interval; panel B compares the published estimate with the balanced one for every vegetation type.',
        pt: 'O painel A repete a estimativa com linhas de base de profundidades diferentes, cada uma com seu intervalo de confiança de 95%; o painel B compara a estimativa publicada com a balanceada para cada fitofisionomia.',
    },
    figCFind: {
        en: 'The increase grows steadily with the depth of the baseline, and it does so even when the set of cohorts is held fixed: with cohorts from 2005 to 2020, a baseline starting at t = −10 gives +109%, at t = −15 gives +146%, at t = −20 gives +170% for pasture. <b>There is no step at t = −5: there is a long ramp that starts around t = −10.</b> The five-year window is a convention taken from the literature, not a threshold observed in these data. Saying so in the methods anticipates the obvious reviewer question about why five years. Whatever the choice, every interval stays far from zero, so the direction of the result does not depend on it.',
        pt: 'O aumento cresce de forma consistente com a profundidade da linha de base, e isso acontece mesmo mantendo fixo o conjunto de grupos: com os de 2005 a 2020, uma linha de base começando em t = −10 dá +109%, em t = −15 dá +146%, e em t = −20 dá +170% para a pastagem. <b>Não existe um degrau em t = −5: existe uma rampa longa, que começa por volta de t = −10.</b> A janela de cinco anos é uma convenção vinda da literatura, e não um limiar observado nestes dados. Dizer isso nos métodos antecipa a pergunta óbvia do revisor sobre por que cinco anos. Seja qual for a escolha, todos os intervalos ficam longe de zero, então a direção do resultado não depende dela.',
    },
    tableTitle: { en: '7. Full results of the balanced panel', pt: '7. Resultados completos do painel balanceado' },
    tableRead: {
        en: 'Burned fractions are the percentage of the converted area that burns per year in each window. The p-value is a paired Wilcoxon test over cohorts.',
        pt: 'As frações queimadas são a porcentagem da área convertida que queima por ano em cada janela. O valor de p é de um teste de Wilcoxon pareado sobre os grupos.',
    },
    paperTitle: { en: '8. What this changes in the manuscript', pt: '8. O que isso muda no manuscrito' },
    paperItems: {
        en: [
            'Figures 4, 5 and 6 and Table S1 keep their place, but are recalculated on the balanced panel and expressed as burned fraction.',
            'The headline numbers change: +574% becomes about +136% for pasture, and +1,699% becomes about +410% for agriculture.',
            'Section 2.3 gains a paragraph describing the balanced panel, the fixed windows and the cohort-level test.',
            'Section 3.3 is rewritten with the new values, and the sentence attributing non-significance to high variance in forest is removed.',
            'The discussion of vegetation-type sensitivity (4.2) follows the new ranking.',
            'The post-conversion discussion (4.3) distinguishes the decline relative to the pre-conversion peak from the position relative to the historical baseline, which differs by vegetation type.',
            'The three figures on this page go to the supplement as robustness checks.',
        ],
        pt: [
            'As Figuras 4, 5 e 6 e a Tabela S1 continuam onde estão, mas recalculadas no painel balanceado e expressas em fração queimada.',
            'Os números de destaque mudam: +574% passa a cerca de +136% na pastagem, e +1.699% passa a cerca de +410% na agricultura.',
            'A seção 2.3 ganha um parágrafo descrevendo o painel balanceado, as janelas fixas e o teste no nível do grupo de conversão.',
            'A seção 3.3 é reescrita com os novos valores, e sai a frase que atribui a não significância à alta variância na floresta.',
            'A discussão sobre sensibilidade por fitofisionomia (4.2) acompanha a nova ordem.',
            'A discussão pós-conversão (4.3) separa a queda em relação ao pico pré-conversão da posição em relação à linha de base histórica, que varia conforme a fitofisionomia.',
            'As três figuras desta página vão para o material suplementar como testes de robustez.',
        ],
    },
    pendingTitle: { en: '9. What still needs reprocessing', pt: '9. O que ainda depende de reprocessamento' },
    pendingIntro: {
        en: 'Everything above was done with the tables already in the repository. Three of the comments cannot be answered that way.',
        pt: 'Tudo o que está acima foi feito com as tabelas que já estão no repositório. Três dos comentários não podem ser respondidos assim.',
    },
    pendingItems: {
        en: [
            '<b>Control group.</b> Separating the land-preparation signal from the fire that would have occurred anyway requires native vegetation pixels that were not converted, matched by vegetation type, region and year, and aligned to a pseudo-conversion year. This needs a new Earth Engine export.',
            '<b>Fire frequency on windows of equal length.</b> The −40 to −1 and +1 to +40 periods are fixed inside the Earth Engine export, and per-pixel frequency cannot be recovered from aggregated area.',
            '<b>Composition of the trajectories.</b> The share of native vegetation that converts directly, that passes through another class first, and that remains native requires a transition matrix that is not in the current tables, although it is a cheap export.',
        ],
        pt: [
            '<b>Grupo controle.</b> Separar o sinal de preparo da terra do fogo que teria ocorrido de qualquer forma exige pixels de vegetação nativa não convertidos, pareados por fitofisionomia, região e ano, e alinhados a um pseudo-ano de conversão. Isso requer um novo export no Earth Engine.',
            '<b>Frequência de fogo em janelas de mesmo comprimento.</b> Os períodos −40 a −1 e +1 a +40 estão fixados dentro do export do Earth Engine, e a frequência por pixel não é recuperável a partir de área agregada.',
            '<b>Composição das trajetórias.</b> A proporção de vegetação nativa que converte direto, que passa antes por outra classe e que permanece nativa exige uma matriz de transição que não está nas tabelas atuais, embora seja um export barato.',
        ],
    },
};

// --------------------------------------------------------------------- render
document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    try {
        const manifest = await (await fetch('manifest.json', { cache: 'no-store' })).json();
        const entry = manifest.find((nb) => nb.script === 'n2b_balanced.py');
        if (!entry || entry.status !== 'ok') {
            root.append(el('div', { class: 'pending' }, el('p', {},
                L({ en: 'The robustness script has not produced its outputs in this build yet.',
                    pt: 'O script de robustez ainda não produziu suas saídas nesta compilação.' }))));
            return;
        }
        const d = await (await fetch('data/fig-balanced.json', { cache: 'no-store' })).json();
        build(root, d);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = L({ en: 'Could not load the results: ', pt: 'Não foi possível carregar os resultados: ' }) + err.message;
        box.style.display = 'block';
    }
});

function build(root, d) {
    const toc = [];
    const sec = (id, titleKey, nodes) => {
        const s = el('section', { class: 'section', id });
        s.append(el('h2', {}, L(TEXT[titleKey])));
        nodes.forEach((n) => s.append(n));
        s.append(el('p', { class: 'source' }, 'Script: ', el('a', { href: `${REPO_R}/blob/main/${SCRIPT_R}` }, SCRIPT_R)));
        root.append(s);
        toc.push([id, L(TEXT[titleKey])]);
    };

    // intro (no number, no script note)
    const intro = el('section', { class: 'section lead' });
    L(TEXT.intro).forEach((p) => intro.append(html('p', p)));
    root.append(intro);

    sec('problem', 'problemTitle', [
        ...L(TEXT.problem).map((p) => html('p', p)),
        coverageChart(d.coverage),
        el('p', { class: 'caption' }, L(TEXT.coverageCaption)),
    ]);

    sec('ladder', 'ladderTitle', [
        ...L(TEXT.ladder).map((p) => html('p', p)),
        ladderTable(d.estimators),
        ...L(TEXT.ladderAfter).map((p) => html('p', p)),
    ]);

    sec('spec', 'specTitle', [specBox(d.spec), ...L(TEXT.spec).map((p) => html('p', p))]);

    sec('traj', 'figATitle', [
        html('p', L(TEXT.figARead)),
        html('p', L({ en: '', pt: '<i>As figuras são geradas em inglês, para seguirem direto para o artigo e o material suplementar.</i>' })),
        figure('fSbal-a-event-study-balanced'),
        finding(L(TEXT.figAFind)),
    ]);

    sec('byveg', 'figBTitle', [
        html('p', L(TEXT.figBRead)),
        figure('fSbal-b-event-study-by-vegetation'),
        finding(L(TEXT.figBFind)),
        rankTable(d.comparison),
        el('p', { class: 'caption' }, L(TEXT.rankCaption)),
    ]);

    sec('sens', 'figCTitle', [
        html('p', L(TEXT.figCRead)),
        figure('fSbal-c-sensitivity-and-comparison'),
        finding(L(TEXT.figCFind)),
    ]);

    sec('table', 'tableTitle', [html('p', L(TEXT.tableRead)), balancedTable(d.table)]);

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

// -------------------------------------------------------------------- pieces
function specBox(spec) {
    const win = (w) => `t = ${w[0]} ${LANG === 'pt' ? 'a' : 'to'} ${w[1]}`;
    const rows = [
        [L({ en: 'Historical baseline', pt: 'Linha de base histórica' }), win(spec.baseline)],
        [L({ en: 'Pre-conversion window', pt: 'Janela pré-conversão' }), win(spec.pre)],
        [L({ en: 'Post-conversion window', pt: 'Janela pós-conversão' }), win(spec.post)],
        [L({ en: 'Metric', pt: 'Métrica' }), L({ en: 'burned area ÷ area converted by the cohort', pt: 'área queimada ÷ área convertida pelo grupo' })],
        [L({ en: 'Cohorts kept', pt: 'Grupos mantidos' }), L({ en: 'only those observed in all three windows', pt: 'apenas os observados nas três janelas' })],
        [L({ en: 'Test', pt: 'Teste' }), L({ en: 'paired Wilcoxon over cohorts + bootstrap 95% CI', pt: 'Wilcoxon pareado sobre os grupos + IC 95% por bootstrap' })],
    ];
    const dl = el('dl', { class: 'spec-box' });
    rows.forEach(([k, v]) => { dl.append(el('dt', {}, k), el('dd', {}, v)); });
    return dl;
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
    [-40, -30, -20, -10, -5, 0, 10, 20, 30, 40].forEach((t) => {
        svg.append(svgEl('text', { x: x(t), y: H - PADB + 15, 'text-anchor': 'middle', class: 'cov-tick' }, String(t)));
    });
    [0, 10, 20, 30, 40].forEach((n) => {
        svg.append(svgEl('text', { x: PADL - 8, y: y(n) + 4, 'text-anchor': 'end', class: 'cov-tick' }, String(n)));
    });
    svg.append(svgEl('text', { x: PADL, y: H - 4, class: 'cov-axis' },
        L({ en: 'Years relative to conversion (t)', pt: 'Anos relativos à conversão (t)' })));
    svg.append(svgEl('text', { x: 4, y: 11, class: 'cov-axis' },
        L({ en: 'cohorts observed', pt: 'grupos observados' })));
    return el('div', { class: 'cov-wrap' }, svg);
}

function ladderTable(est) {
    const head = [L({ en: 'Step', pt: 'Passo' }), L({ en: 'What changes', pt: 'O que muda' }),
        L({ en: 'Cohorts', pt: 'Grupos' }), L({ en: 'To pasture', pt: 'Para pastagem' }),
        L({ en: 'To agriculture', pt: 'Para agricultura' })];
    const names = {
        A: { en: 'Current method: hectares, unobserved relative years filled with 0',
             pt: 'Método atual: hectares, anos relativos não observados preenchidos com 0' },
        B: { en: 'Same, but unobserved relative years excluded instead of set to 0',
             pt: 'O mesmo, mas excluindo os anos relativos não observados em vez de zerá-los' },
        C: { en: 'Burned fraction instead of hectares',
             pt: 'Fração queimada em vez de hectares' },
        D: { en: 'Balanced panel and fixed windows',
             pt: 'Painel balanceado e janelas de tamanho fixo' },
    };
    const byId = {};
    est.forEach((e) => { (byId[e.id] = byId[e.id] || {})[e.target] = e; });
    const rows = ['A', 'B', 'C', 'D'].map((id) => [id, L(names[id]), String(byId[id].Pasture.cohorts),
        pct(byId[id].Pasture.increase), pct(byId[id].Agriculture.increase)]);
    return table(head, rows, (r, i) => (i === 3 ? 'highlight' : ''));
}

function rankTable(comp) {
    const names = { 'All native\nvegetation': { en: 'All native vegetation', pt: 'Toda a vegetação nativa' } };
    const head = [L({ en: 'Native vegetation', pt: 'Vegetação nativa' }),
        L({ en: 'Pasture: published', pt: 'Pastagem: publicado' }), L({ en: 'Pasture: balanced', pt: 'Pastagem: balanceado' }),
        L({ en: 'Agriculture: published', pt: 'Agricultura: publicado' }), L({ en: 'Agriculture: balanced', pt: 'Agricultura: balanceado' })];
    const labels = [...new Set(comp.map((c) => c.label))];
    const get = (lbl, tg) => comp.find((c) => c.label === lbl && c.target === tg) || {};
    const rows = labels.map((lbl) => [names[lbl] ? L(names[lbl]) : vegName(lbl),
        pct(get(lbl, 'Pasture').old), pct(get(lbl, 'Pasture').new),
        pct(get(lbl, 'Agriculture').old), pct(get(lbl, 'Agriculture').new)]);
    return table(head, rows);
}

const VEG_PT = {
    'Cerrado (Native Vegetation Aggregate)': 'Cerrado (vegetação nativa agregada)',
    Forest: 'Floresta', Savanna: 'Savana', Grassland: 'Campo', Wetlands: 'Campo alagado',
};
const vegName = (v) => (LANG === 'pt' && VEG_PT[v] ? VEG_PT[v] : v);

function balancedTable(rows) {
    const cols = [
        ['Native Vegetation Class', { en: 'Native vegetation', pt: 'Vegetação nativa' }, vegName],
        ['Converted To', { en: 'Converted to', pt: 'Convertida em' }, (v) => L({ en: v, pt: v === 'Pasture' ? 'Pastagem' : 'Agricultura' })],
        ['Cohorts (n)', { en: 'Cohorts', pt: 'Grupos' }, (v) => v],
        ['Baseline burned fraction (% yr-1)', { en: 'Baseline (% yr⁻¹)', pt: 'Linha de base (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Pre-conversion burned fraction (% yr-1)', { en: 'Pre-conversion (% yr⁻¹)', pt: 'Pré-conversão (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Post-conversion burned fraction (% yr-1)', { en: 'Post-conversion (% yr⁻¹)', pt: 'Pós-conversão (% ano⁻¹)' }, (v) => (+v).toFixed(2)],
        ['Relative fire increase (%)', { en: 'Increase vs baseline', pt: 'Aumento vs linha de base' }, (v) => pct(+v)],
        ['95% CI', { en: '95% CI', pt: 'IC 95%' }, (v) => v],
        ['Post vs baseline (%)', { en: 'Post vs baseline', pt: 'Pós vs linha de base' }, (v) => pct(+v)],
        ['Post vs pre-conversion (%)', { en: 'Post vs pre-conversion', pt: 'Pós vs pré-conversão' }, (v) => pct(+v)],
        ['p-value (paired Wilcoxon)', { en: 'p (Wilcoxon)', pt: 'p (Wilcoxon)' }, (v) => (+v < 1e-5 ? '< 0.00001' : (+v).toFixed(5))],
    ];
    return table(cols.map((c) => L(c[1])), rows.map((r) => cols.map((c) => c[2](r[c[0]]))));
}

function table(head, rows, rowClass) {
    const t = el('table', { class: 'data-table' });
    t.append(el('thead', {}, el('tr', {}, ...head.map((h) => el('th', {}, h)))));
    const tb = el('tbody');
    rows.forEach((r, i) => {
        const tr = el('tr', rowClass && rowClass(r, i) ? { class: rowClass(r, i) } : {});
        r.forEach((c) => tr.append(el('td', {}, String(c))));
        tb.append(tr);
    });
    t.append(tb);
    return el('div', { class: 'table-container' }, t);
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
    box.append(el('h3', {}, L({ en: 'What it shows', pt: 'O que mostra' })));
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
