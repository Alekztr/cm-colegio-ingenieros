// Cliente de Upload-Post para @colegioingenieros_cqbo: feed, carruseles e HISTORIAS en
// Instagram, Facebook, LinkedIn y TikTok, más métricas. Reemplaza a socialync.mjs cuando se confirme la prueba.
//
// Comandos:
//   node scripts/uploadpost.mjs cuenta                         -> plan, envíos restantes y redes conectadas
//   node scripts/uploadpost.mjs metricas [--dias 30]           -> métricas por red; las guarda en contenido/metricas.csv
//   node scripts/uploadpost.mjs listar                         -> publicaciones programadas
//   node scripts/uploadpost.mjs programar <plan.json> [--dry-run] [--id <postId>] [--hasta AAAA-MM-DD]
//        -> programa los posts e historias APROBADOS (carpeta aprobados/) en las redes de cada post
//   node scripts/uploadpost.mjs cancelar <job_id>
//
// Cada post programado cuenta como 1 envío (el plan gratis trae 10 al mes).
// Las horas de plan.json son hora de Chile: se envían con timezone America/Santiago.
// Historias: media_type=STORIES (Instagram) y facebook_media_type=STORIES (Facebook). Una imagen por historia,
// sin texto ni stickers (límite de la API de Meta).
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncAll, registrar } from './carpetas.mjs';
import { respaldar } from './respaldo.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TZ = 'America/Santiago';
const BASE = 'https://api.upload-post.com';

const env = existsSync(join(ROOT, '.env')) ? readFileSync(join(ROOT, '.env'), 'utf8') : '';
const PERFIL = process.env.UPLOADPOST_PERFIL || (env.match(/^\s*UPLOADPOST_PERFIL\s*=\s*(.+?)\s*$/m) || [])[1] || 'default';
const KEY = process.env.UPLOADPOST_API_KEY || (env.match(/^\s*UPLOADPOST_API_KEY\s*=\s*(.+?)\s*$/m) || [])[1];
if (!KEY) { console.error('Falta UPLOADPOST_API_KEY en .env'); process.exit(1); }
const H = { Authorization: `Apikey ${KEY}` };

async function api(method, path, body) {
  const r = await fetch(BASE + path, { method, headers: H, body });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t.slice(0, 300) }; }
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${j.error_code || ''} ${j.message || j.error || j.raw || ''}`.trim());
  return j;
}

async function redesConectadas() {
  const u = await api('GET', '/api/uploadposts/users');
  const p = (u.profiles || []).find((x) => x.username === PERFIL);
  if (!p) throw new Error(`No existe el perfil "${PERFIL}" en Upload-Post.`);
  return Object.entries(p.social_accounts || {}).filter(([, v]) => v && typeof v === 'object' && !v.reauth_required).map(([k]) => k);
}

const ahoraChile = () => new Date().toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 16);

function formulario(post, weekDir, redes) {
  const f = new FormData();
  f.append('user', PERFIL);
  redes.forEach((r) => f.append('platform[]', r));
  for (const rel of post.imagenes || []) {
    const p = join(weekDir, rel);
    if (!existsSync(p)) throw new Error(`${post.id}: falta la imagen ${rel}. Corre render.mjs.`);
    f.append('photos[]', new Blob([readFileSync(p)], { type: 'image/jpeg' }), basename(p));
  }
  f.append('scheduled_date', `${post.fecha}T${post.hora}:00`);
  f.append('timezone', TZ);
  f.append('external_id', `${post.id}-r${post.rev || 0}`);
  if (post.formato === 'historia') {
    f.append('media_type', 'STORIES');
    if (redes.includes('facebook')) f.append('facebook_media_type', 'STORIES');
    return f;
  }
  const v = post.versiones || {};
  const tags = (post.hashtags || []).join(' ');
  const ig = tags ? `${post.caption}\n\n${tags}` : post.caption;
  if (ig.length > 2200) throw new Error(`${post.id}: el caption supera 2.200 caracteres.`);
  f.append('title', post.tema || post.caption.split('\n')[0].slice(0, 90));
  f.append('instagram_description', ig);
  f.append('description', v.linkedin || v.facebook || post.caption);
  if (v.linkedin) f.append('linkedin_title', v.linkedin);
  if (v.facebook) f.append('facebook_title', v.facebook);
  if (redes.includes('tiktok')) {
    f.append('tiktok_title', (v.tiktok || post.tema || '').slice(0, 90));
    f.append('privacy_level', 'PUBLIC_TO_EVERYONE');
  }
  if (post.primerComentario) f.append('first_comment', post.primerComentario);
  if (post.alt) f.append('instagram_alt_text', post.alt);
  return f;
}

const [cmd, ...rest] = process.argv.slice(2);
const opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : null);

try {
  if (cmd === 'cuenta') {
    const me = await api('GET', '/api/uploadposts/me');
    const u = me.api_usage || {};
    console.log(`Plan: ${me.plan} | envíos usados ${u.used}/${u.unlimited ? '∞' : u.limit} (se reinicia ${String(u.resets_at || '').slice(0, 10)})`);
    const users = await api('GET', '/api/uploadposts/users');
    for (const p of users.profiles || []) {
      console.log(`Perfil "${p.username}":`);
      for (const [red, v] of Object.entries(p.social_accounts || {})) {
        console.log(`  ${red}: ${v && typeof v === 'object' ? `@${v.handle || v.display_name}${v.reauth_required ? ' [reconectar]' : ' [conectada]'}` : '— sin conectar'}`);
      }
    }
    const lim = await api('GET', `/api/uploadposts/instagram/publishing_limit?user=${PERFIL}`).catch(() => null);
    if (lim) console.log(`Cuota diaria de Instagram: ${lim.remaining}/${lim.quota_total} disponibles`);
  } else if (cmd === 'metricas') {
    const dias = Number(opt('--dias') || 30);
    const redes = await redesConectadas();
    const csv = join(ROOT, 'contenido', 'metricas.csv');
    if (!existsSync(csv)) appendFileSync(csv, 'fecha,red,dias,seguidores,alcance,vistas,visitas_perfil,likes,comentarios,compartidos,guardados\n');
    const hoy = ahoraChile().slice(0, 10);
    for (const red of redes) {
      const r = await api('GET', `/api/analytics/${PERFIL}?platforms=${red}&days=${dias}`).catch((e) => ({ error: e.message }));
      const m = r[red] || {};
      if (r.error || !Object.keys(m).length) { console.log(`${red}: sin datos (${r.error || 'vacío'})`); continue; }
      const fila = [hoy, red, dias, m.followers, m.reach, m.views ?? m.impressions, m.profileViews, m.likes, m.comments, m.shares, m.saves].map((x) => x ?? '');
      appendFileSync(csv, fila.join(',') + '\n');
      console.log(`${red} (${dias} días): seguidores ${m.followers ?? '—'} · alcance ${m.reach ?? '—'} · vistas ${m.views ?? m.impressions ?? '—'} · visitas al perfil ${m.profileViews ?? '—'} · likes ${m.likes ?? '—'} · comentarios ${m.comments ?? '—'} · compartidos ${m.shares ?? '—'} · guardados ${m.saves ?? '—'}`);
    }
    console.log(`Guardado en ${csv}`);
  } else if (cmd === 'listar') {
    const r = await api('GET', '/api/uploadposts/schedule');
    const rows = (Array.isArray(r) ? r : r.scheduled_posts || r.posts || r.data || []).sort((a, b) => String(a.scheduled_date).localeCompare(String(b.scheduled_date)));
    for (const p of rows) {
      const cl = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(String(p.scheduled_date)) ? p.scheduled_date : p.scheduled_date + 'Z').toLocaleString('es-CL', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' });
      console.log(`${cl} | ${(p.platforms || p.platform || []).toString()} | ${p.external_id || ''} | job ${p.job_id}\n   ${String(p.title || p.caption || '').replace(/\n/g, ' ').slice(0, 90)}`);
    }
    console.log(`\nTotal programado: ${rows.length}`);
  } else if (cmd === 'programar') {
    const dry = rest.includes('--dry-run');
    const soloId = opt('--id');
    const hasta = opt('--hasta');
    syncAll({ quiet: true }).cambios.forEach((c) => console.log('  ' + c));
    const planPath = resolve(rest.find((a, i) => !a.startsWith('--') && rest[i - 1] !== '--id' && rest[i - 1] !== '--hasta') || '');
    if (!existsSync(planPath)) throw new Error('Indica el plan: contenido/<semana>/plan.json');
    const weekDir = dirname(planPath);
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    const conectadas = await redesConectadas();
    const todo = plan.posts.filter((p) => p.estado === 'aprobado' && !p.uploadPostJob && p.fecha && (!soloId || p.id === soloId) && (!hasta || p.fecha <= hasta))
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    const limite = ahoraChile();
    console.log(`${todo.length} piezas aprobadas por programar. Redes conectadas: ${conectadas.join(', ')}`);
    const uso = (await api('GET', '/api/uploadposts/me')).api_usage || {};
    let cupo = uso.unlimited ? Infinity : (uso.remaining ?? Infinity);
    if (cupo !== Infinity) console.log(`Cuota del plan: quedan ${cupo} envíos (se reinicia ${String(uso.resets_at || '').slice(0, 10)}).`);
    let ok = 0;
    for (const post of todo) {
      if (cupo <= 0) { console.warn(`  ✗ ${post.id}: sin cuota de envíos en el plan; queda aprobado sin programar.`); continue; }
      const enMin = (new Date(`${post.fecha}T${post.hora}:00`) - new Date(`${limite}:00`)) / 60000;
      if (enMin < 15) { console.warn(`  ✗ ${post.id}: la hora ya pasó o es muy pronto. Reprográmalo.`); continue; }
      const pedidas = post.formato === 'historia' ? (post.redes || ['instagram']).filter((r) => ['instagram', 'facebook'].includes(r)) : (post.redes || ['instagram']);
      const redes = pedidas.filter((r) => conectadas.includes(r));
      const faltan = pedidas.filter((r) => !conectadas.includes(r));
      if (faltan.length) console.warn(`  · ${post.id}: ${faltan.join(', ')} sin conectar, se omite.`);
      if (!redes.length) { console.warn(`  ✗ ${post.id}: ninguna red conectada.`); continue; }
      const form = formulario(post, weekDir, redes);
      if (dry) { console.log(`  · ${post.id} (${post.formato}) → ${redes.join(', ')} ${post.fecha} ${post.hora}`); ok++; continue; }
      const r = await api('POST', '/api/upload_photos', form);
      cupo--;
      post.uploadPostJob = r.job_id || r.request_id;
      post.estado = 'programado';
      writeFileSync(planPath, JSON.stringify(plan, null, 2));
      registrar('programado', post, { por: 'Agente de Publicación', via: `Upload-Post ${post.uploadPostJob}` });
      console.log(`  ✓ ${post.id} (${post.formato}) → ${redes.join(', ')} ${post.fecha} ${post.hora} (job ${post.uploadPostJob})`);
      ok++;
    }
    console.log(`\n${ok}/${todo.length} OK.${dry ? ' (simulación: no se envió nada)' : ''}`);
    if (!dry && ok) respaldar({ quiet: true });
    if (!dry && ok) syncAll();
  } else if (cmd === 'cancelar') {
    if (!rest[0]) throw new Error('Indica el job_id (ver "listar").');
    await api('DELETE', `/api/uploadposts/schedule/${encodeURIComponent(rest[0])}`);
    console.log(`✓ Cancelado ${rest[0]}`);
  } else {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 17).join('\n'));
  }
} catch (e) {
  console.error('ERROR:', e.message);
  process.exit(1);
}
