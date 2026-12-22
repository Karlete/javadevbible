# Design system

Read it before changing CSS, layout, colours or type.

Set in November 2026 (`task.md` redesign) to stop the site reading as a generated documentation template. The tokens live in `:root` of `css/main.css`; change a token, not a hard-coded colour. Each rule below exists for a reason — keep the reason in mind before "improving" it.

**Palette — Java's own logo colours.**

| Token | Value | Role |
|---|---|---|
| `--dark-bg` (ink) | `#0F1C2E` | hero, topic header, footer. A blue-black, not a neutral near-black |
| `--accent-color` (Java orange) | `#E76F00` | marks and focus: rules, progress bar, active TOC entry, search button, `:target` flash. **Never as text on a light background** (3:1 on white) |
| `--secondary-color` / `--link` (Java blue) | `#2C5F88` / dark `#8DB8DE` | links, focus outlines |
| `--heading` | `#0F1C2E` / dark `#F1EDE6` | headings |
| `--note/tip/warning/important-rule` | blue / green / orange / red | the left rule of `.info-box` variants |

No teal or cyan anywhere: it was the old palette and the default of every docs template.

**Type — three faces, three jobs.** `--font-serif` Newsreader for `h1`, section `h2`, the home's category names; `--font-sans` IBM Plex Sans for everything else (h3 and below stay sans, so the two faces mark two levels); `--font-mono` JetBrains Mono for code. No `system-ui`, Roboto or Inter as the primary face.

**Code theme "Ink".** `--code-*` and `--syn-*` tokens in `main.css`, used by `syntax-highlighting.css` and the demos. Blocks are dark in both themes on `--code-bg: #0B1524` (the ink, not VS Code's `#1E1E1E`). IntelliJ-like token colours, no bold. Every token ≥ 7:1 on `--code-bg` except comments (5:1, they should recede). Comments use the real JetBrains Mono italic.

**Layout.**
- Home: hero in two columns from 1000px (title, sentence of stats, search, Jump-to | a real `.review-note` diff from `relationships.html`). Categories are **table-of-contents rows**, not cards: name + scope left, pages in CSS columns right. They keep `class="category-card" id="…"` because check 7 counts them and breadcrumbs link to the ids. No 01–14 numbers: categories are not a sequence.
- Topic pages: **one continuous chapter**. `.content-section` has no background, border or radius; sections are separated by space and one rule. Frames are reserved for artefacts (code, tables, demos, info boxes), so a frame means "this is an artefact". Prose (`p`, lists, headings, info boxes, QA) is capped at `46rem` (~75 characters); code and tables use the full column.
- Tables: book style — a 2px rule under `th`, hairlines between rows, no coloured header bar.
- TOC: titled **"On this page"** (no emoji, no uppercase). Chromeless on desktop; it gets a card frame only at ≤900px, where it is a collapsible block.
- Related Topics: a plain list in columns, not bordered buttons.
- Footer: left-aligned with the content column, not centred.

**Avoid — these are the tells the redesign removed:** uppercase tracked-out labels, a single word of a headline in another colour, rows of stats joined with `·`, identical rounded cards with a soft shadow, decorative gradients or motion, a different radius for nothing. Controls use `--radius-control` (3px), content frames `--radius` (6px).
