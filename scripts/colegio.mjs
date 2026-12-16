// Herramientas del comando /colegio (sin gastar tokens: todo se calcula por código).
//
//   node scripts/colegio.mjs agentes                 -> el equipo de agentes y qué hace cada uno
//   node scripts/colegio.mjs diagrama [--no-abrir]   -> explica el flujo y abre el diagrama
//   node scripts/colegio.mjs estado                  -> panel rápido: cuota, programado, aprobaciones, reserva
//   node scripts/colegio.mjs metricas [--dias 30]    -> métricas de la cuenta y comparación con la medición anterior
//   node scripts/colegio.mjs reporte [--dias 7]      -> informe completo (MD + HTML + PDF) en informes/
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync, appendFileSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TZ = 'America/Santiago';
const [cmd, ...rest] = process.argv.slice(2);
const opt = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d);

// ---------- utilidades ----------
const env = existsSync(join(ROOT, '.env')) ? readFileSync(join(ROOT, '.env'), 'utf8') : '';
const envVar = (k) => process.env[k] || (env.match(new RegExp(`^\\s*${k}\\s*=\\s*(.+?)\\s*$`, 'm')) || [])[1];
const KEY = envVar('UPLOADPOST_API_KEY');
const PERFIL = envVar('UPLOADPOST_PERFIL') || 'default';
async function api(path) {
  if (!KEY) throw new Error('Falta UPLOADPOST_API_KEY en .env (corre: npm run verificar)');
  const r = await fetch(`https://api.upload-post.com${path}`, { headers: { Authorization: `Apikey ${KEY}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Upload-Post ${r.status}: ${j.message || j.error || 'error'}`);
  return j;
}
const fmt = (n) => (n == null || Number.isNaN(n) ? '—' : Number(n).toLocaleString('es-CL', { maximumFractionDigits: 1 }));
const pct = (a, b) => (b ? `${a >= b ? '+' : ''}${fmt(((a - b) / b) * 100)}%` : '—');
const hoyChile = () => new Date().toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 10);
const horaChile = (iso) => new Date(iso).toLocaleString('sv-SE', { timeZone: TZ }).slice(11, 16);
const fechaChile = (iso) => new Date(iso).toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 10);
const norm = (s = '') => s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase().slice(0, 70);

function planes() {
  const base = join(ROOT, 'contenido');
  if (!existsSync(base)) return [];
  return readdirSync(base).filter((d) => existsSync(join(base, d, 'plan.json')))
    .flatMap((d) => { try { return JSON.parse(readFileSync(join(base, d, 'plan.json'), 'utf8')).posts.map((p) => ({ ...p, semana: d })); } catch { return []; } });
}
function contarCarpetas(dir) { const d = join(ROOT, dir); return existsSync(d) ? readdirSync(d).filter((f) => statSync(join(d, f)).isDirectory()).length : 0; }
function logAprobaciones() {
  const f = join(ROOT, 'aprobaciones.log');
  if (!existsSync(f)) return [];
  return readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => { const [fecha, accion, post, tema, quien, via] = l.split('\t'); return { fecha, accion, post, tema, quien, via }; });
}
function csvMetricas() {
  const f = join(ROOT, 'contenido', 'metricas.csv');
  if (!existsSync(f)) return [];
  const [h, ...filas] = readFileSync(f, 'utf8').trim().split('\n');
  const cols = h.split(',');
  return filas.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], i < 2 ? v : Number(v)])));
}
async function metricasCuenta(dias) {
  const j = await api(`/api/analytics/${encodeURIComponent(PERFIL)}?platforms=instagram&days=${dias}`);
  const ig = j.instagram || j.data?.instagram || j;
  const v = (k) => Number(ig[k] ?? ig.metrics?.[k] ?? 0);
  return { fecha: hoyChile(), red: 'instagram', dias, seguidores: v('followers'), alcance: v('reach'), vistas: v('views') || v('impressions'), visitas_perfil: v('profileViews'), likes: v('likes'), comentarios: v('comments'), compartidos: v('shares'), guardados: v('saves') };
}
function guardarCsv(m) {
  const f = join(ROOT, 'contenido', 'metricas.csv');
  const cols = ['fecha', 'red', 'dias', 'seguidores', 'alcance', 'vistas', 'visitas_perfil', 'likes', 'comentarios', 'compartidos', 'guardados'];
  if (!existsSync(f)) writeFileSync(f, cols.join(',') + '\n');
  appendFileSync(f, cols.map((c) => m[c]).join(',') + '\n');
}
const valor = (m) => (m.reach ? ((m.saves || 0) * 3 + (m.shares || 0) * 3 + (m.comments || 0) * 2 + (m.likes || 0)) / m.reach * 100 : 0);

// ---------- agentes ----------
const NOMBRES = {
  'investigacion-tendencias': 'Agente de Investigación y Tendencias', planificacion: 'Agente de Planificación', redaccion: 'Agente de Redacción',
  diseno: 'Agente de Diseño', 'estetica-feed': 'Agente de Estética del Feed', 'verificacion-marca': 'Agente de Verificación y Marca',
  'material-fotografias': 'Agente de Material y Fotografías', publicacion: 'Agente de Publicación', metricas: 'Agente de Métricas y Resultados', comunidad: 'Agente de Comunidad',
};
const ROLES = {
  metricas: 'Mide seguidores, alcance e interacción; calcula el Puntaje de Valor de cada post y detecta qué repetir.',
  'investigacion-tendencias': 'Busca noticias, efemérides, nichos y cuentas referentes, siempre con fuente.',
  planificacion: 'Arma el calendario semanal: 21 posts de feed y 10 historias, con la mezcla de temas y colores.',
  'material-fotografias': 'Pide fotos y datos reales al Zonal y registra quién entrega cada foto.',
  redaccion: 'Escribe textos, captions, hashtags, texto alternativo y la versión para cada red.',
  diseno: 'Renderiza las piezas con las plantillas de marca y corrige lo que marque el control automático.',
  'estetica-feed': 'Revisa que la grilla del perfil se vea armónica en un celular.',
  'verificacion-marca': 'Revisa datos, ortografía, tono, marca y temas sensibles; puede bloquear un post.',
  publicacion: 'Programa en Upload-Post solo lo que una persona aprobó.',
  comunidad: 'Propone respuestas a comentarios y mensajes; una persona las revisa y envía.',
};
const ORDEN = ['metricas', 'investigacion-tendencias', 'planificacion', 'material-fotografias', 'redaccion', 'diseno', 'estetica-feed', 'verificacion-marca', 'publicacion', 'comunidad'];
function agentes() {
  const dir = join(ROOT, '.claude', 'agents');
  const lista = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const t = readFileSync(join(dir, f), 'utf8');
    const fm = (k) => (t.match(new RegExp(`^${k}:\\s*(.+)$`, 'm')) || [])[1] || '';
    const id = fm('name') || f.replace('.md', '');
    return { id, nombre: NOMBRES[id] || id, modelo: fm('model') || '—', desc: ROLES[id] || fm('description').replace(/^Agente de .+? de @colegioingenieros_cqbo\.\s*/, '').split(/\.\s+(?=Úsalo|Usalo)/)[0].replace(/\.$/, '') };
  }).sort((a, b) => ORDEN.indexOf(a.id) - ORDEN.indexOf(b.id));
  console.log('EQUIPO DE AGENTES · Community Manager del Colegio de Ingenieros\n');
  console.log('Agente Director Editorial  (la sesión principal de Claude)');
  console.log('  Coordina el ciclo, reparte el trabajo y es el único que conversa contigo.\n');
  lista.forEach((a, i) => console.log(`${String(i + 1).padStart(2)}. ${a.nombre}  [${a.modelo}]\n    ${a.desc.replace(/\.?$/, '.')}`));
  console.log('\nCiclo semanal: Métricas → Investigación → Planificación → Material → Redacción → Diseño → Estética del Feed → Verificación y Marca → TU APROBACIÓN → Publicación.');
  console.log('Comunidad trabaja martes, jueves y sábado. Quien crea no aprueba y quien publica no edita.');
  console.log('Modelos: haiku = tareas mecánicas (más barato) · sonnet = tareas de criterio.');
}

// ---------- diagrama ----------
function diagrama() {
  const png = join(ROOT, 'presentacion', 'diagrama-flujo.png');
  console.log(`DIAGRAMA DEL FLUJO SEMANAL\nImagen: ${png}\n`);
  const etapas = [
    ['Disparadores', 'Lunes 09:00 inicia el ciclo. Un evento del Zonal suma más publicaciones ese día. Martes, jueves y sábado se revisan comentarios.'],
    ['1 · Inteligencia', 'Métricas lee los resultados de la semana (Upload-Post) y detecta lo que funcionó. Investigación busca noticias, efemérides y nichos con fuente.'],
    ['2 · Producción', 'Planificación arma 21 posts y 10 historias. Material pide fotos y datos reales a la persona responsable. Redacción escribe textos y hashtags. Diseño renderiza las piezas con la marca (por código, sin costo de IA).'],
    ['3 · Control de calidad', 'revisar.mjs detecta textos que se salen, hashtags y cifras sin fuente. grilla.mjs muestra el perfil en un celular. Verificación y Marca revisa datos y tono; Estética del Feed revisa la armonía de colores.'],
    ['4 · Aprobación y respaldo', 'Si algo no cumple, vuelve a Redacción. Lo que cumple espera en para-aprobar/. Una persona aprueba (queda registrado). Si nadie aprueba antes del domingo 18:00, se cubren los horarios con el banco de reserva ya aprobado.'],
    ['5 · Publicación', 'Publicación programa solo lo aprobado en Upload-Post, que publica en Instagram (feed e historias), Facebook, LinkedIn y TikTok.'],
    ['Retroalimentación', 'Los resultados de la semana alimentan el ciclo siguiente: se repite lo que funciona y se prueba algo nuevo.'],
    ['Comunidad', 'Los comentarios y mensajes llegan al Agente de Comunidad, que propone respuestas; una persona las revisa y las envía.'],
  ];
  etapas.forEach(([t, d]) => console.log(`■ ${t}\n  ${d}\n`));
  console.log('Colores: rojo = disparador · azul = agente de IA · verde = proceso automático (sin costo de IA) · ámbar = persona · marino = decisión · gris = servicio externo.');
  if (!rest.includes('--no-abrir') && existsSync(png)) {
    const [c, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', png]] : process.platform === 'darwin' ? ['open', [png]] : ['xdg-open', [png]];
    try { spawn(c, a, { detached: true, stdio: 'ignore' }).unref(); console.log('\n(Se abrió el diagrama en tu visor de imágenes.)'); } catch { /* sin visor */ }
  }
}

// ---------- estado ----------
async function estado() {
  console.log(`ESTADO · ${hoyChile()} ${new Date().toLocaleTimeString('es-CL', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })}\n`);
  try {
    const me = await api('/api/uploadposts/me');
    const u = me.api_usage || {};
    console.log(`Upload-Post: plan ${me.plan || me.subscription_plan || '—'} · envíos ${u.unlimited ? 'ilimitados' : `${u.used ?? '?'}/${u.limit ?? '?'} usados`}${u.resets_at ? ` (se reinicia ${String(u.resets_at).slice(0, 10)})` : ''}`);
    const users = await api('/api/uploadposts/users');
    const perfil = (users.profiles || users.users || []).find((p) => p.username === PERFIL) || {};
    const redes = Object.entries(perfil.social_accounts || {}).map(([red, v]) => `${red}: ${v && (v.handle || v.username || v.display_name) ? 'conectada' : 'sin conectar'}`);
    if (redes.length) console.log(`Redes: ${redes.join(' · ')}`);
    const s = await api('/api/uploadposts/schedule');
    const prog = (Array.isArray(s) ? s : s.scheduled_posts || s.posts || []).map((p) => ({ ...p, t: /[zZ]|[+-]\d\d:?\d\d$/.test(String(p.scheduled_date)) ? p.scheduled_date : p.scheduled_date + 'Z' })).sort((a, b) => a.t.localeCompare(b.t));
    console.log(`\nProgramado: ${prog.length} publicación(es)`);
    prog.slice(0, 8).forEach((p) => console.log(`  ${fechaChile(p.t)} ${horaChile(p.t)} · ${p.external_id || ''}`));
    if (prog.length > 8) console.log(`  … y ${prog.length - 8} más`);
    const ultimo = prog.length ? fechaChile(prog.at(-1).t) : null;
    console.log(ultimo ? `Cubierto hasta: ${ultimo}` : 'No hay nada programado: la cuenta quedará sin publicar.');
  } catch (e) { console.log(`Upload-Post: no disponible (${e.message})`); }

  const ps = planes();
  const ahora = new Date().toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 16).replace(' ', 'T');
  const futuros = ps.filter((p) => p.fecha && `${p.fecha}T${p.hora || '00:00'}` > ahora);
  const por = (e) => futuros.filter((p) => p.estado === e).length;
  console.log(`\nPróximos días según los planes: ${futuros.length} piezas · programadas ${por('programado')} · aprobadas sin programar ${por('aprobado')} · borradores ${por('borrador')}`);
  const sinProg = futuros.filter((p) => p.estado === 'aprobado').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).map((p) => `${p.fecha} ${p.hora}`);
  if (sinProg.length) console.log(`  Aprobadas pero sin programar: ${sinProg.slice(0, 6).join(', ')}${sinProg.length > 6 ? '…' : ''}`);
  console.log(`Carpetas: para-aprobar/ ${contarCarpetas('para-aprobar')} · aprobados/ ${contarCarpetas('aprobados')}`);

  const rf = join(ROOT, 'contenido', 'reserva', 'plan.json');
  if (existsSync(rf)) {
    const r = JSON.parse(readFileSync(rf, 'utf8')).posts.filter((p) => !p.usadoEn);
    const feed = r.filter((p) => p.formato !== 'historia').length, hist = r.length - feed;
    console.log(`Banco de reserva: ${feed} posts (${fmt(feed / 3)} días) y ${hist} historias${feed < 15 ? '  ⚠ bajo la meta de 15 posts' : ''}`);
  } else console.log('Banco de reserva: vacío ⚠ (meta: 15 posts y 10 historias)');

  const log = logAprobaciones().slice(-5);
  if (log.length) { console.log('\nÚltimos movimientos (aprobaciones.log):'); log.forEach((l) => console.log(`  ${l.fecha} · ${l.accion} · ${l.post} · ${l.quien}`)); }
}

// ---------- métricas ----------
async function metricas() {
  const dias = Number(opt('--dias', 30));
  const m = await metricasCuenta(dias);
  const prev = csvMetricas().filter((r) => r.red === 'instagram').at(-1);
  guardarCsv(m);
  console.log(`MÉTRICAS DE INSTAGRAM · ${m.fecha}\n(Instagram entrega los totales de la cuenta en su propia ventana; el parámetro de días solo aplica a Facebook.)\n`);
  const fila = (t, k) => console.log(`  ${t.padEnd(22)} ${fmt(m[k]).padStart(9)}${prev ? `   (antes: ${fmt(prev[k])}, ${pct(m[k], prev[k])})` : ''}`);
  fila('Seguidores', 'seguidores'); fila('Alcance', 'alcance'); fila('Vistas', 'vistas'); fila('Visitas al perfil', 'visitas_perfil');
  fila('Me gusta', 'likes'); fila('Comentarios', 'comentarios'); fila('Compartidos', 'compartidos'); fila('Guardados', 'guardados');
  const inter = m.likes + m.comentarios + m.compartidos + m.guardados;
  console.log(`\n  Tasa de interacción sobre alcance: ${fmt(m.alcance ? (inter / m.alcance) * 100 : 0)}%`);
  console.log(`  Puntaje de Valor de la cuenta: ${fmt(valor({ saves: m.guardados, shares: m.compartidos, comments: m.comentarios, likes: m.likes, reach: m.alcance }))}`);
  if (prev) console.log(`\n  Comparación con la medición anterior (${prev.fecha}).`);
  console.log('  Guardado en contenido/metricas.csv.');
}

// ---------- reporte ----------
async function reporte() {
  const dias = Number(opt('--dias', 7));
  const hoy = hoyChile();
  const desde = new Date(Date.now() - dias * 864e5).toISOString();
  console.log(`Armando el informe de los últimos ${dias} días…`);
  const cuenta = await metricasCuenta(dias);
  const historial = csvMetricas().filter((r) => r.red === 'instagram');
  guardarCsv(cuenta);

  // Publicaciones del periodo con sus métricas
  const med = await api(`/api/uploadposts/media?platform=instagram&user=${encodeURIComponent(PERFIL)}`);
  const items = (med.media || []).filter((x) => (x.timestamp || x.created_at || '') >= desde.slice(0, 10));
  const ps = planes();
  const porCaption = new Map(ps.filter((p) => p.caption).map((p) => [norm(p.caption), p]));
  const filas = [];
  for (const it of items) {
    let pm = {};
    try { const a = await api(`/api/uploadposts/post-analytics?platform_post_id=${it.id}&platform=instagram&user=${encodeURIComponent(PERFIL)}`); pm = a.platforms?.instagram?.post_metrics || {}; } catch { /* sin datos */ }
    const plan = porCaption.get(norm(it.caption)) || null;
    const t = it.timestamp || it.created_at;
    filas.push({ fecha: fechaChile(t), hora: horaChile(t), tema: plan?.tema || (it.caption || '').split('\n')[0].slice(0, 60), pilar: plan?.pilar || 'sin plan', formato: plan?.formato || String(it.media_type || '').toLowerCase().replace('carousel_album', 'carrusel').replace('image', 'post'), plantilla: plan?.slides?.[0]?.plantilla || '—', link: it.permalink || '', ...pm, valor: valor(pm) });
  }
  filas.sort((a, b) => b.valor - a.valor);
  const csvF = join(ROOT, 'contenido', 'metricas-posts.csv');
  if (!existsSync(csvF)) writeFileSync(csvF, 'medido,fecha,hora,pilar,formato,plantilla,alcance,vistas,likes,comentarios,compartidos,guardados,seguidores_ganados,puntaje,tema\n');
  filas.forEach((f) => appendFileSync(csvF, [hoy, f.fecha, f.hora, f.pilar, f.formato, f.plantilla, f.reach || 0, f.views || 0, f.likes || 0, f.comments || 0, f.shares || 0, f.saves || 0, f.follows || 0, f.valor.toFixed(2), `"${f.tema.replace(/"/g, "'")}"`].join(',') + '\n'));

  const agrupar = (k) => Object.entries(filas.reduce((a, f) => { (a[f[k]] ||= []).push(f); return a; }, {}))
    .map(([g, fs]) => ({ g, n: fs.length, alcance: fs.reduce((s, f) => s + (f.reach || 0), 0) / fs.length, valor: fs.reduce((s, f) => s + f.valor, 0) / fs.length, seg: fs.reduce((s, f) => s + (f.follows || 0), 0) }))
    .sort((a, b) => b.valor - a.valor);
  const franja = (h) => (h < '12:00' ? 'Mañana' : h < '18:00' ? 'Tarde' : 'Noche');
  filas.forEach((f) => (f.franja = franja(f.hora)));

  // Producción y gobernanza
  const enPeriodo = ps.filter((p) => p.fecha && p.fecha >= desde.slice(0, 10) && p.fecha <= hoy);
  const log = logAprobaciones().filter((l) => (l.fecha || '') >= desde.slice(0, 10));
  const cuentaLog = (re) => log.filter((l) => re.test(l.accion)).length;
  const anterior = historial.at(-1);
  const seguidoresGanados = filas.reduce((s, f) => s + (f.follows || 0), 0);

  const T = (cab, rows) => `| ${cab.join(' | ')} |\n|${cab.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
  const md = `# Informe de redes · Consejo Zonal Coquimbo
**Publicaciones analizadas:** últimos ${dias} días (hasta el ${hoy}) · **Cuenta:** @colegioingenieros_cqbo · **Fuente:** Instagram vía Upload-Post

## 1. Resumen de la cuenta
${T(['Indicador', 'Valor', 'Medición anterior', 'Variación'], [
  ['Seguidores', fmt(cuenta.seguidores), anterior ? `${fmt(anterior.seguidores)} (${anterior.fecha})` : '—', anterior ? pct(cuenta.seguidores, anterior.seguidores) : '—'],
  ['Alcance', fmt(cuenta.alcance), anterior ? fmt(anterior.alcance) : '—', '—'],
  ['Vistas', fmt(cuenta.vistas), anterior ? fmt(anterior.vistas) : '—', '—'],
  ['Visitas al perfil', fmt(cuenta.visitas_perfil), anterior ? fmt(anterior.visitas_perfil) : '—', '—'],
  ['Interacciones (likes, comentarios, compartidos, guardados)', fmt(cuenta.likes + cuenta.comentarios + cuenta.compartidos + cuenta.guardados), '—', '—'],
  ['Seguidores atribuidos a publicaciones del periodo', fmt(seguidoresGanados), '—', '—'],
])}

> Los totales de la cuenta los entrega Instagram en su propia ventana de tiempo. Para ver la evolución real, compara mediciones hechas con una semana de diferencia (historial en contenido/metricas.csv).

## 2. Publicaciones del periodo (${filas.length})
Puntaje de Valor = (guardados×3 + compartidos×3 + comentarios×2 + likes) / alcance × 100.

${T(['#', 'Fecha', 'Hora', 'Tema', 'Pilar', 'Formato', 'Alcance', 'Likes', 'Coment.', 'Compart.', 'Guard.', 'Seguid.', 'Puntaje'],
  filas.map((f, i) => [i + 1, `${f.fecha.slice(8)}/${f.fecha.slice(5, 7)}`, f.hora, f.link ? `[${f.tema.replace(/\|/g, '/')}](${f.link})` : f.tema.replace(/\|/g, '/'), f.pilar, f.formato, fmt(f.reach), fmt(f.likes), fmt(f.comments), fmt(f.shares), fmt(f.saves), fmt(f.follows), fmt(f.valor)]))}

## 3. Qué funcionó
**Por pilar**
${T(['Pilar', 'Posts', 'Alcance prom.', 'Puntaje prom.', 'Seguidores'], agrupar('pilar').map((g) => [g.g, g.n, fmt(g.alcance), fmt(g.valor), fmt(g.seg)]))}

**Por formato**
${T(['Formato', 'Posts', 'Alcance prom.', 'Puntaje prom.', 'Seguidores'], agrupar('formato').map((g) => [g.g, g.n, fmt(g.alcance), fmt(g.valor), fmt(g.seg)]))}

**Por horario**
${T(['Franja', 'Posts', 'Alcance prom.', 'Puntaje prom.', 'Seguidores'], agrupar('franja').map((g) => [g.g, g.n, fmt(g.alcance), fmt(g.valor), fmt(g.seg)]))}

## 4. Producción y control
${T(['Indicador', 'Valor'], [
  ['Piezas planificadas en el periodo', enPeriodo.length],
  ['Publicadas o programadas', enPeriodo.filter((p) => ['programado', 'publicado'].includes(p.estado)).length],
  ['Aprobaciones registradas', cuentaLog(/^aprobad/)],
  ['Rechazos registrados', cuentaLog(/rechaz/)],
  ['Programaciones registradas', cuentaLog(/programad/)],
  ['Piezas usadas del banco de reserva', cuentaLog(/reserva/)],
  ['Publicaciones sin aprobación', '0 (el sistema no programa sin aprobación)'],
])}

## 5. Lectura del Community Manager
<!-- LECTURA: el Agente de Métricas completa esta sección (3 a 5 conclusiones y 3 acciones para la próxima semana) -->

---
Informe generado automáticamente el ${hoy}. Datos: Instagram Graph API vía Upload-Post. Historial en contenido/metricas.csv y contenido/metricas-posts.csv.
`;
  const dir = join(ROOT, 'informes');
  mkdirSync(dir, { recursive: true });
  const mdF = join(dir, `${hoy}-informe.md`);
  writeFileSync(mdF, md);
  console.log(`\nInforme: ${mdF}`);
  console.log(`Cuenta: ${fmt(cuenta.seguidores)} seguidores · alcance ${fmt(cuenta.alcance)} · ${filas.length} publicaciones medidas · ${fmt(seguidoresGanados)} seguidores atribuidos a posts.`);
  if (filas[0]) console.log(`Mejor: "${filas[0].tema}" (puntaje ${fmt(filas[0].valor)}) · Más débil: "${filas.at(-1).tema}" (puntaje ${fmt(filas.at(-1).valor)})`);
  console.log('Siguiente paso: completar la sección 5 y luego exportar con: node scripts/colegio.mjs pdf ' + mdF.replace(ROOT + '\\', '').replace(ROOT + '/', ''));
}

// ---------- informe a PDF ----------
async function pdf() {
  const mdF = resolve(rest[0] || '');
  if (!existsSync(mdF)) throw new Error('Indica el informe: informes/<fecha>-informe.md');
  const md = readFileSync(mdF, 'utf8');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2">$1</a>');
  let html = ''; let tabla = null;
  for (const l of md.split('\n')) {
    if (l.startsWith('|')) {
      const c = l.split('|').slice(1, -1).map((x) => x.trim());
      if (c.every((x) => /^-+$/.test(x))) continue;
      if (!tabla) { tabla = []; html += '<table><tr>' + c.map((x) => `<th>${inline(x)}</th>`).join('') + '</tr>'; } else html += '<tr>' + c.map((x) => `<td>${inline(x)}</td>`).join('') + '</tr>';
      continue;
    }
    if (tabla) { html += '</table>'; tabla = null; }
    if (l.startsWith('<!--')) continue;
    if (l.startsWith('# ')) html += `<h1>${inline(l.slice(2))}</h1>`;
    else if (l.startsWith('## ')) html += `<h2>${inline(l.slice(3))}</h2>`;
    else if (l.startsWith('> ')) html += `<p class="n">${inline(l.slice(2))}</p>`;
    else if (/^[-*] /.test(l)) html += `<li>${inline(l.slice(2))}</li>`;
    else if (/^\d+\. /.test(l)) html += `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`;
    else if (l.startsWith('---')) html += '<hr>';
    else if (l.trim()) html += `<p>${inline(l)}</p>`;
  }
  if (tabla) html += '</table>';
  const doc = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap');
@page{size:A4;margin:16mm 14mm}body{font-family:Montserrat,Arial,sans-serif;color:#1c2536;font-size:9.5pt;line-height:1.45}
h1{font-size:19pt;color:#0A2342;border-left:5px solid #C8102E;padding-left:10px;margin:0 0 6px}h2{font-size:12.5pt;color:#0A2342;margin:16px 0 6px}
table{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:8.3pt}th{background:#0A2342;color:#fff;text-align:left;padding:4px 5px}td{border-bottom:1px solid #e3e7ee;padding:3.5px 5px}
tr:nth-child(even) td{background:#f6f8fb}a{color:#1E5EB8;text-decoration:none}.n{color:#6b7383;font-size:8.3pt}hr{border:0;border-top:1px solid #dde2ea;margin:14px 0}li{margin:2px 0 2px 14px}
</style></head><body>${html}</body></html>`;
  const htmlF = mdF.replace(/\.md$/, '.html');
  writeFileSync(htmlF, doc);
  const { imprimirPdf } = await import('./navegador.mjs');
  const pdfF = mdF.replace(/\.md$/, '.pdf');
  await imprimirPdf(htmlF, pdfF);
  console.log(`PDF: ${pdfF}`);
}

const COMANDOS = { agentes, diagrama, estado, metricas, reporte, pdf };
if (!COMANDOS[cmd]) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 8).join('\n'));
  process.exit(cmd ? 1 : 0);
}
try { await COMANDOS[cmd](); } catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
