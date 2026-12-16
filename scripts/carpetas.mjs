// Carpetas de aprobación, en la raíz del proyecto:
//   para-aprobar/<id> - <tema>/   posts en borrador: imágenes + texto.txt
//   aprobados/<id> - <tema>/      posts aprobados: de aquí se programan (y quedan como registro)
// La carpeta manda: si el usuario mueve a mano una carpeta de para-aprobar/ a aprobados/,
// el post queda aprobado en el próximo sync. Si la devuelve, vuelve a borrador (si no estaba programado).
//
// Uso:
//   node scripts/carpetas.mjs sync                          -> sincroniza todos los planes con las carpetas
//   node scripts/carpetas.mjs aprobar <id> [<id>...] [--por "Nombre"]   -> aprueba posts (o "todos" / una fecha AAAA-MM-DD)
//   node scripts/carpetas.mjs rechazar <id> [<id>...] [--por "Nombre"]  -> los devuelve a para-aprobar
// Cada aprobación o rechazo queda en aprobaciones.log (fecha, acción, post, quién y cómo).
// Si no se indica --por, se usa APROBADOR de .env.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, copyFileSync, appendFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DIR_PENDIENTE = join(ROOT, 'para-aprobar');
export const DIR_APROBADO = join(ROOT, 'aprobados');
export const LOG = join(ROOT, 'aprobaciones.log');

function aprobador() {
  if (process.env.APROBADOR) return process.env.APROBADOR;
  const env = join(ROOT, '.env');
  const m = existsSync(env) && readFileSync(env, 'utf8').match(/^\s*APROBADOR\s*=\s*(.+?)\s*$/m);
  return m ? m[1] : 'sin nombre';
}

// Registro de auditoría: una línea por decisión, separada por tabulaciones.
export function registrar(accion, p, { por = aprobador(), via = 'chat' } = {}) {
  if (!existsSync(LOG)) appendFileSync(LOG, 'fecha_hora\taccion\tpost\ttema\tquien\tvia\n', 'utf8');
  const ts = new Date().toLocaleString('sv-SE', { timeZone: 'America/Santiago' });
  appendFileSync(LOG, [ts, accion, p.id, (p.tema || '').replace(/\t/g, ' '), por, via].join('\t') + '\n', 'utf8');
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const safe = (s = '') => s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
const folderName = (p) => `${p.id} - ${p.fecha ? '' : 'RESERVA '}${safe(p.tema || p.pilar || p.formato)}`;

function planFiles() {
  const base = join(ROOT, 'contenido');
  if (!existsSync(base)) return [];
  return readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => join(base, d.name, 'plan.json'))
    .filter(existsSync);
}

// id -> carpeta existente (en cualquiera de las dos raíces)
function findFolders(root) {
  const map = new Map();
  if (!existsSync(root)) return map;
  for (const d of readdirSync(root, { withFileTypes: true })) {
    if (d.isDirectory()) map.set(d.name.split(' - ')[0], join(root, d.name));
  }
  return map;
}

function textoPost(p) {
  const d = new Date(`${p.fecha}T12:00:00`);
  const lines = [
    `ID: ${p.id}`,
    p.fecha ? `Cuándo: ${DIAS[d.getDay()]} ${p.fecha} a las ${p.hora} (hora de Chile)` : 'Cuándo: BANCO DE RESERVA (sin fecha: se usa si falta material o aprobación)',
    `Formato: ${p.formato} · Pilar: ${p.pilar}`,
    `Estado: ${p.estado}${p.socialyncId ? ` (Socialync id ${p.socialyncId})` : ''}`,
  ];
  if (p.formato === 'historia') {
    lines.push('', '>> HISTORIA: se sube a mano desde la app de Instagram.', p.caption);
  } else {
    lines.push('', '--- CAPTION ---', p.caption, '', (p.hashtags || []).join(' '));
    if (p.primerComentario) lines.push('', '--- PRIMER COMENTARIO ---', p.primerComentario);
  }
  if (p.pendiente_confirmar) lines.push('', '⚠ Tiene datos pendientes de confirmar.');
  return lines.join('\n') + '\n';
}

function writeFolder(root, p, weekDir) {
  const dir = join(root, folderName(p));
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  (p.imagenes || []).forEach((rel, i) => {
    const src = join(weekDir, rel);
    if (existsSync(src)) copyFileSync(src, join(dir, `${String(i + 1).padStart(2, '0')}.jpg`));
  });
  writeFileSync(join(dir, 'texto.txt'), textoPost(p), 'utf8');
}

export function syncAll({ quiet = false, detect = true } = {}) {
  mkdirSync(DIR_PENDIENTE, { recursive: true });
  mkdirSync(DIR_APROBADO, { recursive: true });
  const enPend = findFolders(DIR_PENDIENTE);
  const enAprob = findFolders(DIR_APROBADO);
  let pend = 0, aprob = 0, cambios = [];
  for (const planPath of planFiles()) {
    const weekDir = dirname(planPath);
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    for (const p of plan.posts) {
      if (['cancelado', 'publicado', 'pospuesto'].includes(p.estado) || p.usadoEn) continue;
      // 1) Movimientos manuales del usuario
      if (detect && p.estado === 'borrador' && enAprob.has(p.id) && !enPend.has(p.id)) { p.estado = 'aprobado'; cambios.push(`${p.id} aprobado (movido a mano)`); registrar('aprobado', p, { via: 'carpeta movida a mano' }); }
      if (detect && p.estado === 'aprobado' && !p.socialyncId && enPend.has(p.id) && !enAprob.has(p.id)) { p.estado = 'borrador'; cambios.push(`${p.id} devuelto a borrador (movido a mano)`); registrar('rechazado', p, { via: 'carpeta movida a mano' }); }
      // 2) Reconstruir la carpeta en su lugar correcto
      const target = p.estado === 'borrador' ? DIR_PENDIENTE : DIR_APROBADO;
      for (const m of [enPend, enAprob]) if (m.has(p.id)) rmSync(m.get(p.id), { recursive: true, force: true });
      writeFolder(target, p, weekDir);
      p.estado === 'borrador' ? pend++ : aprob++;
    }
    writeFileSync(planPath, JSON.stringify(plan, null, 2));
  }
  if (!quiet) {
    cambios.forEach((c) => console.log('  ' + c));
    console.log(`para-aprobar/: ${pend} · aprobados/: ${aprob}`);
  }
  return { pend, aprob, cambios };
}

function setEstado(ids, estado, por) {
  let n = 0;
  for (const planPath of planFiles()) {
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    for (const p of plan.posts) {
      const match = ids.includes('todos') || ids.includes(p.id) || ids.some((x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && p.fecha === x);
      if (!match) continue;
      if (estado === 'aprobado' && p.estado === 'borrador') { p.estado = 'aprobado'; n++; registrar('aprobado', p, { por }); }
      if (estado === 'borrador' && p.estado === 'aprobado' && !p.socialyncId) { p.estado = 'borrador'; n++; registrar('rechazado', p, { por }); }
    }
    writeFileSync(planPath, JSON.stringify(plan, null, 2));
  }
  return n;
}

if (process.argv[1] && basename(process.argv[1]) === 'carpetas.mjs') {
  const argv = process.argv.slice(2);
  const iPor = argv.indexOf('--por');
  const por = iPor >= 0 ? argv.splice(iPor, 2)[1] : undefined;
  const [cmd, ...ids] = argv;
  if (cmd === 'sync') syncAll();
  else if (cmd === 'aprobar' || cmd === 'rechazar') {
    if (!ids.length) { console.error('Indica ids, una fecha AAAA-MM-DD o "todos".'); process.exit(1); }
    syncAll({ quiet: true }); // primero respeta movimientos manuales
    const n = setEstado(ids, cmd === 'aprobar' ? 'aprobado' : 'borrador', por);
    console.log(`${n} post(s) ${cmd === 'aprobar' ? 'aprobados' : 'devueltos a para-aprobar'}.`);
    syncAll({ detect: false }); // el estado recién fijado manda; solo mueve carpetas
  } else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 13).join('\n'));
}
