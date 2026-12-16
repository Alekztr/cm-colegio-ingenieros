# Manual del operador

Guía para la persona que maneja las redes del Consejo Zonal. No necesitas saber programar: todo se hace conversando con Claude en español.

---

## 1. Instalación (una sola vez, ~30 minutos)

1. **Instala Node.js.** Entra a https://nodejs.org, descarga la versión **LTS** e instálala con las opciones por defecto.
2. **Instala Google Chrome** si no lo tienes.
3. **Instala la aplicación de Claude** (https://claude.com/download) e inicia sesión con la cuenta del Colegio. Abre la pestaña **Code**.
4. **Crea una carpeta** en el Escritorio, por ejemplo `Redes Colegio`.
5. **Descarga el proyecto** en esa carpeta: en https://github.com/Alekztr/cm-colegio-ingenieros (repositorio privado: pide acceso al autor), botón verde **Code → Download ZIP**, y descomprime su contenido dentro de la carpeta.
6. En la app de Claude, pestaña Code, **elige esa carpeta** como carpeta de trabajo (será tu proyecto).
7. Escribe `/colegio inicio`. Claude instala lo necesario, revisa todo y te pide la **clave de Upload-Post**. Cópiala desde https://app.upload-post.com → *API Keys* y pégala en el archivo `.env` (Claude te dirá cómo). No la pegues en el chat.
8. En Upload-Post, conecta las redes del Zonal (Instagram de tipo Empresa, Facebook, LinkedIn y TikTok).

Listo. Si algo falla, escribe en el chat lo que viste; Claude lo diagnostica.

## 2. Comandos

Escribe `/colegio ayuda` para ver la lista. Los más usados: `/colegio estado`, `/colegio semana`, `/colegio aprobar`, `/colegio programar`, `/colegio comentarios` y `/colegio reporte`. Si falta información, Claude te preguntará antes de actuar.

## 3. Rutina semanal (~1 hora en total)

| Día | Qué haces | Qué escribes en Claude | Tiempo |
|---|---|---|---|
| Lunes, antes de las 12:00 | Envías fotos y datos de eventos de la semana | `estas son las fotos del evento X` (arrástralas al chat) | 10 min |
| Lunes | Pides el contenido de la semana siguiente | `/colegio semana` | 5 min |
| Lunes a jueves | Revisas la carpeta **para-aprobar** | `/colegio aprobar` | 30 min |
| Después de aprobar | Programas | `/colegio programar` | 2 min |
| Martes, jueves y sábado | Pegas comentarios y mensajes recibidos | `/colegio comentarios` | 5 min |
| Cada lunes | Informe de la semana | `/colegio reporte` | 10 min |

## 4. Cómo aprobar

Cada publicación queda en una carpeta dentro de `para-aprobar/`, con sus imágenes (`01.jpg`, `02.jpg`…) y un `texto.txt` con el texto, los hashtags y la hora.

- **Para aprobar:** escribe `apruebo todo`, `apruebo el martes` o `apruebo 2026-12-16-0900`. También puedes mover la carpeta a mano a `aprobados/`.
- **Para pedir cambios:** di qué cambiar. Claude corrige, vuelve a diseñar y te lo muestra otra vez.
- **Para rechazar:** `rechaza el post del viernes 20:00`.

Cada `texto.txt` dice su **nivel de revisión**:
- **Rápida:** contenido atemporal, efemérides y trivias. Se puede aprobar en lote (`apruebo todo`, `apruebo el martes`).
- **Doble revisión:** emergencias, proyectos en discusión, crisis hídrica, autoridades o postura del Colegio. Necesita la aprobación de **dos personas distintas** (por ejemplo, Presidente y Secretario), nombrando el post. No entra en un "apruebo todo".
- **Bloqueado:** política partidista, juicios abiertos, tragedias recientes o declaraciones no firmadas por el Consejo. No se puede aprobar; pide a Claude que lo reescriba.

La lista de temas está en `marca/temas-restringidos.md` y la directiva puede editarla.

Cada decisión queda registrada con tu nombre y la hora en `aprobaciones.log`.

> Nada se publica sin tu aprobación. Si no alcanzas a revisar, desde el domingo a las 18:00 se usan piezas del banco de reserva, que ya fueron aprobadas antes.

## 5. Historias

Las historias se publican solas a las 08:00 (y a las 18:00 los martes, jueves y sábado). Upload-Post **no puede agregar stickers** (encuestas, preguntas, links). Si quieres un sticker, abre la historia en Instagram después de publicada y agrégalo a mano; toma un minuto.

## 6. Qué no hacer

- No compartas el archivo `.env` ni pegues claves en el chat.
- Configura el respaldo: en `.env`, `RESPALDO_DIR` debe apuntar a una carpeta del OneDrive o Google Drive institucional del Zonal. Así, si el computador falla, no se pierde el registro de aprobaciones ni los planes.
- No subas fotos de personas sin su autorización. Si entregas una foto, quedas registrado como responsable de ella.
- No publiques datos que no estén confirmados. Si Claude marca algo como "pendiente de confirmar", averígualo antes de aprobar.

## 7. Problemas frecuentes

| Problema | Qué hacer |
|---|---|
| "No se encontró Chrome ni Edge" | Instala Google Chrome y vuelve a intentar |
| "Falta UPLOADPOST_API_KEY" | Revisa el archivo `.env` (paso 7 de la instalación) |
| "sin cuota de envíos en el plan" | El plan de Upload-Post llegó a su límite del mes; revisa la suscripción |
| Un post no salió | Escribe `revisa qué pasó con lo programado` |
| Una red no aparece | Conéctala de nuevo en el panel de Upload-Post |

## 8. Contacto

Autor del sistema: Alexander Hans Rojas Trostel.
