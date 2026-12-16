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
| Aprobación | Carpeta `para-aprobar/` → `aprobados/`, con registro de quién aprobó |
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

Costo fijo estimado: ~$40.000 CLP al mes (Claude + Upload-Post).

## Instalación

```bash
git clone <url-del-repositorio>
cd <carpeta>
npm install
npm run verificar
```

`npm run verificar` crea el archivo `.env` si no existe y dice qué falta. Completa en `.env` la clave de Upload-Post y el nombre de quien aprueba. El archivo `.env` nunca se sube a GitHub.

Para adaptarlo a otro Consejo Zonal, edita `CLAUDE.md` (cuenta, contacto, horarios) y `marca/hechos-verificados.md` (datos propios con su fuente).

La guía paso a paso para una persona sin experiencia técnica está en [docs/manual-operador.md](docs/manual-operador.md).

## Uso semanal

Abre la carpeta en Claude Code y escribe, en orden:

1. `planifica la semana`
2. `diseña y revisa la semana`
3. Revisa `para-aprobar/` y responde `apruebo todo` (o indica cambios)
4. `programa lo aprobado`
5. Una vez por semana: `cómo vamos con las métricas`

Nada se publica sin un "sí" explícito de una persona.

## Comandos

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
- Cada aprobación, rechazo y programación queda en `aprobaciones.log`.
- Las claves viven solo en `.env`.

## Licencia y autoría

Desarrollado por **Alexander Hans Rojas Trostel**. Uso autorizado para el Colegio de Ingenieros de Chile A.G. y sus Consejos Zonales con fines institucionales y sin fines de lucro. Prohibido el uso comercial o la redistribución sin autorización escrita del autor. Ver [LICENSE](LICENSE).
