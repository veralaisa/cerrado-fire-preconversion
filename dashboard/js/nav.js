// Navigation shared by the pages: language switch in the top bar, side menu with the contents of
// every tab (Highlights, Methods, Results), search, current section, previous/next and links that open at a figure.
// To add a section to the menu, add one line to PAGES: [id in the page, chip, name in English, name in Portuguese, child?]
(() => {
    const PAGES = [
        { file: 'highlights.html', en: 'Highlights', pt: 'Highlights', items: [
            ['graphical-abstract', '▣', 'Graphical abstract', 'Graphical abstract'],
            ['highlights', '★', 'Highlights', 'Highlights'],
            ['key-messages', '✓', 'Key messages', 'Mensagens-chave'],
            ['supporting', '+', 'Supporting results', 'Resultados de apoio'],
        ] },
        { file: 'methodology.html', en: 'Methods', pt: 'Metodologia', items: [
            ['m21', '2.1', 'Study area', 'Área de estudo'],
            ['m22', '2.2', 'Land-use and land-cover transitions', 'Transições de cobertura e uso da terra'],
            ['m2-workflow', '2', 'Methodological workflow', 'Fluxograma metodológico', 1],
            ['m23', '2.3', 'Temporal alignment of fire history', 'Alinhamento temporal do fogo'],
            ['m3-fixed-group', 'S1', 'Conversion years compared', 'Anos de conversão comparados', 1],
            ['fixed-group', '?', 'Why 5 years and 31 conversion years', 'Por que 5 anos e 31 anos de conversão', 1],
            ['cards-figP', 'S2', 'Windows of 3 to 15 years', 'Janelas de 3 a 15 anos', 1],
            ['m24', '2.4', 'Fire frequency and spatial anomalies', 'Frequência do fogo e anomalias espaciais'],
            ['m25', '2.5', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['m-supp', 'S', 'Supplementary methods', 'Métodos suplementares'],
            ['m-changes', '✎', 'What changed in the text', 'O que mudou no texto'],
            ['m-pending', '!', 'To check before submission', 'A conferir antes de submeter'],
        ] },
        { file: 'index.html', en: 'Results', pt: 'Resultados', items: [
            ['fig-3', '3', 'Annual conversion and burned area', 'Conversão anual e área queimada'],
            ['fig3s', 'S3', 'Annual conversion by vegetation type', 'Conversão anual por fitofisionomia', 1],
            ['fig-4', '4', 'Fire trajectories', 'Trajetórias do fogo'],
            ['fig4s', 'S4', 'Variability among conversion years', 'Variabilidade entre anos de conversão', 1],
            ['fig-5', '5', 'Trajectories by vegetation type', 'Trajetórias por fitofisionomia'],
            ['fig-6', '6', 'Burned area before and after conversion', 'Área queimada antes e depois da conversão'],
            ['fig-7', '7', 'Fire frequency', 'Frequência do fogo'],
            ['fig-9', '9', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['tables', 'T', 'Tables', 'Tabelas'],
            ['table-lulc-aggregation', 'TS1', 'Land-use and land-cover classes', 'Classes de cobertura e uso da terra', 1],
            ['table2-conversion-fire-year0', 'TS2', 'Fire in the conversion year', 'Fogo no ano da conversão', 1],
            ['tableBA-before-after', 'TS3', 'Five years before and after', 'Cinco anos antes e depois', 1],
            ['tableS2-slope-before-conversion', 'TS4', 'Slope from t = −5 to t = −1', 'Inclinação de t = −5 a t = −1', 1],
        ] },
    ];
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), side = document.getElementById('toc');
    const make = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
    const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
    const file = location.pathname.split('/').pop() || 'index.html', page = PAGES.find((p) => p.file === file);
    if (!page || !side) return;
    if (file === 'index.html' && location.hash === '#highlights') { location.replace('highlights.html' + location.search + '#highlights'); return; } // old link of the key messages
    const main = side.closest('main');

    // ---- side menu
    const search = make('input', { type: 'search', placeholder: tr('Search figure or table', 'Buscar figura ou tabela'), 'aria-label': tr('Search figure or table', 'Buscar figura ou tabela') });
    const fold = make('button', { type: 'button', class: 'nav-fold' });
    const none = make('p', { class: 'nav-none', hidden: '' }, tr('Nothing found.', 'Nada encontrado.'));
    const links = [], groups = [];
    const group = (p) => {
        const list = make('ul');
        for (const [id, chip, en, pt, child] of p.items) {
            const name = tr(en, pt), a = make('a', { href: (p === page ? '' : p.file) + '#' + id, title: name }, make('span', { class: 'chip' }, chip), make('span', { class: 'name' }, name));
            const fig = /^S?\d$/.test(chip) ? tr('figure', 'figura') : /^T/.test(chip) ? tr('table', 'tabela') : '';
            const row = make('li', child ? { class: 'child' } : {}, a);
            links.push({ id, a, row, own: p === page, text: `${fig} ${chip.replace(/^T(?=.)/, '')} ${chip} ${en} ${pt}`.toLowerCase() });
            list.append(row);
        }
        const box = make('details', { class: 'nav-group' + (p === page ? ' here' : '') }, make('summary', {}, tr(p.en, p.pt)), list);
        const inside = PAGES.filter((q) => q.parent === p.file); // tabs shown as sub-items of this one
        groups.push({ box, open: p === page || inside.includes(page) });
        box.open = groups[groups.length - 1].open;
        box.append(...inside.map(group));
        return box;
    };
    // every figure in one ZIP: download-all.js does it in the Results page, the other pages go there
    const downloadName = tr('Download all figures', 'Baixar todas as figuras');
    const download = make('a', { class: 'nav-download', href: 'index.html?download=figures', title: tr('ZIP with 11 figures in high resolution. Maps (Figures 1 and 8) are not included.', 'ZIP com 11 figuras em alta resolução. Os mapas (Figuras 1 e 8) não estão incluídos.'), 'aria-label': downloadName },
        make('span', { 'aria-hidden': 'true' }, '⤓'), make('span', { class: 'nav-download-text' }, downloadName));
    side.className = 'sidenav';
    side.setAttribute('aria-label', tr('Contents', 'Conteúdo'));
    side.append(make('div', { class: 'nav-head' }, search, fold), download, make('p', { class: 'nav-download-status', role: 'status' }), ...PAGES.filter((p) => !p.parent).map(group), none,
        make('p', { class: 'nav-foot' }, make('a', { href: 'version1.html' }, tr('Version 1 (old)', 'Versão 1 (antiga)')), make('a', { href: 'https://github.com/veralaisa/cerrado-fire-preconversion' }, 'GitHub')));

    const plain = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    search.addEventListener('input', () => {
        const words = plain(search.value.trim().toLowerCase()).split(/\s+/).filter(Boolean);
        links.forEach((k) => { k.row.hidden = !words.every((w) => plain(k.text).includes(w)); });
        groups.forEach(({ box, open }) => { const any = !!box.querySelector('li:not([hidden])'); box.hidden = !any; box.open = words.length ? any : open; });
        none.hidden = links.some((k) => !k.row.hidden);
        side.classList.toggle('searching', words.length > 0);
    });
    search.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') links.find((k) => !k.row.hidden)?.a.click();
        if (e.key === 'Escape') { search.value = ''; search.dispatchEvent(new Event('input')); }
    });

    const setFold = (on) => {
        main.classList.toggle('nav-small', on);
        fold.textContent = on ? '»' : '«';
        fold.title = on ? tr('Show the menu', 'Mostrar o menu') : tr('Reduce the menu', 'Reduzir o menu');
        fold.setAttribute('aria-label', fold.title);
        fold.setAttribute('aria-expanded', String(!on));
    };
    setFold(store.get('nav-small') === '1');
    fold.addEventListener('click', () => {
        const on = !main.classList.contains('nav-small');
        store.set('nav-small', on ? '1' : '0'); setFold(on);
        window.dispatchEvent(new Event('resize')); // the charts take the new width
    });

    // ---- small screens: the menu opens over the page
    const burger = make('button', { type: 'button', class: 'nav-open', 'aria-expanded': 'false' }, '☰ ', make('span', {}, tr('Contents', 'Conteúdo')));
    const shade = make('div', { class: 'nav-shade' });
    const drawer = (on) => { document.body.classList.toggle('nav-on', on); burger.setAttribute('aria-expanded', String(on)); };
    burger.addEventListener('click', () => drawer(!document.body.classList.contains('nav-on')));
    shade.addEventListener('click', () => drawer(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });
    document.querySelector('.topbar').append(burger); document.body.append(shade);

    // ---- current section, previous and next
    const own = links.filter((k) => k.own), at = (k) => document.getElementById(k.id);
    const edge = () => document.querySelector('.topbar').offsetHeight + 40;
    let current = null, moved = false;
    const go = (k) => { moved = true; history.replaceState(null, '', '#' + k.id); at(k)?.scrollIntoView({ behavior: 'smooth' }); };
    const step = (d) => { const here = own.filter(at), i = here.indexOf(current); const k = here[Math.min(here.length - 1, Math.max(0, i + d))]; if (k) go(k); };
    const up = make('button', { type: 'button', title: tr('Previous section', 'Seção anterior'), 'aria-label': tr('Previous section', 'Seção anterior') }, '↑');
    const down = make('button', { type: 'button', title: tr('Next section', 'Próxima seção'), 'aria-label': tr('Next section', 'Próxima seção') }, '↓');
    const top = make('button', { type: 'button', class: 'to-top' }, tr('Top', 'Início'));
    up.addEventListener('click', () => step(-1)); down.addEventListener('click', () => step(1));
    top.addEventListener('click', () => { moved = true; history.replaceState(null, '', location.pathname); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.append(make('div', { class: 'pager' }, up, down, top));
    own.forEach((k) => k.a.addEventListener('click', (e) => { e.preventDefault(); drawer(false); go(k); }));

    const spy = () => {
        const y = edge(), end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let k = null;
        for (const q of own) { const n = at(q); if (n && (n.getBoundingClientRect().top <= y || end)) k = q; }
        k ??= own[0];
        document.body.classList.toggle('scrolled', window.scrollY > 300);
        if (k === current) return;
        current?.a.removeAttribute('aria-current');
        k.a.setAttribute('aria-current', 'true');
        current = k;
        const r = k.row.getBoundingClientRect(), s = side.getBoundingClientRect(); // keep the current item visible in the menu
        if (r.height && (r.top < s.top + 60 || r.bottom > s.bottom - 20)) side.scrollTop += r.top - s.top - s.height / 2;
        if (moved && window.scrollY > 0) history.replaceState(null, '', '#' + k.id); // the language switch and copied links return to this point
    };
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; spy(); }); } }, { passive: true });
    for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, () => { moved = true; }, { passive: true });

    // links with #figure: the sections and charts are drawn after the page opens, so wait and correct the position
    const target = decodeURIComponent(location.hash.slice(1)), t0 = Date.now();
    const timer = setInterval(() => {
        const n = target && document.getElementById(target);
        if (n && !moved && Math.abs(n.getBoundingClientRect().top - parseFloat(getComputedStyle(n).scrollMarginTop)) > 3) n.scrollIntoView({ behavior: 'instant' });
        spy();
        if (moved || Date.now() - t0 > 8000) clearInterval(timer);
    }, 250);
})();
