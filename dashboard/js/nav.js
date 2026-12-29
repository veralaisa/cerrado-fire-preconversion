// Navigation: side menu with the figures and tables, in the order of the article, current item and links that open at a figure.
// Names and numbers come from captions.js.
(() => {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), side = document.getElementById('toc');
    const make = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };

    // ---- side menu: sections of the article (PAGE) with their figures and tables
    const links = [];
    const link = (id, attrs, ...kids) => { const a = make('a', { href: `#${id}`, ...attrs }, ...kids); links.push({ id, a, item: !attrs.class }); return a; };
    const entry = (id) => {
        const c = CAPTIONS[id] || TABLES[id];
        if (!c) return link(id, {}, make('span', { class: 'name only' }, id === 'highlights' ? 'Highlights' : 'Graphical abstract'));
        return link(anchor(id), {}, make('span', { class: 'num' }, c.n.replace('Figure', 'Fig.').replace('Table', tr('Table', 'Tabela'))), make('span', { class: 'name' }, L(c.name)));
    };
    // every figure in one ZIP: done by download-all.js
    const download = make('a', { class: 'nav-download', href: '?download=figures', title: tr('ZIP with 12 figures (190 mm, 1000 dpi) and the graphical abstract (EN and PT), in PNG. The map of Figure 1 is not included.', 'ZIP com 12 figuras (190 mm, 1000 dpi) e o graphical abstract (EN e PT), em PNG. O mapa da Figura 1 não está incluído.') },
        make('span', { class: 'nav-download-text' }, tr('Download all figures', 'Baixar todas as figuras')));
    side.className = 'sidenav';
    side.setAttribute('aria-label', tr('Figures and tables', 'Figuras e tabelas'));
    side.append(...PAGE.flatMap((part) => [link(part.id, { class: 'nav-title' }, L(part.title)), make('ul', {}, ...part.items.map((id) => make('li', {}, entry(id))))]), download, make('p', { class: 'nav-download-status', role: 'status' }));

    // ---- small screens: a button opens the menu above the content, which moves down
    const burger = make('button', { type: 'button', class: 'nav-open', 'aria-expanded': 'false', 'aria-controls': 'toc', 'aria-label': 'Menu' }, '☰');
    const drawer = (on) => { document.body.classList.toggle('nav-on', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? '✕' : '☰'; burger.setAttribute('aria-label', on ? tr('Close the menu', 'Fechar o menu') : 'Menu'); if (on) window.scrollTo({ top: 0 }); };
    burger.addEventListener('click', () => drawer(!document.body.classList.contains('nav-on')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });
    document.querySelector('.topbar').append(burger);

    // ---- current figure or table
    let current = null;
    const spy = () => {
        const y = document.querySelector('.topbar').offsetHeight + 40, end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let k = null;
        links.forEach((q, i) => { // at the title of a section, its first item is the current one
            const n = document.getElementById(q.id);
            if (n && (n.getBoundingClientRect().top <= y || end)) k = q.item ? q : links[i + 1];
        });
        if (k === current) return;
        current?.a.removeAttribute('aria-current');
        k?.a.setAttribute('aria-current', 'true');
        current = k;
        if (!k || document.body.classList.contains('nav-on')) return;
        const r = k.a.getBoundingClientRect(), s = side.getBoundingClientRect(); // keep the current item visible in the menu
        if (r.top < s.top + 20 || r.bottom > s.bottom - 20) side.scrollTop += r.top - s.top - s.height / 2;
    };
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; spy(); }); } }, { passive: true });

    // ---- opening a figure: the page is built after its data arrives, so the position is corrected for a while
    let timer;
    const open = (id, ms) => {
        const t0 = Date.now(), step = () => {
            const n = document.getElementById(id);
            if (n && Math.abs(n.getBoundingClientRect().top - parseFloat(getComputedStyle(n).scrollMarginTop)) > 3) n.scrollIntoView({ behavior: 'instant' });
            spy();
            if (Date.now() - t0 > ms) clearInterval(timer);
        };
        clearInterval(timer);
        timer = setInterval(step, 200);
        step();
    };
    for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, () => clearInterval(timer), { passive: true });
    links.forEach((k) => k.a.addEventListener('click', (e) => { e.preventDefault(); drawer(false); history.replaceState(null, '', '#' + k.id); open(k.id, 2500); }));
    const hash = decodeURIComponent(location.hash.slice(1)), target = hash === 'supplement' ? 'figS1' : hash; // old address of the supplementary material
    if (target) open(target, 8000);
})();
