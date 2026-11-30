'use strict';
// Shared code for the ES translation pipeline. No dependencies: Node built-ins only.
// A "segment" is a run of text between two block-level tags, with its inline markup
// (<code>, <a>, <strong>…) kept inside, or a translatable attribute / JSON-LD value.
// Segments are identified by a hash of their normalised English text, so the same
// sentence on two pages is translated once and a changed sentence gets a new hash.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..', 'javabible');   // the site
const ES_DIR = 'es';
const TM_DIR = path.join(__dirname, 'tm');                 // translations, hash -> es
const TODO_DIR = path.join(__dirname, 'todo');             // pending English segments
const SITE = 'https://karlete.github.io/javadevbible/javabible/';

const INLINE = new Set(['a', 'abbr', 'b', 'br', 'cite', 'code', 'em', 'i', 'kbd', 'mark',
    'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr']);
const SKIP = new Set(['pre', 'script', 'style', 'svg', 'noscript', 'textarea']);
const ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
const META_TEXT = /(?:name|property)="(?:description|og:title|og:description|og:image:alt)"/;
const JSONLD_KEYS = new Set(['headline', 'name', 'description', 'articleSection']);

const norm = s => s.replace(/\s+/g, ' ').trim();
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

function isTranslatable(raw) {
    const t = raw.replace(/<code\b[\s\S]*?<\/code>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&[a-z0-9#]+;/gi, ' ');
    return /[A-Za-z]{2,}/.test(t);
}

// Returns [{start, end, en, kind}] sorted by start. Positions index into html.
function segment(html) {
    const segs = [];
    const tagRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
    let runStart = 0;
    let pendingAttrs = [];   // attribute segments of inline tags in the current run

    const closeRun = end => {
        const raw = html.slice(runStart, end);
        if (isTranslatable(raw)) {
            const lead = raw.length - raw.trimStart().length;
            const trail = raw.length - raw.trimEnd().length;
            segs.push({ start: runStart + lead, end: end - trail, en: norm(raw), kind: 'text' });
        } else {
            segs.push(...pendingAttrs);
        }
        pendingAttrs = [];
    };

    const attrSegs = (attrs, offset, name) => {
        const out = [];
        const list = name === 'meta' && META_TEXT.test(attrs) ? [...ATTRS, 'content'] : ATTRS;
        for (const a of list) {
            const re = new RegExp(`\\s${a}="([^"]*)"`);
            const m = re.exec(attrs);
            if (m && isTranslatable(m[1])) {
                const s = offset + m.index + m[0].length - m[1].length - 1;
                out.push({ start: s, end: s + m[1].length, en: norm(m[1]), kind: 'attr' });
            }
        }
        return out;
    };

    let m;
    while ((m = tagRe.exec(html))) {
        const [full, slash, rawName, attrs] = m;
        const name = (rawName || '').toLowerCase();
        const attrOffset = rawName ? m.index + 1 + slash.length + rawName.length : 0;
        if (rawName && INLINE.has(name)) {
            if (!slash) pendingAttrs.push(...attrSegs(attrs, attrOffset, name));
            continue;
        }
        closeRun(m.index);
        if (rawName && !slash) segs.push(...attrSegs(attrs, attrOffset, name));
        let next = m.index + full.length;
        if (rawName && !slash && SKIP.has(name)) {
            const close = html.indexOf(`</${name}`, next);
            const endTag = html.indexOf('>', close);
            if (name === 'script' && /application\/ld\+json/.test(attrs)) {
                segs.push(...jsonLdSegs(html.slice(next, close), next));
            }
            next = endTag + 1;
        }
        runStart = next;
        tagRe.lastIndex = next;
    }
    closeRun(html.length);
    return segs.sort((a, b) => a.start - b.start);
}

// JSON-LD string values that are text. Positions point inside the JSON string literal.
function jsonLdSegs(json, offset) {
    const out = [];
    const re = /"(headline|name|description|articleSection)":\s*"((?:[^"\\]|\\.)*)"/g;
    let m;
    while ((m = re.exec(json))) {
        const value = JSON.parse(`"${m[2]}"`).replace(/<\\\//g, '</');
        if (value === 'JavaDev Bible' || !isTranslatable(value)) continue;
        const s = offset + m.index + m[0].length - m[2].length - 1;
        out.push({ start: s, end: s + m[2].length, en: norm(value), kind: 'json' });
    }
    return out;
}

// ── Page list ────────────────────────────────────────────────────────────────
function listPages() {
    const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e =>
        e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.html') ? [`${d}/${e.name}`] : []);
    return ['index.html', 'about.html', 'project.html', ...walk('topics').sort()];
}
function pagesFor(arg) {
    const all = listPages();
    if (!arg || arg === 'all') return all;
    if (arg.endsWith('.html')) return all.filter(p => p === arg || p.endsWith('/' + arg));
    if (arg === 'root') return all.filter(p => !p.startsWith('topics/'));
    return all.filter(p => p.startsWith(`topics/${arg}/`));
}
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

// ── Segment file format ──────────────────────────────────────────────────────
//   @@ <hash>
//   text (one line)
// Lines starting with "#" before the first "@@" are comments.
function parseSegFile(text) {
    const map = {};
    const parts = text.replace(/\r\n/g, '\n').split(/^@@ ([0-9a-f]{10})[^\n]*$/m);
    for (let i = 1; i < parts.length; i += 2) map[parts[i]] = norm(parts[i + 1]);
    return map;
}
function writeSegFile(file, entries, header) {
    const body = Object.entries(entries).map(([h, t]) => `@@ ${h}\n${t}\n`).join('\n');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, (header ? header + '\n\n' : '') + body);
}
function loadTM() {
    const tm = {};
    if (!fs.existsSync(TM_DIR)) return tm;
    for (const f of fs.readdirSync(TM_DIR).filter(f => f.endsWith('.txt')).sort()) {
        Object.assign(tm, parseSegFile(fs.readFileSync(path.join(TM_DIR, f), 'utf8')));
    }
    return tm;
}

module.exports = { ROOT, ES_DIR, TM_DIR, TODO_DIR, SITE, segment, hash, norm, listPages, pagesFor,
    read, parseSegFile, writeSegFile, loadTM };
