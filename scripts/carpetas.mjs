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
//
// Niveles de revisión (scripts/sensibles.mjs + marca/temas-restringidos.md):
//   rápida    -> se puede aprobar en lote ("todos" o una fecha)
//   doble     -> requiere dos aprobaciones de personas distintas y nombrando el post por su id
//   bloqueado -> tema restringido: no se aprueba hasta reescribirlo
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, copyFileSync, appendFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clasificar, ETIQUETA } from './sensibles.mjs';
import { respaldar } from './respaldo.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DIR_PENDIENTE = join(ROOT, 'para-aprobar');
export const DIR_APROBADO = join(ROOT, 'aprobados');
export const LOG = join(ROOT, 'aprobaciones.log');

export function aprobador() {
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
  const c = clasificar(p);
  lines.push(`Revisión: ${ETIQUETA[c.nivel]}${c.motivos.length ? ` · ${c.motivos.join('; ')}` : ''}`);
  if (p.aprobaciones?.length) lines.push(`Aprobaciones: ${p.aprobaciones.map((a) => `${a.por} (${a.fecha})`).join(' · ')}`);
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
      if (detect && p.estado === 'borrador' && enAprob.has(p.id) && !enPend.has(p.id)) {
        const r = aprobarUno(p, aprobador(), { via: 'carpeta movida a mano', lote: false });
        cambios.push(`${p.id} ${r.msg} (movido a mano)`);
      }
      if (detect && p.estado === 'aprobado' && !p.socialyncId && !p.uploadPostJob && enPend.has(p.id) && !enAprob.has(p.id)) { p.estado = 'borrador'; delete p.aprobaciones; cambios.push(`${p.id} devuelto a borrador (movido a mano)`); registrar('rechazado', p, { via: 'carpeta movida a mano' }); }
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

// Aprueba un post respetando su nivel de revisión. Devuelve { ok, msg }.
function aprobarUno(p, por, { via = 'chat', lote = false } = {}) {
  const { nivel, motivos } = clasificar(p);
  if (nivel === 'bloqueado') { registrar('bloqueado (tema restringido)', p, { por, via }); return { ok: false, tipo: 'bloqueado', msg: `bloqueado: ${motivos.join('; ')}` }; }
  if (nivel === 'doble') {
    if (lote) return { ok: false, tipo: 'saltado', msg: 'requiere doble revisión: apruébalo por su id' };
    if (!por || por === 'sin nombre') return { ok: false, tipo: 'sin-nombre', msg: 'requiere doble revisión: indica quién aprueba con --por "Nombre"' };
    p.aprobaciones ||= [];
    if (p.aprobaciones.some((x) => x.por.toLowerCase() === por.toLowerCase())) return { ok: false, tipo: 'repetido', msg: `${por} ya lo aprobó; falta una segunda persona` };
    p.aprobaciones.push({ por, fecha: new Date().toLocaleString('sv-SE', { timeZone: 'America/Santiago' }) });
    if (p.aprobaciones.length < 2) { registrar('aprobado (doble revisión 1/2)', p, { por, via }); return { ok: false, tipo: 'parcial', msg: `aprobación 1 de 2 (${por}); falta una segunda persona` }; }
    p.estado = 'aprobado';
    registrar('aprobado (doble revisión 2/2)', p, { por, via });
    return { ok: true, msg: `aprobado con doble revisión (${p.aprobaciones.map((x) => x.por).join(' y ')})` };
  }
  p.estado = 'aprobado';
  registrar('aprobado', p, { por, via });
  return { ok: true, msg: 'aprobado' };
}

function setEstado(ids, estado, por) {
  let n = 0;
  const avisos = [];
  for (const planPath of planFiles()) {
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    for (const p of plan.posts) {
      const porId = ids.includes(p.id);
      const match = porId || ids.includes('todos') || ids.some((x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && p.fecha === x);
      if (!match) continue;
      if (estado === 'aprobado' && p.estado === 'borrador') {
        const r = aprobarUno(p, por || aprobador(), { lote: !porId });
        if (r.ok) n++; else avisos.push(`  · ${p.id} (${p.tema || ''}): ${r.msg}`);
      }
      if (estado === 'borrador' && p.estado === 'aprobado' && !p.socialyncId && !p.uploadPostJob) { p.estado = 'borrador'; delete p.aprobaciones; n++; registrar('rechazado', p, { por }); }
    }
    writeFileSync(planPath, JSON.stringify(plan, null, 2));
  }
  return { n, avisos };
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
    const { n, avisos } = setEstado(ids, cmd === 'aprobar' ? 'aprobado' : 'borrador', por);
    console.log(`${n} post(s) ${cmd === 'aprobar' ? 'aprobados' : 'devueltos a para-aprobar'}.`);
    if (avisos.length) console.log(`Quedan en para-aprobar:\n${avisos.join('\n')}`);
    syncAll({ detect: false }); // el estado recién fijado manda; solo mueve carpetas
    respaldar({ quiet: true });
  } else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 18).join('\n'));
}
