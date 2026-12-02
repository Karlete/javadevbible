# JavaDev Bible

*[Leer en español](README.es.md)*

A static reference covering the Java ecosystem — 106 topics across 14 categories, written for junior and senior developers on the same page.

**[Read it here →](https://karlete.github.io/javadevbible/javabible/index.html)**

---

## What this is

Hand-written HTML pages. No framework, no build step, no backend, no dependencies. Clone it and serve the folder — on a plane, on a laptop with no network, from a directory on a USB stick. Everything but the search box even works straight from the filesystem.

Every code example is drawn from a single running e-commerce domain (`Customer`, `Order`, `OrderItem`, `Product`, `Invoice`) rather than the usual disconnected `Foo`/`Bar` snippets, so the examples read like one coherent codebase across every page. Every page opens by explaining what the thing *is* and what problem it exists to solve, before showing how to use it. Every page ends with interview questions split by seniority.

The baseline is Spring Boot 4.2 (Spring Framework 7.1) and Java 17–25. Java 25 is the current LTS.

Each page that has been fact-checked says so under its title: which versions it was checked against, and on which day. A page without that stamp has not been reviewed yet, however recent its last edit. Reviews go one category at a time.

The site is written in English. A Spanish translation is being added category by category under [`javabible/es/`](https://karlete.github.io/javadevbible/javabible/es/index.html), with a language switch on every translated page.

---

## What it covers

| Category | Topics |
|---|---|
| Java Fundamentals | Variables, OOP, Collections, Lambdas & Streams, Generics, Optional… |
| Advanced Java | Multithreading, Virtual Threads, JVM Internals, Garbage Collection, Design Patterns… |
| Spring Framework | Core (IoC/DI), Boot, MVC, REST, Data JPA, Security |
| Jakarta EE | CDI, EJB, JPA, JAX-RS, Servlets, Transactions |
| Databases & Persistence | SQL, JDBC, Connection Pooling, Entity Relationships, Transactions, ORMs |
| Security & Authentication | Auth vs Authz, HTTPS/TLS, Password Hashing, JWT, OAuth 2.0 |
| Build Tools | Maven, Gradle, Dependency Management, Lifecycle, Scopes |
| Web Concepts | HTTP, REST Principles, CORS, WebSockets, Sessions & Cookies |
| Application Servers | Tomcat, Servlet Containers, WAR vs JAR, Deployment Descriptors |
| Java Versions | JDK/JRE/JVM, Version History (Java 8 → 25), Compatibility |
| Tools & Ecosystem | IDEs, Git, CI/CD, Logging, Testing, Jackson, Code Quality |
| Best Practices | SOLID, Clean Code, Error Handling, Performance, Security |
| AI & Java | LLM Integration, RAG & Embeddings, Tool Calling & MCP, Testing AI Systems |
| Modern Spring Stack | Docker, Kubernetes, Kafka, React and Angular clients, Microservices, Resilience4j, Observability, Testcontainers, Flyway, OpenAPI, Redis caching |

---

## The interesting part: there is no compiler

A static site of this size has no type system, no linker, and no test suite. Nothing stops a rename from silently orphaning eight inbound links, or a deleted page from lingering in the search index as a 404 waiting for a visitor.

I learned this the way everyone does. During a content restructure I renamed and deleted pages, and did not update the references to them. The result, discovered later:

- **22 broken internal links** — the "Related Topics" section pointing at files that no longer existed
- **16 search index entries** resolving to deleted pages — a 404 delivered by the site's own search box
- **11 pages absent from the index** — content nobody could find
- A `PROJECT_STATUS.md` confidently declaring *"95/95 pages, 100% complete"* while 90 existed

The failure was not the broken links. The failure was that **nothing checked**.

So I wrote the missing compiler:

```bash
$ bash tools/verify.sh

JavaDev Bible — integrity check

1. Internal links
  ✓ 2180 links checked, all resolve

2. Search index
  ✓ index and disk agree (106 pages)

3. UTF-8 BOM
  ✓ no BOM in any HTML file

4. Debug leftovers
  ✓ no console.log / debug / warn in js/

5. Dead CSS class
  ✓ no class="comparison-table" in topics/

6. Meta description
  ✓ every topic page has a <meta name="description">
  ✓ every meta description is 70–160 characters

7. Hand-written counts
  ✓ every stated count matches disk (106 topics, 14 categories)

8. Code blocks
  ✓ every <pre> block is balanced and escaped

9. Undefined CSS classes
  ✓ every class used in HTML is defined in css/

10. Forbidden markup
  ✓ no inline styles and no side-by-side box diagrams in topics/

11. Index cards
  ✓ every topic page is linked from a category card

12. SEO head
  ✓ canonical, Open Graph, titles, JSON-LD breadcrumbs and Search Console file all in place

13. Sitemap
  ✓ sitemap.xml lists exactly the 126 pages on disk

14. Field injection
  ✓ no @Autowired field injection outside tests and ❌ examples

15. Interview questions
  ✓ every page has junior and senior questions as <details class="qa">

16. Review stamp
  ✓ 25 page(s) stamped as reviewed; every stamp well formed

17. Asset versions
  ✓ 622 stylesheet/script references, all versioned with the current checksum

18. Spanish mirror
  ✓ 17 Spanish page(s), each paired with its English page

✓ 18/18 checks passed.
```

[`tools/verify.sh`](tools/verify.sh) walks every `href` in every page and resolves it against the filesystem; diffs the search index, the sitemap and the index-page category cards against what is on disk; catches the UTF-8 BOM that Windows editors reintroduce silently; fails on any `console.log` in production JS; checks that every CSS class used is defined somewhere (a dead class once styled nothing on 78 tables for months); parses every hand-highlighted code block for unbalanced `<span>`s and unescaped tags (an unescaped `<pid>` once vanished from a `jmap` command); rejects inline styles, side-by-side ASCII diagrams that break on phones and `@Autowired` field injection in sample code; checks every meta description, canonical URL and review stamp; fails when a stylesheet or script reference carries a stale cache-busting checksum, or when a Spanish page has lost its English pair; and fails when a hand-typed "N topics" or "N categories" in the site or the docs disagrees with what is on disk.

It is **pure bash — no Node, no npm, no `package.json`**. Adding a dependency to check a project whose defining constraint is *zero dependencies* would have missed the point. It runs on every push via [GitHub Actions](.github/workflows/verify.yml) and blocks the merge if the site's internal references do not hold together.

It knows what it does not cover: referential integrity, not behaviour, and not whether the content is *correct*. A page can pass every check and still describe a default that changed last year. That is what the review stamp is for, and I check it by hand.

---

## MCP server — use this Bible from Claude Desktop or Claude Code

The `mcp/` directory contains a Spring Boot MCP server that exposes the Bible's content to any MCP-compatible AI assistant. Add it to Claude Desktop and ask Java questions backed by 106 topic pages — no API key, no cloud service, no port.

**Three tools are exposed:**

| Tool | What it does |
|---|---|
| `search_topics` | Ranked multi-word search across every page (same algorithm as the site's search box) |
| `get_topic_content` | Read the full content of a specific topic page |
| `list_categories` | List all 14 categories and their topics |

**Setup:**

```bash
# 1. Build the JAR (requires Java 17+, no Maven install needed)
cd mcp
./mvnw clean package -DskipTests
# → mcp/target/javadevbible-mcp-1.0.0.jar
```

Open your Claude Desktop config file:
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add this entry with your actual paths:

```json
{
  "mcpServers": {
    "javadevbible": {
      "command": "java",
      "args": ["-jar", "/absolute/path/to/mcp/target/javadevbible-mcp-1.0.0.jar"],
      "env": {
        "JAVABIBLE_ROOT": "/absolute/path/to/javabible"
      }
    }
  }
}
```

Restart Claude Desktop. Then ask: *"What does JavaDevBible say about virtual threads?"*

For Claude Code (everything after `--` is the command that starts the server):
```bash
claude mcp add javadevbible \
  -e JAVABIBLE_ROOT=/absolute/path/to/javabible \
  -- java -jar /absolute/path/to/mcp/target/javadevbible-mcp-1.0.0.jar
```

See [`mcp/README.md`](mcp/README.md) for troubleshooting.

---

## Decisions, and what they cost

**No framework.** Pages of prose and code samples have no client-side state to manage. React would have added a build step, a dependency tree, and a hydration cost to solve a problem this project does not have. The trade-off is real: there are no components, so the page template is duplicated in every page, and a structural change means touching every file. I accepted that, and `verify.sh` is part of how I live with it.

**Spanish as a generated mirror, not a runtime toggle.** The first attempt was a translation layer inside the pages — a 1,000-line dictionary, a `data-i18n` attribute on every text node, and a language toggle. I deleted it ([`5839d62`](https://github.com/karlete/javadevbible/commit/5839d62)): it put the cost of a second language on every edit of every page. The Spanish site that exists now works the other way round. Sentences are translated once into a translation memory (`tools/i18n/tm/`), and `tools/i18n/build.js` generates `javabible/es/` from the English pages and that memory, with the `hreflang` pair written into both. When an English page changes, `extract.js` lists only the sentences that changed, so a fix costs a retranslated sentence, not a retranslated page. The English pages carry no trace of it. The tooling is Node, but it runs on the author's machine like a text editor does: the site, its checks and CI still depend on nothing.

**Search results are real anchors.** They were `<div onclick="location.href=...">`, which is not focusable, not openable in a new tab, and not announced as a link by a screen reader. They are `<a href>` now, built with `createElement` and `textContent` rather than `innerHTML`, so index content cannot be interpreted as markup — there is nothing left to escape.

**A visual identity instead of a documentation template.** The first version looked like every generated docs site: system fonts, a cyan-and-teal palette on navy, a grid of identical rounded cards, a stat row with middle dots. Readable, and indistinguishable from a thousand others. The redesign (November 2026) makes each choice for a reason that belongs to *this* subject:

- **Java's own colours.** The blue and the orange of the coffee-cup logo, on a blue-black ink rather than a neutral near-black. Orange marks things (rules, focus, the progress bar, the active TOC entry); blue is for navigation. On light backgrounds orange is used for lines and fills only, never text — `#E76F00` on white is 3:1, below WCAG AA.
- **Three typefaces, three jobs.** *Newsreader* for page and section titles, so the site reads as a reference book. *IBM Plex Sans* for prose, drawn for technical documentation, with distinct `I`, `l` and `1` on pages full of identifiers. *JetBrains Mono* for code, the face of IntelliJ IDEA, so code here looks like code in the reader's editor.
- **A code theme of its own.** Blocks sit on the same ink as the header instead of VS Code's `#1E1E1E`, and token colours follow what Java developers read every day in IntelliJ: orange keywords, green strings, a warm yellow for methods. Every colour clears 7:1 except comments (5:1), which should recede.
- **The home page as a table of contents.** Categories are rows, not identical cards: name and scope on the left, pages flowing into columns on the right. Spring takes more height instead of stretching its neighbours. The hero shows a real code review comment from the JPA page, the site's method in one look, instead of a decorative illustration.
- **Topic pages as one chapter.** Sections used to be a stack of identical white cards. Now they sit directly on the page, separated by space and a rule. Frames are kept for code, tables and demos, so a frame means "this is an artefact". Prose stops at about 75 characters per line; code and tables use the full width.

**Fonts are files, not a dependency.** The four faces are self-hosted WOFF2 files in `javabible/fonts/` (latin subset, SIL Open Font License, see `fonts/OFL.txt`), not loaded from a font CDN. There is no third-party request, nothing to install, and the site still works offline. `font-display: swap` shows the fallback at once, so a slow connection never hides text. The cost is about 310 KB on the first visit, cached afterwards.

**Cache busting without a bundler.** Every stylesheet and script is referenced as `main.css?v=<checksum>`. `tools/assets.sh` rewrites those references after a change to `css/` or `js/`, so a returning visitor never gets new HTML with an old stylesheet, and `verify.sh` fails if one is stale.

**Motion is minimal and opt-out.** The home hero is static. The only animations are the category row flashing when you land on it, the reading progress bar, small hover transitions and three interactive demos (N+1 queries, GC generations, thread states) that move only when you press a button; under `prefers-reduced-motion` they are reduced to a single instant frame.

**Search basics, not an SEO race.** A personal reference with no backlinks is not going to outrank Baeldung, and chasing that would be effort spent on the wrong problem. What it does do is the part that costs nothing to keep true: titles written with the terms people actually type, one-sentence descriptions, a canonical URL, Open Graph cards so a shared link previews cleanly, JSON-LD breadcrumbs, and a sitemap whose `<lastmod>` comes from git rather than from a hand-typed date. `verify.sh` checks all of it.

**No chatbot widget.** Embedding an AI widget in a public static site requires an API key in the client — which is an API key published to the world. Instead, the MCP server exposes the content for anyone to query with their own model and their own key. The static site stays strictly static; the AI integration lives in a separate, opt-in layer.

---

## Running it

```bash
git clone https://github.com/karlete/javadevbible.git
cd javadevbible/javabible
python -m http.server 8000
```

Then open `http://localhost:8000`.

A server is needed because the search index is loaded with `fetch`, which `file://` blocks. Everything else works from the filesystem directly.

To run the integrity checks:

```bash
bash tools/verify.sh          # human-readable
bash tools/verify.sh --quiet  # failures only, for CI
bash tools/verify.sh --full   # do not truncate long failure lists
```

---

## Layout

```
javabible/
├── index.html              category navigation and search
├── topics/{category}/      106 topic pages across 14 categories
├── es/                     Spanish mirror, same paths (generated by tools/i18n/build.js)
├── css/                    main (design tokens, layout), syntax-highlighting (code theme), toc
├── js/                     search, navigation, toc, demos
├── fonts/                  self-hosted Newsreader, IBM Plex Sans, JetBrains Mono + OFL.txt
├── img/                    og-card.jpg, the share image
├── sitemap.xml             generated by tools/sitemap.sh
└── data/
    └── search-index.json   verified in CI against disk, both directions

mcp/                        MCP server — exposes content to AI assistants
├── pom.xml
├── README.md               setup and troubleshooting
└── src/

tools/verify.sh             integrity checker, pure bash
tools/sitemap.sh            regenerates the sitemap with git-based <lastmod>
tools/assets.sh             versions css/js references with ?v=<checksum>
tools/i18n/                 Spanish pipeline: translation memory (tm/), extract, check, build
.github/workflows/          runs verify.sh on every push and pull request
docs/                       architecture map
CLAUDE.md                   the conventions every page must satisfy
```

---

## License

[MIT](LICENSE). Take it, fork it, use it.

**Karlete** — [@karlete](https://github.com/karlete)
