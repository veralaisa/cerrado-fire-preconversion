// Button beside the title of the paper (index.html): every figure of the paper and the graphical abstract in one ZIP with PNG files only (Figure_4_Fire_trajectories.png...).
// Figure 1 is a map that is not on the site. The address with ?download=figures starts the download.
const ALL_FIGURES = ['fig2', 'fig3', 'fig4', 'fig5', 'fig6', 'fig7', 'fig8', 'fig9', 'figS1', 'figS2', 'figS3', 'figS4', 'ga-en', 'ga-pt']; // ga: graphical abstract

async function filePng(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.blob();
}
function figurePng(id) {
    if (/^ga-/.test(id)) return filePng(fresh(`figures/graphical-abstract-${id.slice(3)}.png`));
    if (id === 'fig2') return filePng(fresh('figures/figure-2-workflow-1000dpi.png'));
    const plot = document.querySelector(`#${anchor(id)} .plot`);
    if (!plot) throw new Error(`no chart ${id}`);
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
    const button = document.querySelector('.download-all'), status = document.querySelector('.download-status'), total = ALL_FIGURES.length;
    button.title = X('ZIP with 12 figures (190 mm, 1000 dpi) and the graphical abstract (EN and PT), in PNG. The map of Figure 1 is not included.', 'ZIP com 12 figuras (190 mm, 1000 dpi) e o graphical abstract (EN e PT), em PNG. O mapa da Figura 1 não está incluído.');
    let busy = false;
    const run = async () => {
        if (busy) return;
        busy = true;
        button.setAttribute('aria-disabled', 'true');
        button.style.minWidth = `${button.offsetWidth}px`; // same width while the text changes, so that the title does not move
        const files = [], failed = []; let reason;
        for (const [k, id] of ALL_FIGURES.entries()) {
            button.textContent = X(`Preparing ${k + 1} of ${total}…`, `Preparando ${k + 1} de ${total}…`);
            try { files.push({ name: `${FILE_NAMES[id]}.png`, bytes: new Uint8Array(await (await figurePng(id)).arrayBuffer()) }); } catch (e) { console.error(id, e); failed.push(FILE_NAMES[id].replaceAll('_', ' ')); reason = e; }
        }
        if (files.length) {
            const url = URL.createObjectURL(zip(files));
            el('a', { href: url, download: 'Figures-Cerrado-Fire-Transitions.zip' }).click();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
        status.textContent = failed.length ? `${X('Not included', 'Não incluídas')}: ${failed.join(', ')}. ${pngError(reason).replace(/ (Nothing was downloaded|Nada foi baixado)\./, '')}`
            : X(`Done: ${files.length} images in the ZIP.`, `Pronto: ${files.length} imagens no ZIP.`);
        button.textContent = S('downloadAll');
        button.removeAttribute('aria-disabled');
        busy = false;
    };
    button.addEventListener('click', (e) => { e.preventDefault(); run(); });
    if (new URLSearchParams(location.search).get('download') === 'figures') {
        history.replaceState(null, '', location.pathname + location.hash); // reloading the page does not download again
        run();
    }
}
