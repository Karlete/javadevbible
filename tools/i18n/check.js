'use strict';
// Usage: node check.js [category|page.html|root|all]
// Mechanical comparison of every translated segment with its English source.
// Costs no tokens: run it after each translation session and fix what it reports.
const L = require('./lib');
const tm = L.loadTM();
const pages = L.pagesFor(process.argv[2] || 'all');

const count = (s, re) => (s.match(re) || []).length;
const tags = s => (s.match(/<\/?[a-z]+/gi) || []).map(t => t.toLowerCase()).sort().join(' ');
const hrefs = s => (s.match(/href="[^"]*"/g) || []).sort().join(' ');
const codes = s => (s.match(/<code\b[^>]*>[\s\S]*?<\/code>/g) || []).sort().join(' ');
const nums = s => (s.replace(/<[^>]+>/g, ' ').replace(/&#?\w+;/g, ' ').match(/\d+(?:[.,]\d+)?/g) || [])
    .map(n => n.replace(',', '.')).sort().join(' ');
// Prose only: inline code and file paths are not translated, so they do not count.
const plain = s => s.replace(/<code\b[\s\S]*?<\/code>|<span class="code-path">[^<]*<\/span>/g, '')
    .replace(/<[^>]+>/g, '');

const problems = [];
const seen = new Set();
let checked = 0;
for (const p of pages) {
    const html = L.read(p);
    for (const s of L.segment(html)) {
        const h = L.hash(s.en);
        if (seen.has(h)) continue;
        seen.add(h);
        const es = tm[h];
        if (es === undefined) continue;
        checked++;
        const bad = [];
        if (tags(s.en) !== tags(es)) bad.push('inline tags differ');
        if (hrefs(s.en) !== hrefs(es)) bad.push('href changed');
        if (codes(s.en) !== codes(es)) bad.push('<code> content changed');
        if (nums(s.en) !== nums(es)) bad.push(`numbers differ (${nums(s.en)} | ${nums(es)})`);
        if (count(es, /&(?![a-z]+;|#\d+;)/gi) && !count(s.en, /&(?![a-z]+;|#\d+;)/gi) && s.kind === 'text') bad.push('bare & in text');
        const len = plain(s.en).length || 1;
        const ratio = plain(es).length / len;
        if (len > 60 && (ratio < 0.8 || ratio > 1.6)) bad.push(`length ratio ${ratio.toFixed(2)}`);
        if (len > 40 && plain(es) === plain(s.en)) bad.push('identical to English');
        // SEO limits from the site's CLAUDE.md (verify.sh checks 6 and 12)
        const before = html.slice(Math.max(0, s.start - 40), s.start);
        if (/name="description" content="$/.test(before) && (es.length < 70 || es.length > 160)) bad.push(`description is ${es.length} chars (70–160)`);
        if (/<title>$/.test(before) && es.replace(/&amp;/g, '&').length > 70) bad.push(`title is ${es.length} chars (max 70)`);
        if (bad.length) problems.push(`${h}  ${p}\n    ${bad.join('; ')}\n    EN: ${s.en.slice(0, 120)}\n    ES: ${es.slice(0, 120)}`);
    }
}
console.log(problems.join('\n\n') || 'no problems');
console.log(`\n${checked} segments checked, ${problems.length} with problems`);
process.exit(problems.length ? 1 : 0);
