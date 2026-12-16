# Propuesta: equipo de agentes, plataformas y costos

Borrador de trabajo, 2026-12-15. Base para el repositorio nacional y la presentación al Colegio de Ingenieros.

---

## Decisiones del 2026-12-15
- El prototipo es **solo para Coquimbo**. La escalada nacional se ve aparte, después de la reunión con Jessica.
- **3 posts de feed al día** (09:00, 13:00 y 20:00) + **historias todos los días**.
- Redes de la primera versión: **Instagram, Facebook, LinkedIn y TikTok**. YouTube queda fuera.
- Se mantiene **Socialync**. Presupuesto fijo ~$40.000 CLP al mes (Claude Pro + Socialync), pagado por el Colegio.
- Cuenta de Instagram tipo **Empresa**.
- Nombres de agentes formales. Se incluye el Agente de Comunidad y se agregan el **Agente de Estética del Feed** y el **Agente de Material y Fotografías**.
- La autorización de uso de imagen es responsabilidad de quien entrega la foto. No se declara el uso de IA en los posts.
- Registro de aprobaciones en `aprobaciones.log`.
- **En espera (reunión con Jessica)**: quién opera y aprueba en cada zonal, versión nacional y revisión por comunicaciones nacional.
- Quien opere puede ser una persona externa sin experiencia técnica: hace falta un **manual paso a paso**.

### Historias en Socialync: resultado de la revisión
La referencia de la API de Socialync (`POST /v1/posts`, esquema OpenAPI) **no tiene ningún campo para historias** y rechaza campos desconocidos. Las historias existen solo en su **editor web** (desde octubre de 2026): una imagen por historia, sin texto ni stickers. Fuentes: https://mcp.socialync.io/v1/openapi.json · https://www.socialync.io/blog/can-you-schedule-instagram-stories

---

## Actualización del 2026-12-15 (segunda ronda)

### Plataforma: se prueba Upload-Post
La API de Meta queda descartada: para una cuenta pequeña es demasiado compleja. Socialync no publica historias por API. Comparación de las alternativas que sí lo hacen (documentación oficial revisada hoy):

| | **Upload-Post** (elegida) | Zernio (alternativa) | Postiz | Publer | Metricool |
|---|---|---|---|---|---|
| Historias IG por API | Sí: `media_type=STORIES` | Sí: `contentType: "story"` | Sí: `post_type: "story"` | Sí: `details.type: "story"` | No confirmado (su MCP solo lee historias) |
| Historias Facebook | Sí: `facebook_media_type=STORIES` | No confirmado | No confirmado | Sí | — |
| Subir JPG del computador | Sí (directo) | Sí (en 2 pasos) | Sí | Sí | No confirmado |
| LinkedIn (página) | Sí: `target_linkedin_page_id` | Sí | Sí | Sí | No confirmado |
| TikTok con fotos | Sí (hasta 35) | Sí | No confirmado | Sí | No confirmado |
| Precio para 4 redes | US$24/mes o US$16/mes anual | ~US$12/mes | US$29/mes o US$23 anual | Business, precio no confirmado | API desde US$53 |
| Para probar | Plan gratis (10 envíos, sin TikTok) | 2 cuentas gratis | 7 días gratis | — | Plan gratis |

**Costo fijo con Upload-Post**: Claude Pro (~$19.000) + Upload-Post (~$23.000 mensual o ~$15.000 anual) = **~$34.000–42.000 CLP al mes**. Al confirmar la prueba se cancela Socialync para no pagar dos plataformas.

**Prueba propuesta** (con la cuenta que crees): 1) conectar Instagram, Facebook y LinkedIn por inicio de sesión normal, sin app de Meta; 2) publicar una historia de Instagram en modo privado o en un horario controlado; 3) programar un carrusel; 4) programar un post en LinkedIn; 5) leer métricas. Resultado: tabla funciona / no funciona.

### Historias: 10 por semana
2 los martes, jueves y sábado; 1 los demás días; 4 a 6 en días de evento. Base: el estudio de Buffer con 15.000 historias de marcas (2019) indica que entre 1 y 7 historias por secuencia mantienen la finalización sobre 70%, y que más historias se asocian a más alcance. La prueba de Hootsuite en una cuenta encontró mejores resultados con 1 o 2 diarias. No hay estudios recientes: Métricas confirmará con datos propios.
Fuentes: https://blog.bufferapp.com/instagram-stories-research · https://blog.hootsuite.com/experiment-number-ig-stories/

### Consumo de tokens
Claude Pro no cobra por token: tiene un límite de uso cada 5 horas y otro semanal. Ser austero significa que el ciclo semanal quepa holgado en ese límite.

**Medición real de esta sesión**: cada investigación web con un subagente consumió entre 70.000 y 146.000 tokens. Por eso la investigación se acota (8 búsquedas y 6 páginas por semana).

| Etapa | Antes (todo con agentes) | Ahora (código + agentes) | Cómo se ahorra |
|---|---|---|---|
| Investigación | 100–150 mil | 50–80 mil | Límite de búsquedas; resumen corto |
| Planificación + redacción | 2 subagentes, ~120 mil | 1 pasada en la sesión, ~60 mil | Sin contexto duplicado |
| Diseño y control visual (60 imágenes) | ~90 mil solo en imágenes | ~5 mil | `revisar.mjs` + 3 hojas de contacto |
| Estética del feed | ~40 mil | ~20 mil | `grilla.mjs` calcula proporciones; 1 imagen |
| Verificación y marca | ~80 mil | ~40 mil | El código ya marcó cifras sin fuente |
| Publicación | ~30 mil | ~3 mil | Script; modelo haiku |
| Métricas | ~50 mil | ~20 mil | KPI calculados por código |
| Comunidad (3 veces por semana) | ~45 mil | ~25 mil | Modelo haiku |
| **Total por semana** | **~550–600 mil** | **~220–250 mil** | **~60% menos** |

Son estimaciones. El primer ciclo completo se mide de verdad y se ajusta.

### Aportes humanos y plan de respaldo
| Cuándo | Qué | Tiempo | Si no llega |
|---|---|---|---|
| Lunes | Fotos y datos de eventos | 10 min | Piezas sin foto y temas atemporales |
| Lunes a jueves | Aprobar el lote de la semana siguiente | 15–20 min | Recordatorio el miércoles; desde el domingo 18:00, banco de reserva |
| Martes, jueves y sábado | Comentarios y mensajes para Comunidad | 5 min | Se acumulan; nada se responde solo |
| Primer lunes del mes | Cifras del panel y nuevos colegiados | 10 min | Informe con datos de la API y "sin dato" |

**Banco de reserva**: piezas atemporales ya aprobadas y sin fecha (meta: 15 posts y 10 historias). `scripts/reserva.mjs` las coloca en los horarios vacíos y deja registro. Las 20 piezas de la propuesta para la directiva pueden ser la primera reserva cuando se aprueben.

---

## 1. Diagnóstico del sistema actual

### Lo que ya está bien y se mantiene
| Pieza | Por qué sirve a nivel nacional |
|---|---|
| Flujo `para-aprobar/` → `aprobados/` | Nada sale sin un "sí" humano. Es lo primero que va a preguntar cualquier directiva. |
| `marca/hechos-verificados.md` con URL por dato | Evita inventar cifras o convenios. Es la defensa ante un error público. |
| Plantillas HTML con el signo dibujado a geometría exacta | Identidad consistente sin depender de Canva ni de un diseñador. |
| Programación idempotente (no duplica posts) | Se puede reintentar sin miedo. |
| `.env` fuera del control de versiones | La API key no se filtra. |
| Skills por etapa (planificar, diseñar, historias, programar, crecer) | Ya existe la división del trabajo: falta convertirla en roles. |

### Lo que hay que cambiar antes de publicarlo
| Problema | Riesgo | Propuesta |
|---|---|---|
| Todo dice "Coquimbo" a fuego (CLAUDE.md, skills, scripts) | No se puede instalar en otro zonal | `config/zonal.json` con nombre, cuenta, contacto, hashtags locales y temas regionales. Un asistente de instalación lo llena. |
| Scripts por semana (`plan-2026-W50.mjs`, `plan-escuela.mjs`) dentro de `scripts/` | Ensucia el repositorio y confunde | El contenido vive fuera del código. Esos scripts se archivan. |
| El publicador está atado a Socialync | Si cambiamos de plataforma hay que reescribir | Capa de "adaptadores": `publicar/socialync`, `publicar/metricool`, etc. Se cambia una línea de config. |
| Render depende de Chrome + Python Pillow | Instalación difícil para personal no técnico | Dejarlo solo en Node (un comando `npm install`). |
| No es repositorio git, no hay README ni instalador | No se puede "instalar y usar" | `git init`, README en español, `npm run instalar`, licencia y guía de 1 página. |
| 4 posts diarios desde una cuenta de 31 seguidores | Puede verse como spam en una institución; 28 aprobaciones por semana cansan | Discutir: 1–2 posts de feed diarios + historias todos los días suele rendir mejor (ver pregunta 6). |
| Historias se suben a mano | Incumple el objetivo "historias todos los días" sin intervención | Cambiar a una plataforma que publique historias por API (sección 3). |
| No hay registro de quién aprobó qué | Auditoría débil | `aprobaciones.log` con fecha, post y persona que aprobó. |

---

## 2. Equipo de agentes (definido el 2026-12-15)

Definiciones completas en `.claude/agents/`. El Director Editorial es la sesión principal de Claude Code.

| Agente | Qué hace | Qué NO puede hacer |
|---|---|---|
| **Agente Director Editorial** | Recibe el encargo, reparte el trabajo y entrega el lote para aprobación | Publicar sin aprobación |
| **Agente de Investigación y Tendencias** | Noticias, efemérides, nichos y cuentas referentes (web y, opcionalmente, Apify) con URL | Redactar posts |
| **Agente de Planificación** | Calendario de 21 posts + 7 historias, ritmo de color y pruebas de confirmación | Inventar datos o aprobar |
| **Agente de Redacción** | Textos, captions, hashtags, texto alternativo y versión por red | Aprobar su propio texto |
| **Agente de Diseño** | Render y control visual de cada pieza | Cambiar logo, paleta o datos |
| **Agente de Estética del Feed** | Revisa la grilla del perfil en un celular (`scripts/grilla.mjs`): ritmo de color, equilibrio, legibilidad en miniatura, recorte 3:4 y presencia de fotos | Editar archivos (propone cambios) |
| **Agente de Verificación y Marca** | Datos, citas, ortografía, tono, marca, fotos y temas sensibles; puede bloquear | Editar o publicar |
| **Agente de Material y Fotografías** | Pide fotos y datos reales y registra quién los entrega | Usar fotos de internet |
| **Agente de Publicación** | Programa solo lo aprobado y deja registro | Modificar contenido |
| **Agente de Métricas y Resultados** | KPI, Puntaje de Valor, ganadores y pruebas de confirmación | Inventar cifras |
| **Agente de Comunidad** | Propone respuestas a comentarios y mensajes; escala lo delicado | Enviar respuestas |

### Ciclo semanal
```
Lunes    Métricas → Investigación → Planificación → Material y Fotografías
         Redacción → Diseño → Estética del Feed → Verificación y Marca
         Director Editorial entrega el lote → APROBACIÓN HUMANA → Publicación
Diario   Comunidad propone respuestas · historias 08:00, 12:00 y 18:00
```

### Indicadores (Agente de Métricas y Resultados)
| Dimensión | Indicador |
|---|---|
| Crecimiento | Seguidores netos y tasa de crecimiento semanal |
| Alcance | Alcance total y % de descubrimiento (alcance de no seguidores) |
| Interacción | (likes + comentarios + guardados + compartidos) / alcance |
| Valor del post | **Puntaje de Valor** = (guardados×3 + compartidos×3 + comentarios×2 + likes) / alcance × 100 |
| Relevancia | % de audiencia en la Región de Coquimbo; Puntaje de Valor por pilar |
| Diferenciación | Interacción vs. cuentas referentes; temas propios que nadie más cubre |
| Conversión | Clics a ingenieros.cl/hazte-socio y nuevos colegiados de la región (dato mensual del Colegio) |
| Historias | Alcance por historia y respuestas a encuestas, preguntas y quiz |
| Constancia | Posts publicados a tiempo y días con historias |
| Comunidad | Tiempo promedio de respuesta |

**Prueba de confirmación**: los 3 posts con mejor Puntaje de Valor se repiten cambiando una sola variable (tema, formato u hora). Si la versión nueva logra al menos el 70% del puntaje original, ese patrón entra en la mezcla fija.

## 3. Plataformas de publicación (investigación del 2026-12-15)

**Regla de Instagram/Meta que aplica a todas:** las historias se pueden publicar por API solo en cuentas **Empresa** (no Creador), y **sin stickers** (encuestas, links, preguntas). Las historias con sticker siempre quedan como recordatorio para terminarlas a mano.

| Plataforma | Precio aprox. (USD/mes) | Historias IG automáticas | Redes | API / conexión con Claude | Comentario |
|---|---|---|---|---|---|
| **Socialync** (actual) | ~20 (5 cuentas), ~15 anual | Su blog **ahora dice que sí**; el 2026-12-08 no lo encontramos. Hay que probarlo | IG, LinkedIn, YouTube y más | API en todos los planes | Si las historias ya funcionan, cambiar no se justifica |
| **Metricool** | Starter ~20; API REST solo en Advanced (~53) | Sí (cuenta Empresa, sin stickers) | IG, FB, LinkedIn, YouTube, TikTok y más | **Servidor MCP en todos los planes, incluso gratis** | Muy usado en Latinoamérica, en español y con buena analítica. Fuerte candidato |
| **Publer** | Business ~21 (verificar) | Sí (cuenta Empresa, una imagen por historia) | Amplio | API solo en Business | Bueno, pero cobra por perfil conectado |
| **Postiz** | Nube ~23–29; gratis si se instala en servidor propio | Sí, según el proveedor | Amplio | API, MCP y webhooks en todos los planes | Código abierto: el Colegio podría alojarlo a nivel nacional |
| **Upload-Post** | 24 (16 anual); plan gratis de 10 envíos | No confirmado | IG, YouTube, LinkedIn y más | API desde el plan gratis | Barato; falta confirmar historias |
| **Buffer** | 5–10 por canal | No confirmado | Amplio | API limitada | Conocido, pero con 3+ redes se encarece |

### Costo fijo mensual estimado (por zonal)
| Ítem | USD | CLP aprox.* |
|---|---|---|
| Claude Pro | 20 | ~19.000 |
| Plataforma de publicación (Socialync o Metricool Starter) | ~20 | ~19.000 |
| **Total** | **~40** | **~38.000** |

\* Con dólar a ~950 CLP; varía con el tipo de cambio y el IVA de servicios digitales.
Nota: con uso diario intenso, Claude Pro puede quedarse corto en límites de uso. La alternativa es Claude Max (desde US$100). Hay que medirlo en el piloto.

### Recomendación preliminar
1. **Probar ahora** si Socialync ya publica historias (una historia de prueba). Si funciona, seguir con Socialync.
2. Si no, **Metricool** por su MCP (Claude lo opera directo), su analítica y su soporte en español.
3. Para la fase nacional, evaluar **Postiz** alojado por el Colegio: un solo costo central en vez de uno por zonal.

### Fuentes
- https://www.socialync.io/pricing · https://www.socialync.io/blog/instagram-graph-api-posting-guide-2026
- https://metricool.com/es/pricing/ · https://help.metricool.com/plans-add-ons-and-api-options-explained-xux1u · https://help.metricool.com/en/article/schedule-and-post-on-instagram-1xovmji/
- https://publer.com/pricing · https://publer.com/help/en/article/how-to-directly-post-instagram-stories-oij7gi/
- https://postiz.com/pricing · https://github.com/gitroomhq/postiz-app
- https://www.upload-post.com/pricing/ · https://buffer.com/pricing
