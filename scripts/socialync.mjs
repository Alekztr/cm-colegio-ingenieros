// Cliente CLI de Socialync para @colegioingenieros_cqbo.
// Comandos:
//   node scripts/socialync.mjs cuenta                      -> plan, límites y redes conectadas
//   node scripts/socialync.mjs listar [--historial]        -> publicaciones programadas / historial
//   node scripts/socialync.mjs validar  <plan.json>        -> valida posts aprobados (no publica)
//   node scripts/socialync.mjs programar <plan.json> [--dry-run]  -> sube imágenes y programa posts APROBADOS
//   node scripts/socialync.mjs reprogramar <socialyncId> <YYYY-MM-DD> <HH:MM>
//   node scripts/socialync.mjs cancelar <socialyncId>
//   node scripts/socialync.mjs metricas [semana|mes]
// Horas siempre en hora de Chile (America/Santiago); se convierten a UTC automáticamente.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { syncAll, registrar } from './carpetas.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TZ = 'America/Santiago';

// --- .env ---
const envFile = join(ROOT, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const KEY = process.env.SOCIALYNC_API_KEY;
const BASE = process.env.SOCIALYNC_BASE_URL || 'https://mcp.socialync.io/v1';
if (!KEY) { console.error('Falta SOCIALYNC_API_KEY en .env'); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, path, body, { idem } = {}) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(BASE + path, {
      method,
      headers: {
        Authorization: `Bearer ${KEY}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(idem ? { 'Idempotency-Key': idem } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (res.status === 429) {
      const wait = Number(res.headers.get('retry-after') || 5) * 1000;
      console.warn(`  (límite de API, esperando ${wait / 1000}s)`);
      await sleep(wait);
      continue;
    }
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
    if (!res.ok && res.status !== 207) {
      const e = json.error || {};
      throw new Error(`${method} ${path} -> ${res.status} ${e.code || ''}: ${e.message || text}`);
    }
    return { status: res.status, ...json };
  }
  throw new Error('Demasiados reintentos (429).');
}

// Hora local de Chile -> ISO UTC
export function chileToUtcIso(fecha, hora) {
  const [Y, M, D] = fecha.split('-').map(Number);
  const [h, mi] = hora.split(':').map(Number);
  const naive = Date.UTC(Y, M - 1, D, h, mi);
  const offsetAt = (ms) => {
    const s = new Intl.DateTimeFormat('en', { timeZone: TZ, timeZoneName: 'longOffset' }).format(new Date(ms));
    const m = s.match(/GMT([+-])(\d{2}):(\d{2})/);
    return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
  };
  let utc = naive - offsetAt(naive) * 60000;
  utc = naive - offsetAt(utc) * 60000;
  return new Date(utc).toISOString().replace('.000Z', 'Z');
}

const fmtChile = (iso) => new Date(iso).toLocaleString('es-CL', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' });

function buildCaption(post) {
  const tags = (post.hashtags || []).join(' ');
  const caption = tags ? `${post.caption}\n\n${tags}` : post.caption;
  if (caption.length > 2200) throw new Error(`${post.id}: caption de ${caption.length} caracteres (máx. 2200 en Instagram).`);
  if ((post.hashtags || []).length > 30) throw new Error(`${post.id}: más de 30 hashtags.`);
  return caption;
}

async function uploadImages(weekDir, post) {
  const files = post.imagenes.map((rel) => {
    const p = join(weekDir, rel);
    if (!existsSync(p)) throw new Error(`${post.id}: falta la imagen ${rel}. Ejecuta render.mjs primero.`);
    return p;
  });
  const sig = createHash('sha1').update(files.map((f) => readFileSync(f)).join('|')).digest('hex').slice(0, 12);
  const up = await api('POST', '/media', {
    files: files.map((f) => ({ fileName: basename(f), contentType: 'image/jpeg', sizeBytes: statSync(f).size })),
  }, { idem: `cdi-media-${post.id}-r${post.rev || 0}-${sig}` });
  for (const f of up.files) {
    const r = await fetch(f.uploadUrl, { method: 'PUT', headers: { 'Content-Type': f.contentType }, body: readFileSync(files[f.index]) });
    if (!r.ok) throw new Error(`${post.id}: error subiendo ${basename(files[f.index])} (${r.status})`);
  }
  const fin = await api('POST', `/media/${encodeURIComponent(up.id)}/finalize`, undefined, { idem: `cdi-fin-${post.id}-r${post.rev || 0}-${sig}` });
  return fin.mediaId;
}

function loadPlan(p) {
  const planPath = resolve(p || '');
  if (!p || !existsSync(planPath)) throw new Error('Indica la ruta del plan: contenido/<semana>/plan.json');
  return { planPath, weekDir: dirname(planPath), plan: JSON.parse(readFileSync(planPath, 'utf8')) };
}

const schedulable = (post) => post.formato !== 'historia' && post.estado === 'aprobado' && !post.socialyncId && post.fecha;

const [cmd, ...rest] = process.argv.slice(2);

try {
  if (cmd === 'cuenta') {
    const me = await api('GET', '/me');
    const con = await api('GET', '/connections');
    console.log(`Plan: ${me.plan} | puede publicar: ${me.canPost} | máx. posts/día: ${me.caps?.maxPostsPerProfilePerDay}`);
    for (const c of con.data) console.log(`  ${c.platform}: ${c.profileName} [${c.status}]`);
  } else if (cmd === 'listar') {
    const view = rest.includes('--historial') ? 'history' : 'scheduled';
    let cursor, rows = [];
    do {
      const r = await api('GET', `/posts?view=${view}&limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
      rows = rows.concat(r.data); cursor = r.hasMore ? r.nextCursor : null;
    } while (cursor);
    rows.sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)));
    for (const p of rows) {
      console.log(`${p.scheduledAt ? fmtChile(p.scheduledAt) : '-'} | ${p.status} | ${p.platform || ''} | id=${p.groupId || p.id}\n   ${(p.caption || '').replace(/\n/g, ' ').slice(0, 90)}${p.error ? `\n   ⚠ ${p.error.message}` : ''}`);
    }
    console.log(`\nTotal: ${rows.length}`);
  } else if (cmd === 'validar' || cmd === 'programar') {
    const dry = rest.includes('--dry-run');
    // Lo que el usuario movió a aprobados/ cuenta como aprobado.
    syncAll({ quiet: true }).cambios.forEach((c) => console.log('  ' + c));
    const { planPath, weekDir, plan } = loadPlan(rest.find((a) => !a.startsWith('--')));
    const todo = plan.posts.filter(schedulable);
    const minTime = Date.now() + 15 * 60000;
    console.log(`${todo.length} posts aprobados por ${cmd === 'validar' ? 'validar' : 'programar'}.`);
    let ok = 0;
    for (const post of todo) {
      const scheduledAt = chileToUtcIso(post.fecha, post.hora);
      if (new Date(scheduledAt).getTime() < minTime) { console.warn(`  ✗ ${post.id}: la hora ya pasó o es muy pronto (${post.fecha} ${post.hora}). Reprográmalo.`); continue; }
      const caption = buildCaption(post);
      if (cmd === 'validar' || dry) {
        console.log(`  · ${post.id} -> ${fmtChile(scheduledAt)} (${post.imagenes?.length || 0} img, ${caption.length} car.)`);
        ok++; continue;
      }
      const mediaId = await uploadImages(weekDir, post);
      const body = { platforms: ['instagram'], caption, mediaId, scheduledAt };
      if (post.primerComentario) body.firstComment = post.primerComentario;
      const v = await api('POST', '/posts/validate', body);
      if (v.ok === false) { console.warn(`  ✗ ${post.id}: ${JSON.stringify(v.globalErrors || v.platforms)}`); continue; }
      const r = await api('POST', '/posts', body, { idem: `cdi-post-${post.id}-r${post.rev || 0}-${mediaId.slice(7, 20)}` });
      post.socialyncId = r.id; post.estado = 'programado'; post.scheduledAtUtc = scheduledAt;
      writeFileSync(planPath, JSON.stringify(plan, null, 2));
      registrar('programado', post, { por: 'Agente de Publicación', via: `Socialync ${r.id}` });
      console.log(`  ✓ ${post.id} programado ${fmtChile(scheduledAt)} (id ${r.id})`);
      ok++;
    }
    if (cmd === 'programar' && !dry && ok) {
      if (plan.posts.filter((p) => p.formato !== 'historia').every((p) => p.estado === 'programado')) plan.estado = 'programado';
      writeFileSync(planPath, JSON.stringify(plan, null, 2));
    }
    console.log(`\n${ok}/${todo.length} OK.${dry ? ' (simulación, no se envió nada)' : ''}`);
    if (cmd === 'programar' && !dry) syncAll();
    const hist = plan.posts.filter((p) => p.formato === 'historia');
    if (hist.length) console.log(`${hist.length} historias quedan para subir manualmente (la API no publica historias).`);
  } else if (cmd === 'probar') {
    // Sube las imágenes de un post y lo valida con la API, SIN crear la publicación.
    const [p, id] = rest;
    const { weekDir, plan } = loadPlan(p);
    const post = plan.posts.find((x) => x.id === id);
    if (!post) throw new Error(`No existe el post ${id}`);
    const mediaId = await uploadImages(weekDir, post);
    const body = { platforms: ['instagram'], caption: buildCaption(post), mediaId, scheduledAt: chileToUtcIso(post.fecha, post.hora) };
    const v = await api('POST', '/posts/validate', body);
    console.log(`mediaId=${mediaId} scheduledAt=${body.scheduledAt}\n${JSON.stringify(v, null, 2)}`);
  } else if (cmd === 'reprogramar') {
    const [id, fecha, hora] = rest;
    const scheduledAt = chileToUtcIso(fecha, hora);
    await api('PATCH', `/posts/${encodeURIComponent(id)}`, { scheduledAt });
    console.log(`✓ ${id} reprogramado a ${fmtChile(scheduledAt)}`);
  } else if (cmd === 'cancelar') {
    const r = await api('DELETE', `/posts/${encodeURIComponent(rest[0])}`);
    console.log(`✓ Cancelado(s): ${r.cancelledCount}`);
  } else if (cmd === 'metricas') {
    const period = rest[0] === 'mes' ? 'month' : 'week';
    const r = await api('GET', `/analytics?period=${period}&platform=instagram&includeTimeseries=true`);
    console.log(JSON.stringify(r, null, 2));
  } else {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 11).join('\n'));
  }
} catch (e) {
  console.error('ERROR:', e.message);
  process.exit(1);
}
