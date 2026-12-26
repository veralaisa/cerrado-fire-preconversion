// Button at the top of the Results page: every figure of the paper in one ZIP, named "Figure N - short description.png".
// Charts are saved as they are on the screen (the proposal for the paper, unless another option was chosen).
// Figures 1 and 9 are maps that are not on the site.
const ALL_FIGURES = [ // name of the file (up to 4 words) · card: chart of this page · image: file in figures/ · draw: chart of another page
    { name: 'Figure 2 - Methodological workflow', image: 'm2-workflow' },
    { name: 'Figure 3 - Fixed group', image: 'm3-fixed-group' },
    { name: 'Figure 4 - Conversion and burned area', card: 'fig3' },
    { name: 'Figure 5 - Fire trajectories', card: 'fig4' },
    { name: 'Figure 6 - Trajectories by vegetation type', card: 'fig5' },
    { name: 'Figure 7 - Five years before after', card: 'fig6' },
    { name: 'Figure 8 - Fire frequency', card: 'fig7' },
    { name: 'Figure 10 - Fire seasonality', card: 'fig9' },
    { name: 'Figure S1 - Conversion by vegetation type', card: 'fig3s' },
    { name: 'Figure S2 - Length of period', draw: periodLengthPng },
    { name: 'Figure S3 - Variation among conversion years', card: 'fig4s' },
];

async function filePng(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
    return r.blob();
}
// Figure S2 belongs to the Methods page: drawn out of sight, saved and removed
async function periodLengthPng() {
    const box = el('div', { id: 'cards-figP', style: 'position:absolute;left:-9999px;top:0;width:1060px', 'aria-hidden': 'true' });
    document.body.append(box);
    try {
        figureP(...await Promise.all([getJSON('period-length'), getJSON('window-choice')]));
        return await chartPng(box.querySelector('.plot'));
    } finally { box.remove(); }
}
function figurePng(f) {
    if (f.draw) return f.draw();
    if (f.image) return filePng(`figures/${f.image}-800dpi.png`);
    const plot = document.querySelector(`#${f.card} .plot`);
    if (!plot) throw new Error(`no chart ${f.card}`);
    const img = plot.querySelector(':scope > img');
    return img ? filePng(img.getAttribute('src').replace(/\.png$/, '-800dpi.png')) : chartPng(plot);
}

// ZIP without compression (PNG files are already compressed)
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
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

function downloadAllBar() {
    const label = X('Download all figures (ZIP)', 'Baixar todas as figuras (ZIP)');
    const button = el('button', { class: 'btn', type: 'button' }, label), status = el('span', { role: 'status' });
    status.textContent = X(`${ALL_FIGURES.length} figures in high resolution, with number and short name. Maps (Figures 1 and 9) are not included.`,
        `${ALL_FIGURES.length} figuras em alta resolução, com número e nome curto. Os mapas (Figuras 1 e 9) não estão incluídos.`);
    button.addEventListener('click', async () => {
        button.disabled = true;
        const files = [], failed = [];
        for (const [k, f] of ALL_FIGURES.entries()) {
            button.textContent = X(`Preparing ${k + 1} of ${ALL_FIGURES.length}…`, `Preparando ${k + 1} de ${ALL_FIGURES.length}…`);
            try { files.push({ name: `${f.name}.png`, bytes: new Uint8Array(await (await figurePng(f)).arrayBuffer()) }); } catch (e) { console.error(f.name, e); failed.push(f.name.split(' - ')[0]); }
        }
        if (files.length) {
            const url = URL.createObjectURL(zip(files));
            el('a', { href: url, download: 'Figures-Cerrado-fire.zip' }).click();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
        status.textContent = failed.length ? X(`Could not include: ${failed.join(', ')}. Try again.`, `Não foi possível incluir: ${failed.join(', ')}. Tente de novo.`)
            : X(`Done: ${files.length} figures in the ZIP.`, `Pronto: ${files.length} figuras no ZIP.`);
        button.textContent = label;
        button.disabled = false;
    });
    return el('div', { class: 'download-all' }, button, status);
}
