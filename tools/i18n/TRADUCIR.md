# Sesión de traducción EN → ES (JavaDevBible)

Plan completo (privado, gitignorado): `javabible/features/plan-traduccion-es.md`. Este fichero es lo único que necesita leer una sesión de traducción.

## Comandos (desde `tools/i18n/`)

```bash
node extract.js --status          # qué está traducido, por categoría
node extract.js <categoría>       # genera todo/<categoría>.txt con SOLO los segmentos que faltan
node check.js <categoría>         # revisión mecánica (no gasta tokens)
node build.js                     # regenera javabible/es/ entero
```
Categorías = nombres de carpeta de `topics/` (`fundamentals`, `spring`, `databases`…); `root` = index, about y project.

## Flujo de una sesión (una categoría)

1. `node extract.js <categoría>`
2. Leer `todo/<categoría>.txt`. **No abrir ningún HTML**: el texto ya está en ese fichero.
3. Escribir `tm/<categoría>.txt` con los **mismos `@@ hash`** y solo el texto en castellano debajo,
   una línea por segmento. Si el fichero ya existe, añadir al final.
4. `node check.js <categoría>` → corregir lo que salga en `tm/` (por hash).
5. `node build.js`, después desde la raíz del repo `bash tools/sitemap.sh` y `bash tools/verify.sh`.
   Borrar `todo/<categoría>.txt`.
6. Si la categoría tiene una demo (`data-demo` en el HTML), traducir sus textos en `js/demos.js`
   con el patrón `ES ? '…' : '…'` que ya usa la demo `n-plus-one`, y ejecutar `bash tools/assets.sh`
   antes de `build.js`. Traducidas: `n-plus-one`, `gc-generations` y `thread-states`.

Un `verify.sh` con «no lastmod» en páginas de `es/` es normal antes del commit: desaparece al
commitear y volver a ejecutar `tools/sitemap.sh`.

## Reglas de traducción

- **Fiel, frase por frase.** Decir exactamente lo mismo que el inglés: no resumir, no añadir, no explicar,
  no suavizar ni endurecer, no cambiar ejemplos. Si el inglés es seco, el castellano también.
- Que suene escrito en castellano: reordena la frase lo que haga falta, pero sin cambiar el contenido.
- Castellano de España. **Tuteo siempre, nunca usted.**
- **Marcado inline intacto:** `<code>…</code>` (contenido incluido), `href`, clases, `<span class="code-path">`
  y emojis de cabecera se copian tal cual. Solo se traduce el texto que los rodea.
- **Los nombres de cosas en inglés se quedan en inglés:** tecnologías, anotaciones, clases, patrones,
  productos, nombres de clase del dominio (`Order`, `Customer`…), valores como `LAZY`/`EAGER`.
- Las rutas de fichero no se tocan. Lo que va detrás de la ruta en un `code-path` («— the ORM manages
  the join») sí se traduce.
- Números, versiones y unidades: idénticos.
- `<title>`: 70 caracteres como máximo, terminando en ` - JavaDev Bible`. La meta description entre 70 y 160.
- Sin analogías y sin emojis en la prosa (reglas del sitio).
- Las comillas rectas `"…"` del original se mantienen como `"…"`.

## Glosario (cerrado el 2026-11-30)

| EN | ES |
|---|---|
| bean, servlet, endpoint, framework, commit, deploy, proxy, join, fetch, cascade, lazy loading, bytecode enhancement, soft delete, code review, e-commerce | igual (en inglés) |
| thread / thread pool | hilo / pool de hilos |
| lazy / eager (adjetivo suelto) | carga diferida / anticipada; «se carga de forma anticipada» |
| foreign key / primary key | clave foránea / clave primaria (FK / PK se quedan) |
| owning side / inverse side | lado propietario / lado inverso |
| join table | tabla de unión |
| garbage collector | recolector de basura (GC) |
| query | consulta |
| best practices / common pitfalls | buenas prácticas / errores comunes |
| ✅ Do / ❌ Don't | ✅ Haz / ❌ No hagas |
| 🎓 Junior level / 🔥 Senior level | 🎓 Nivel junior / 🔥 Nivel senior |
| Interview Questions | Preguntas de entrevista |
| Related Topics / Continue your Java journey: | Temas relacionados / Sigue tu camino por Java: |
| On this page | En esta página |
| Before / After / Fix | Antes / Después / Corrección |
| Code review comment | Comentario de code review |
| Home / Back to Index / About | Inicio / Volver al índice / Acerca de |
| Fix 1: … (como título de solución) | Solución 1: … |
| overloading / overriding | sobrecarga / sobrescritura |
| static / dynamic dispatch | despacho estático / dinámico |
| call stack / heap | pila de llamadas, pila / heap |
| pass-by-value | paso por valor |
| constructor injection / field injection | inyección por constructor / en campos |
| library / I/O | librería / E/S |
| checked, unchecked, wildcard, type erasure, record, default method, effectively final, legacy | igual (en inglés) |
| X vs Y (en prosa y títulos) | X frente a Y |
| Senior Topics: … | Temas senior: … |
| virtual thread / platform thread / carrier thread | hilo virtual / hilo de plataforma / hilo portador |
| pinned (virtual thread) | fijado (pinned) |
| lock, deadlock, livelock, happens-before, throughput, backpressure, heap dump, thread dump, work stealing, scalar replacement | igual (en inglés) |
| starvation | inanición |
| race condition | condición de carrera |
| escape analysis, tiered compilation | escape analysis / compilación por niveles |
| auto-configuration / auto-configured | autoconfiguración / autoconfigurado |
| component scanning / stereotype annotation | escaneo de componentes / anotación de estereotipo |
| starter, scope, proxy, stateless, slice (test), authority, relaxed binding, form login | igual (en inglés) |
| property source | fuente de propiedades |
| dirty checking, persistence context | dirty checking / contexto de persistencia |
| derived query | consulta derivada |
| content negotiation | negociación de contenido |
| filter chain | cadena de filtros |
| reverse proxy | proxy inverso |
| deprecated for removal | obsoleto y pendiente de eliminación |
| connection pool / pool sizing | pool de conexiones / tamaño del pool |
| connection leak | fuga de conexiones |
| read replica | réplica de lectura |
| dirty / non-repeatable / phantom read | lectura sucia / no repetible / fantasma |
| lost update | actualización perdida |
| isolation level | nivel de aislamiento |
| optimistic / pessimistic locking | locking optimista / pesimista |
| object-relational impedance mismatch | desajuste de impedancia objeto-relacional |
| window function | función de ventana |
| keyset pagination | paginación por clave |
| rollback, snapshot isolation, write skew, gap lock, CTE, fsync | igual (en inglés) |
| raw JDBC | JDBC a pelo |
| authentication / authorization | autenticación / autorización |
| password hashing | hashing de contraseñas |
| work factor | factor de trabajo |
| timing attack | ataque de temporización |
| brute force | fuerza bruta |
| session fixation / hijacking | fijación / secuestro de sesión |
| idle / absolute timeout | timeout de inactividad / absoluto |
| sticky session | sesión fija (sticky) |
| revocation | revocación |
| self-signed certificate | certificado autofirmado |
| chain of trust | cadena de confianza |
| resource server / authorization server | servidor de recursos / servidor de autorización |
| claim, scope, grant, payload, salt, pepper, passkey, handshake, bearer token, access token, refresh token, ID token | igual (en inglés) |
| plain HTTP | HTTP sin cifrar |
| client-server / two-tier / three-tier | cliente-servidor / dos capas / tres capas |
| stateless / stateful | sin estado / con estado |
| request / response / header / body | petición / respuesta / cabecera / cuerpo |
| idempotent / safe (method) | idempotente / seguro |
| cross-site / same-site | desde otro sitio / del mismo sitio |
| broadcast | difusión |
| trust boundary | frontera de confianza |
| trade-off | contrapartida |
| preflight, Same-Origin Policy, head-of-line blocking, stream, heartbeat, backoff, circuit breaker, polling, full-duplex | igual (en inglés) |
| qualifier / producer / interceptor (CDI) | cualificador / productor / interceptor |
| client proxy, session bean, message-driven bean, exception mapper, scriptlet, listener | proxy de cliente; el resto, igual (en inglés) |
| self-invocation | autoinvocación |
| no-arg constructor | constructor sin argumentos |
| Web Profile / Core Profile / Full Platform | Web Profile / Core Profile / plataforma completa |
| embedded server / application server | servidor embebido / servidor de aplicaciones |
| cross-cutting concerns | lógica transversal |
| compensating transaction | transacción de compensación |
| backward / forward compatibility | compatibilidad hacia atrás / hacia delante |
| binary / source / behavioral compatibility | compatibilidad binaria / de código fuente / de comportamiento |
| compile time / runtime (fase) | tiempo de compilación / tiempo de ejecución |
| class file / major version / minor version | fichero de clase / versión mayor / versión menor |
| deprecated / deprecation warning | obsoleto / aviso de obsolescencia |
| Continuous Delivery / Deployment | entrega continua / despliegue continuo (se citan también en inglés) |
| flaky test | test inestable (flaky) |
| supply chain | cadena de suministro |
| (test) suite | los tests, conjunto de tests |
| unit / integration / parameterized test | test unitario / de integración / parametrizado |
| false positive / suppression / baseline | falso positivo / supresión / línea base |
| branching model | modelo de ramas |
| structured logging | logging estructurado |
| log injection | inyección en los logs |
| pipeline, runner, workflow, quality gate, code smell, mock, feature flag, merge, rebase, force-push, stash, hook, breakpoint, quick fix, mutation testing, trace ID | igual (en inglés) |
| compact object headers | cabeceras de objeto compactas |
| strong encapsulation | encapsulación fuerte |
| preview (feature), toolchain, text block, sealed, record pattern, multi-release, classloader | igual (en inglés) |
| two-phase commit | commit en dos fases |
| graceful shutdown, readiness probe, pod, fat JAR, classloader, blue-green, connector | igual (en inglés) |
| rolling deploy | despliegue gradual |
| hot deployment / redeploy | despliegue / redespliegue en caliente |
| deployment descriptor | descriptor de despliegue |
| servlet container | contenedor de servlets |
| context path | ruta de contexto |
| load balancer | balanceador de carga |
| SRP / OCP / LSP / ISP / DIP | principio de responsabilidad única / abierto-cerrado / de sustitución de Liskov / de segregación de interfaces / de inversión de dependencias (las siglas se quedan) |
| package-by-layer / package-by-feature | paquetes por capa / por funcionalidad |
| allowlist / denylist | lista de permitidos / lista de prohibidos |
| ambient authentication | autenticación ambiental |
| defense in depth | defensa en profundidad |
| output escaping | escapar la salida, escapado |
| technical debt | deuda técnica |
| (exception) translation / cause chain | traducción (de excepciones) / cadena de causas |
| producer / consumer / consumer group (Kafka) | productor / consumidor / grupo de consumidores |
| partition / key / record (Kafka) | partición / clave / registro |
| at-least-once / exactly-once | al menos una vez / exactamente una vez |
| dual write / relay (outbox) | doble escritura / proceso de relevo |
| rolling update / rollout | actualización gradual / despliegue |
| fault tolerance | tolerancia a fallos |
| trace / metric / sampling | traza / métrica / muestreo |
| eviction (cache) / stampede | eliminación / estampida |
| compensating action (saga) | acción de compensación |
| topic, offset, broker, outbox, dead-letter topic, liveness/readiness/startup probe, request/limit (K8s), bulkhead, rate limiter, fallback, span, buildpack, expand and contract, proxy, signal | igual (en inglés) |
| system prompt / user prompt | prompt de sistema / prompt de usuario |
| structured output | salida estructurada |
| prompt injection | inyección de prompts |
| vector store / similarity threshold | almacén vectorial / umbral de similitud |
| chunk, chunking | fragmento, dividir en fragmentos (chunking) |
| ingestion / re-ingestion | ingesta / reingesta |
| tool (MCP, LLM) | herramienta |
| golden set / pass rate | conjunto de referencia / tasa de aciertos |
| PII | datos personales |
| RAG, embedding, token, tool calling, fine-tuning, streaming, eval, prompt, starter | igual (en inglés) |
| profiler, benchmark, path traversal, security hotspot, credential stuffing, fail-fast, stub | igual (en inglés) |

Si aparece un término nuevo que se va a repetir, **añadirlo a esta tabla** en la misma sesión.

## Nombres de las categorías (para breadcrumbs y JSON-LD)

Fijados en `tm/root.txt` (portada). Los títulos de las páginas también están ahí: el `<h1>` de cada página
debe coincidir con su nombre en la portada.

| EN | ES |
|---|---|
| Java Fundamentals | Fundamentos de Java |
| Advanced Java Concepts | Conceptos avanzados de Java |
| Build Tools & Project Management | Herramientas de build y gestión de proyectos |
| Spring Framework | Spring Framework |
| Jakarta EE & Enterprise Java | Jakarta EE y Java empresarial |
| Web Concepts & Architecture | Conceptos web y arquitectura |
| Databases & Persistence | Bases de datos y persistencia |
| Security & Authentication | Seguridad y autenticación |
| Application Servers & Deployment | Servidores de aplicaciones y despliegue |
| Java Versions & Compatibility | Versiones de Java y compatibilidad |
| Tools & Ecosystem | Herramientas y ecosistema |
| Best Practices | Buenas prácticas |
| AI & Java | IA y Java |
| Modern Spring Stack | Stack moderno de Spring |
