---
name: programar-publicaciones
description: Programa en Instagram vía la API de Socialync los posts APROBADOS de un plan semanal de @colegioingenieros_cqbo, y gestiona lo programado (listar, reprogramar, cancelar). Úsala cuando pidan "programa", "sube", "agenda los posts", "qué hay programado", "cambia la hora" o "cancela un post".
---

# Programar publicaciones (Socialync)

## Reglas
- **Solo se programan posts que están en la carpeta `aprobados/`** (estado `"aprobado"`). Llegan ahí con `node scripts/carpetas.mjs aprobar …` tras un "sí" explícito, o porque el usuario movió la carpeta a mano. Los términos de Socialync exigen aprobación humana del contenido hecho con IA.
- Nunca muestres ni copies la API key de `.env`.
- Las historias (`formato: historia`) **no se programan**: la API no publica historias.
- Las horas de `plan.json` están en hora de Chile. El script las convierte a UTC.

## Pasos
1. `node scripts/socialync.mjs cuenta`: confirma que Instagram está `[connected]`. Si dice `needs_reconnect`, pide al usuario reconectar la cuenta en socialync.io.
2. `node scripts/socialync.mjs validar contenido/<semana>/plan.json`: revisa horas, captions (máx. 2.200 caracteres) y hashtags (máx. 30). No envía nada.
3. `node scripts/socialync.mjs programar contenido/<semana>/plan.json`: por cada post aprobado sube las imágenes (en orden, como carrusel si son varias), lo valida con la API y lo programa. Guarda `socialyncId` y `estado: "programado"` en plan.json.
   - Es idempotente: si se corta, se puede volver a correr y no duplica posts.
   - Para una semana completa usa un timeout de 10 minutos o ejecútalo en segundo plano.
4. `node scripts/socialync.mjs listar`: confirma que aparecen los 21 posts con su fecha y hora en Chile. Informa al usuario cuántos quedaron programados y si hubo errores.

## Gestión
- Cambiar la hora: `node scripts/socialync.mjs reprogramar <socialyncId> 2026-12-15 13:00`. Actualiza también `fecha` y `hora` en plan.json.
- Cancelar: `node scripts/socialync.mjs cancelar <socialyncId>`. Pide confirmación al usuario antes. Luego deja el post en `"estado": "cancelado"`, borra su carpeta de `aprobados/` y corre `node scripts/carpetas.mjs sync`.
- Cambiar una imagen o texto ya programado: cancela, corrige, vuelve a renderizar con `--id`, borra `socialyncId`, **súmale 1 a `rev`** (si no lo haces, la protección de Socialync contra duplicados devuelve el post ya cancelado y no se crea uno nuevo), deja el post en `"aprobado"` y vuelve a correr `programar`. Al final confirma con `listar` que el total cuadre.
- Historial y errores: `node scripts/socialync.mjs listar --historial`.

## Errores frecuentes
| Código | Qué hacer |
|---|---|
| `daily_cap_reached` | Máx. 10 posts por día UTC. Mueve posts a otro día. |
| `validation_failed` / `media_invalid` | Revisa las imágenes (JPG, 1080 px) y el caption. |
| `direct_publish_disabled` | El usuario activó la confirmación de publicación en Socialync: debe desactivarla o aprobar desde su panel. |
| `unauthorized` | La API key está mal o fue revocada: pide una nueva y actualiza `.env`. |
| `upstream_timeout` (504) | Pudo haberse creado igual: corre `listar` antes de reintentar. |
