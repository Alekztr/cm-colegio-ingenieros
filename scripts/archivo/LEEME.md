# Scripts archivados

Se guardan como referencia histórica del prototipo. **No forman parte del flujo actual** y no se mantienen.

| Archivo | Qué hacía | Por qué se archivó |
|---|---|---|
| `plan-2026-W50.mjs`, `plan-2026-W51.mjs` | Generaban a mano el `plan.json` de esas semanas | Hoy el plan lo escribe el Agente de Planificación directamente en `contenido/<semana>/plan.json` |
| `historias.mjs` | Publicaba historias con la API oficial de Meta | La API de Meta es demasiado compleja para una cuenta pequeña; las historias salen por Upload-Post (`scripts/uploadpost.mjs`) |
| `subir-media.mjs` | Subía imágenes a Socialync para cargar historias a mano | Socialync no publica historias por API; reemplazado por Upload-Post |

Si se mueven de vuelta a `scripts/`, revisar sus rutas relativas antes de usarlos.
