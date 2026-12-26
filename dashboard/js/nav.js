// Navigation shared by the pages: language switch in the top bar, side menu with the contents of
// every tab (Methods, with Fixed groups inside it, then Results), search, current section, previous/next and links that open at a figure.
// To add a section to the menu, add one line to PAGES: [id in the page, chip, name in English, name in Portuguese, child?]
(() => {
    const PAGES = [
        { file: 'methodology.html', en: 'Methods', pt: 'Metodologia', items: [
            ['m21', '2.1', 'Study area', 'Área de estudo'],
            ['m22', '2.2', 'Land-use transition data', 'Dados de transição de uso da terra'],
            ['m2-workflow', '2', 'Methodological workflow', 'Fluxograma metodológico', 1],
            ['m23', '2.3', 'Temporal alignment', 'Alinhamento temporal'],
            ['m3-fixed-group', '3', 'Conversion years analyzed', 'Anos de conversão analisados', 1],
            ['cards-figP', 'S1', 'Periods of 3 to 15 years', 'Períodos de 3 a 15 anos', 1],
            ['m24', '2.4', 'Fire frequency and spatial anomalies', 'Frequência do fogo e anomalias espaciais'],
            ['m25', '2.5', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['m-supp', 'S', 'Supplementary methods', 'Métodos suplementares'],
            ['m-changes', '✎', 'What changed in the text', 'O que mudou no texto'],
            ['m-pending', '!', 'To check before submission', 'A conferir antes de submeter'],
        ] },
        { file: 'improvements.html', parent: 'methodology.html', en: 'Fixed groups', pt: 'Grupos fixos', items: [
            ['d-why', '?', 'Why 5 years and 31 conversion years', 'Por que 5 anos e 31 anos de conversão'],
            ['d-tests', 'S1', 'Tests for 3 to 15 years', 'Testes de 3 a 15 anos'],
        ] },
        { file: 'index.html', en: 'Results', pt: 'Resultados', items: [
            ['highlights', '★', 'Key messages', 'Mensagens-chave'],
            ['fig-4', '4', 'Annual conversion and burned area', 'Conversão anual e área queimada'],
            ['fig3s', 'S2', 'Annual conversion by vegetation type', 'Conversão anual por fitofisionomia', 1],
            ['fig-5', '5', 'Fire trajectories', 'Trajetórias do fogo'],
            ['fig4s', 'S3', 'Variability among conversion years', 'Variabilidade entre anos de conversão', 1],
            ['fig-6', '6', 'Trajectories by vegetation type', 'Trajetórias por fitofisionomia'],
            ['fig-7', '7', 'Burned area 5 years before and after', 'Área queimada 5 anos antes e depois'],
            ['fig-8', '8', 'Fire frequency', 'Frequência do fogo'],
            ['fig-10', '10', 'Fire seasonality', 'Sazonalidade do fogo'],
            ['tables', 'T', 'Tables', 'Tabelas'],
            ['table2-conversion-fire-year0', 'T2', 'Conversion and burned area', 'Conversão e área queimada', 1],
            ['tableBA-before-after', 'TS1', 'Five years before and after', 'Cinco anos antes e depois', 1],
            ['tableS2-slope-before-conversion', 'TS2', 'Slope before conversion', 'Inclinação antes da conversão', 1],
        ] },
    ];
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), side = document.getElementById('toc');
    const make = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
    const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
    const file = location.pathname.split('/').pop() || 'index.html', page = PAGES.find((p) => p.file === file);
    if (!page || !side) return;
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
    const download = make('a', { class: 'nav-download', href: 'index.html?download=figures', title: tr('ZIP with 11 figures in high resolution. Maps (Figures 1 and 9) are not included.', 'ZIP com 11 figuras em alta resolução. Os mapas (Figuras 1 e 9) não estão incluídos.'), 'aria-label': downloadName },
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
