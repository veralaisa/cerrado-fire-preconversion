// Highlights page: graphical abstract (analysis/graphical_abstract.py), highlights of the journal and key messages.
// The key messages and their charts are drawn by keyMessages() in explore.js.

// Journal rule: 3 to 5 items of up to 85 characters, spaces included. The English text goes to the journal: change it only with the author.
const HIGHLIGHTS = {
    en: ['Fire history was reconstructed per pixel before and after conversion (1985–2025)',
        'In forest, burned area doubled before pasture and tripled before agriculture',
        'After conversion, burned area was 53% lower in pasture and 77% in agriculture',
        'Share of burning rose in April–June (agriculture) and October–November (pasture)',
        'Lower burned area reflects native vegetation loss, not ecological recovery'],
    pt: ['A história do fogo foi reconstruída por pixel antes e depois da conversão (1985–2025)',
        'Na Floresta, a área queimada dobrou antes da pastagem e triplicou antes da agricultura',
        'Depois da conversão, a área queimada foi 53% menor na pastagem e 77% na agricultura',
        'A parcela da queima aumentou em abril–junho (agricultura) e outubro–novembro (pastagem)',
        'A área queimada menor reflete a perda de vegetação nativa, e não recuperação ecológica'],
};

document.addEventListener('DOMContentLoaded', async () => {
    const root = document.getElementById('content');
    console.table(HIGHLIGHTS.en.map((text) => ({ text, characters: [...text].length, ok: [...text].length <= 85 })));

    // graphical abstract, in the language of the page; the files for the journal are the English ones
    const file = (lang, ext) => `figures/graphical-abstract-${lang}.${ext}`;
    const alt = X('Graphical abstract: burned area before and after native vegetation conversion to pasture and agriculture in the Cerrado', 'Graphical abstract: área queimada antes e depois da conversão da vegetação nativa em pastagem e agricultura no Cerrado');
    const downloads = (lang, label) => el('p', { class: 'ga-downloads' }, el('span', {}, label), ...['png', 'pdf', 'tiff'].map((ext) => el('a', { class: 'btn', href: file(lang, ext), download: `Graphical abstract - ${lang.toUpperCase()}.${ext}` }, ext.toUpperCase())));
    root.append(el('section', { class: 'section', id: 'graphical-abstract' }, el('h2', {}, 'Graphical abstract'),
        el('a', { href: file(LANG, 'png'), target: '_blank' }, el('img', { src: file(LANG, 'png'), alt, class: 'ga', width: 2656, height: 1062 })),
        downloads('en', X('Download (submission):', 'Baixar em inglês (submissão):')),
        ...(LANG === 'pt' ? [downloads('pt', 'Baixar em português:')] : [])));

    // highlights
    const label = X('Copy highlights', 'Copiar highlights em inglês'), copy = el('button', { class: 'btn', type: 'button' }, label);
    copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(HIGHLIGHTS.en.join('\n')); copy.textContent = X('Copied', 'Copiado'); }
        catch { copy.textContent = X('Could not copy', 'Não foi possível copiar'); }
        setTimeout(() => { copy.textContent = label; }, 1800);
    });
    root.append(el('section', { class: 'section', id: 'highlights' }, el('h2', {}, 'Highlights'),
        el('ul', { class: 'spaced' }, ...HIGHLIGHTS[LANG === 'pt' ? 'pt' : 'en'].map((t) => el('li', {}, t))), el('p', {}, copy)));

    try {
        const [f7, fB, fT, fG, f9] = await Promise.all(['fig7-share', 'fig6-before-after', 'tests', 'fixed-groups-31', 'fig9-share'].map(getJSON));
        await document.fonts.ready;
        TESTS = fT;
        keyMessages(f7, fB, fG, f9);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = X('Could not load the results: ', 'Não foi possível carregar os resultados: ') + err.message;
        box.style.display = 'block';
    }
});
