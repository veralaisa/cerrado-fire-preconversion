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

async function render(manifest) {
    const content = document.getElementById('content');
    const toc = [];

    for (const nb of manifest) {
        for (const item of nb.items) {
            const section = el('section', { class: 'section', id: item.id });
            section.append(el('h2', {}, item.title));
            toc.push([item.id, item.title, nb.status]);

            if (nb.status !== 'ok') {
                section.append(pending(nb));
            } else if (item.type === 'figure') {
                section.append(figure(item.id));
            } else {
                section.append(await table(item.id));
            }
            section.append(el('p', { class: 'source' }, 'Script: ',
                el('a', { href: `${REPO}/blob/main/analysis/${nb.script}` }, `analysis/${nb.script}`),
                ' · Original notebook: ',
                el('a', { href: `${REPO}/blob/main/notebooks/${nb.notebook}` }, `notebooks/${nb.notebook}`)));
            content.append(section);
        }
    }

    const list = el('ol');
    for (const [id, title, status] of toc) {
        const li = el('li', {}, el('a', { href: '#' + id }, title));
        if (status !== 'ok') li.append(el('span', { class: 'badge' }, 'waiting for data'));
        list.append(li);
    }
    document.getElementById('toc').append(el('h2', {}, 'Contents'), list);
}

// The figure image is shown exactly as matplotlib saved it (no resizing of fonts or colors).
function figure(id) {
    const wrap = el('figure', { class: 'figure' });
    const png = `figures/${id}.png`;
    wrap.append(el('a', { href: png, target: '_blank' },
        el('img', { src: png, alt: id, loading: 'lazy' })));
    const links = el('figcaption', {}, 'Download: ',
        el('a', { href: png, download: '' }, 'PNG'));
    // Maps are saved as PNG only.
    if (!id.includes('maps')) {
        links.append(' · ', el('a', { href: `figures/${id}.svg`, download: '' }, 'SVG'));
    }
    wrap.append(links);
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
    return el('div', {}, wrap, el('p', { class: 'source' }, el('a', { href: url, download: '' }, 'Download CSV')));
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
