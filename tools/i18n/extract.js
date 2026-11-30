'use strict';
// Usage: node extract.js <category|page.html|root|all>   → writes todo/<name>.txt
//        node extract.js --status                         → coverage per category
const path = require('path');
const L = require('./lib');

const arg = process.argv[2];
const tm = L.loadTM();

if (!arg || arg === '--status') {
    const groups = {};
    for (const p of L.listPages()) {
        const g = p.startsWith('topics/') ? p.split('/')[1] : 'root';
        const segs = L.segment(L.read(p));
        const done = segs.filter(s => tm[L.hash(s.en)]).length;
        (groups[g] ||= { pages: 0, full: 0, segs: 0, done: 0 });
        groups[g].pages++; groups[g].segs += segs.length; groups[g].done += done;
        if (done === segs.length) groups[g].full++;
    }
    for (const [g, v] of Object.entries(groups)) {
        console.log(`${g.padEnd(16)} ${String(v.full).padStart(2)}/${v.pages} pages  ${v.done}/${v.segs} segments`);
    }
    process.exit(0);
}

const pages = L.pagesFor(arg);
if (!pages.length) { console.error(`No pages match "${arg}"`); process.exit(1); }
const todo = {};
let chars = 0;
for (const p of pages) {
    for (const s of L.segment(L.read(p))) {
        const h = L.hash(s.en);
        if (tm[h] || todo[h]) continue;
        todo[h] = s.en; chars += s.en.length;
    }
}
const name = arg.replace(/\.html$/, '').replace(/[\/]/g, '_');
const file = path.join(L.TODO_DIR, `${name}.txt`);
L.writeSegFile(file, todo, `# ${pages.length} page(s): ${pages.join(', ')}\n# ${Object.keys(todo).length} segments, ${chars} chars (~${Math.round(chars / 4)} tokens)`);
console.log(`${file}\n${Object.keys(todo).length} new segments, ~${Math.round(chars / 4)} tokens`);
