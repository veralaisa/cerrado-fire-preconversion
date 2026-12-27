// Navigation shared by the pages: language switch in the top bar, side menu with the contents of
// every tab (Highlights, Methods, Results), search, current section, previous/next and links that open at a figure.
// To add a section to the menu, add one line to PAGES: [id in the page, label, name in English, name in Portuguese, child?]
// The label is the number of a figure ("Fig. 3"), table ("Table S2") or section of the paper ("2.1"), or empty.
(() => {
    const PAGES = [
        { file: 'highlights.html', en: 'Highlights', pt: 'Highlights', items: [
            ['graphical-abstract', '', 'Graphical abstract', 'Graphical abstract'],
            ['highlights', '', 'Highlights', 'Highlights'],
        ] },
        { file: 'methodology.html', en: 'Methods', pt: 'Metodologia', items: [
            ['m21', '2.1', 'Study area', 'Área de estudo'],
            ['m22', '2.2', 'Land-use and land-cover transitions', 'Transições de cobertura e uso da terra'],
            ['m2-workflow', 'Fig. 2', 'Methodological workflow', 'Fluxograma metodológico', 1],
            ['m23', '2.3', 'Temporal alignment of fire history', 'Alinhamento temporal do fogo'],
            ['m3-fixed-group', 'Fig. S1', 'Conversion years compared', 'Anos de conversão comparados', 1],
            ['cards-figP', 'Fig. S2', 'Windows of 3 to 15 years', 'Janelas de 3 a 15 anos', 1],
            ['m24', '2.4', 'Fire frequency and spatial anomalies', 'Frequência do fogo e anomalias espaciais'],
            ['m25', '2.5', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['m-supp', '', 'Supplementary methods', 'Métodos suplementares'],
        ] },
        { file: 'index.html', en: 'Results', pt: 'Resultados', items: [
            ['fig-3', 'Fig. 3', 'Annual conversion and burned area', 'Conversão anual e área queimada'],
            ['fig3s', 'Fig. S3', 'Annual conversion by vegetation type', 'Conversão anual por fitofisionomia', 1],
            ['fig-4', 'Fig. 4', 'Fire trajectories', 'Trajetórias do fogo'],
            ['fig4s', 'Fig. S4', 'Variability among conversion years', 'Variabilidade entre anos de conversão', 1],
            ['fig-5', 'Fig. 5', 'Trajectories by vegetation type', 'Trajetórias por fitofisionomia'],
            ['fig-6', 'Fig. 6', 'Burned area before and after conversion', 'Área queimada antes e depois da conversão'],
            ['fig-7', 'Fig. 7', 'Fire frequency', 'Frequência do fogo'],
            ['fig-9', 'Fig. 9', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['tables', '', 'Tables', 'Tabelas'],
            ['table-lulc-aggregation', 'Table S1', 'Land-use and land-cover classes', 'Classes de cobertura e uso da terra', 1],
            ['table2-conversion-fire-year0', 'Table S2', 'Fire in the conversion year', 'Fogo no ano da conversão', 1],
            ['tableBA-before-after', 'Table S3', 'Five years before and after', 'Cinco anos antes e depois', 1],
            ['tableS2-slope-before-conversion', 'Table S4', 'Slope from t = −5 to t = −1', 'Inclinação de t = −5 a t = −1', 1],
        ] },
        // not part of the article: closed, at the end of the menu; the sections stay where they are in the Methods page
        { file: 'methodology.html', notes: true, en: 'Internal notes', pt: 'Notas internas', items: [
            ['fixed-group', '', 'Why 5 years and 31 conversion years', 'Por que 5 anos e 31 anos de conversão'],
            ['m-changes', '', 'What changed in the text', 'O que mudou no texto'],
            ['m-pending', '', 'To check before submission', 'A conferir antes de submeter'],
        ] },
    ];
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), side = document.getElementById('toc');
    const make = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
    const file = location.pathname.split('/').pop() || 'index.html', page = PAGES.find((p) => p.file === file);
    if (!page || !side) return;
    if (file === 'index.html' && location.hash === '#highlights') { location.replace('highlights.html' + location.search + '#highlights'); return; } // old link of the highlights

    // ---- side menu
    const searchName = tr('Search figure or table', 'Buscar figura ou tabela');
    const search = make('input', { type: 'search', placeholder: searchName, 'aria-label': searchName });
    const none = make('p', { class: 'nav-none', hidden: '' }, tr('Nothing found.', 'Nada encontrado.'));
    const links = [], groups = [];
    const group = (p) => {
        const list = make('ul'), box = make('details', { class: 'nav-group' + (p.notes ? ' notes-group' : '') }, make('summary', {}, tr(p.en, p.pt)), list);
        for (const [id, label, en, pt, child] of p.items) {
            const name = tr(en, pt), a = make('a', { href: (p.file === file ? '' : p.file) + '#' + id }, ...(label ? [make('span', { class: 'num' }, LANG === 'pt' ? label.replace('Table', 'Tabela') : label)] : []), make('span', { class: 'name' }, name));
            const kind = /^Fig/.test(label) ? 'figure figura' : /^Table/.test(label) ? 'table tabela' : '';
            const row = make('li', child ? { class: 'child' } : {}, a);
            links.push({ id, a, row, box, own: p.file === file, label: label.toLowerCase(), text: `${kind} ${label} ${en} ${pt} ${p.notes ? `${p.en} ${p.pt}` : ''}`.toLowerCase() });
            list.append(row);
        }
        groups.push({ box, open: p === page });
        box.open = p === page;
        return box;
    };
    // every figure in one ZIP: download-all.js does it in the Results page, the other pages go there
    const downloadName = tr('Download all figures', 'Baixar todas as figuras');
    const download = make('a', { class: 'nav-download', href: 'index.html?download=figures', title: tr('ZIP with 11 PNG figures (190 mm, 1000 dpi). Maps (Figures 1 and 8) are not included.', 'ZIP com 11 figuras em PNG (190 mm, 1000 dpi). Os mapas (Figuras 1 e 8) não estão incluídos.') },
        make('span', { class: 'nav-download-text' }, downloadName));
    side.className = 'sidenav';
    side.setAttribute('aria-label', tr('Contents', 'Conteúdo'));
    side.append(search, ...PAGES.map(group), none, download, make('p', { class: 'nav-download-status', role: 'status' }),
        make('p', { class: 'nav-foot' }, make('a', { href: 'version1.html' }, tr('Version 1 (old)', 'Versão 1 (antiga)')), make('a', { href: 'https://github.com/veralaisa/cerrado-fire-preconversion' }, 'GitHub')));

    const plain = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\bfig\./g, 'fig');
    search.addEventListener('input', () => {
        // numbers are looked up only in the labels: "figure 3" finds Fig. 3, not Fig. S3 nor "3 to 15 years"
        const words = plain(search.value.trim().toLowerCase()).split(/\s+/).filter(Boolean);
        const has = (k, w) => (/^s?\d+(\.\d+)?$/.test(w) ? k.label.split(' ').pop() === w : plain(k.text).includes(w));
        links.forEach((k) => { k.row.hidden = !words.every((w) => has(k, w)); });
        groups.forEach(({ box, open }) => { const any = !!box.querySelector('li:not([hidden])'); box.hidden = !any; box.open = words.length ? any : open; });
        none.hidden = links.some((k) => !k.row.hidden);
    });
    search.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') links.find((k) => !k.row.hidden)?.a.click();
        if (e.key === 'Escape') { search.value = ''; search.dispatchEvent(new Event('input')); }
    });

    // ---- small screens: a button opens the menu above the content, which moves down
    const burger = make('button', { type: 'button', class: 'nav-open', 'aria-expanded': 'false', 'aria-controls': 'toc' }, 'Menu');
    const drawer = (on) => { document.body.classList.toggle('nav-on', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? tr('Close', 'Fechar') : 'Menu'; if (on) window.scrollTo({ top: 0 }); };
    burger.addEventListener('click', () => drawer(!document.body.classList.contains('nav-on')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });
    document.querySelector('.topbar').append(burger);

    // ---- current section, previous and next
    const at = (k) => document.getElementById(k.id);
    const inPage = () => links.filter((k) => k.own && at(k)).sort((a, b) => (at(a).compareDocumentPosition(at(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)); // order of the page, not of the menu
    const edge = () => document.querySelector('.topbar').offsetHeight + 40;
    let current = null, moved = false;
    const go = (k) => { moved = true; history.replaceState(null, '', '#' + k.id); at(k)?.scrollIntoView({ behavior: 'smooth' }); };
    const step = (d) => { const here = inPage(), i = here.indexOf(current); const k = here[Math.min(here.length - 1, Math.max(0, i + d))]; if (k) go(k); };
    const up = make('button', { type: 'button', title: tr('Previous section', 'Seção anterior'), 'aria-label': tr('Previous section', 'Seção anterior') }, '↑');
    const down = make('button', { type: 'button', title: tr('Next section', 'Próxima seção'), 'aria-label': tr('Next section', 'Próxima seção') }, '↓');
    const top = make('button', { type: 'button', class: 'to-top' }, tr('Top', 'Início'));
    up.addEventListener('click', () => step(-1)); down.addEventListener('click', () => step(1));
    top.addEventListener('click', () => { moved = true; history.replaceState(null, '', location.pathname); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.append(make('div', { class: 'pager' }, up, down, top));
    links.filter((k) => k.own).forEach((k) => k.a.addEventListener('click', (e) => { e.preventDefault(); drawer(false); go(k); }));

    const spy = () => {
        const y = edge(), end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4, here = inPage();
        let k = null;
        for (const q of here) if (at(q).getBoundingClientRect().top <= y || end) k = q;
        k ??= here[0];
        document.body.classList.toggle('scrolled', window.scrollY > 300);
        const mark = k && (k.box.open ? k.a : k.box.querySelector('summary')); // closed group: its name is marked
        if (!k || (k === current && mark.hasAttribute('aria-current'))) return;
        side.querySelectorAll('[aria-current]').forEach((n) => n.removeAttribute('aria-current'));
        mark.setAttribute('aria-current', 'true');
        current = k;
        const r = k.row.getBoundingClientRect(), s = side.getBoundingClientRect(); // keep the current item visible in the menu
        if (r.height && !document.body.classList.contains('nav-on') && (r.top < s.top + 60 || r.bottom > s.bottom - 20)) side.scrollTop += r.top - s.top - s.height / 2;
        if (moved && window.scrollY > 0) history.replaceState(null, '', '#' + k.id); // the language switch and copied links return to this point
    };
    let tick = false;
    side.addEventListener('toggle', spy, true); // a group was opened or closed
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
