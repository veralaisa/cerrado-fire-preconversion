// Highlights page: graphical abstract (analysis/graphical_abstract.py) and highlights of the journal.

// Journal rule: 3 to 5 items of up to 85 characters, spaces included. The English text goes to the journal: change it only with the author.
const HIGHLIGHTS = {
    en: ['Pixel-level fire history before and after conversion in the Cerrado, 1985–2025',
        'Forest burned area doubled before conversion to pasture, tripled for agriculture',
        'After conversion, burned area was 53% lower in pasture and 77% lower in agriculture',
        'Burning share rose in April–June in agriculture and October–November in pasture',
        'Less fire after conversion reflects native vegetation loss, not ecological recovery'],
    pt: ['História do fogo por pixel antes e depois da conversão no Cerrado, 1985–2025',
        'A área queimada na Floresta dobrou antes da pastagem e triplicou antes da agricultura',
        'Após a conversão, a área queimada foi 53% menor na pastagem e 77% na agricultura',
        'Parcela da queima subiu em abril–junho na agricultura e outubro–novembro na pastagem',
        'Menos fogo após conversão reflete perda da vegetação nativa, e não sua recuperação'],
};

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    console.table(HIGHLIGHTS.en.map((text) => ({ text, characters: [...text].length, ok: [...text].length <= 85 })));

    // graphical abstract, in the language of the page; the files for the journal are the English ones
    const file = (lang, ext) => `figures/graphical-abstract-${lang}.${ext}`;
    const alt = X('Graphical abstract: fire dynamics along the transition from native vegetation to pasture and agriculture in the Brazilian Cerrado', 'Graphical abstract: dinâmica do fogo ao longo da transição da vegetação nativa para pastagem e agricultura no Cerrado brasileiro');
    const downloads = (lang, label) => el('p', { class: 'ga-downloads' }, el('span', {}, label), ...['png', 'pdf', 'tiff'].map((ext) => el('a', { class: 'btn', href: file(lang, ext), download: `Graphical abstract - ${lang.toUpperCase()}.${ext}` }, ext.toUpperCase())));
    // full title of the paper: the bar at the top has only the short one
    root.append(el('div', { class: 'paper-title' }, el('p', { lang: 'en' }, 'Fire dynamics along the transition from native vegetation to pasture and agriculture in the Brazilian Cerrado'),
        ...(LANG === 'pt' ? [el('p', { class: 'title-pt' }, 'Dinâmica do fogo ao longo da transição da vegetação nativa para pastagem e agricultura no Cerrado brasileiro')] : [])));
    root.append(el('section', { class: 'section', id: 'graphical-abstract' }, el('h2', {}, 'Graphical abstract'),
        el('a', { href: file(LANG, 'png'), target: '_blank' }, el('img', { src: file(LANG, 'png'), alt, class: 'ga', width: 2656, height: 1062 })),
        downloads('en', X('Download (submission):', 'Baixar em inglês (submissão):')),
        ...(LANG === 'pt' ? [downloads('pt', 'Baixar em português:')] : []),
        // versions A and C, drawn before the final one (B, above) was chosen; images kept in dashboard/images
        el('h3', { id: 'graphical-abstract-versions' }, X('Other versions', 'Outras versões')),
        el('p', {}, X('The figure above is version B, the final one. Versions A and C are kept only for comparison.', 'A figura acima é a versão B, a final. As versões A e C ficam aqui só para comparação.')),
        ...[['A', X('Version A: heat map by conversion year', 'Versão A: mapa de calor por ano de conversão')], ['C', X('Version C: illustrated forest', 'Versão C: floresta ilustrada')]].flatMap(([v, text]) => {
            const src = `images/graphical-abstract-version-${v}.png`;
            return [el('p', { class: 'ga-downloads' }, el('span', {}, text), el('a', { class: 'btn', href: src, download: `Graphical abstract - version ${v}.png` }, 'PNG')),
                el('a', { href: src, target: '_blank' }, el('img', { src, alt: text, class: 'ga', width: 2656, height: 1062, loading: 'lazy' }))];
        })));

    // highlights
    const label = X('Copy highlights', 'Copiar highlights em inglês'), copy = el('button', { class: 'btn', type: 'button' }, label);
    copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(HIGHLIGHTS.en.join('\n')); copy.textContent = X('Copied', 'Copiado'); }
        catch { copy.textContent = X('Could not copy', 'Não foi possível copiar'); }
        setTimeout(() => { copy.textContent = label; }, 1800);
    });
    root.append(el('section', { class: 'section', id: 'highlights' }, el('h2', {}, 'Highlights'),
        el('ul', { class: 'spaced' }, ...HIGHLIGHTS[LANG === 'pt' ? 'pt' : 'en'].map((t) => el('li', {}, t))), el('p', {}, copy)));
});
