// Cerrado fire and land conversion dashboard
// Reproduces Table 1 and Figure 3 of notebook 1 (1_analises_transicoes_cerrado).
// CSVs are read from the repository itself (../data/raw/), so the page works
// wherever the repository is served (GitHub Pages or a local web server).

const DATA_DIR = '../data/raw/';
const FILES = {
    transPasture: 'csv-annual-area-cerrado-NatToPasture-Col11.csv',
    transAgri: 'csv-annual-area-cerrado-NatToAgriculture-Col11.csv',
    // Fire in the conversion year, one row per origin and year; summed by year below.
    firePasture: 'csv-annual-area-cerrado-4origens-NatToPast-FireMetrics-Col11.csv',
    fireAgri: 'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv'
};

const COLOR_AGRI = '#bd73b8';
const COLOR_PASTURE = '#d49b00';
const PLOT_START = 1986, PLOT_END = 2025;    // Figure 3
const STATS_START = 1986, STATS_END = 2024;  // Table 1

const fmtInt = (v) => Math.round(v).toLocaleString('pt-BR');

document.addEventListener('DOMContentLoaded', main);

async function main() {
    try {
        const [tp, ta, fp, fa] = await Promise.all([
            loadCSV(FILES.transPasture), loadCSV(FILES.transAgri),
            loadCSV(FILES.firePasture), loadCSV(FILES.fireAgri)
        ]);

        const transPasture = sumByYear(tp, 'Ano', 'Área ha');
        const transAgri = sumByYear(ta, 'Ano', 'Área ha');
        const firePasture = sumByYear(fp, 'year_to', 'area_fire_year_transition_ha', true);
        const fireAgri = sumByYear(fa, 'year_to', 'area_fire_year_transition_ha', true);

        renderSummary(
            summaryStats(transPasture, firePasture),
            summaryStats(transAgri, fireAgri)
        );

        const years = range(PLOT_START, PLOT_END);
        const get = (m) => years.map((y) => m.get(y) || 0);
        const series = {
            years,
            transPasture: get(transPasture), transAgri: get(transAgri),
            firePasture: get(firePasture), fireAgri: get(fireAgri)
        };

        stackedArea('chart-converted-area', series.years, series.transAgri, series.transPasture,
            'Land-use transition area (ha)');
        stackedArea('chart-burned-area', series.years, series.fireAgri, series.firePasture,
            'Burned area (ha)');
        renderTable(series);

        document.getElementById('loading').style.display = 'none';
    } catch (err) {
        console.error(err);
        document.getElementById('loading').style.display = 'none';
        const box = document.getElementById('error');
        box.textContent = 'Could not load the data: ' + err.message;
        box.style.display = 'block';
    }
}

function loadCSV(name) {
    return new Promise((resolve, reject) => {
        Papa.parse(DATA_DIR + name, {
            download: true, header: true, skipEmptyLines: true,
            complete: (r) => resolve(r.data),
            error: (e) => reject(new Error(name + ': ' + (e.message || e)))
        });
    });
}

// Year -> summed value. `roundEach` mirrors the notebook, which rounds fire area per row.
function sumByYear(rows, yearCol, valueCol, roundEach = false) {
    const out = new Map();
    for (const row of rows) {
        const year = Math.trunc(Number(row[yearCol]));
        let value = Number(row[valueCol]);
        if (!Number.isFinite(year)) continue;
        if (!Number.isFinite(value)) value = 0;
        if (roundEach) value = Math.round(value);
        out.set(year, (out.get(year) || 0) + value);
    }
    return out;
}

// Same calculations as get_summary_stats() in the notebook.
function summaryStats(trans, fire) {
    const years = [...trans.keys()]
        .filter((y) => fire.has(y) && y >= STATS_START && y <= STATS_END)
        .sort((a, b) => a - b);
    if (years.length === 0) return null;

    const t = years.map((y) => trans.get(y));
    const f = years.map((y) => fire.get(y));
    const sum = (a) => a.reduce((s, v) => s + v, 0);
    const mean = sum(t) / t.length;
    const sd = Math.sqrt(sum(t.map((v) => (v - mean) ** 2)) / (t.length - 1)); // pandas std, ddof=1
    const burnRate = sum(t) ? (sum(f) / sum(t)) * 100 : NaN;
    const annualRate = t.map((v, i) => (v ? f[i] / v : 0));

    return {
        totalMha: sum(t) / 1e6,
        mean, sd, burnRate,
        trendBurn: slope(years, annualRate) * 100,
        trendConv: mean ? (slope(years, t) / mean) * 100 : NaN
    };
}

function slope(x, y) {
    const n = x.length;
    const mx = x.reduce((s, v) => s + v, 0) / n;
    const my = y.reduce((s, v) => s + v, 0) / n;
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
        num += (x[i] - mx) * (y[i] - my);
        den += (x[i] - mx) ** 2;
    }
    return den ? num / den : NaN;
}

function renderSummary(p, a) {
    const sign = (v, d) => (Number.isFinite(v) ? (v >= 0 ? '+' : '') + v.toFixed(d) : 'N/A');
    const rows = [
        ['Total converted area (Mha)', (s) => s.totalMha.toFixed(2)],
        ['Mean annual transition (ha ± SD)', (s) => fmtInt(s.mean) + ' ± ' + fmtInt(s.sd)],
        ['Average burning rate (%)', (s) => s.burnRate.toFixed(2) + '%'],
        ['Annual trend in burning rate (slope)', (s) => sign(s.trendBurn, 3) + '% per year'],
        ['Annual trend in conversion (slope %)', (s) => sign(s.trendConv, 2) + '% per year']
    ];
    document.getElementById('summaryBody').innerHTML = rows.map(([label, fn]) =>
        `<tr><td>${label}</td><td>${p ? fn(p) : 'N/A'}</td><td>${a ? fn(a) : 'N/A'}</td></tr>`
    ).join('');
}

// Stacked area: agriculture at the bottom, pasture on top (as in the notebook).
function stackedArea(canvasId, years, agri, pasture, yTitle) {
    new Chart(document.getElementById(canvasId), {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                { label: 'Agriculture', data: agri, backgroundColor: COLOR_AGRI, borderColor: '#000',
                  borderWidth: 0.8, fill: 'origin', pointRadius: 0, tension: 0 },
                { label: 'Pasture', data: pasture, backgroundColor: COLOR_PASTURE, borderColor: '#000',
                  borderWidth: 0.8, fill: '-1', pointRadius: 0, tension: 0 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmtInt(c.parsed.y)} ha` } }
            },
            scales: {
                x: { title: { display: true, text: 'Year' }, grid: { display: false } },
                y: { stacked: true, beginAtZero: true, title: { display: true, text: yTitle },
                     grid: { display: false }, ticks: { callback: (v) => fmtInt(v) } }
            }
        }
    });
}

function renderTable(s) {
    document.getElementById('dataBody').innerHTML = s.years.map((y, i) =>
        `<tr><td>${y}</td><td>${fmtInt(s.transPasture[i])}</td><td>${fmtInt(s.transAgri[i])}</td>` +
        `<td>${fmtInt(s.firePasture[i])}</td><td>${fmtInt(s.fireAgri[i])}</td></tr>`
    ).join('');
}

function range(a, b) {
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}
