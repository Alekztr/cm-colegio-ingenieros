// Vista del perfil de Instagram en un celular: muestra cómo queda la grilla del feed con lo
// publicado, lo programado y lo que está por aprobar. La usa el Agente de Estética del Feed.
//
// Uso:
//   node scripts/grilla.mjs                    -> todos los planes de contenido/
//   node scripts/grilla.mjs --filas 6          -> cuántas filas de 3 mostrar (por defecto 6)
//   node scripts/grilla.mjs --solo-aprobados   -> deja fuera los borradores
//
// Salida: contenido/grilla.png (captura tamaño celular) + contenido/grilla.html
// y en consola, la secuencia de colores de fondo fila por fila, para revisar el ritmo.
//
// Desde 2025, Instagram muestra la grilla en miniaturas verticales 3:4. Nuestras piezas son 4:5,
// así que en la grilla se recorta ~3% por cada lado: nada importante debe ir pegado a los bordes.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { abrirNavegador } from './navegador.mjs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const filas = args.includes('--filas') ? Number(args[args.indexOf('--filas') + 1]) : 6;
const soloAprobados = args.includes('--solo-aprobados');

// Fondo dominante de cada plantilla cuando el slide no fija "tema" (ver templates.mjs).
const FONDO = {
  portada: 'marino', mito: 'marino', dato: 'crema', lista: 'marino', cifra: 'rojo', evento: 'eventos',
  cita: 'marino', pregunta: 'marino', cierre: 'rojo', foto: 'foto', versus: 'marino', pasos: 'marino',
  check: 'marino', split: 'marino', grilla: 'marino', sticker: 'crema',
};
const COLOR = {
  marino: '#0A2342', azul: '#123A66', eventos: '#1E5EB8', degradado: '#123A66', rojo: '#C8102E',
  crema: '#FBEFD9', blanco: '#FFFFFF', celeste: '#9CC3EA', foto: '#777777',
};

const base = join(ROOT, 'contenido');
const posts = [];
for (const d of readdirSync(base, { withFileTypes: true })) {
  if (!d.isDirectory() || d.name.startsWith('_')) continue;
  const planPath = join(base, d.name, 'plan.json');
  if (!existsSync(planPath)) continue;
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  for (const p of plan.posts) {
    if (p.formato === 'historia' || p.estado === 'cancelado' || !p.imagenes?.length) continue;
    if (soloAprobados && p.estado === 'borrador') continue;
    const s = p.slides[0];
    const fondo = s.tema || FONDO[s.plantilla] || 'marino';
    posts.push({ ...p, img: join(base, d.name, p.imagenes[0]), fondo, plantilla: s.plantilla });
  }
}
// En Instagram lo más nuevo va arriba a la izquierda.
posts.sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
const visibles = posts.slice(0, filas * 3);
if (!visibles.length) { console.error('No hay posts de feed con imágenes. Renderiza primero.'); process.exit(1); }

const ahora = new Date().toLocaleString('sv-SE', { timeZone: 'America/Santiago' }).slice(0, 16);
const marca = (p) => (p.estado === 'borrador' ? 'BORRADOR' : `${p.fecha} ${p.hora}` > ahora ? 'PRÓXIMO' : '');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const celdas = visibles.map((p) => `<div class="c"><img src="${pathToFileURL(p.img).href}">
  ${p.formato === 'carrusel' ? '<i class="car">❐</i>' : ''}${marca(p) ? `<b class="m ${marca(p)}">${marca(p)}</b>` : ''}</div>`).join('');

const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:430px;background:#fff;font-family:system-ui,-apple-system,sans-serif;color:#111}
.top{padding:14px 16px 6px;font-weight:700;font-size:20px}
.hd{display:flex;align-items:center;gap:18px;padding:8px 16px}
.av{width:86px;height:86px;border-radius:50%;background:#0A2342;display:grid;place-items:center;color:#fff;font:800 13px Montserrat,sans-serif;text-align:center;border:3px solid #fff;box-shadow:0 0 0 2px #C8102E}
.st{display:flex;gap:22px;text-align:center;font-size:13px}.st b{display:block;font-size:17px}
.bio{padding:6px 16px 10px;font-size:13px;line-height:1.35}.bio b{font-size:14px}
.btn{margin:0 16px 12px;display:flex;gap:6px}.btn span{flex:1;background:#efefef;border-radius:8px;padding:7px;text-align:center;font-weight:600;font-size:13px}
.tabs{display:flex;border-top:1px solid #dbdbdb}.tabs span{flex:1;text-align:center;padding:9px;font-size:16px}.tabs span:first-child{border-bottom:1.5px solid #111}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.c{position:relative;aspect-ratio:3/4;overflow:hidden;background:#eee}.c img{width:100%;height:100%;object-fit:cover;display:block}
.car{position:absolute;top:5px;right:6px;color:#fff;font-style:normal;font-size:15px;text-shadow:0 0 3px #000}
.m{position:absolute;left:4px;bottom:4px;font-size:9px;padding:2px 5px;border-radius:4px;color:#fff;background:#1E5EB8}.m.BORRADOR{background:#C8102E}
</style></head><body>
<div class="top">colegioingenieros_cqbo</div>
<div class="hd"><div class="av">CI<br>CQBO</div><div class="st"><div><b>${posts.length}</b>publicaciones</div><div><b>—</b>seguidores</div><div><b>—</b>seguidos</div></div></div>
<div class="bio"><b>Colegio de Ingenieros · Zonal Coquimbo</b><br>Ingeniería que construye país<br>ingenieros.cl</div>
<div class="btn"><span>Seguir</span><span>Mensaje</span></div>
<div class="tabs"><span>▦</span><span>▶</span><span>☺</span></div>
<div class="g">${celdas}</div></body></html>`;

const htmlFile = join(base, 'grilla.html');
const pngFile = join(base, 'grilla.png');
writeFileSync(htmlFile, html);

const alto = 330 + Math.ceil(visibles.length / 3) * 193;
const nav = await abrirNavegador();
await nav.page.setViewport({ width: 430, height: alto, deviceScaleFactor: 2 });
await nav.page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'networkidle0', timeout: 60000 });
await nav.page.screenshot({ path: pngFile, type: 'png', clip: { x: 0, y: 0, width: 430, height: alto } });
await nav.cerrar();

console.log(`Grilla: ${pngFile}  (${visibles.length} de ${posts.length} posts)\n`);
console.log('Fondos por fila (izq → der), de lo más nuevo a lo más antiguo:');
for (let i = 0; i < visibles.length; i += 3) {
  const fila = visibles.slice(i, i + 3);
  console.log(`  Fila ${i / 3 + 1}: ${fila.map((p) => `${p.fondo}/${p.plantilla}${marca(p) ? ` [${marca(p)}]` : ''}`).join(' | ')}`);
}
const cuenta = Object.entries(visibles.reduce((a, p) => ((a[p.fondo] = (a[p.fondo] || 0) + 1), a), {}))
  .sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((v / visibles.length) * 100)}%`).join(' · ');
console.log(`\nProporción de fondos: ${cuenta}`);
