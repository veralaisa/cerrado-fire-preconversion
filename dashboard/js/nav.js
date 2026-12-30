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
    side.className = 'sidenav';
    side.setAttribute('aria-label', tr('Figures and tables', 'Figuras e tabelas'));
    // each section has a button that hides its items; the one at the top does it for all. The choice is kept in the browser
    const KEY = 'cerrado-fire-menu';
    let closed;
    try { closed = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { closed = new Set(); }
    const groups = PAGE.map((part) => {
        const toggle = make('button', { type: 'button', class: 'nav-toggle', 'aria-controls': `nav-${part.id}` });
        const title = link(part.id, { class: 'nav-title' }, L(part.title));
        const box = make('div', { class: 'nav-group' }, make('div', { class: 'nav-head' }, title, toggle), make('ul', { id: `nav-${part.id}` }, ...part.items.map((id) => make('li', {}, entry(id)))));
        toggle.addEventListener('click', () => { if (!closed.delete(part.id)) closed.add(part.id); fold(); });
        return { id: part.id, name: L(part.title), toggle, box };
    });
    const all = make('button', { type: 'button', class: 'nav-all' });
    all.addEventListener('click', () => { closed = new Set(closed.size < groups.length ? groups.map((g) => g.id) : []); fold(); });
    const fold = () => {
        for (const g of groups) {
            const off = closed.has(g.id);
            g.box.classList.toggle('closed', off);
            g.toggle.setAttribute('aria-expanded', String(!off));
            g.toggle.setAttribute('aria-label', `${off ? tr('Show items of', 'Mostrar itens de') : tr('Hide items of', 'Ocultar itens de')} ${g.name}`);
        }
        all.textContent = closed.size < groups.length ? tr('Collapse all', 'Recolher tudo') : tr('Expand all', 'Expandir tudo');
        localStorage.setItem(KEY, JSON.stringify([...closed]));
    };
    const list = make('div', { class: 'nav-list' }, ...groups.map((g) => g.box));
    side.append(
        make('div', { class: 'nav-top' }, make('span', {}, tr('Contents', 'Conteúdo')), all), list,
        make('div', { class: 'nav-foot' }, make('a', { class: 'btn download-all', href: '?download=figures' }, S('downloadAll')), make('p', { class: 'download-status', role: 'status' }))); // done by download-all.js
    fold();

    // ---- small screens: a button opens the menu above the content, which moves down
    const burger = make('button', { type: 'button', class: 'nav-open', 'aria-expanded': 'false', 'aria-controls': 'toc', 'aria-label': 'Menu' }, '☰');
    const drawer = (on) => { document.body.classList.toggle('nav-on', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? '✕' : '☰'; burger.setAttribute('aria-label', on ? tr('Close the menu', 'Fechar o menu') : 'Menu'); if (on) window.scrollTo({ top: 0 }); };
    burger.addEventListener('click', () => drawer(!document.body.classList.contains('nav-on')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });
    document.querySelector('.topbar').append(burger);

    // ---- current figure or table
    let current = null;
    const spy = () => {
        side.style.setProperty('--room', `${window.innerHeight - Math.max(64, side.getBoundingClientRect().top) - 12}px`); // the whole box is always on the screen
        const y = document.querySelector('.topbar').offsetHeight + 40, end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let k = links[1]; // at the top of the page, the first item
        links.forEach((q, i) => { // at the title of a section, its first item is the current one
            const n = document.getElementById(q.id);
            if (n && (n.getBoundingClientRect().top <= y || end)) k = q.item ? q : links[i + 1];
        });
        if (k === current) return;
        current?.a.removeAttribute('aria-current');
        current?.a.closest('.nav-group').classList.remove('on');
        k?.a.setAttribute('aria-current', 'true');
        k?.a.closest('.nav-group').classList.add('on');
        current = k;
        if (!k || document.body.classList.contains('nav-on')) return;
        const shown = k.a.offsetParent ? k.a : k.a.closest('.nav-group'), r = shown.getBoundingClientRect(), s = list.getBoundingClientRect(); // keep the current item visible in the menu
        if (r.top < s.top + 20 || r.bottom > s.bottom - 20) list.scrollTop += r.top - s.top - s.height / 2;
    };
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; spy(); }); } }, { passive: true });
    addEventListener('resize', spy);
    spy();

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
