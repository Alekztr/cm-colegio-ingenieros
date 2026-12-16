# Community Manager con agentes de IA
### Colegio de Ingenieros de Chile A.G. · Prototipo: Consejo Zonal Coquimbo

Sistema que planifica, redacta, diseña, revisa y programa las publicaciones de redes sociales de un Consejo Zonal, con **aprobación humana obligatoria** antes de publicar. Funciona dentro de [Claude Code](https://claude.com/claude-code): la persona responsable conversa en español y los agentes hacen el resto.

Cuenta piloto: [@colegioingenieros_cqbo](https://www.instagram.com/colegioingenieros_cqbo/).

---

## Qué hace

| Cada semana | Cómo |
|---|---|
| 21 publicaciones de feed (3 al día: 09:00, 13:00 y 20:00) | Plantillas de marca renderizadas por código |
| 10 historias con imagen | Publicadas automáticamente por API |
| Control de calidad | Textos, hashtags, cifras y diseño revisados por código, sin costo de IA |
| Revisión de marca y datos | Un agente independiente que puede bloquear un post |
| Aprobación en dos niveles | Lo atemporal se aprueba en lote; lo sensible requiere dos personas; los temas restringidos se bloquean |
| Respaldo | Banco de piezas ya aprobadas para cubrir días sin respuesta |
| Métricas | Seguidores, alcance e interacción por API, guardados en CSV |

![Flujo de trabajo](presentacion/diagrama-flujo.png)

## Equipo de agentes

| Agente | Rol |
|---|---|
| Director Editorial | Coordina el ciclo y es el único que habla con la persona responsable |
| Investigación y Tendencias | Noticias, efemérides y nichos, siempre con fuente |
| Planificación | Calendario semanal y mezcla de temas |
| Redacción | Textos, hashtags, texto alternativo y versión por red |
| Diseño | Render de las piezas con las plantillas de marca |
| Estética del Feed | Armonía de la grilla del perfil vista en celular |
| Verificación y Marca | Datos, ortografía, marca y temas sensibles; puede bloquear |
| Material y Fotografías | Pide fotos y datos reales y registra quién los entrega |
| Publicación | Programa solo lo aprobado |
| Métricas y Resultados | KPI, Puntaje de Valor y pruebas de confirmación |
| Comunidad | Propone respuestas a comentarios; una persona las envía |

Quien crea no aprueba y quien publica no edita. Las definiciones están en `.claude/agents/` y los procedimientos en `.claude/skills/`.

## Requisitos

- Windows, macOS o Linux
- [Node.js](https://nodejs.org) 20 o superior
- Google Chrome o Microsoft Edge
- [Claude Code](https://claude.com/claude-code) con una suscripción de Claude
- Cuenta de [Upload-Post](https://upload-post.com) con las redes conectadas (Instagram de tipo Empresa)

Costo fijo estimado: ~$40.700 CLP al mes con IVA y Upload-Post en pago anual, o ~$49.800 CLP con pago mensual (Claude US$20 + Upload-Post US$16 o US$24, más 19% de IVA a servicios digitales).

## Instalación

1. Crea una carpeta (por ejemplo `Redes Colegio`) y ábrela en Claude Code como proyecto.
2. Descarga el repositorio en esa carpeta:

```bash
git clone https://github.com/Alekztr/cm-colegio-ingenieros.git .
npm install
```

3. En Claude Code escribe `/colegio inicio`. Revisa la instalación (`npm run verificar`), crea el archivo `.env` y te guía para poner la clave de la API de Upload-Post. Completa en `.env` la clave de Upload-Post y el nombre de quien aprueba. El archivo `.env` nunca se sube a GitHub.

Para adaptarlo a otro Consejo Zonal, edita `CLAUDE.md` (cuenta, contacto, horarios) y `marca/hechos-verificados.md` (datos propios con su fuente).

La guía paso a paso para una persona sin experiencia técnica está en [docs/manual-operador.md](docs/manual-operador.md).

## Uso: comandos /colegio

Dentro de Claude Code, escribe `/colegio` seguido de un subcomando. Cuando falta información, Claude pregunta antes de actuar.

| Comando | Para qué sirve |
|---|---|
| `/colegio ayuda` | Lista de comandos |
| `/colegio inicio` | Instalar y dejar todo listo desde cero (pide la clave de Upload-Post y quién aprueba) |
| `/colegio agentes` | El equipo de agentes y qué hace cada uno |
| `/colegio diagrama` | El diagrama del flujo y qué hace cada parte |
| `/colegio estado` | Qué está programado, qué falta aprobar, cuota y banco de reserva |
| `/colegio semana` | Preparar el contenido de la próxima semana (pregunta por eventos y fotos) |
| `/colegio aprobar` | Revisar y aprobar lo pendiente, con registro |
| `/colegio programar` | Programar lo aprobado en las redes |
| `/colegio comentarios` | Respuestas propuestas a comentarios y mensajes |
| `/colegio metricas` | Cifras de la cuenta y variación respecto de la medición anterior |
| `/colegio reporte` | Informe en PDF: cada publicación con su Puntaje de Valor, qué funcionó por pilar, formato y horario, y acciones |

Nada se publica sin un "sí" explícito de una persona.

## Comandos de terminal

| Comando | Qué hace |
|---|---|
| `npm run verificar` | Revisa la instalación |
| `npm run render -- contenido/<semana>/plan.json` | Renderiza las piezas a JPG |
| `npm run revisar -- contenido/<semana>/plan.json` | Control de calidad y hojas de contacto |
| `npm run grilla` | Vista del perfil en celular |
| `npm run sync` | Sincroniza `para-aprobar/` y `aprobados/` |
| `npm run aprobar -- <id\|fecha\|todos> --por "Nombre"` | Aprueba y deja registro |
| `npm run programar -- contenido/<semana>/plan.json --dry-run` | Simula la programación |
| `npm run listar` | Lo programado en Upload-Post |
| `npm run metricas` | Métricas de los últimos 30 días |
| `npm run reserva` | Estado del banco de reserva |
| `node scripts/colegio.mjs estado` | Panel de estado |
| `node scripts/colegio.mjs reporte --dias 7` | Informe en `informes/` (luego `pdf <archivo.md>`) |

## Estructura

```
CLAUDE.md                 instrucciones del Community Manager (marca, voz, reglas)
.claude/agents/           los agentes especialistas
.claude/skills/           procedimientos paso a paso
scripts/                  render, control de calidad, grilla, aprobación, reserva y publicación
marca/                    logos oficiales, hechos verificados y registro de fotos
contenido/<AAAA-Www>/     plan.json de cada semana (las imágenes se generan)
contenido/reserva/        banco de piezas atemporales ya aprobadas
docs/                     manual, decisiones y propuesta técnica
presentacion/             diagrama de flujo y material de presentación
```

## Reglas de seguridad

- Solo se usan datos de `marca/hechos-verificados.md` o de fuentes públicas confiables con su enlace.
- No se usan fotos de personas sin que el Zonal las entregue y queden registradas.
- Los temas de `marca/temas-restringidos.md` se bloquean o exigen doble revisión, por código.
- Cada aprobación, rechazo y programación queda en `aprobaciones.log`, y se respalda sola en la carpeta de la nube indicada en `RESPALDO_DIR` (`npm run respaldo`).
- Las claves viven solo en `.env`.

## Licencia y autoría

Desarrollado por **Alexander Hans Rojas Trostel**. Uso autorizado para el Colegio de Ingenieros de Chile A.G. y sus Consejos Zonales con fines institucionales y sin fines de lucro. Prohibido el uso comercial o la redistribución sin autorización escrita del autor. Ver [LICENSE](LICENSE).
