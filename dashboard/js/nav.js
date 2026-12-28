// Navigation shared by the two pages: side menu with the figures and tables, current item and links that open at a figure.
// Names and numbers come from captions.js.
(() => {
    const tr = (en, pt) => (LANG === 'pt' ? pt : en), side = document.getElementById('toc');
    const make = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
    const file = location.pathname.split('/').pop() || 'index.html';
    const figures = (...ids) => ids.map((id) => ({ id: id.replace(/^fig(\d)/, 'fig-$1'), label: CAPTIONS[id].n.replace('Figure', 'Fig.'), name: L(CAPTIONS[id].name), page: id === 'fig2' ? 'methodology.html' : 'index.html' }));
    const tables = Object.entries(TABLES).map(([id, t]) => ({ id, label: tr(t.n, t.n.replace('Table', 'Tabela')), name: L(t.name), page: 'index.html' }));

    // ---- side menu
    const links = [];
    const list = (items) => make('ul', {}, ...items.map((k) => {
        k.a = make('a', { href: `${k.page === file ? '' : k.page}#${k.id}` }, make('span', { class: 'num' }, k.label), make('span', { class: 'name' }, k.name));
        k.own = k.page === file;
        links.push(k);
        return make('li', {}, k.a);
    }));
    // every figure in one ZIP: download-all.js does it in the Results page, the Methods page goes there
    const download = make('a', { class: 'nav-download', href: 'index.html?download=figures', title: tr('ZIP with 12 figures (190 mm, 1000 dpi) and the graphical abstract (EN and PT), in PNG. The map of Figure 1 is not included.', 'ZIP com 12 figuras (190 mm, 1000 dpi) e o graphical abstract (EN e PT), em PNG. O mapa da Figura 1 não está incluído.') },
        make('span', { class: 'nav-download-text' }, tr('Download all figures', 'Baixar todas as figuras')));
    side.className = 'sidenav';
    side.setAttribute('aria-label', tr('Figures and tables', 'Figuras e tabelas'));
    side.append(list(figures('fig2', 'fig3', 'fig4', 'fig5', 'fig6', 'fig7', 'fig8', 'fig9')), make('p', { class: 'nav-title' }, tr('Supplementary material', 'Material suplementar')),
        list([...figures('figS1', 'figS2', 'figS3', 'figS4'), ...tables]), download, make('p', { class: 'nav-download-status', role: 'status' }));

    // ---- small screens: a button opens the menu above the content, which moves down
    const burger = make('button', { type: 'button', class: 'nav-open', 'aria-expanded': 'false', 'aria-controls': 'toc' }, 'Menu');
    const drawer = (on) => { document.body.classList.toggle('nav-on', on); burger.setAttribute('aria-expanded', String(on)); burger.textContent = on ? tr('Close', 'Fechar') : 'Menu'; if (on) window.scrollTo({ top: 0 }); };
    burger.addEventListener('click', () => drawer(!document.body.classList.contains('nav-on')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });
    document.querySelector('.topbar').append(burger);

    // ---- current figure or table
    let current = null;
    const spy = () => {
        const y = document.querySelector('.topbar').offsetHeight + 40, end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let k = null;
        for (const q of links) { const n = q.own && document.getElementById(q.id); if (n && !n.closest('details:not([open])') && (n.getBoundingClientRect().top <= y || end)) k = q; }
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

    // ---- opening a figure: its charts are drawn after the page or the supplementary material opens, so the position is corrected for a while
    let timer;
    const open = (id, ms) => {
        const t0 = Date.now(), step = () => {
            const n = document.getElementById(id), box = n?.closest('details:not([open])');
            if (box) box.open = true;
            if (n && Math.abs(n.getBoundingClientRect().top - parseFloat(getComputedStyle(n).scrollMarginTop)) > 3) n.scrollIntoView({ behavior: 'instant' });
            spy();
            if (Date.now() - t0 > ms) clearInterval(timer);
        };
        clearInterval(timer);
        timer = setInterval(step, 200);
        step();
    };
    for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, () => clearInterval(timer), { passive: true });
    links.filter((k) => k.own).forEach((k) => k.a.addEventListener('click', (e) => { e.preventDefault(); drawer(false); history.replaceState(null, '', '#' + k.id); open(k.id, 2500); }));
    const target = decodeURIComponent(location.hash.slice(1));
    if (target) open(target, 8000);
})();
