// Shows the figures and tables produced by analysis/run_all.py.
// manifest.json lists each notebook's outputs and whether its data were available.

const REPO = 'https://github.com/veralaisa/cerrado-fire-preconversion';

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await fetch('manifest.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('manifest.json: HTTP ' + res.status);
        const manifest = await res.json();
        const modified = res.headers.get('last-modified');
        document.getElementById('built').textContent = modified ? new Date(modified).toLocaleString('en-GB') : '';
        await render(manifest);
    } catch (err) {
        const box = document.getElementById('error');
        box.textContent = 'Could not load the results: ' + err.message;
        box.style.display = 'block';
    }
});

// Outputs not shown on this page for now (kept in the build, listed as inactive).
const INACTIVE = { 'f5-maps-fire-frequency-change-v2': 'The hexagon maps are not shown on this page for now.' };

async function render(manifest) {
    const content = document.getElementById('content');
    const tocLists = {};
    // figures first, then tables (manifest order kept within each group)
    const items = manifest.flatMap((nb) => nb.items.map((item) => ({ nb, item })));
    const groups = [['figure', 'Figures'], ['table', 'Tables']];

    for (const [type, heading] of groups) {
        content.append(el('h2', { class: 'group-title', id: type + 's' }, heading));
        const list = el('ol');
        tocLists[type] = [heading, list];
        for (const { nb, item } of items.filter((x) => x.item.type === type)) {
            const section = el('section', { class: 'section', id: item.id });
            section.append(el('h2', {}, item.title));
            const li = el('li', {}, el('a', { href: '#' + item.id }, item.title));
            if (INACTIVE[item.id]) {
                section.append(el('div', { class: 'pending' }, el('p', {}, el('b', {}, 'Inactive for now. '), INACTIVE[item.id])));
                li.append(el('span', { class: 'badge' }, 'inactive'));
            } else if (nb.status !== 'ok') {
                section.append(pending(nb));
                li.append(el('span', { class: 'badge' }, 'waiting for data'));
            } else if (type === 'figure') {
                section.append(figure(item.id));
            } else {
                section.append(await table(item.id));
            }
            section.append(el('p', { class: 'source' }, 'Script: ',
                el('a', { href: `${REPO}/blob/main/analysis/${nb.script}` }, `analysis/${nb.script}`)));
            content.append(section);
            list.append(li);
        }
    }

    const toc = document.getElementById('toc');
    toc.append(el('h2', {}, 'Contents'));
    for (const [type] of groups) {
        const [heading, list] = tocLists[type];
        toc.append(el('h3', { class: 'toc-group' }, heading), list);
    }
}

// The figure image is shown exactly as matplotlib saved it (no resizing of fonts or colors).
function figure(id) {
    const wrap = el('figure', { class: 'figure' });
    const png = `figures/${id}.png`;
    wrap.append(el('a', { href: png, target: '_blank' },
        el('img', { src: png, alt: id, loading: 'lazy' })));
    wrap.append(el('figcaption', {},
        el('a', { class: 'btn', href: `figures/${id}-800dpi.png`, download: '' }, 'Download PNG (800 dpi)')));
    return wrap;
}

async function table(id) {
    const url = `tables/${id}.csv`;
    const text = await (await fetch(url, { cache: 'no-store' })).text();
    const rows = parseCSV(text.trim());
    const t = el('table', { class: 'data-table' });
    const thead = el('thead'), tbody = el('tbody');
    thead.append(el('tr', {}, ...rows[0].map((h) => el('th', {}, h))));
    for (const r of rows.slice(1)) tbody.append(el('tr', {}, ...r.map((c) => el('td', {}, c))));
    t.append(thead, tbody);
    const wrap = el('div', { class: 'table-container' }, t);
    return el('div', {}, wrap, el('p', { class: 'source' }, el('a', { class: 'btn', href: url, download: '' }, 'Download CSV')));
}

function pending(nb) {
    const box = el('div', { class: 'pending' });
    if (nb.status === 'missing') {
        const files = (nb.message || '').replace('MISSING DATA: ', '').split(', ').filter(Boolean);
        box.append(el('p', {}, 'This figure will appear once these files are added to the repository:'));
        box.append(el('ul', {}, ...files.map((f) => el('li', {}, el('code', {}, f)))));
    } else {
        box.append(el('p', {}, 'The script failed: ', el('code', {}, nb.message || 'unknown error')));
    }
    return box;
}

// Minimal CSV parser (quoted fields, commas inside quotes).
function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
            else if (c === '"') quoted = false;
            else field += c;
        } else if (c === '"') quoted = true;
        else if (c === ',') { row.push(field); field = ''; }
        else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(field); rows.push(row); row = []; field = '';
        } else field += c;
    }
    row.push(field); rows.push(row);
    return rows;
}

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
}
