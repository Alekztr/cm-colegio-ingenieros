// Publica historias de Instagram con la API oficial de Meta (Instagram API with Instagram Login).
// La API de Meta publica al instante (no programa), así que este script se corre cada 15 min
// con el Programador de tareas de Windows y publica las historias APROBADAS cuya hora ya llegó.
//
// Requiere en .env:  META_IG_TOKEN=<token de larga duración de la app de Meta>
// Opcional en .env:  META_GRAPH_VERSION=v25.0
//
// Comandos:
//   node scripts/historias.mjs verificar            -> prueba el token y muestra la cuenta
//   node scripts/historias.mjs pendientes [--dry]   -> publica las historias aprobadas que ya tocan
//   node scripts/historias.mjs publicar <id>        -> publica YA una historia aprobada (por id)
//   node scripts/historias.mjs refrescar            -> renueva el token (dura 60 días; se renueva solo cada 7)
import { readFileSync, writeFileSync, existsSync, readdirSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENV = join(ROOT, '.env');
const LOG = join(ROOT, '.cache', 'historias.log');
mkdirSync(dirname(LOG), { recursive: true });
const log = (m) => { const l = `[${new Date().toISOString()}] ${m}`; console.log(l); appendFileSync(LOG, l + '\n'); };

const readEnv = () => Object.fromEntries(readFileSync(ENV, 'utf8').split(/\r?\n/).filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const env = readEnv();
const TOKEN = env.META_IG_TOKEN;
const V = env.META_GRAPH_VERSION || 'v25.0';
const G = `https://graph.instagram.com/${V}`;
if (!TOKEN) { console.error('Falta META_IG_TOKEN en .env (ver la skill historias-diarias).'); process.exit(1); }

function setEnv(key, value) {
  let s = readFileSync(ENV, 'utf8');
  const re = new RegExp(`^${key}=.*$`, 'm');
  s = re.test(s) ? s.replace(re, `${key}=${value}`) : s.replace(/\n?$/, `\n${key}=${value}\n`);
  writeFileSync(ENV, s);
}

async function g(method, path, params = {}) {
  const url = new URL(G + path);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  const res = method === 'GET'
    ? await fetch(`${url}?${body}`)
    : await fetch(url, { method, body });
  const j = await res.json();
  if (!res.ok || j.error) throw new Error(`${method} ${path}: ${j.error?.message || res.status} (code ${j.error?.code ?? '-'})`);
  return j;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Sube el JPG a la biblioteca de Socialync para obtener una URL pública (Meta exige image_url).
function urlPublica(file) {
  const out = execFileSync('node', [join(ROOT, 'scripts', 'subir-media.mjs'), file], { encoding: 'utf8' });
  const url = Object.values(JSON.parse(out))[0];
  if (!url) throw new Error('No se obtuvo URL pública para ' + file);
  return url;
}

async function publicarHistoria(post, weekDir) {
  const me = await g('GET', '/me', { fields: 'user_id,username' });
  const file = join(weekDir, post.imagenes[0]);
  const image_url = post.publicUrl || urlPublica(file);
  const cont = await g('POST', `/${me.user_id}/media`, { image_url, media_type: 'STORIES' });
  for (let i = 0; i < 20; i++) { // esperar a que Meta procese la imagen
    const st = await g('GET', `/${cont.id}`, { fields: 'status_code' });
    if (st.status_code === 'FINISHED') break;
    if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') throw new Error(`Contenedor ${st.status_code}`);
    await sleep(3000);
  }
  const pub = await g('POST', `/${me.user_id}/media_publish`, { creation_id: cont.id });
  return { igMediaId: pub.id, publicUrl: image_url };
}

function planes() {
  const base = join(ROOT, 'contenido');
  return readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => join(base, d.name, 'plan.json')).filter(existsSync);
}

// Hora Chile -> Date
function chile(fecha, hora) {
  const [Y, M, D] = fecha.split('-').map(Number); const [h, mi] = hora.split(':').map(Number);
  const naive = Date.UTC(Y, M - 1, D, h, mi);
  const off = (ms) => { const m = new Intl.DateTimeFormat('en', { timeZone: 'America/Santiago', timeZoneName: 'longOffset' }).format(new Date(ms)).match(/GMT([+-])(\d{2}):(\d{2})/); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };
  let u = naive - off(naive) * 60000; u = naive - off(u) * 60000; return new Date(u);
}

const VENTANA_MS = 3 * 3600e3; // si el PC estuvo apagado, no publicar historias con más de 3 h de atraso

async function refrescarSiToca(force = false) {
  const last = Number(env.META_IG_TOKEN_REFRESHED || 0);
  if (!force && Date.now() - last < 7 * 864e5) return;
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${TOKEN}`).then((x) => x.json());
  if (r.access_token) { setEnv('META_IG_TOKEN', r.access_token); setEnv('META_IG_TOKEN_REFRESHED', String(Date.now())); log(`Token renovado (vence en ${Math.round(r.expires_in / 86400)} días).`); }
  else log('No se pudo renovar el token: ' + JSON.stringify(r.error || r));
}

const [cmd, arg] = process.argv.slice(2);
try {
  if (cmd === 'verificar') {
    const me = await g('GET', '/me', { fields: 'user_id,username,account_type' });
    console.log(`OK: @${me.username} (id ${me.user_id}, tipo ${me.account_type})`);
    if (me.account_type && me.account_type !== 'BUSINESS') console.log('⚠ Meta solo permite publicar historias por API en cuentas de tipo Empresa (BUSINESS).');
  } else if (cmd === 'refrescar') {
    await refrescarSiToca(true);
  } else if (cmd === 'pendientes' || cmd === 'publicar') {
    const dry = process.argv.includes('--dry');
    if (cmd === 'pendientes' && !dry) await refrescarSiToca();
    let n = 0;
    for (const planPath of planes()) {
      const plan = JSON.parse(readFileSync(planPath, 'utf8'));
      for (const p of plan.posts) {
        if (p.formato !== 'historia' || p.estado !== 'aprobado' || p.igMediaId) continue;
        if (cmd === 'publicar' && p.id !== arg) continue;
        const when = chile(p.fecha, p.hora).getTime();
        if (cmd === 'pendientes') {
          if (when > Date.now()) continue;
          if (Date.now() - when > VENTANA_MS) { p.estado = 'vencida'; log(`${p.id}: se pasó la hora por más de 3 h, no se publica.`); writeFileSync(planPath, JSON.stringify(plan, null, 2)); continue; }
        }
        if (dry) { log(`(simulación) publicaría ${p.id}`); n++; continue; }
        const r = await publicarHistoria(p, dirname(planPath));
        Object.assign(p, r, { estado: 'publicado', publicadoEn: new Date().toISOString() });
        writeFileSync(planPath, JSON.stringify(plan, null, 2));
        log(`✓ Historia ${p.id} publicada (ig ${r.igMediaId})`);
        n++;
      }
    }
    if (cmd === 'publicar' && !n) console.log('No encontré esa historia aprobada y sin publicar.');
    else if (!n && process.stdout.isTTY) console.log('Nada pendiente.');
  } else {
    console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 13).join('\n'));
  }
} catch (e) {
  log('ERROR: ' + e.message);
  process.exit(1);
}
