---
name: crecer-seguidores
description: Estrategia de crecimiento y reporte semanal de @colegioingenieros_cqbo — hashtags locales, métricas de Socialync, colaboraciones y acciones manuales para subir seguidores. Úsala cuando pidan "subir seguidores", "cómo vamos", "reporte", "métricas", "estrategia" o al cerrar cada semana.
---

# Crecer seguidores

## Reporte semanal (cada lunes, antes de planificar)
1. `node scripts/socialync.mjs metricas semana` y `node scripts/socialync.mjs listar --historial`.
2. Pide al usuario los seguidores actuales si la API no los entrega. Registra la cifra en `contenido/metricas.md` (fecha, seguidores, posts publicados, y los 3 mejores y los 3 peores posts).
3. Saca conclusiones simples: qué pilar, formato y hora funcionó. Ajusta la mezcla de la semana siguiente, por ejemplo +1 carrusel del pilar ganador.

## Hashtags (8 a 15 por post, rotados)
- **Locales**: #Coquimbo #LaSerena #RegiónDeCoquimbo #Ovalle #Illapel #Vicuña #ElquiValley #NorteChico
- **Nicho**: #IngenieríaCoquimbo #IngenierosChile #ColegioDeIngenieros #IngenieríaCivil #IngenieríaComercial #IngenieroChileno #Minería #EnergíaRenovable #Astronomía
- **Generales**: #Ingeniería #Engineering #Chile #Innovación #Sostenibilidad
- Siempre incluye 3 o más locales. No repitas exactamente el mismo set en dos posts seguidos.

## Acciones manuales para el usuario (con 15 minutos al día basta)
Entrégale esta lista cuando pida estrategia; tú no puedes hacerlas por API:
1. **Seguir y dar like** a cuentas relevantes: carreras de ingeniería de la ULS, UCN Coquimbo, Santo Tomás e INACAP La Serena; centros de estudiantes de ingeniería; Gobierno Regional; municipalidades de La Serena y Coquimbo; mineras y empresas de energía de la región; @ingenieroschile.
2. **Colaboraciones** (posts en colaboración de Instagram) con la ULS por la alianza vigente, y con centros de alumnos: duplican el alcance.
3. Responder **todos** los comentarios y DMs en menos de 24 horas.
4. Pedir a los socios del Zonal y a la directiva que sigan la cuenta, compartan las historias y etiqueten a la cuenta.
5. Poner la cuenta en firmas de correo, WhatsApp de socios y presentaciones de eventos (código QR).
6. **Reels**: grabar 1 a 2 por semana (charlas, visitas a obras, "1 minuto con un ingeniero"). El usuario entrega el video y se programa con `videoUrl` en Socialync.
7. Completar la bio con un link (Linktree o similar) hacia colegiarse, eventos y contacto, y crear destacadas.

## Metas sugeridas
- Mes 1: de 31 a 150 seguidores. Mes 3: 500.
- Que al menos el 5% de las cuentas alcanzadas interactúen.
