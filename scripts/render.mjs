// Renderiza las piezas gráficas de un plan semanal.
// Uso: node scripts/render.mjs contenido/2026-W50/plan.json [--id <postId>]
// Salida: contenido/<semana>/img/<postId>-<n>.jpg  +  contenido/<semana>/preview.html​‌​​​​​‌​‌‌​‌‌​​​‌‌​​‌​‌​‌‌‌‌​​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌​​‌​​​‌‌​​‌​‌​‌‌‌​​‌​​​‌​​​​​​‌​​‌​​​​‌‌​​​​‌​‌‌​‌‌‌​​‌‌‌​​‌‌​​‌​​​​​​‌​‌​​‌​​‌‌​‌‌‌‌​‌‌​‌​‌​​‌‌​​​​‌​‌‌‌​​‌‌​​‌​​​​​​‌​‌​‌​​​‌‌‌​​‌​​‌‌​‌‌‌‌​‌‌‌​​‌‌​‌‌‌​‌​​​‌‌​​‌​‌​‌‌​‌‌​​
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSlide } from './templates.mjs';
import { abrirNavegador } from './navegador.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const planPath = resolve(args[0] || '');
if (!args[0] || !existsSync(planPath)) {
  console.error('Uso: node scripts/render.mjs contenido/<semana>/plan.json [--id <postId>]');
  process.exit(1);
}
const onlyId = args.includes('--id') ? args[args.indexOf('--id') + 1] : null;

const weekDir = dirname(planPath);
const htmlDir = join(weekDir, 'html');
const imgDir = join(weekDir, 'img');
mkdirSync(htmlDir, { recursive: true });
mkdirSync(imgDir, { recursive: true });

const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const nav = await abrirNavegador();

let count = 0;
for (const post of plan.posts) {
  if (onlyId && post.id !== onlyId) continue;
  post.imagenes = [];
  for (const [i, slide] of post.slides.entries()) {
    const { w, h, html } = renderSlide(slide, post.formato);
    const base = `${post.id}-${i + 1}`;
    const htmlFile = join(htmlDir, `${base}.html`);
    writeFileSync(htmlFile, html);
    await nav.capturar(htmlFile, join(imgDir, `${base}.jpg`), w, h);
    post.imagenes.push(`img/${base}.jpg`);
    count++;
  }
  console.log(`✓ ${post.id} (${post.formato}, ${post.slides.length} slide/s)`);
}
await nav.cerrar();
writeFileSync(planPath, JSON.stringify(plan, null, 2));

// ---- Vista previa para aprobación ----
const escH = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const cards = plan.posts.map((p) => {
  const d = new Date(`${p.fecha}T12:00:00`);
  const imgs = (p.imagenes || []).map((src) => `<img src="${src}" loading="lazy">`).join('');
  return `<article class="${p.formato}">
    <header><b>${DIAS[d.getDay()]} ${p.fecha} · ${p.hora}</b>
      <span class="tag">${escH(p.pilar)}</span><span class="tag f">${escH(p.formato)}</span>
      <span class="st ${p.estado}">${escH(p.estado)}</span></header>
    <div class="imgs">${imgs}</div>
    <pre>${escH(p.caption)}\n\n${escH((p.hashtags || []).join(' '))}</pre>
    <footer>id: ${escH(p.id)}</footer></article>`;
}).join('');
writeFileSync(join(weekDir, 'preview.html'), `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<title>Plan ${escH(plan.semana)} – @colegioingenieros_cqbo</title><style>
body{font-family:system-ui,sans-serif;background:#f2f2f4;margin:0;padding:32px;color:#1a1a1a}
h1{margin:0 0 4px}p.m{color:#666;margin:0 0 24px}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:22px}
article{background:#fff;border-radius:14px;padding:16px;box-shadow:0 1px 4px rgba(0,0,0,.08)}
header{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px;margin-bottom:10px}
.tag{background:#e8eef7;color:#0C2A44;border-radius:20px;padding:2px 10px;font-size:12px}.tag.f{background:#fde8eb;color:#9E0C24}
.st{margin-left:auto;font-size:12px;font-weight:700;text-transform:uppercase}.st.aprobado{color:#2F8F5B}.st.programado{color:#1E5EB8}
.imgs{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory}.imgs img{width:100%;flex:none;border-radius:6px;scroll-snap-align:start}
.historia .imgs img{width:60%}
pre{white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.45;background:#fafafa;padding:10px;border-radius:8px;max-height:260px;overflow:auto}
footer{font-size:11px;color:#999}</style></head><body>
<h1>Plan ${escH(plan.semana)} · @colegioingenieros_cqbo</h1>
<p class="m">${plan.posts.length} piezas · estado del plan: <b>${escH(plan.estado)}</b></p>
<main>${cards}</main></body></html>`);
console.log(`\n${count} imágenes renderizadas. Vista previa: ${join(weekDir, 'preview.html')}`);
