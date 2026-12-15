# CLAUDE.md

Context for Claude Code and any other Claude instance working in this repo. Read this before editing anything.

**Last reviewed against the repository: 2026-11-30.** If that date is more than a few months old, treat every claim below as a hypothesis and check it against the code before relying on it.

A machine-readable architecture map lives in `docs/architecture.json` (human version: `docs/architecture.html`). It is a snapshot; this file and the code win when they disagree.

## Project identity

- **Name:** JavaDevBible
- **Live:** https://karlete.github.io/javadevbible/javabible/index.html
- **Repo:** https://github.com/karlete/javadevbible
- **What it is:** A static HTML reference covering Java from fundamentals through the wider ecosystem, written for junior and senior developers on the same page.
- **Deploy:** GitHub Pages serves the **repository root** of branch `main`. The site itself lives in `/javabible/`; the root `index.html` only redirects there, and the root `404.html` is what Pages shows for any missing URL. Because the whole repo root is public, anything committed anywhere (including `docs/`) is published.
- **Scale:** 106 topic pages across 14 categories.

## Stack — non-negotiable

100% static. **Do not** introduce:
- Any JS framework
- A backend of any kind
- A build step or bundler
- A CMS, login, user accounts, or comments
- **Any dependency at all** — including in tooling. `tools/verify.sh` is pure bash for exactly this reason. A `package.json` in a repo whose defining constraint is zero dependencies would be a contradiction.

The stack is HTML5 + CSS3 + Vanilla JavaScript + JSON, and it stays that way.

Web fonts are **files in `javabible/fonts/`**, not a dependency: never link a font CDN (Google Fonts, Adobe, Bunny…). A CDN is a third-party request on every page view and breaks the site offline.

The one exception is `mcp/`, a separate Maven module (Spring Boot 4 + Spring AI) that exposes the site's content to AI assistants over MCP/STDIO. It is never deployed, the site never depends on it, and nothing in `javabible/` may import or reference it.

## Verify before you claim anything is done

```bash
bash tools/verify.sh
```

The checks it runs are listed in the header comment of `tools/verify.sh` — that header is the source of truth, not this file. It exits non-zero on failure and runs in CI on every push and pull request.

**Run it after any change that touches a filename, a link, the search index, a code block, a `<head>`, `css/` or `js/`.** It exists because a restructure once left 22 broken links, 16 index entries pointing at deleted files, and 11 pages that no search could reach — none of which anything caught. It is the closest thing this project has to a compiler.

After editing anything in `css/` or `js/`, run `bash tools/assets.sh` before `verify.sh`: every page references assets as `main.css?v=<checksum>` so browsers drop a cached copy when the file changes, and check 17 fails on a stale `?v=`.

It does **not** verify behaviour. A page can pass every check and still be visually broken. Anything touching CSS or JS needs a browser:

```bash
cd javabible && python -m http.server 8000
```

Search does not work from `file://` (the index is fetched), so always test through the server. Check 320px, 900px/901px (the TOC breakpoint) and desktop.

If you changed `mcp/` **or the search index / search algorithm**, also run `cd mcp && ./mvnw -q test`. `JavaBibleToolsTest` holds the ranking regressions (multi-word, plural, one-character words, sort order) against the real index. CI does not build `mcp/`.

## Content review: one category at a time

`verify.sh` proves the site is consistent with itself, not that it is correct. Content also ages, and the defence against that is simple: **each page says which versions and which date it speaks for.** No monitors, no scheduled checks, no later phrase-by-phrase hunt for outdated sentences.

This is a knowledge resource. Spend the effort on pages with accurate information and good examples, and on translating them:

1. Read the whole category and correct what is wrong. Check versions, dates and product behaviour against sources when in doubt.
2. Where a statement depends on a version or a moment, say so in the text ("since Java 25", "supported until September 2026").
3. Add the review stamp to each page, with the versions and that day's date.
4. Translate the category, or retranslate the changed sentences (`tools/i18n/TRADUCIR.md`).

**Do not execute or compile code to prove what a page says** (no `java`, `javac`, `jshell` or test harnesses), and do not add tooling, workflows or new checks around the content unless asked. `tools/verify.sh` (site integrity) still runs before a commit.

**Review status:** a page without a stamp has not been reviewed, however recent its last edit. Reviewed: `fundamentals` (2026-11-30), `advanced` and `build-tools` (2026-12-15) and the `modern-stack` pages that carry a stamp. Next: `spring`, reviewed and translated in the same session.

## Repository structure

```
/index.html                        redirect to javabible/index.html (Pages serves the repo root)
/404.html                          Pages' not-found page; root-relative links only
/sitemap.xml                        sitemap INDEX pointing at javabible/sitemap.xml (generated by tools/sitemap.sh).
                                   Exists because "sitemap.xml" in Search Console resolves to the repo root.
/google1ef21d251b2206b1.html       Google Search Console ownership proof. NEVER delete, rename or
                                   edit it — the property silently loses verification. verify.sh guards it.
/javabible/
├── index.html                     category navigation + instant search
├── topics/{category}/{topic}.html 106 topic pages
├── css/                           main.css (design tokens + layout), syntax-highlighting.css (code theme), toc.css
├── fonts/                         self-hosted WOFF2 (latin): newsreader, plex-sans(-italic), jetbrains-mono(-italic)
│                                  + OFL.txt. Referenced only from @font-face in main.css
├── js/                            search.js, navigation.js, toc.js, demos.js
├── data/search-index.json         must always match topics/ on disk — verify.sh checks this
├── favicon.svg, img/              icon (orange serif J on ink), og-card.jpg (1200×630 share image for every page,
│                                  drawn with the site's fonts and palette; contains no counts so it cannot drift),
│                                  javadevlogo.jpg (stock image, no longer shown on the home)
├── sitemap.xml                    generated by tools/sitemap.sh (URL + <lastmod>); verify.sh fails if it drifts
│                                  (no robots.txt: crawlers only read it at the domain root,
│                                  karlete.github.io/robots.txt, which is a different repo)
└── features/                      gitignored personal notes; not part of the site

/tools/verify.sh                   integrity checker
/tools/sitemap.sh                  regenerates javabible/sitemap.xml with git-based <lastmod>
/tools/assets.sh                   stamps every css/ and js/ reference with ?v=<CRC of the file> (cache busting)
/tools/i18n/                       Spanish mirror pipeline (Node): extract/check/build.js, translation memory tm/,
                                   TRADUCIR.md (workflow + glossary). Output: javabible/es/
/.github/workflows/verify.yml      runs it on every push and PR
/mcp/                              optional MCP server (see "MCP server" below)
/docs/                             architecture map (architecture.html / architecture.json)
/README.md  /README.es.md  /CLAUDE.md  /LICENSE   README.es.md and mcp/README.es.md are hand-written: update them with their English pair
/.editorconfig  /.gitattributes    UTF-8, LF, 4-space indent — enforced in the working tree
/.vscode/settings.json             format-on-save disabled on purpose: small edits must give small diffs
```

### Categories and their three names

Every category has a folder name, an anchor on `index.html`, and a label used in `search-index.json`. They differ. When adding an index entry, copy the label from a sibling entry; do not invent one from the table header.

| Category | Folder | Index anchor | `search-index.json` label |
|---|---|---|---|
| Java Fundamentals | `fundamentals` | `#fundamentals` | `Java Fundamentals` |
| Advanced Java | `advanced` | `#advanced` | `Advanced Java Concepts` |
| Build Tools | `build-tools` | `#build-tools` | `Build Tools & Project Management` |
| Spring Framework | `spring` | `#spring` | `Spring Framework` |
| Jakarta EE | `jakarta-ee` | `#jakarta-ee` | `Jakarta EE & Enterprise Java` |
| Web Concepts | `web-concepts` | `#web-concepts` | `Web Concepts & Architecture` |
| Databases & Persistence | `databases` | `#databases` | `Databases & Persistence` |
| Security & Authentication | `security` | `#security` | `Security & Authentication` |
| Application Servers & Deployment | `servers` | `#servers` | `Application Servers & Deployment` |
| Java Versions & Compatibility | `java-versions` | `#versions` | `Java Versions & Compatibility` |
| Tools & Ecosystem | `tools` | `#tools` | `Tools & Ecosystem` |
| Best Practices | `best-practices` | `#bestpractices` | `Best Practices` |
| AI & Java | `ai` | `#ai` | `AI & Java` |
| Modern Spring Stack | `modern-stack` | `#modern-stack` | `Modern Spring Stack` |

## Design system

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

## Non-negotiable template conventions

Every topic page follows this structure. Deviating from it is a defect, not a style choice.

### Required page structure, in order

1. **Section 0** — opens by explaining what the thing *is* and what problem it exists to solve, before any usage. Always includes a **before/after code comparison**: the naive, legacy or manual approach against the correct modern one, with comments explaining *why* the after-version is better, not just what changed. No page may assume prior knowledge of its own subject.

   The `<h2>` does **not** have to be literally "What is X". `"Why Testing Matters — and the Trap Most Test Suites Fall Into"` is a better heading than `"What is Testing"` and satisfies the convention. The requirement is the *content*: what it is, why it exists, before/after.

2. Body sections specific to the topic.

3. **Best Practices** — formatted as `✅ Do` / `❌ Don't` lists. Never a single flat bullet list. Never titled "Summary."

4. **Interview Questions** — split explicitly into `🎓 Junior level` (`info-box note`) and `🔥 Senior level` (`info-box important`). **Minimum 3 + 3; more is fine and often better.** Do not cut a good question to hit a number. Every page must have this section. Each question is a `<details class="qa">` whose `<summary>` is the question (no "Q:" prefix) and whose single `<p>` is the answer; `navigation.js` adds "Show all answers" and opens every answer for printing. Copy the markup from `topics/databases/relationships.html`.

5. **Related Topics** — links to sibling pages in the same category, plus meaningful cross-category links where genuinely relevant. Use exact filenames. `verify.sh` will catch a wrong one, but catching it yourself is faster.

### Explicitly forbidden, anywhere on any page

- **Analogies** (restaurant, apartment building, moving boxes). If you catch yourself reframing a request into an analogy, that is the signal to write the literal technical explanation instead.
- **Emojis in body prose.** Header icons (`🎓` `🔥` `✅` `❌`) and `related-icon` spans are expected and fine.
- **A section titled "Summary."**
- **ASCII-art box diagrams with side-by-side columns** (`┌──┐ ┌──┐` style) — they break at 320px. A *vertical* ASCII diagram or a directory tree is fine; it only needs horizontal scroll, not layout integrity. Multi-column diagrams become an HTML `<table>`. `verify.sh` flags two box corners on one line.
- **Toy domain models.** No `User` with `name`/`age`/`email`, no `UserService`/`UserController`/`UserRepository`. No generic `Employee`/`Department`. All business-domain examples use the site's e-commerce domain: `Customer`, `Product`, `Order`, `OrderItem`, `Invoice`, `ShippingAddress`, `order_items`. (Exceptions: a pure language mechanic like polymorphism may use `Animal`/`Dog`; security pages may talk about the authenticated *user* as a concept — Spring Security's own `UserDetails` type is not a toy model.)
- **A UTF-8 BOM** at the start of the file. Windows editors add it silently. `verify.sh` catches it.
- **Inline `style="..."`** on content elements. If a new visual treatment is genuinely needed, add a named class to `main.css`. `verify.sh` catches it in topic pages.
- **`console.log`** in anything under `js/`.
- **A CSS class that no stylesheet defines.** It does nothing and misleads the next reader (see `comparison-table` below). `verify.sh` catches it.

### Required HTML conventions

- `<html lang="en">`
- `<head>`, in this order: charset, viewport, `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` + `:width`/`:height`/`:alt`), `twitter:card` (`summary_large_image`), favicon, stylesheets, and last a `<script type="application/ld+json">`. Copy the whole block from `topics/databases/relationships.html`. `verify.sh` check 12 enforces most of it.
  - **`<title>`** is written for search, not copied from the `<h1>`: the terms people actually type, then ` - JavaDev Bible`, **70 characters maximum**. `"JPA Entity Relationships: mappedBy & N+1 - JavaDev Bible"`, not `"Entity Relationships - JavaDev Bible"`. Every term it promises must appear on the page. `og:title` is the same text without the suffix.
  - **Description**: one complete sentence, 70–160 characters (120–160 is the target).
  - **Canonical**, `og:url` and every JSON-LD URL are absolute under `https://karlete.github.io/javadevbible/javabible/`. `og:image` is always `img/og-card.jpg`.
  - **JSON-LD**: an `@graph` with a `TechArticle` (headline = `<h1>`, name = search title, description, url, image, `inLanguage`, `articleSection` = category, `isPartOf` the WebSite) and a `BreadcrumbList` Home → category (`index.html#anchor`) → this page. Escape `</` as `<\/` inside it. No dates and no author: nothing keeps them true, and a wrong `dateModified` is worse than none — freshness comes from the sitemap's `<lastmod>`.
- Stylesheets: `main.css`, `syntax-highlighting.css`, `toc.css`. Every `css/` and `js/` reference carries `?v=<checksum>`; never type it by hand — copy the tag without it and run `bash tools/assets.sh`.
- Scripts at the end of `<body>`: `navigation.js`, `toc.js` on topic pages. `index.html` additionally loads `search.js`, and loads `syntax-highlighting.css` for the diff in its hero. A page with an interactive demo (`<figure class="demo" data-demo="…" hidden>`, see `js/demos.js`: `n-plus-one` in `topics/databases/relationships.html`, `gc-generations` in `topics/advanced/jvm-internals.html`, `thread-states` in `topics/advanced/multithreading.html`) also loads `demos.js` last; without JS the placeholder stays hidden and the page reads as before. The home hero is deliberately static: no animated gradient, particles or typing effect (removed 2026-11-24 because they made the site read as a generic template).
- TOC sidebar (`<aside class="toc-sidebar" id="toc-sidebar">`) — copy the exact markup from a reference page below. Do not hand-roll it.
- **Review stamp** (required on every reviewed page, `verify.sh` check 16): `<p class="reviewed-stamp">Checked against Java 25 · Spring Boot 4.2 — <time datetime="YYYY-MM-DD">Month YYYY</time></p>` right after the subtitle. Add or update it **only** when the page's content was actually checked against the versions it names, with that day's date. Never derive it from git: a footer edit touches every page. Copy it from `topics/modern-stack/docker.html`.
- **Code review comment** (optional, at most one per page): `<aside class="review-note" aria-label="Code review comment">` with a `<p class="review-note-label">Code review comment</p>`, a 2–4 line `<pre><code>` diff using `line-del`/`line-add`, and one `<p>` written as a reviewer would write it on a pull request: short, direct, with the reason. It describes a typical mistake, not a personal anecdote — never title it "Seen in code review" or imply the author witnessed it. Pilots: `topics/databases/relationships.html`, `topics/spring/rest.html`.
- Tables need **no class**. `main.css` styles `<table>` globally. Use `<tr class="row-highlight">` to emphasise a row.
- **Code blocks are hand-highlighted HTML.** There is no highlighter library. Inside `<pre><code>`, every literal `<`, `>` and `&` must be written `&lt;`, `&gt;`, `&amp;` — an unescaped `<pid>` or `List<Order>` is parsed as a tag and silently disappears from the page. Token classes are `keyword`, `class-name`, `annotation`, `comment`, `string`, `function`, `number`, `attribute`; every `<span>` must be closed on the line it means to end. `verify.sh` catches tags inside `<pre>` that are not `span`/`mark`/`b`/`strong`/`em`/`code`.
- **Code files, before/after and diffs** (`syntax-highlighting.css`; pilot: `topics/databases/relationships.html`):
  - Wrap a block in `<figure class="code-file">` with `<figcaption><span class="code-path">order/Order.java</span></figcaption>` to say where it lives. An optional `<span class="code-label">Fix</span>` goes before the path.
  - A before/after pair is two figures: `class="code-file is-before"` (label `Before`) and `class="code-file is-after"` (label `After`). Do not also write `// BAD` / `// CORRECT` comments — the label says it.
  - Line-level changes: `<span class="line-del">…</span>` and `<span class="line-add">…</span>`, one per line, closed before the newline. The −/+ markers come from CSS; the Copy button copies the code without the deleted lines.
  - `navigation.js` puts the Copy button in the figcaption. A bare `<pre>` still works and gets a floating button.
  - Paths are relative to the shop's base package `com.javadevbible.shop` (`order/Order.java`), package-by-feature, as laid out in `javabible/project.html`. Check that page before inventing a path or a field.

### Required JavaScript conventions (`javabible/js/`)

- One IIFE per file with `'use strict'`; exit early if the DOM hooks the script needs are absent (every page loads `navigation.js`).
- Never build DOM from data with `innerHTML`. Use `createElement` + `textContent`.
- No inline styles written from JS for presentation; toggle a class or a `data-` attribute and style it in CSS.
- Decoration must respect `prefers-reduced-motion` and must stop when off-screen.
- `search.js` owns `#searchResults` and its `data-open` state. Nothing else touches it.
- The search algorithm (tokenising, weights, bonuses) is duplicated in `mcp/.../JavaBibleTools.java`. Change both or neither.

### Required Java/Spring conventions in every code sample

- **Spring Boot 4.2** (Spring Framework 7.1) / Java 17–25 baseline. Java 25 is the current LTS (September 2025); Java 25 recommended for all new projects. Spring Boot 4.0's OSS support ends 2026-12-31: version numbers in samples follow the newest GA (4.2.0 on 2026-11-19), not 4.0.
- Spring Boot 4 starter names: `spring-boot-starter-webmvc` (not `-web`, deprecated), per-technology test starters `spring-boot-starter-<technology>-test` (they bring `spring-boot-starter-test`), `spring-boot-starter-kafka`. Undertow is gone; Jetty and Tomcat remain. Jackson 3 lives under `tools.jackson` (except `jackson-annotations`).
- `RestClient`, never `RestTemplate` (deprecated for removal in Spring Framework 7.1 / Boot 4.2), and `RestTestClient`, not `TestRestTemplate`.
- `server.request.header.forwarded.strategy` (`web-server` / `framework` / `none`), not `server.forward-headers-strategy` (deprecated in 4.2; setting both fails startup).
- Layered JARs: `java -Djarmode=tools -jar app.jar extract --layers`; `layertools` was removed in Boot 4.1.
- `jakarta.*`, never `javax.*` — unless the code is explicitly illustrating pre-Jakarta-EE-9 legacy behaviour. (`javax.sql` and `javax.annotation.processing` are Java SE packages and were never renamed; they are correct.)
- **Constructor injection always** in application code. Never `@Autowired` field injection. Never `@Autowired` on a single constructor (unnecessary since Spring 4.3). **Exception:** fields in test classes (`@SpringBootTest`, `@WebMvcTest`, `@DataJpaTest`) may use `@Autowired` — the Spring TestContext framework does not inject test constructors without either `@Autowired` or extra configuration, and field injection is the documented idiom there.
- `record` for all DTOs.
- `ProblemDetail` (RFC 9457) for all error responses. Never a hand-rolled `ApiError` / `ErrorResponse`.
- `LAZY` fetch on every JPA association. `@ManyToOne` and `@OneToOne` default to EAGER — override them explicitly. Cross-reference `topics/databases/relationships.html` when EAGER looks tempting.
- `@MockitoBean`, not `@MockBean` (introduced in Spring Boot 3.4; `@MockBean` is removed in Boot 4).
- `AutoConfiguration.imports`, not `spring.factories`. Registering auto-configurations under the `EnableAutoConfiguration` key of `spring.factories` stopped working in **Spring Boot 3.0** — it is not "still supported for compatibility". Other `spring.factories` keys still work.
- No Lombok `@Data` on JPA entities.
- Spring Session: no `spring.session.store-type` (removed in Boot 3.0 — the store is detected from the classpath); Redis options live under `spring.session.data.redis.*`, not `spring.session.redis.*`.
- Every code comment must teach something. A comment that restates the line above it is noise.

## MCP server (`mcp/`)

- Spring Boot 4.2 + Spring AI 2.1, Java 17, STDIO transport, `web-application-type=none`. Stdout is the protocol channel: never print to it. Logs go to `javadevbible-mcp.log`.
- Tools: `search_topics`, `get_topic_content`, `list_categories`. All read `javabible/` from disk (`JAVABIBLE_ROOT` env var, else `../javabible`, else `./javabible`).
- `search_topics` must rank exactly like `search.js`: every word must match (AND), plurals also match their singular, one-character words are dropped when longer ones exist, ties sort by title. When one changes, the other changes in the same commit, and `JavaBibleToolsTest` gets a case for it.
- `mcp/README.md` and `mcp/README.es.md` are included in `verify.sh`'s count check, so their "N topic pages" / "N temas" must be exact.

## Workflow

1. **One file at a time.** The person uploads the current file or asks for a new one. **Never assume a file's contents, its existence, or that a linked file is correct** — read it if it is available, ask if it is not.

2. **Do not ask for confirmation before generating.** Proceed directly with the full rewrite and deliver the complete file.

3. **Delivery format:**
   - **Entendido** — brief restatement of the task
   - **Análisis** — real technical diagnosis: what is wrong, outdated, or missing, cross-checked against this document
   - **Propuesta** — the rewritten file, with reasoning
   - **Plan de implementación** — concrete steps, which files are touched
   - **Auto-revisión crítica** — an honest, specific list of the response's own limitations, unverified claims, and deliberate scope choices. Not boilerplate. Each point must be useful to whoever reviews the work.

   The person writes in Spanish; the site content is English. Reply in Spanish, write pages in English.

4. **Verify currency for anything version-, date- or release-specific.** Java moves fast. LTS status, JEP numbers, deprecation timelines and library defaults should be checked against current sources rather than recalled from training data — particularly anything that could have changed in the last 12–18 months.

5. **Flag cross-file consequences proactively.** If a fix, a renamed link, or a corrected fact implies another completed page needs the same change, say so explicitly. And say so when you *cannot* check, because the related file was not provided.

6. **Run `bash tools/verify.sh` before declaring anything done.**

7. **Do not commit scratch or audit files.** Check `git status` before committing; commit or push only when asked.

8. **Spanish mirror (`javabible/es/`).** It is generated, never hand-edited: same paths as the English site, built from a translation memory by `tools/i18n/build.js` (Node, author-side only, like a text editor: the site itself and `verify.sh` stay dependency-free). The translation memory `tools/i18n/tm/*.txt` is the real asset — never delete it. After changing the content of an English page that has a Spanish version, run `node tools/i18n/extract.js <category>` (lists only the changed sentences), translate them following `tools/i18n/TRADUCIR.md`, then `build.js`. `build.js` also writes the `hreflang` pair into both pages, and `navigation.js` builds the language switch from it. UI strings in `js/` have both versions behind `const ES = document.documentElement.lang === 'es'`: a new user-visible string needs its Spanish text too. Check 18 of `verify.sh` guards the pairing.

## Adding a topic page — the full checklist

1. Copy `topics/databases/relationships.html`; keep `<head>` structure, header, TOC aside, footer and scripts; rewrite title, description, canonical/OG, breadcrumb, h1, subtitle and content.
2. Add an entry to `data/search-index.json` (label from the table above, real keywords — search quality depends on them).
3. Add an `<li>` to the matching category card in `javabible/index.html`.
4. Link it from the Related Topics of at least one sibling.
5. After committing the page, run `bash tools/sitemap.sh` and commit `javabible/sitemap.xml` (the new URL and its `<lastmod>` come from git).
6. Update every stated topic count: `javabible/index.html` (meta description, JSON-LD description, the hero's stats sentence), `README.md`, `README.es.md`, `CLAUDE.md`, `mcp/README.md`, `mcp/README.es.md`.
7. `bash tools/verify.sh`, then check it in a browser.

## Reference files

- **`topics/databases/relationships.html`** — the gold standard for structure, tone and technical depth.
- **`topics/java-versions/version-compatibility.html`** — the structural template.

## What "done" means for a page

Section 0 with a before/after comparison. No forbidden elements. TOC wired up. E-commerce domain throughout. A Do/Don't Best Practices section. Interview questions, at least 3 junior and 3 senior. A complete Related Topics block with filenames that resolve. `verify.sh` green. An honest auto-critique delivered to the person.

Anything less is a draft, not a deliverable.

## A standing warning about this file

Every convention here is a claim about the repository. Claims rot.

The `comparison-table` rule sat in this document for months, was applied to 78 tables, and did nothing — the class was never defined in any stylesheet. An `i18n` section mandated `data-i18n` attributes on every text node in 90 files; the i18n system was deleted. A `PROJECT_STATUS.md` declared 95 pages complete when 90 existed. This file once said the site deployed from "folder `/javabible/`" (Pages actually serves the repo root), omitted `mcp/` entirely, and told agents `spring.factories` was a valid fallback two major versions after it was removed.

**A convention nothing verifies will eventually be a lie.** If you add a rule here, ask whether `verify.sh` can enforce it. If it can, add the check. If it cannot, expect this document to drift from reality and treat every unverified claim in it with suspicion — starting with the ones above. Update the "Last reviewed" date at the top whenever you re-check it.
