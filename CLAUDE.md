# CLAUDE.md

Context for Claude Code and any other Claude instance working in this repo.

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

Search does not work from `file://` (the index is fetched), so always test through the server. Widths that matter: 320px, 900px/901px (the TOC breakpoint) and desktop.

If you changed `mcp/` **or the search index / search algorithm**, also run `cd mcp && ./mvnw -q test`. `JavaBibleToolsTest` holds the ranking regressions (multi-word, plural, one-character words, sort order) against the real index. CI does not build `mcp/`.

## Content review: one category at a time

`verify.sh` proves the site is consistent with itself, not that it is correct. Content also ages, and the defence against that is simple: **each page says which versions and which date it speaks for.** No monitors, no scheduled checks, no later phrase-by-phrase hunt for outdated sentences.

This is a knowledge resource. Spend the effort on pages with accurate information and good examples, and on translating them:

1. Read the whole category and correct what is wrong. Check versions, dates and product behaviour against sources when in doubt.
2. Where a statement depends on a version or a moment, say so in the text ("since Java 25", "supported until September 2026").
3. Add the review stamp to each page, with the versions and that day's date.
4. Translate the category, or retranslate the changed sentences (`tools/i18n/TRADUCIR.md`).

**Do not execute or compile code to prove what a page says** (no `java`, `javac`, `jshell` or test harnesses), and do not add tooling, workflows or new checks around the content unless asked. `tools/verify.sh` (site integrity) still runs before a commit.

**Review status:** a page without a stamp has not been reviewed, however recent its last edit. Reviewed: `fundamentals` (2026-11-30), `advanced` and `build-tools` (2026-12-15), `spring`, `databases`, `security`, `web-concepts`, `jakarta-ee`, `servers`, `java-versions`, `tools`, `best-practices` and `ai` (2026-12-25), and `modern-stack` (2026-11-25 to 2026-12-25). Every page is reviewed and has its Spanish version. From here on, review a category again when its stamped versions fall behind, starting with the oldest stamps.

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
/docs/                             architecture map (architecture.html / architecture.json),
                                   page-conventions.md, design-system.md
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

## MCP server (`mcp/`)

- Spring Boot 4.2 + Spring AI 2.1, Java 17, STDIO transport, `web-application-type=none`. Stdout is the protocol channel: never print to it. Logs go to `javadevbible-mcp.log`.
- Tools: `search_topics`, `get_topic_content`, `list_categories`. All read `javabible/` from disk (`JAVABIBLE_ROOT` env var, else `../javabible`, else `./javabible`).
- `search_topics` must rank exactly like `search.js`: every word must match (AND), plurals also match their singular, one-character words are dropped when longer ones exist, ties sort by title. When one changes, the other changes in the same commit, and `JavaBibleToolsTest` gets a case for it.
- `mcp/README.md` and `mcp/README.es.md` are included in `verify.sh`'s count check, so their "N topic pages" / "N temas" must be exact.

## Page conventions and design

Read these when the task needs them:

- **`docs/page-conventions.md`** — before creating or editing a topic page, a code sample or anything in `js/`. Page structure, forbidden elements, HTML/JS/Java conventions, the checklist for a new page and what "done" means.
- **`docs/design-system.md`** — before changing CSS, layout, colours or type.

The ones that matter on every edit: all examples use the shop domain (`Customer`, `Product`, `Order`…), never toy models; no analogies, no emojis in prose, no "Summary" section; no inline styles; Spring Boot 4.2 / Java 25 with constructor injection, `record` DTOs and `jakarta.*`.

## Workflow

- **Language:** the person writes in Spanish; reply in Spanish, write pages in English.
- **Pace:** visual or design work goes one step at a time and stops for the person to test. A content review covers one whole category, English and Spanish, in a single session.
- **Browser:** at most one quick check of the page or component just changed. The person tests on their phone; tell them what to look at.
- **Versions and dates:** check LTS status, JEP numbers, deprecations and library defaults against current sources, not from memory.
- **Consequences:** if a fix or a renamed link affects other pages, fix them in the same change or say which ones are left.
- **Before a commit:** `bash tools/verify.sh` green and `git status` free of scratch or audit files. Everything pushed is published. Commit and push only with the person's OK.

## Spanish mirror (`javabible/es/`)

It is generated, never hand-edited: same paths as the English site, built from a translation memory by `tools/i18n/build.js` (Node, author-side only, like a text editor: the site itself and `verify.sh` stay dependency-free). The translation memory `tools/i18n/tm/*.txt` is the real asset — never delete it. After changing the content of an English page that has a Spanish version, run `node tools/i18n/extract.js <category>` (lists only the changed sentences), translate them following `tools/i18n/TRADUCIR.md`, then `build.js`. `build.js` also writes the `hreflang` pair into both pages, and `navigation.js` builds the language switch from it. UI strings in `js/` have both versions behind `const ES = document.documentElement.lang === 'es'`: a new user-visible string needs its Spanish text too. Check 18 of `verify.sh` guards the pairing.

## A standing warning about this file

Every convention here is a claim about the repository. Claims rot.

The `comparison-table` rule sat in this document for months, was applied to 78 tables, and did nothing — the class was never defined in any stylesheet. An `i18n` section mandated `data-i18n` attributes on every text node in 90 files; the i18n system was deleted. A `PROJECT_STATUS.md` declared 95 pages complete when 90 existed. This file once said the site deployed from "folder `/javabible/`" (Pages actually serves the repo root), omitted `mcp/` entirely, and told agents `spring.factories` was a valid fallback two major versions after it was removed.

**A convention nothing verifies will eventually be a lie.** If you add a rule here, ask whether `verify.sh` can enforce it. If it can, add the check. If it cannot, expect this document to drift from reality and treat every unverified claim in it with suspicion — starting with the ones above. Update the "Last reviewed" date at the top whenever you re-check it.
