---
name: historias-diarias
description: Crea las historias de Instagram (1080x1920) para @colegioingenieros_cqbo con sus stickers sugeridos (encuesta, pregunta, quiz, link) y una guía de subida manual. Úsala cuando pidan "historias", "stories", "sube historias", o como parte del plan semanal.
---

# Historias diarias

La API de Socialync **no publica historias**. Verificado el 2026-12-08:
- La REST API y el servidor MCP no tienen ningún campo para "story". `platformSpecificSettings` acepta cualquier cosa, pero no guarda el tipo de post.
- El editor web de socialync.io (cuenta CDI's Brand) tampoco muestra una opción "Story", aunque su blog dice que existe. No pierdas tiempo buscándola de nuevo; antes pregúntale al usuario si la ve en la app.
- Alternativas reales: API oficial de Meta (`media_type=STORIES`, requiere una app de Meta y un token) o programarlas a mano en Meta Business Suite.
- Ninguna vía automática agrega stickers. Por eso las historias se diseñan con un llamado que funcione sin sticker ("Respóndenos por mensaje 💬", "Respuesta en el post de hoy"). Este skill genera los JPG y una guía para que el usuario los suba desde la app de Instagram en 1 minuto. Las historias son clave para "estar activos" y para que la cuenta aparezca primero a quien ya la sigue.

## Ritmo
10 historias con imagen por semana: 08:00 todos los días y otra a las 18:00 los martes, jueves y sábado. A las 12:00, repost del post del día (sin imagen). Base: el estudio de Buffer sobre 15.000 historias de marcas (2019) encontró que entre 1 y 7 historias por secuencia mantienen la tasa de finalización sobre 70%, y que más historias se asocian a más alcance. Días con evento: 4 a 6.
1. **Mañana**: interacción (encuesta, quiz o pregunta).
2. **Mediodía**: repost del post de las 09:00 o de las 13:00, con el sticker "Nueva publicación". Esto se hace desde Instagram y no necesita imagen.
3. **Tarde**: un dato o beneficio con sticker de link a ingenieros.cl/hazte-socio, o un adelanto del post de las 20:00.

## Cómo crearlas
- En `plan.json` van como posts con `"formato": "historia"`, id `AAAA-MM-DD-HHMM-h1` y cualquier plantilla. El layout se adapta a 9:16.
- Deja libre el **tercio inferior** (de 1250 a 1700 px): ahí va el sticker. Para encuestas, usa `pregunta` sin `opciones` y con `cta` "Vota aquí 👇".
- Agrega en el post un campo `"sticker"`: `{ "tipo": "encuesta|quiz|pregunta|link|mención", "texto": "...", "opciones": [...], "url": "..." }`.
- En `caption` escribe la instrucción para el usuario, por ejemplo "Agregar encuesta: Sí / No".

## Ideas que funcionan para crecer
- Encuesta: "¿Estás colegiado/a?" con Sí / Todavía no. A quienes respondan "Todavía no" se les puede escribir por DM con el link para colegiarse.
- Quiz: la respuesta de la trivia del feed.
- Caja de preguntas: "¿Qué tema de ingeniería regional quieres que expliquemos?". Las respuestas sirven como ideas para posts.
- "Etiqueta a un colega que…": genera menciones y nuevos seguidores.
- Cuenta regresiva para eventos del Zonal.

## Entrega
Las historias también pasan por `para-aprobar/` → `aprobados/`. Cuando están aprobadas, el usuario las sube a mano desde la carpeta `aprobados/<id> - HISTORIA …/`, que trae la imagen y el sticker en `texto.txt`.
Después de renderizar, entrega al usuario una lista por día con: hora, archivo (`contenido/<semana>/img/<id>-1.jpg`), sticker por agregar y texto del sticker. Sugiere crear **historias destacadas** fijas: "Colégiate", "Eventos", "Región", "Trivia".
