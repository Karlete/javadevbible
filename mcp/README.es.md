# Servidor MCP de JavaDevBible

*[Read in English](README.md)*

Expone el contenido de [JavaDevBible](../javabible/es/index.html) a cualquier
asistente de IA compatible con MCP. Añádelo a Claude Desktop o a Claude Code y
hazle a tu asistente preguntas de Java respaldadas por las 106 páginas de temas
de la Bible.

Sin API keys. Sin red. Sin puertos. El host lanza este JAR como subproceso y se
comunica con él por stdin/stdout.

Hecho con Spring Boot 4.2 y Spring AI 2.1, compilado para Java 17. Es un módulo
aparte: el sitio nunca depende de él y nunca se despliega.

---

## Qué expone

| Herramienta | Qué hace |
|---|---|
| `search_topics` | Búsqueda por varias palabras, ordenada por relevancia, en las 106 páginas de temas, con el mismo algoritmo que el buscador del sitio: todas las palabras tienen que coincidir, un plural también encuentra su singular, y las palabras de un solo carácter se descartan cuando hay otras más largas |
| `get_topic_content` | Lee el contenido completo de una página concreta |
| `list_categories` | Lista las 14 categorías y sus temas |

El contenido es el del sitio en inglés. El espejo en castellano de
`javabible/es/` no está indexado.

---

## Requisitos

- Java 17 o superior
- Este repositorio clonado en local

No hace falta instalar Maven: el Maven Wrapper (`mvnw`, `mvnw.cmd`) descarga la
versión correcta la primera vez que se usa.

---

## Build

Desde el directorio `mcp/`:

```bash
cd mcp
./mvnw clean package -DskipTests
```

En Windows sin Git Bash, usa `mvnw.cmd clean package -DskipTests`.

Esto genera `mcp/target/javadevbible-mcp-1.0.0.jar`.

Para ejecutar los tests, que incluyen las regresiones del orden de la búsqueda
comprobadas contra el índice real:

```bash
./mvnw -q test
```

---

## Registrarlo en Claude Desktop

Abre el fichero de configuración de Claude Desktop:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Añade esta entrada (cambia las rutas por las tuyas):

```json
{
  "mcpServers": {
    "javadevbible": {
      "command": "java",
      "args": ["-jar", "/ruta/absoluta/a/mcp/target/javadevbible-mcp-1.0.0.jar"],
      "env": {
        "JAVABIBLE_ROOT": "/ruta/absoluta/a/javabible"
      }
    }
  }
}
```

Reinicia Claude Desktop. Las herramientas aparecen solas — no hace falta nada más.

**Comprueba que funciona:** pregúntale a Claude Desktop "What topics does
JavaDevBible cover on Spring Security?". Debería listar las páginas relevantes.

---

## Registrarlo en Claude Code

Todo lo que va después de `--` es el comando que ejecuta Claude Code para
arrancar el servidor:

```bash
claude mcp add javadevbible \
  -e JAVABIBLE_ROOT=/ruta/absoluta/a/javabible \
  -- java -jar /ruta/absoluta/a/mcp/target/javadevbible-mcp-1.0.0.jar
```

Compruébalo con `claude mcp list`.

---

## Resolución de problemas

**El servidor no aparece en Claude Desktop.**
Comprueba que la ruta del JAR es absoluta (no relativa) y que el fichero existe
en esa ruta. Las rutas relativas fallan sin avisar.

**Las herramientas aparecen pero devuelven "Could not read search index".**
Pon en `JAVABIBLE_ROOT` la ruta absoluta del directorio `javabible/`. Sin ella,
el servidor busca `../javabible` relativo a su directorio de trabajo (funciona
si se lanza desde `mcp/`) y después `./javabible` (funciona si se lanza desde la
raíz del repositorio). Un host como Claude Desktop lo arranca desde un
directorio que elige él, así que en la práctica define la variable.

**La conexión se corta nada más empezar.**
Mira `javadevbible-mcp.log`, que se escribe en el directorio de trabajo del
servidor. Si el log muestra un error de arranque, arregla eso primero. Si el log
está vacío, algo está escribiendo en stdout antes del handshake de MCP —
comprueba que ningún perfil de shell ni agente de la JVM escribe en stdout al
arrancar.

**Separadores de ruta en Windows.**
En `claude_desktop_config.json` en Windows, usa barras normales o barras
invertidas escapadas: `C:/Users/me/repo/mcp/target/...` o
`C:\\Users\\me\\repo\\mcp\\target\\...`.

---

## Cómo funciona

El servidor es una aplicación Spring Boot normal con una diferencia:
`spring.main.web-application-type=none`. No arranca ningún servidor HTTP. En su
lugar, `spring.ai.mcp.server.stdio=true` conecta el protocolo MCP a
stdin/stdout. El host (Claude Desktop) lanza el JAR, hace el handshake de MCP y,
a partir de ahí, cada llamada a una herramienta es un mensaje JSON-RPC por
stdio. Stdout es el canal del protocolo, así que el banner y el log por consola
están desactivados y los logs van al fichero.

Las tres herramientas leen directamente del directorio `javabible/` en disco:
`search_topics` analiza `data/search-index.json`, `get_topic_content` lee el
HTML correspondiente y le quita el marcado, y `list_categories` agrupa el índice
por categoría. Sin base de datos, sin red, sin estado.

El algoritmo de búsqueda está duplicado de `javabible/js/search.js`. Cuando
cambia uno, cambia el otro en el mismo commit, y `JavaBibleToolsTest` recibe un
caso de test para ello.
