// Sube imágenes a la biblioteca de Socialync (sin publicar) y devuelve su URL pública.
// Uso: node scripts/subir-media.mjs <archivo.jpg> [...]   -> imprime JSON {archivo: url}
// Se usa para cargar historias en el editor web de Socialync (la API no publica historias).
import { readFileSync, statSync } from 'node:fs';
import { basename, resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(readFileSync(join(ROOT, '.env'), 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const B = env.SOCIALYNC_BASE_URL || 'https://mcp.socialync.io/v1';
const H = { Authorization: `Bearer ${env.SOCIALYNC_API_KEY}`, 'Content-Type': 'application/json' };
const api = async (m, p, b) => { const r = await fetch(B + p, { method: m, headers: H, body: b && JSON.stringify(b) }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j)); return j; };
const out = {};
for (const f of process.argv.slice(2)) {
  const up = await api('POST', '/media', { files: [{ fileName: basename(f), contentType: 'image/jpeg', sizeBytes: statSync(f).size }] });
  const put = await fetch(up.files[0].uploadUrl, { method: 'PUT', headers: { 'Content-Type': up.files[0].contentType }, body: readFileSync(f) });
  if (!put.ok) throw new Error(`PUT ${put.status}`);
  const fin = await api('POST', `/media/${up.id}/finalize`);
  const v = await api('POST', '/posts/validate', { platforms: ['instagram'], caption: 'x', mediaId: fin.mediaId, scheduledAt: new Date(Date.now() + 864e5).toISOString() });
  out[f] = v.media?.[0]?.url;
}
console.log(JSON.stringify(out, null, 2));
