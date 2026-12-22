# Page conventions

Read it before creating or editing a topic page, a code sample or anything in `javabible/js/`.

Every topic page follows this structure. Deviating from it is a defect, not a style choice.

## Required page structure, in order

1. **Section 0** — opens by explaining what the thing *is* and what problem it exists to solve, before any usage. Always includes a **before/after code comparison**: the naive, legacy or manual approach against the correct modern one, with comments explaining *why* the after-version is better, not just what changed. No page may assume prior knowledge of its own subject.

   The `<h2>` does **not** have to be literally "What is X". `"Why Testing Matters — and the Trap Most Test Suites Fall Into"` is a better heading than `"What is Testing"` and satisfies the convention. The requirement is the *content*: what it is, why it exists, before/after.

2. Body sections specific to the topic.

3. **Best Practices** — formatted as `✅ Do` / `❌ Don't` lists. Never a single flat bullet list. Never titled "Summary."

4. **Interview Questions** — split explicitly into `🎓 Junior level` (`info-box note`) and `🔥 Senior level` (`info-box important`). **Minimum 3 + 3; more is fine and often better.** Do not cut a good question to hit a number. Every page must have this section. Each question is a `<details class="qa">` whose `<summary>` is the question (no "Q:" prefix) and whose single `<p>` is the answer; `navigation.js` adds "Show all answers" and opens every answer for printing. Copy the markup from `topics/databases/relationships.html`.

5. **Related Topics** — links to sibling pages in the same category, plus meaningful cross-category links where genuinely relevant. Use exact filenames. `verify.sh` will catch a wrong one, but catching it yourself is faster.

## Explicitly forbidden, anywhere on any page

- **Analogies** (restaurant, apartment building, moving boxes). If you catch yourself reframing a request into an analogy, that is the signal to write the literal technical explanation instead.
- **Emojis in body prose.** Header icons (`🎓` `🔥` `✅` `❌`) and `related-icon` spans are expected and fine.
- **A section titled "Summary."**
- **ASCII-art box diagrams with side-by-side columns** (`┌──┐ ┌──┐` style) — they break at 320px. A *vertical* ASCII diagram or a directory tree is fine; it only needs horizontal scroll, not layout integrity. Multi-column diagrams become an HTML `<table>`. `verify.sh` flags two box corners on one line.
- **Toy domain models.** No `User` with `name`/`age`/`email`, no `UserService`/`UserController`/`UserRepository`. No generic `Employee`/`Department`. All business-domain examples use the site's e-commerce domain: `Customer`, `Product`, `Order`, `OrderItem`, `Invoice`, `ShippingAddress`, `order_items`. (Exceptions: a pure language mechanic like polymorphism may use `Animal`/`Dog`; security pages may talk about the authenticated *user* as a concept — Spring Security's own `UserDetails` type is not a toy model.)
- **A UTF-8 BOM** at the start of the file. Windows editors add it silently. `verify.sh` catches it.
- **Inline `style="..."`** on content elements. If a new visual treatment is genuinely needed, add a named class to `main.css`. `verify.sh` catches it in topic pages.
- **`console.log`** in anything under `js/`.
- **A CSS class that no stylesheet defines.** It does nothing and misleads the next reader (see `comparison-table` below). `verify.sh` catches it.

## Required HTML conventions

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

## Required JavaScript conventions (`javabible/js/`)

- One IIFE per file with `'use strict'`; exit early if the DOM hooks the script needs are absent (every page loads `navigation.js`).
- Never build DOM from data with `innerHTML`. Use `createElement` + `textContent`.
- No inline styles written from JS for presentation; toggle a class or a `data-` attribute and style it in CSS.
- Decoration must respect `prefers-reduced-motion` and must stop when off-screen.
- `search.js` owns `#searchResults` and its `data-open` state. Nothing else touches it.
- The search algorithm (tokenising, weights, bonuses) is duplicated in `mcp/.../JavaBibleTools.java`. Change both or neither.

## Required Java/Spring conventions in every code sample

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

## Adding a topic page — the full checklist

1. Copy `topics/databases/relationships.html`; keep `<head>` structure, header, TOC aside, footer and scripts; rewrite title, description, canonical/OG, breadcrumb, h1, subtitle and content.
2. Add an entry to `data/search-index.json` (label from the category table in `CLAUDE.md`, real keywords — search quality depends on them).
3. Add an `<li>` to the matching category card in `javabible/index.html`.
4. Link it from the Related Topics of at least one sibling.
5. After committing the page, run `bash tools/sitemap.sh` and commit `javabible/sitemap.xml` (the new URL and its `<lastmod>` come from git).
6. Update every stated topic count: `javabible/index.html` (meta description, JSON-LD description, the hero's stats sentence), `README.md`, `README.es.md`, `CLAUDE.md`, `mcp/README.md`, `mcp/README.es.md`.
7. `bash tools/verify.sh`, then check it in a browser.

## Reference files

- **`topics/databases/relationships.html`** — the gold standard for structure, tone and technical depth.
- **`topics/java-versions/version-compatibility.html`** — the structural template.

## What "done" means for a page

Section 0 with a before/after comparison. No forbidden elements. TOC wired up. E-commerce domain throughout. A Do/Don't Best Practices section. Interview questions, at least 3 junior and 3 senior. A complete Related Topics block with filenames that resolve. `verify.sh` green.

Anything less is a draft, not a deliverable.
