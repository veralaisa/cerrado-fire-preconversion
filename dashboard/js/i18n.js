// Language switch for the whole dashboard (English / Brazilian Portuguese).
//
// How it works
//   * the choice is kept in localStorage and applied on every page;
//   * static text carries data-i18n="key" and is filled by applyStatic();
//   * text built in JavaScript goes through T('English string'), which looks the
//     string up in DICT.pt and falls back to the English original;
//   * changing the language reloads the page, so Plotly charts are rebuilt.

// Image address with the version of the page, so that the browser never shows or downloads an older copy
const PAGE_VERSION = (document.currentScript?.src.match(/\?v=[^&]+/) || [''])[0];
const fresh = (src) => (src ? src + PAGE_VERSION : src);

const LANG_KEY = 'cerrado-fire-lang';

function detectLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
    return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

let LANG = detectLang(); // the charts of the paper are drawn with it set to English (explore.js)

function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang);
    location.reload();
}

// Translation of strings produced in JavaScript. Key = the English original.
const DICT = { pt: {
    "Agriculture": "Agricultura",
    "Pasture": "Pastagem",
    "Download PNG": "Baixar PNG",
} };

function T(s) {
    if (LANG !== 'pt') return s;
    return DICT.pt[s] !== undefined ? DICT.pt[s] : s;
}

// Picks the right field of an object written as {en: '...', pt: '...'}.
function L(obj) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string') return obj;
    return obj[LANG] !== undefined ? obj[LANG] : obj.en;
}

// ----------------------------------------------------------- static page text
const STATIC = {
    en: {
        siteTitle: 'Fire and land conversion in the Cerrado',
        tabResults: 'Results',
        tabMethods: 'Methods',
        notice: 'Article in preparation. Please do not cite or share.',
        sourceLabel: 'Source: ',
        langLabel: 'Language',
    },
    pt: {
        siteTitle: 'Fogo e conversão da vegetação nativa no Cerrado',
        tabResults: 'Resultados',
        tabMethods: 'Métodos',
        notice: 'Artigo em preparação. Não cite nem compartilhe.',
        sourceLabel: 'Código-fonte: ',
        langLabel: 'Idioma',
    },
};

const S = (key) => (STATIC[LANG][key] !== undefined ? STATIC[LANG][key] : STATIC.en[key]);

function applyStatic() {
    document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
        node.textContent = S(node.dataset.i18n);
    });
    mountLangToggle();
}

function mountLangToggle() {
    const tabs = document.querySelector('.tabs');
    if (!tabs || document.querySelector('.lang-switch')) return;
    const box = document.createElement('div');
    box.className = 'lang-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', S('langLabel'));
    for (const [code, label] of [['pt', 'PT'], ['en', 'EN']]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.className = code === LANG ? 'active' : '';
        b.setAttribute('aria-pressed', String(code === LANG));
        b.addEventListener('click', () => { if (code !== LANG) setLang(code); });
        box.append(b);
    }
    (document.querySelector('.topbar') || tabs).append(box);
}

document.addEventListener('DOMContentLoaded', applyStatic);
