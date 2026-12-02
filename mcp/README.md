# JavaDevBible MCP Server

*[Leer en español](README.es.md)*

Exposes the content of [JavaDevBible](../javabible/index.html) to any
MCP-compatible AI assistant. Add it to Claude Desktop or Claude Code and ask
your assistant Java questions backed by the Bible's 106 topic pages.

No API keys. No network. No ports. The host launches this JAR as a subprocess
and communicates through stdin/stdout.

Built with Spring Boot 4.2 and Spring AI 2.1, compiled for Java 17. It is a
separate module: the site never depends on it and it is never deployed.

---

## What it exposes

| Tool | What it does |
|---|---|
| `search_topics` | Ranked multi-word search across all 106 topic pages, the same algorithm as the site's search box: every word must match, a plural also matches its singular, one-character words are dropped when longer ones are present |
| `get_topic_content` | Read the full content of a specific topic page |
| `list_categories` | List all 14 categories and their topics |

The content is the English site. The Spanish mirror under `javabible/es/` is
not indexed.

---

## Requirements

- Java 17 or higher
- This repo cloned locally

No Maven installation is needed: the Maven Wrapper (`mvnw`, `mvnw.cmd`)
downloads the right version on first use.

---

## Build

Run from the `mcp/` directory:

```bash
cd mcp
./mvnw clean package -DskipTests
```

On Windows without Git Bash, use `mvnw.cmd clean package -DskipTests`.

This produces `mcp/target/javadevbible-mcp-1.0.0.jar`.

To run the tests, which include the search ranking regressions checked against
the real index:

```bash
./mvnw -q test
```

---

## Register in Claude Desktop

Open your Claude Desktop config file:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add this entry (replace the paths with your actual paths):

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

Restart Claude Desktop. The tools appear automatically — no further setup needed.

**Verify it works:** ask Claude Desktop "What topics does JavaDevBible cover on
Spring Security?" It should list the relevant pages.

---

## Register in Claude Code

Everything after `--` is the command Claude Code runs to start the server:

```bash
claude mcp add javadevbible \
  -e JAVABIBLE_ROOT=/absolute/path/to/javabible \
  -- java -jar /absolute/path/to/mcp/target/javadevbible-mcp-1.0.0.jar
```

Check it with `claude mcp list`.

---

## Troubleshooting

**The server does not appear in Claude Desktop.**
Check that the JAR path is absolute (not relative) and that the file exists at
that path. Relative paths silently fail.

**Tools appear but return "Could not read search index".**
Set `JAVABIBLE_ROOT` to the absolute path of the `javabible/` directory.
Without it, the server looks for `../javabible` relative to its working
directory (works when launched from `mcp/`), then for `./javabible` (works when
launched from the repo root). A host such as Claude Desktop starts it from a
directory of its own choosing, so in practice set the variable.

**Connection drops immediately.**
Check `javadevbible-mcp.log`, written to the server's working directory. If the
log shows a startup error, fix that first. If the log is empty, something is
printing to stdout before the MCP handshake — check that no shell profile or JVM
agent is writing to stdout on startup.

**Windows path separators.**
In `claude_desktop_config.json` on Windows, use forward slashes or escaped
backslashes: `C:/Users/me/repo/mcp/target/...` or
`C:\\Users\\me\\repo\\mcp\\target\\...`.

---

## How it works

The server is a standard Spring Boot application with one difference:
`spring.main.web-application-type=none`. No HTTP server starts. Instead,
`spring.ai.mcp.server.stdio=true` wires the MCP protocol to stdin/stdout.
The host (Claude Desktop) launches the JAR, performs the MCP handshake, and
from that point forwards every tool call is a JSON-RPC message over stdio.
Stdout is the protocol channel, so the banner and console logging are switched
off and logs go to the file instead.

The three tools read directly from the `javabible/` directory on disk:
`search_topics` parses `data/search-index.json`, `get_topic_content` reads
and strips the relevant HTML file, and `list_categories` groups the index by
category. No database, no network, no state.

The search algorithm is duplicated from `javabible/js/search.js`. When one
changes, the other changes in the same commit, and `JavaBibleToolsTest` gets a
case for it.
