---
name: planificar-semana
description: Crea el calendario editorial de una semana para @colegioingenieros_cqbo (21 posts de feed, 3 al día en promedio, y 10 historias con imagen) en contenido/<AAAA-Www>/plan.json. Úsala cuando pidan "planifica la semana", "haz las publicaciones de la próxima semana", "contenido para X fechas" o al empezar un ciclo nuevo.
---

# Planificar semana

## Pasos
1. **Define la semana**: por defecto, la semana ISO siguiente (de lunes a domingo). Carpeta: `contenido/AAAA-Www/`. Si ya existe un `plan.json`, no lo sobrescribas: pregunta.
2. **Lee el contexto**: `CLAUDE.md` (pilares, tono, horarios) y `marca/hechos-verificados.md`. Revisa los `plan.json` de las 2 semanas anteriores para no repetir temas.
3. **Busca novedades**, si tienes WebSearch o un agente web-fetch: noticias del Zonal en https://www.ingenieros.cl/consejos-zonales/consejo-zonal-coquimbo/, agenda en https://www.ingenieros.cl/events/, efemérides de la semana y noticias de ingeniería de la Región de Coquimbo (minería, energía, agua, astronomía, obras públicas). Cada dato nuevo se agrega a `hechos-verificados.md` con su URL antes de usarlo.
4. **Arma 21 posts** (09:00, 13:00 y 20:00 cada día; si la semana empieza hoy, solo los horarios que aún no pasan) con la mezcla de pilares de CLAUDE.md:
   - Alrededor de 8 carruseles (40%). Estructura: `portada` → 3 a 6 slides de contenido → `cierre`.
   - En un mismo día, no repitas pilar ni plantilla.
   - La mejor pieza (carrusel de `region` o `educativo`) va a las 13:00. A las 20:00 va algo liviano e interactivo.
   - Al menos 1 post de `beneficios` cada 2 días, con un llamado a colegiarse.
5. **Arma 10 historias con imagen** (formato `historia`): 2 los martes, jueves y sábado (08:00 y 18:00) y 1 los demás días (08:00). Los reposts del feed a las 12:00 no llevan imagen. Si hay un evento, súmale 4 a 6 historias ese día y cuenta regresiva los 3 días previos. Ideas: encuesta, pregunta, trivia, "¿sabías que?" y un repost del post del día. Ver la skill `historias-diarias`.
6. **Escribe el caption** de cada post: gancho, valor, llamado a la acción y entre 8 y 15 hashtags (mezcla locales, de nicho y generales; ver la skill `crecer-seguidores`). Agrega `primerComentario` solo cuando aporte algo, por ejemplo la respuesta de una trivia.
7. Propón 3 a 5 piezas atemporales para el banco de reserva (`contenido/reserva/plan.json`, `"fecha": null`) si `node scripts/reserva.mjs estado` dice que quedan menos de 5 días.
8. Guarda `plan.json` con `"estado": "borrador"` y sigue con la skill `disenar-post` para renderizar.

## Esquema de plan.json
```json
{
  "semana": "2026-W51",
  "estado": "borrador",
  "posts": [
    {
      "id": "2026-12-14-0900",
      "fecha": "2026-12-14",
      "hora": "09:00",
      "pilar": "region",
      "formato": "carrusel",
      "estado": "borrador",
      "tema": "Observatorios de la región",
      "slides": [
        { "plantilla": "portada", "datos": { "etiqueta": "Región de Coquimbo", "titulo": "...", "bajada": "...", "swipe": true } },
        { "plantilla": "dato", "datos": { "titulo": "...", "texto": "..." } },
        { "plantilla": "cierre", "datos": { "cta": "Colégiate en ingenieros.cl" } }
      ],
      "caption": "Gancho...\n\nValor...\n\n👉 Llamado a la acción",
      "hashtags": ["#IngenieríaCoquimbo", "#LaSerena"],
      "primerComentario": null,
      "fuentes": ["https://..."],
      "pendiente_confirmar": false
    }
  ]
}
```
- `formato`: `post` (1 slide), `carrusel` (2 a 10 slides) o `historia` (1 slide, 9:16, no se programa por API).
- `id`: `AAAA-MM-DD-HHMM`. Para historias agrega el sufijo `-h1`, `-h2`.
- Los `datos` de cada plantilla están descritos en la skill `disenar-post`.
