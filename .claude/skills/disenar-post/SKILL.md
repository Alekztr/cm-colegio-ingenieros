---
name: disenar-post
description: Diseña y renderiza las piezas gráficas (JPG 1080x1350 o 1080x1920) de @colegioingenieros_cqbo con las plantillas de marca del Colegio de Ingenieros, y genera preview.html para aprobación. Úsala tras planificar, cuando pidan "diseña", "haz la imagen", "cambia el texto del post", o para crear una plantilla nueva.
---

# Diseñar y renderizar

## Comando
```
node scripts/render.mjs contenido/<semana>/plan.json            # todas las piezas
node scripts/render.mjs contenido/<semana>/plan.json --id <id>  # solo una
```
Genera `img/<id>-<n>.jpg`, completa `imagenes` en plan.json y crea `preview.html`. Tarda unos 3 segundos por slide; para la semana completa usa un timeout de 10 minutos.

## Plantillas y sus `datos`
En los textos, `[[texto]]` resalta en color (celeste sobre fondo oscuro, subrayado rojo en `dato`), `**texto**` va en negrita y `\n` hace salto de línea.

| Plantilla | Fondo | Campos | Uso |
|---|---|---|---|
| `portada` | marino | etiqueta, titulo, bajada, swipe (bool) | Primer slide de carrusel o gancho |
| `mito` | marino | veredicto ("MITO", "REALIDAD" o vacío), afirmacion, explicacion | Mito o realidad |
| `dato` | crema con "?" rojo | etiqueta (por defecto "¿SABÍAS QUE?"), titulo, texto, nota | Datos curiosos y beneficios |
| `lista` | marino | numero, titulo, subtitulo, items[{titulo, texto}] (máx. 3 en post, 4 en historia) | Razones, tips, pasos |
| `cifra` | rojo y marino | etiqueta, cifra, titulo, detalle, letraChica | Cifras de impacto (50%, 1958, 3.000+) |
| `evento` | azul | etiqueta, antetitulo, titulo, descripcion, fecha, hora, lugar, modalidad, expositores[{nombre, cargo}], cta | Invitaciones |
| `cita` | marino oscuro | texto, autor, contexto | Frases y efemérides |
| `pregunta` | marino | etiqueta, pregunta, opciones[] (máx. 4), cta | Trivia y preguntas para comentar |
| `cierre` | rojo | titulo, texto, cta | Último slide del carrusel |
| `foto` | foto real | imagen (ruta file:/// absoluta a marca/fotos/...), etiqueta, titulo, texto | Actividades reales |

## Límites de texto (para que nada se corte)
- `titulo` en portada, mito, dato, pregunta y cita: **máximo ~70 caracteres**.
- `texto` o `explicacion`: **máximo ~170 caracteres**.
- `items` de lista: título de máximo 28 caracteres y texto de máximo 60.
- `cifra`: máximo 5 caracteres ("50%", "1958", "+3K").

## Control de calidad (obligatorio)
1. Después de renderizar corre `node scripts/revisar.mjs contenido/<semana>/plan.json`. Detecta por código los textos cortados o encimados y genera hojas de contacto en `contenido/<semana>/hojas/`. Mira con Read **solo las hojas y los slides marcados** (cada imagen cuesta ~1.500 tokens).
2. Revisa: textos sin cortar ni encimados, ortografía y tildes, ningún dato inventado, y que el color de acento no caiga sobre una palabra irrelevante.
3. Si algo falla, acorta el texto y vuelve a renderizar con `--id`.
4. Corre `node scripts/carpetas.mjs sync`: los borradores quedan en `para-aprobar/`. Muestra al usuario esa carpeta (y `contenido/<semana>/preview.html`) y pide aprobación: todo, por día o por post. Solo con un "sí" explícito corre `node scripts/carpetas.mjs aprobar <ids|fecha|todos>`, que los mueve a `aprobados/`. Nunca edites `estado` a mano: usa el script.

## Plantillas nuevas
Agrégalas en `scripts/templates.mjs` dentro de `TEMPLATES`, reutilizando `logo()`, `footer()`, `chip()` y `rich()`. Respeta la paleta de CLAUDE.md. Prueba con una muestra en `contenido/_muestras/plan.json`.
