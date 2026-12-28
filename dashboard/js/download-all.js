// Button in the side menu (made in nav.js, on every page): every figure of the paper in one ZIP with PNG files only (Figure_4_Fire_trajectories.png...).
// Figure 1 is a map that is not on the site. Figure 8: the version chosen on the page (at first, the proposed one). The other pages open this one with ?download=figures, which starts the download.
const ALL_FIGURES = [ // name of the file: FILE_NAMES in captions.js · card: chart of this page · image: file in figures/ · draw: chart of another page
    { name: FILE_NAMES['figure-2-workflow'], image: 'figure-2-workflow' },
    { name: FILE_NAMES.fig3, card: 'fig3' },
    { name: FILE_NAMES.fig4, card: 'fig4' },
    { name: FILE_NAMES.fig5, card: 'fig5' },
    { name: FILE_NAMES.fig6, card: 'fig6' },
    { name: FILE_NAMES.fig7, card: 'fig7' },
    { name: FILE_NAMES.fig8, card: 'fig8' },
    { name: FILE_NAMES.fig9, card: 'fig9' },
    { name: FILE_NAMES['figure-S1-conversion-years'], image: 'figure-S1-conversion-years' },
    { name: FILE_NAMES.figS2, draw: windowsPng },
    { name: FILE_NAMES.figS3, card: 'figS3' },
    { name: FILE_NAMES.figS4, card: 'figS4' },
];

async function filePng(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.blob();
}
// Figure S2 belongs to the Methods page: drawn out of sight, saved and removed
async function windowsPng() {
    const box = el('div', { id: 'cards-figS2', style: 'position:absolute;left:-9999px;top:0;width:1060px', 'aria-hidden': 'true' });
    document.body.append(box);
    try {
        figureS2(await getJSON('figS2-windows'));
        return await chartPng(box.querySelector('.plot'));
    } finally { box.remove(); }
}
function figurePng(f) {
    if (f.draw) return f.draw();
    if (f.image) return filePng(fresh(`figures/${f.image}-1000dpi.png`));
    const plot = document.querySelector(`#${f.card} .plot`);
    if (!plot) throw new Error(`no chart ${f.card}`);
    const img = plot.querySelector(':scope > img');
    return img ? filePng(paperFile(img.getAttribute('src'))) : chartPng(plot);
}

// ZIP without compression (PNG files are already compressed)
function zip(files) {
    const parts = [], central = [], now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const record = (fields) => { // [size in bytes, value]
        const v = new DataView(new ArrayBuffer(fields.reduce((s, [n]) => s + n, 0)));
        let at = 0;
        for (const [n, x] of fields) { if (n === 2) v.setUint16(at, x, true); else v.setUint32(at, x, true); at += n; }
        return new Uint8Array(v.buffer);
    };
    let offset = 0, size = 0;
    for (const { name, bytes } of files) {
        const file = new TextEncoder().encode(name);
        const common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc32(bytes)], [4, bytes.length], [4, bytes.length], [2, file.length], [2, 0]];
        const head = record([[4, 0x04034b50], ...common]);
        const entry = record([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]);
        parts.push(head, file, bytes);
        central.push(entry, file);
        offset += head.length + file.length + bytes.length;
        size += entry.length + file.length;
    }
    const end = record([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]]);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

// called when the charts are ready
function setUpDownloadAll() {
    const button = document.querySelector('.nav-download'), text = button.querySelector('.nav-download-text'), status = document.querySelector('.nav-download-status');
    const label = text.textContent, total = ALL_FIGURES.length;
    let busy = false;
    const run = async () => {
        if (busy) return;
        busy = true;
        button.setAttribute('aria-disabled', 'true');
        const files = [], failed = []; let reason;
        for (const [k, f] of ALL_FIGURES.entries()) {
            text.textContent = X(`Preparing ${k + 1} of ${total}…`, `Preparando ${k + 1} de ${total}…`);
            try { files.push({ name: `${f.name}.png`, bytes: new Uint8Array(await (await figurePng(f)).arrayBuffer()) }); } catch (e) { console.error(f.name, e); failed.push(f.name.replaceAll('_', ' ')); reason = e; }
        }
        if (files.length) {
            const url = URL.createObjectURL(zip(files));
            el('a', { href: url, download: 'Figures-Cerrado-fire.zip' }).click();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
        status.textContent = failed.length ? `${X('Not included', 'Não incluídas')}: ${failed.join(', ')}. ${pngError(reason).replace(/ (Nothing was downloaded|Nada foi baixado)\./, '')}`
            : X(`Done: ${files.length} figures in the ZIP.`, `Pronto: ${files.length} figuras no ZIP.`);
        text.textContent = label;
        button.removeAttribute('aria-disabled');
        busy = false;
    };
    button.addEventListener('click', (e) => { e.preventDefault(); run(); });
    if (new URLSearchParams(location.search).get('download') === 'figures') {
        history.replaceState(null, '', location.pathname + location.hash); // reloading the page does not download again
        run();
    }
}
