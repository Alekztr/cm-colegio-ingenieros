// Respaldo de los datos que NO están en GitHub hacia una carpeta sincronizada con la nube
// (OneDrive o Google Drive institucional del Consejo Zonal). Así, si el computador falla,
// no se pierden el registro de auditoría, los planes, el banco de reserva ni las métricas.
//
// Configuración en .env:   RESPALDO_DIR=C:/Users/<usuario>/OneDrive - Colegio de Ingenieros/Respaldo CM
// Uso:                     npm run respaldo   (o: node scripts/respaldo.mjs [--estado])
// También se ejecuta solo después de aprobar, rechazar y programar (si RESPALDO_DIR está definido).
//
// Estructura del respaldo:  <RESPALDO_DIR>/ultimo/      copia siempre al día
//                           <RESPALDO_DIR>/AAAA-MM-DD/  una copia por día (se guardan las últimas 30)
// Nunca copia .env ni claves.
import { existsSync, readFileSync, mkdirSync, readdirSync, statSync, copyFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const QUE = ['aprobaciones.log', 'contenido', 'marca/fotos', 'marca/hechos-verificados.md', 'marca/temas-restringidos.md', 'informes'];
const EXCLUIR = /(^|[\\/])(html|hojas|node_modules|\.cache)([\\/]|$)|\.env$|grilla\.(png|html)$/;
const DIAS_GUARDADOS = 30;

function destino() {
  if (process.env.RESPALDO_DIR) return process.env.RESPALDO_DIR;
  const f = join(ROOT, '.env');
  const m = existsSync(f) && readFileSync(f, 'utf8').match(/^\s*RESPALDO_DIR\s*=\s*(.+?)\s*$/m);
  return m ? m[1] : null;
}

function* archivos(p) {
  if (!existsSync(p)) return;
  if (statSync(p).isFile()) { yield p; return; }
  for (const n of readdirSync(p)) {
    const h = join(p, n);
    if (EXCLUIR.test(relative(ROOT, h))) continue;
    yield* archivos(h);
  }
}

function copiar(dst) {
  let n = 0, bytes = 0;
  for (const base of QUE) {
    for (const f of archivos(join(ROOT, base))) {
      const d = join(dst, relative(ROOT, f));
      mkdirSync(dirname(d), { recursive: true });
      const s = statSync(f);
      if (existsSync(d) && statSync(d).size === s.size && statSync(d).mtimeMs >= s.mtimeMs) continue;
      copyFileSync(f, d);
      n++; bytes += s.size;
    }
  }
  return { n, bytes };
}

export function respaldar({ quiet = false } = {}) {
  const dir = destino();
  if (!dir) { if (!quiet) console.log('Respaldo no configurado: define RESPALDO_DIR en .env (una carpeta de OneDrive o Google Drive del Zonal).'); return null; }
  try {
    mkdirSync(dir, { recursive: true });
    const hoy = new Date().toLocaleString('sv-SE', { timeZone: 'America/Santiago' }).slice(0, 10);
    const r = copiar(join(dir, 'ultimo'));
    copiar(join(dir, hoy));
    writeFileSync(join(dir, 'ultimo', 'RESPALDO.txt'), `Último respaldo: ${new Date().toLocaleString('es-CL', { timeZone: 'America/Santiago' })}\nOrigen: ${ROOT}\n`);
    const fechas = readdirSync(dir).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
    for (const viejo of fechas.slice(0, Math.max(0, fechas.length - DIAS_GUARDADOS))) rmSync(join(dir, viejo), { recursive: true, force: true });
    if (!quiet) console.log(`Respaldo listo en ${dir} (${r.n} archivo(s) actualizados, ${(r.bytes / 1048576).toFixed(1)} MB).`);
    return r;
  } catch (e) {
    console.warn(`⚠ No se pudo respaldar en ${dir}: ${e.message}`);
    return null;
  }
}

if (process.argv[1] && basename(process.argv[1]) === 'respaldo.mjs') {
  if (process.argv.includes('--estado')) {
    const dir = destino();
    const f = dir && join(dir, 'ultimo', 'RESPALDO.txt');
    console.log(!dir ? 'Respaldo no configurado (RESPALDO_DIR en .env).' : existsSync(f) ? readFileSync(f, 'utf8').split('\n')[0] : `Configurado en ${dir}, aún sin respaldos.`);
  } else respaldar();
}
