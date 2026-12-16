// Revisa que la instalación esté lista: Node, dependencias, navegador, .env y conexión con Upload-Post.
// Uso: npm run verificar   (o: node scripts/verificar.mjs)
// No muestra ninguna clave: solo dice si está o no.
import { existsSync, readFileSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let fallas = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const mal = (m, como) => { fallas++; console.log(`  ✗ ${m}\n      → ${como}`); };
const aviso = (m) => console.log(`  · ${m}`);

console.log('\nRevisión de la instalación\n');

const [mayor] = process.versions.node.split('.').map(Number);
mayor >= 20 ? ok(`Node.js ${process.versions.node}`) : mal(`Node.js ${process.versions.node} es muy antiguo`, 'Instala la versión LTS desde https://nodejs.org');

existsSync(join(ROOT, 'node_modules', 'puppeteer-core')) ? ok('Dependencias instaladas') : mal('Faltan las dependencias', 'Corre: npm install');

try {
  const { rutaNavegador } = await import('./navegador.mjs');
  ok(`Navegador: ${rutaNavegador()}`);
} catch (e) { mal('No se encontró Chrome ni Edge', 'Instala Google Chrome o indica NAVEGADOR=<ruta> en .env'); }

const envFile = join(ROOT, '.env');
if (!existsSync(envFile)) {
  copyFileSync(join(ROOT, '.env.example'), envFile);
  aviso('Se creó .env a partir de .env.example: complétalo con las claves.');
}
const env = readFileSync(envFile, 'utf8');
const valor = (k) => process.env[k] || (env.match(new RegExp(`^\\s*${k}\\s*=\\s*(.+?)\\s*$`, 'm')) || [])[1];
valor('UPLOADPOST_API_KEY') ? ok('UPLOADPOST_API_KEY definida') : mal('Falta UPLOADPOST_API_KEY en .env', 'Cópiala desde el panel de Upload-Post (API Keys)');
valor('RESPALDO_DIR') ? ok(`Respaldo en la nube: ${valor('RESPALDO_DIR')}`) : aviso('RESPALDO_DIR vacío: define una carpeta de OneDrive o Google Drive del Zonal para respaldar la auditoría y los planes.');
valor('APROBADOR') ? ok('APROBADOR definido') : aviso('APROBADOR vacío: cada aprobación deberá indicar --por "Nombre".');

if (valor('UPLOADPOST_API_KEY')) {
  try {
    const out = execFileSync(process.execPath, [join(ROOT, 'scripts', 'uploadpost.mjs'), 'cuenta'], { encoding: 'utf8', timeout: 60000 });
    const redes = (out.match(/^\s+\S+.*conectad[oa].*$/gim) || []).length;
    ok('Conexión con Upload-Post');
    console.log(out.split('\n').filter((l) => l.trim()).map((l) => `      ${l}`).join('\n'));
    if (!redes && !/instagram/i.test(out)) aviso('No se ve ninguna red conectada: conéctalas en el panel de Upload-Post.');
  } catch (e) { mal('Upload-Post no respondió', 'Revisa la clave o tu conexión a internet'); }
}

for (const f of ['marca/hechos-verificados.md', 'marca/logos/CdI_signo_color_transparente.svg', 'CLAUDE.md']) {
  existsSync(join(ROOT, f)) ? ok(f) : mal(`Falta ${f}`, 'Vuelve a descargar el repositorio');
}

console.log(fallas ? `\n${fallas} problema(s) por resolver.\n` : '\nTodo listo. Abre la carpeta con Claude Code y escribe: "planifica la semana".\n');
process.exit(fallas ? 1 : 0);
