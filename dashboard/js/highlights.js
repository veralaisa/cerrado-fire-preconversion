// Highlights page: graphical abstract and highlights of the journal.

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

    // "dev" becomes the date and id of the commit when the site is published (pages.yml), so that the browser never shows an old image
    // graphical abstract with its caption, in the language of the page; the file for the journal is the English one. Former version: images/graphical-abstract-previous.png
    const file = (lang) => `figures/graphical-abstract-${lang}.png?v=dev`;
    const button = (lang, label) => el('a', { class: 'btn', href: file(lang), download: `Graphical abstract - ${lang.toUpperCase()}.png` }, label);
    const alt = X('Graphical abstract: fire dynamics along the transition from native vegetation to pasture and agriculture in the Brazilian Cerrado', 'Graphical abstract: dinâmica do fogo ao longo da transição da vegetação nativa para pastagem e agricultura no Cerrado brasileiro');
    const caption = X('Before: five years before conversion; after: five years after. In panel 2, changes before conversion are relative to earlier years (t = −31 to −6), and changes after conversion are relative to the five years before; gray numbers are not significant (p ≥ 0.05). Panels 3 and 4 use all observed years. Panel 3 shows the converted area that burned in two or more years, with 95% confidence intervals. In panel 4, the green band marks the peak of burning before conversion (August–October). The share of annual burning rose from 6% to 24% in April–June in agriculture and from 19% to 33% in October–November in pasture. Conversions of 1990–2020 (1995–2020 for changes before conversion). Drawn by code from the analysis data.',
        'Antes: cinco anos antes da conversão; depois: cinco anos depois. No painel 2, as mudanças antes da conversão são relativas aos anos anteriores (t = −31 a −6), e as mudanças depois da conversão são relativas aos cinco anos antes; números em cinza não são significativos (p ≥ 0,05). Os painéis 3 e 4 usam todos os anos observados. O painel 3 mostra a área convertida que queimou em dois ou mais anos, com intervalos de confiança de 95%. No painel 4, a faixa verde marca o pico da queima antes da conversão (agosto–outubro). A parcela da queima anual subiu de 6% para 24% em abril–junho na agricultura e de 19% para 33% em outubro–novembro na pastagem. Conversões de 1990–2020 (1995–2020 nas mudanças antes da conversão). Desenhado por código a partir dos dados da análise.');
    // full title of the paper: the bar at the top has only the short one
    root.append(el('div', { class: 'paper-title' }, el('p', { lang: 'en' }, 'Fire dynamics along the transition from native vegetation to pasture and agriculture in the Brazilian Cerrado'),
        ...(LANG === 'pt' ? [el('p', { class: 'title-pt' }, 'Dinâmica do fogo ao longo da transição da vegetação nativa para pastagem e agricultura no Cerrado brasileiro')] : [])));
    root.append(el('section', { class: 'section', id: 'graphical-abstract' }, el('h2', {}, 'Graphical abstract'),
        el('a', { href: file(LANG), target: '_blank' }, el('img', { src: file(LANG), alt, class: 'ga', width: 2656, height: 1062 })),
        el('p', { class: 'paper-caption' }, el('strong', {}, 'Graphical abstract.'), ` ${caption}`),
        el('p', { class: 'ga-downloads' }, el('span', {}, X('Download (PNG, 1000 dpi):', 'Baixar (PNG, 1000 dpi):')), button('en', X('English', 'Inglês (submissão)')), button('pt', X('Portuguese', 'Português')))));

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
