'use strict';
// Usage: node build.js [category|page.html|root|all]   (default: all)
// Builds javabible/es/<same path> for every page whose segments are all translated.
// Pages with missing segments are skipped and listed. Links to pages that have no
// Spanish version yet point at the English page.
// Always (whatever the argument): updates the hreflang pair on every English page,
// removes Spanish pages that are no longer complete, and rebuilds the Spanish search
// index once es/index.html exists.
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const tm = L.loadTM();
const all = L.listPages();
const missingOf = p => L.segment(L.read(p)).filter(s => !tm[L.hash(s.en)]).length;
const ready = new Set(all.filter(p => missingOf(p) === 0));
const targets = L.pagesFor(process.argv[2] || 'all');

const escAttr = s => s.replace(/"/g, '&quot;');
const escJson = s => JSON.stringify(s).slice(1, -1).replace(/<\//g, '<\\/');

function translate(html) {
    let out = '', pos = 0;
    for (const s of L.segment(html)) {
        let es = tm[L.hash(s.en)];
        if (s.kind === 'attr') es = escAttr(es);
        if (s.kind === 'json') es = escJson(es);
        out += html.slice(pos, s.start) + es;
        pos = s.end;
    }
    return out + html.slice(pos);
}

// Relative URLs: assets move one level up (es/ is a mirror), page links stay inside
// es/ when the target is translated and fall back to the English page otherwise.
function rewriteUrls(html, page) {
    const dir = path.posix.dirname(page);
    const esDir = path.posix.join(L.ES_DIR, dir);
    return html.replace(/\b(href|src)="([^"#:?][^"]*)"/g, (m, attr, url) => {
        if (/^(\/|[a-z]+:)/i.test(url)) return m;
        const [, file, rest] = url.match(/^([^?#]*)(.*)$/);
        if (!file) return m;
        const target = path.posix.normalize(path.posix.join(dir, file));
        if (target.endsWith('.html') && ready.has(target)) return m;
        return `${attr}="${path.posix.relative(esDir, target)}${rest}"`;
    });
}

function rewriteHead(html) {
    const esUrl = L.SITE + L.ES_DIR + '/';
    return html
        .replace('<html lang="en">', '<html lang="es">')
        .replace(/(<link rel="canonical" href="|<meta property="og:url" content=")https:\/\/karlete\.github\.io\/javadevbible\/javabible\//g, `$1${esUrl}`)
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, block => block
            .replace(/"inLanguage": "en"/, '"inLanguage": "es"')
            .replace(/"(url|item)": "https:\/\/karlete\.github\.io\/javadevbible\/javabible\/(?!img\/)([^"]*)"/g,
                (m, k, rest) => ready.has(rest.replace(/#.*$/, '')) ? `"${k}": "${esUrl}${rest}"` : m));
}

// hreflang pair (absolute, as Google requires) right after the canonical, in both
// languages. Rewritten on every build, so a page that loses its translation loses
// the tags too. navigation.js builds the language switch from these tags.
const ALT_RE = /\n[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g;
function withAlternates(html, page, translated) {
    html = html.replace(ALT_RE, '');
    if (!translated) return html;
    const en = L.SITE + page;
    const es = L.SITE + L.ES_DIR + '/' + page;
    return html.replace(/(\n([ \t]*)<link rel="canonical"[^>]*>)/, (m, line, ind) => line +
        `\n${ind}<link rel="alternate" hreflang="en" href="${en}">` +
        `\n${ind}<link rel="alternate" hreflang="es" href="${es}">` +
        `\n${ind}<link rel="alternate" hreflang="x-default" href="${en}">`);
}

// es/data/search-index.json: translated title, description and category where the
// TM has them; English keywords kept (technical terms are searched in English too)
// plus the Spanish words, so a Spanish query finds the page.
function buildSearchIndex() {
    const src = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'data/search-index.json'), 'utf8'));
    const t = s => tm[L.hash(L.norm(s))] || tm[L.hash(L.norm(s.replace(/&/g, '&amp;')))] || s;
    const out = src.map(e => {
        const title = t(e.title);
        const description = t(e.description);
        const extra = (title + ' ' + description).toLowerCase()
            .replace(/[^a-z0-9áéíóúüñ]+/g, ' ').trim();
        return {
            title,
            category: t(e.category),
            url: ready.has(e.url) ? e.url : '../' + e.url,
            description,
            keywords: e.keywords + (extra ? ' ' + extra : '')
        };
    });
    const file = path.join(L.ROOT, L.ES_DIR, 'data/search-index.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(`es/data/search-index.json: ${out.length} entries`);
}

let built = 0;
for (const p of targets) {
    if (!ready.has(p)) { if (process.argv[2]) console.log(`skip  ${p}  (${missingOf(p)} segments missing)`); continue; }
    const html = withAlternates(rewriteHead(rewriteUrls(translate(L.read(p)), p)), p, true);
    const out = path.join(L.ROOT, L.ES_DIR, p);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    built++;
}

let touched = 0;
for (const p of all) {
    const file = path.join(L.ROOT, p);
    const before = fs.readFileSync(file, 'utf8');
    const after = withAlternates(before, p, ready.has(p));
    if (after !== before) { fs.writeFileSync(file, after); touched++; }
    const esFile = path.join(L.ROOT, L.ES_DIR, p);
    if (!ready.has(p) && fs.existsSync(esFile)) {
        fs.unlinkSync(esFile);
        console.log(`removed es/${p} (translation incomplete)`);
    }
}
if (ready.has('index.html')) buildSearchIndex();
if (touched) console.log(`hreflang updated on ${touched} English page(s)`);
console.log(`${built} page(s) built into javabible/${L.ES_DIR}/ · ${ready.size}/${all.length} pages translated`);
