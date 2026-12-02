# JavaDev Bible

*[Read in English](README.md)*

Una referencia estática del ecosistema Java — 106 temas en 14 categorías, escrita para que desarrolladores junior y senior lean la misma página.

**[Léela aquí →](https://karlete.github.io/javadevbible/javabible/es/index.html)**

---

## Qué es

Páginas HTML escritas a mano. Sin framework, sin paso de build, sin backend, sin dependencias. Clónala y sirve la carpeta — en un avión, en un portátil sin red, desde un directorio en un USB. Todo salvo el buscador funciona incluso abriendo los ficheros directamente.

Todos los ejemplos de código salen de un mismo dominio de e-commerce (`Customer`, `Order`, `OrderItem`, `Product`, `Invoice`) en lugar de los habituales fragmentos sueltos con `Foo`/`Bar`, así que los ejemplos se leen como un único código coherente a lo largo de todas las páginas. Cada página empieza explicando qué *es* la cosa y qué problema existe para resolver, antes de enseñar cómo se usa. Cada página termina con preguntas de entrevista separadas por nivel.

La base es Spring Boot 4.2 (Spring Framework 7.1) y Java 17–25. Java 25 es la LTS actual.

Cada página que se ha revisado lo dice bajo su título: contra qué versiones se comprobó y qué día. Una página sin ese sello todavía no se ha revisado, por reciente que sea su última edición. Las revisiones van de una en una categoría.

El sitio está escrito en inglés. La traducción al castellano se va añadiendo categoría a categoría en [`javabible/es/`](https://karlete.github.io/javadevbible/javabible/es/index.html), con un selector de idioma en cada página traducida.

---

## Qué cubre

| Categoría | Temas |
|---|---|
| Java Fundamentals | Variables, OOP, Collections, Lambdas & Streams, Generics, Optional… |
| Advanced Java | Multithreading, Virtual Threads, JVM Internals, Garbage Collection, Design Patterns… |
| Spring Framework | Core (IoC/DI), Boot, MVC, REST, Data JPA, Security |
| Jakarta EE | CDI, EJB, JPA, JAX-RS, Servlets, Transactions |
| Databases & Persistence | SQL, JDBC, Connection Pooling, Entity Relationships, Transactions, ORMs |
| Security & Authentication | Autenticación vs autorización, HTTPS/TLS, hashing de contraseñas, JWT, OAuth 2.0 |
| Build Tools | Maven, Gradle, gestión de dependencias, ciclo de vida, scopes |
| Web Concepts | HTTP, principios REST, CORS, WebSockets, sesiones y cookies |
| Application Servers | Tomcat, contenedores de servlets, WAR vs JAR, descriptores de despliegue |
| Java Versions | JDK/JRE/JVM, historia de versiones (Java 8 → 25), compatibilidad |
| Tools & Ecosystem | IDEs, Git, CI/CD, logging, testing, Jackson, calidad de código |
| Best Practices | SOLID, Clean Code, gestión de errores, rendimiento, seguridad |
| AI & Java | Integración de LLMs, RAG y embeddings, Tool Calling y MCP, testing de sistemas de IA |
| Modern Spring Stack | Docker, Kubernetes, Kafka, clientes React y Angular, microservicios, Resilience4j, observabilidad, Testcontainers, Flyway, OpenAPI, caché con Redis |

---

## Lo interesante: no hay compilador

Un sitio estático de este tamaño no tiene sistema de tipos, ni linker, ni batería de tests. Nada impide que un renombrado deje huérfanos en silencio ocho enlaces entrantes, o que una página borrada siga en el índice de búsqueda como un 404 esperando a un visitante.

Lo aprendí como lo aprende todo el mundo. Durante una reestructuración del contenido renombré y borré páginas, y no actualicé las referencias a ellas. El resultado, descubierto más tarde:

- **22 enlaces internos rotos** — la sección "Related Topics" apuntando a ficheros que ya no existían
- **16 entradas del índice de búsqueda** que llevaban a páginas borradas — un 404 servido por el propio buscador del sitio
- **11 páginas ausentes del índice** — contenido que nadie podía encontrar
- Un `PROJECT_STATUS.md` que declaraba con toda seguridad *"95/95 pages, 100% complete"* cuando existían 90

El fallo no fueron los enlaces rotos. El fallo fue que **nada lo comprobaba**.

Así que escribí el compilador que faltaba:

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

[`tools/verify.sh`](tools/verify.sh) recorre cada `href` de cada página y lo resuelve contra el sistema de ficheros; compara el índice de búsqueda, el sitemap y las tarjetas de categoría de la portada con lo que hay en disco; detecta el BOM UTF-8 que los editores de Windows vuelven a meter sin avisar; falla ante cualquier `console.log` en el JS de producción; comprueba que cada clase CSS usada está definida en algún sitio (una clase muerta no dio estilo a nada en 78 tablas durante meses); analiza cada bloque de código resaltado a mano en busca de `<span>` desequilibrados y etiquetas sin escapar (un `<pid>` sin escapar desapareció una vez de un comando `jmap`); rechaza estilos inline, diagramas ASCII en columnas que se rompen en el móvil e inyección por campo con `@Autowired` en el código de ejemplo; comprueba cada meta description, cada URL canónica y cada sello de revisión; falla cuando una referencia a una hoja de estilos o a un script lleva un checksum de caché desactualizado, o cuando una página en castellano ha perdido su pareja en inglés; y falla cuando un "N topics" o "N categories" escrito a mano en el sitio o en la documentación no coincide con lo que hay en disco.

Es **bash puro — sin Node, sin npm, sin `package.json`**. Añadir una dependencia para comprobar un proyecto cuya restricción principal es *cero dependencias* habría sido no entender nada. Se ejecuta en cada push con [GitHub Actions](.github/workflows/verify.yml) y bloquea el merge si las referencias internas del sitio no encajan.

Sabe lo que no cubre: integridad referencial, no comportamiento, y tampoco si el contenido es *correcto*. Una página puede pasar todas las comprobaciones y aun así describir un valor por defecto que cambió el año pasado. Para eso está el sello de revisión, y eso lo compruebo a mano.

---

## Servidor MCP — usa esta Bible desde Claude Desktop o Claude Code

El directorio `mcp/` contiene un servidor MCP con Spring Boot que expone el contenido de la Bible a cualquier asistente de IA compatible con MCP. Añádelo a Claude Desktop y haz preguntas de Java respaldadas por 106 páginas de temas — sin API key, sin servicio en la nube, sin puerto.

**Expone tres herramientas:**

| Herramienta | Qué hace |
|---|---|
| `search_topics` | Búsqueda por varias palabras, ordenada por relevancia, en todas las páginas (el mismo algoritmo que el buscador del sitio) |
| `get_topic_content` | Lee el contenido completo de una página concreta |
| `list_categories` | Lista las 14 categorías y sus temas |

**Instalación:**

```bash
# 1. Construye el JAR (necesita Java 17+, no hace falta tener Maven instalado)
cd mcp
./mvnw clean package -DskipTests
# → mcp/target/javadevbible-mcp-1.0.0.jar
```

Abre el fichero de configuración de Claude Desktop:
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Añade esta entrada con tus rutas reales:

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

Reinicia Claude Desktop. Después pregunta: *"What does JavaDevBible say about virtual threads?"*

Para Claude Code (todo lo que va después de `--` es el comando que arranca el servidor):
```bash
claude mcp add javadevbible \
  -e JAVABIBLE_ROOT=/ruta/absoluta/a/javabible \
  -- java -jar /ruta/absoluta/a/mcp/target/javadevbible-mcp-1.0.0.jar
```

Consulta [`mcp/README.es.md`](mcp/README.es.md) para resolver problemas.

---

## Decisiones, y lo que cuestan

**Sin framework.** Páginas de prosa y ejemplos de código no tienen estado en el cliente que gestionar. React habría añadido un paso de build, un árbol de dependencias y un coste de hidratación para resolver un problema que este proyecto no tiene. El precio es real: no hay componentes, así que la plantilla está duplicada en cada página, y un cambio de estructura significa tocar todos los ficheros. Lo acepté, y `verify.sh` es parte de cómo vivo con ello.

**El castellano como espejo generado, no como selector en tiempo de ejecución.** El primer intento fue una capa de traducción dentro de las páginas — un diccionario de 1.000 líneas, un atributo `data-i18n` en cada nodo de texto y un botón de idioma. La borré ([`5839d62`](https://github.com/karlete/javadevbible/commit/5839d62)): cargaba el coste de un segundo idioma sobre cada edición de cada página. El sitio en castellano que existe ahora funciona al revés. Las frases se traducen una vez en una memoria de traducción (`tools/i18n/tm/`), y `tools/i18n/build.js` genera `javabible/es/` a partir de las páginas en inglés y de esa memoria, escribiendo el par `hreflang` en las dos. Cuando cambia una página en inglés, `extract.js` lista solo las frases que han cambiado, así que una corrección cuesta retraducir una frase, no una página. Las páginas en inglés no llevan ni rastro de ello. Las herramientas son Node, pero se ejecutan en la máquina del autor igual que un editor de texto: el sitio, sus comprobaciones y la CI siguen sin depender de nada.

**Los resultados de búsqueda son enlaces de verdad.** Eran `<div onclick="location.href=...">`, que no recibe el foco, no se puede abrir en otra pestaña y un lector de pantalla no anuncia como enlace. Ahora son `<a href>`, construidos con `createElement` y `textContent` en lugar de `innerHTML`, así que el contenido del índice no se puede interpretar como marcado — no queda nada que escapar.

**Una identidad visual en lugar de una plantilla de documentación.** La primera versión parecía cualquier sitio de documentación generado: fuentes del sistema, una paleta cian y verde azulado sobre azul marino, una rejilla de tarjetas redondeadas idénticas, una fila de estadísticas con puntos medios. Legible, e indistinguible de otros mil. El rediseño (noviembre de 2026) toma cada decisión por una razón que pertenece a *este* tema:

- **Los colores de Java.** El azul y el naranja del logo de la taza de café, sobre una tinta azul casi negra en lugar de un negro neutro. El naranja marca cosas (filetes, foco, la barra de progreso, la entrada activa del índice de la página); el azul es para navegar. Sobre fondos claros el naranja solo se usa en líneas y rellenos, nunca en texto — `#E76F00` sobre blanco da 3:1, por debajo de WCAG AA.
- **Tres tipografías, tres funciones.** *Newsreader* para los títulos de página y de sección, para que el sitio se lea como un libro de referencia. *IBM Plex Sans* para la prosa, diseñada para documentación técnica, con `I`, `l` y `1` distinguibles en páginas llenas de identificadores. *JetBrains Mono* para el código, la fuente de IntelliJ IDEA, para que el código aquí se vea como en el editor del lector.
- **Un tema de código propio.** Los bloques usan la misma tinta que la cabecera en lugar del `#1E1E1E` de VS Code, y los colores de los tokens siguen lo que un desarrollador Java lee cada día en IntelliJ: palabras clave en naranja, cadenas en verde, un amarillo cálido para los métodos. Todos los colores superan 7:1 salvo los comentarios (5:1), que deben quedar en segundo plano.
- **La portada como un índice.** Las categorías son filas, no tarjetas idénticas: nombre y alcance a la izquierda, páginas repartidas en columnas a la derecha. Spring ocupa más altura en lugar de estirar a sus vecinas. La cabecera muestra un comentario de code review real de la página de JPA, el método del sitio de un vistazo, en lugar de una ilustración decorativa.
- **Las páginas de tema como un capítulo.** Las secciones eran una pila de tarjetas blancas idénticas. Ahora están directamente sobre la página, separadas por espacio y un filete. Los marcos se reservan para código, tablas y demos, así que un marco significa "esto es un artefacto". La prosa se corta en unos 75 caracteres por línea; el código y las tablas usan todo el ancho.

**Las fuentes son ficheros, no una dependencia.** Las cuatro fuentes son ficheros WOFF2 alojados en `javabible/fonts/` (subconjunto latino, SIL Open Font License, ver `fonts/OFL.txt`), no se cargan desde un CDN de fuentes. No hay peticiones a terceros, nada que instalar, y el sitio sigue funcionando sin conexión. `font-display: swap` muestra la fuente de reserva al momento, así que una conexión lenta nunca oculta el texto. El coste son unos 310 KB en la primera visita, cacheados después.

**Invalidación de caché sin bundler.** Cada hoja de estilos y cada script se referencia como `main.css?v=<checksum>`. `tools/assets.sh` reescribe esas referencias después de un cambio en `css/` o `js/`, para que un visitante que vuelve nunca reciba el HTML nuevo con una hoja de estilos vieja, y `verify.sh` falla si alguna está desactualizada.

**Movimiento mínimo y desactivable.** La cabecera de la portada es estática. Las únicas animaciones son el destello de la fila de categoría al llegar a ella, la barra de progreso de lectura, pequeñas transiciones al pasar el ratón y tres demos interactivas (consultas N+1, generaciones del GC, estados de un hilo) que solo se mueven cuando pulsas un botón; con `prefers-reduced-motion` se reducen a un único fotograma instantáneo.

**Lo básico para buscadores, no una carrera de SEO.** Una referencia personal sin backlinks no va a superar a Baeldung, y perseguirlo sería esfuerzo puesto en el problema equivocado. Lo que sí hace es la parte que no cuesta nada mantener cierta: títulos escritos con los términos que la gente busca de verdad, descripciones de una frase, una URL canónica, tarjetas Open Graph para que un enlace compartido se previsualice bien, breadcrumbs en JSON-LD y un sitemap cuyo `<lastmod>` sale de git y no de una fecha escrita a mano. `verify.sh` lo comprueba todo.

**Sin widget de chatbot.** Meter un widget de IA en un sitio estático público exige una API key en el cliente — es decir, una API key publicada para todo el mundo. En su lugar, el servidor MCP expone el contenido para que cualquiera lo consulte con su propio modelo y su propia key. El sitio estático sigue siendo estrictamente estático; la integración con IA vive en una capa aparte y opcional.

---

## Cómo ejecutarlo

```bash
git clone https://github.com/karlete/javadevbible.git
cd javadevbible/javabible
python -m http.server 8000
```

Después abre `http://localhost:8000` (o `http://localhost:8000/es/` para la versión en castellano).

Hace falta un servidor porque el índice de búsqueda se carga con `fetch`, que `file://` bloquea. Todo lo demás funciona directamente desde el sistema de ficheros.

Para ejecutar las comprobaciones de integridad:

```bash
bash tools/verify.sh          # salida legible
bash tools/verify.sh --quiet  # solo los fallos, para la CI
bash tools/verify.sh --full   # no recorta las listas largas de fallos
```

---

## Estructura

```
javabible/
├── index.html              navegación por categorías y buscador
├── topics/{categoría}/     106 páginas de temas en 14 categorías
├── es/                     espejo en castellano, mismas rutas (lo genera tools/i18n/build.js)
├── css/                    main (tokens de diseño, layout), syntax-highlighting (tema de código), toc
├── js/                     search, navigation, toc, demos
├── fonts/                  Newsreader, IBM Plex Sans y JetBrains Mono alojadas aquí + OFL.txt
├── img/                    og-card.jpg, la imagen para compartir
├── sitemap.xml             generado por tools/sitemap.sh
└── data/
    └── search-index.json   verificado en la CI contra el disco, en los dos sentidos

mcp/                        servidor MCP — expone el contenido a asistentes de IA
├── pom.xml
├── README.md               instalación y resolución de problemas
└── src/

tools/verify.sh             comprobador de integridad, bash puro
tools/sitemap.sh            regenera el sitemap con <lastmod> sacado de git
tools/assets.sh             versiona las referencias a css/js con ?v=<checksum>
tools/i18n/                 pipeline del castellano: memoria de traducción (tm/), extract, check, build
.github/workflows/          ejecuta verify.sh en cada push y pull request
docs/                       mapa de la arquitectura
CLAUDE.md                   las convenciones que toda página debe cumplir
```

---

## Licencia

[MIT](LICENSE). Cógelo, haz un fork, úsalo.

**Karlete** — [@karlete](https://github.com/karlete)
