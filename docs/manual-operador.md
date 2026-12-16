# Manual del operador

Guía para la persona que maneja las redes del Consejo Zonal. No necesitas saber programar: todo se hace conversando con Claude en español.

---

## 1. Instalación (una sola vez, ~30 minutos)

1. **Instala Node.js.** Entra a https://nodejs.org, descarga la versión **LTS** e instálala con las opciones por defecto.
2. **Instala Google Chrome** si no lo tienes.
3. **Instala la aplicación de Claude** (https://claude.com/download) e inicia sesión con la cuenta del Colegio. Abre la pestaña **Code**.
4. **Descarga el proyecto.** En GitHub, botón verde **Code → Download ZIP**. Descomprime la carpeta en el Escritorio.
5. En la app de Claude, pestaña Code, **elige esa carpeta** como carpeta de trabajo.
6. Escribe: `instala el proyecto y verifica que todo esté bien`. Claude correrá `npm install` y `npm run verificar`.
7. Claude te pedirá la **clave de Upload-Post**. Cópiala desde https://app.upload-post.com → *API Keys* y pégala en el archivo `.env` (Claude te dirá cómo). No la pegues en el chat.
8. En Upload-Post, conecta las redes del Zonal (Instagram de tipo Empresa, Facebook, LinkedIn y TikTok).

Listo. Si algo falla, escribe en el chat lo que viste; Claude lo diagnostica.

## 2. Rutina semanal (~45 minutos en total)

| Día | Qué haces | Qué escribes en Claude | Tiempo |
|---|---|---|---|
| Lunes, antes de las 12:00 | Envías fotos y datos de eventos de la semana | `estas son las fotos del evento X` (arrástralas al chat) | 10 min |
| Lunes | Pides el contenido de la semana siguiente | `planifica la semana` y luego `diseña y revisa la semana` | 5 min |
| Lunes a jueves | Revisas la carpeta **para-aprobar** | `apruebo todo` o `cambia el post del jueves 13:00: …` | 15–20 min |
| Después de aprobar | Programas | `programa lo aprobado` | 2 min |
| Martes, jueves y sábado | Pegas comentarios y mensajes recibidos | `responde estos comentarios: …` | 5 min |
| Primer lunes del mes | Informe | `cómo vamos con las métricas` | 10 min |

## 3. Cómo aprobar

Cada publicación queda en una carpeta dentro de `para-aprobar/`, con sus imágenes (`01.jpg`, `02.jpg`…) y un `texto.txt` con el texto, los hashtags y la hora.

- **Para aprobar:** escribe `apruebo todo`, `apruebo el martes` o `apruebo 2026-12-16-0900`. También puedes mover la carpeta a mano a `aprobados/`.
- **Para pedir cambios:** di qué cambiar. Claude corrige, vuelve a diseñar y te lo muestra otra vez.
- **Para rechazar:** `rechaza el post del viernes 20:00`.

Cada decisión queda registrada con tu nombre y la hora en `aprobaciones.log`.

> Nada se publica sin tu aprobación. Si no alcanzas a revisar, desde el domingo a las 18:00 se usan piezas del banco de reserva, que ya fueron aprobadas antes.

## 4. Historias

Las historias se publican solas a las 08:00 (y a las 18:00 los martes, jueves y sábado). Upload-Post **no puede agregar stickers** (encuestas, preguntas, links). Si quieres un sticker, abre la historia en Instagram después de publicada y agrégalo a mano; toma un minuto.

## 5. Qué no hacer

- No compartas el archivo `.env` ni pegues claves en el chat.
- No subas fotos de personas sin su autorización. Si entregas una foto, quedas registrado como responsable de ella.
- No publiques datos que no estén confirmados. Si Claude marca algo como "pendiente de confirmar", averígualo antes de aprobar.

## 6. Problemas frecuentes

| Problema | Qué hacer |
|---|---|
| "No se encontró Chrome ni Edge" | Instala Google Chrome y vuelve a intentar |
| "Falta UPLOADPOST_API_KEY" | Revisa el archivo `.env` (punto 1.7) |
| "sin cuota de envíos en el plan" | El plan de Upload-Post llegó a su límite del mes; revisa la suscripción |
| Un post no salió | Escribe `revisa qué pasó con lo programado` |
| Una red no aparece | Conéctala de nuevo en el panel de Upload-Post |

## 7. Contacto

Autor del sistema: Alexander Hans Rojas Trostel.
