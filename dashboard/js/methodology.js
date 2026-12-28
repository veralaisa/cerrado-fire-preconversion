// Methods page: the workflow (Figure 2) and five short items. The full text is in the manuscript.

const METHODS = [
    { en: ['Data', 'MapBiomas annual land cover (Collection 11) and burned area (Collection 5.1), 30 m, 1985–2025.'],
        pt: ['Dados', 'Cobertura da terra (Coleção 11) e área queimada (Coleção 5.1) anuais do MapBiomas, 30 m, 1985–2025.'] },
    { en: ['Conversion', 'Direct change from native vegetation to pasture or agriculture between consecutive years; the conversion year is t = 0.'],
        pt: ['Conversão', 'Mudança direta de vegetação nativa para pastagem ou agricultura entre anos consecutivos; o ano da conversão é t = 0.'] },
    { en: ['Five-year window', 'The five years before and after conversion are compared in the same areas, converted in 1990–2020.'],
        pt: ['Janela de cinco anos', 'Os cinco anos antes e depois da conversão são comparados nas mesmas áreas, convertidas em 1990–2020.'] },
    { en: ['Frequency and NFFC', 'Years with fire in each pixel; in 15 km² hexagons, NFFC = (after − before) / (after + before) of the mean annual frequency.'],
        pt: ['Frequência e NFFC', 'Anos com fogo em cada pixel; em hexágonos de 15 km², NFFC = (depois − antes) / (depois + antes) da frequência média anual.'] },
    { en: ['Tests', 'Block bootstrap over conversion years; trends, Mann–Kendall; Holm correction, p < 0.05.'],
        pt: ['Testes', 'Bootstrap em blocos de anos de conversão; tendências, Mann–Kendall; correção de Holm, p < 0,05.'] },
];

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('content').append(el('section', { class: 'section', id: 'fig-2' }),
        el('section', { class: 'section' }, el('ul', { class: 'methods' }, ...METHODS.map((m) => { const [name, text] = L(m); return el('li', {}, el('strong', {}, `${name}. `), text); }))));
    card({ id: 'fig2', image: 'figures/figure-2-workflow.png' });
});
