// Control de calidad automático de un plan, hecho por código (sin gastar tokens).
// Revisa lo que antes se revisaba mirando imagen por imagen, y deja para los agentes solo lo dudoso.
//
// Uso: node scripts/revisar.mjs contenido/<semana>/plan.json [--id <postId>] [--sin-visual]
//
// 1. Visual (Chrome o Edge, vía puppeteer-core): textos que se salen del lienzo, que tocan el logo o la firma,
//    que quedan pegados a los bordes (la grilla de Instagram recorta ~3% por lado) o que
//    invaden la zona de stickers de las historias (1250–1700 px).
// 2. Textos: largo del caption, hashtags (8–15, al menos 3 locales, sin repetir el set del post anterior),
//    emojis (máx. 3), signos ¿? ¡!, llamado a la acción, texto alternativo y versión por red.
// 3b. Temas: bloquea los restringidos y marca los que requieren doble revisión (marca/temas-restringidos.md).
// 3. Datos: toda cifra relevante (≥ 11, %, $) debe aparecer en marca/hechos-verificados.md.
// 4. Hojas de contacto: contenido/<semana>/hojas/hoja-<n>.png con todas las piezas en miniatura,
//    para que un agente revise la semana mirando 2 o 3 imágenes en vez de 60.
//
// Salida: solo los problemas, una línea cada uno. Código de salida 1 si hay errores.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { abrirNavegador } from './navegador.mjs';
import { clasificar } from './sensibles.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const planPath = resolve(args[0] || '');
if (!args[0] || !existsSync(planPath)) { console.error('Uso: node scripts/revisar.mjs contenido/<semana>/plan.json [--id <postId>]'); process.exit(1); }
const onlyId = args.includes('--id') ? args[args.indexOf('--id') + 1] : null;
const sinVisual = args.includes('--sin-visual');
const weekDir = dirname(planPath);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const posts = plan.posts.filter((p) => (!onlyId || p.id === onlyId) && p.estado !== 'cancelado');

const errores = [];
const avisos = [];
const E = (id, m) => errores.push(`✗ ${id}: ${m}`);
const A = (id, m) => avisos.push(`· ${id}: ${m}`);

// ---------- 1. Visual ----------
let nav = null;
if (!sinVisual) { try { nav = await abrirNavegador(); } catch { nav = null; } }
const browser = !!nav;

// Se inyecta en cada slide: mide cada elemento con texto y escribe el resultado en <pre id="qa">.
const SONDA = `<script>
addEventListener('load', () => setTimeout(() => {
  const W = document.documentElement.offsetWidth, H = document.documentElement.offsetHeight, out = [];
  const box = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
  const logo = box('.logo'), foot = box('.footer');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el || seen.has(el) || el.closest('.logo,.footer,.qmark,script,style,[data-deco]')) continue;
    if (parseFloat(getComputedStyle(el).fontSize) > 300) continue; // glifos decorativos gigantes
    seen.add(el);
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const txt = t.textContent.trim().slice(0, 40);
    if (r.right > W + 1 || r.bottom > H + 1 || r.left < -1 || r.top < -1) out.push('se sale del lienzo: "' + txt + '"');
    else if (r.left < W * 0.035 || r.right > W * 0.965) out.push('pegado al borde (se recorta en la grilla): "' + txt + '"');
    if (foot && r.bottom > foot.top - 6 && r.top < foot.bottom) out.push('toca la firma inferior: "' + txt + '"');
    if (logo && r.top < logo.bottom + 4 && r.bottom > logo.top && r.left < logo.right) out.push('toca el logo: "' + txt + '"');
    if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') out.push('texto cortado: "' + txt + '"');
    if (H === 1920 && r.bottom > 1250 && r.top < 1700) out.push('invade la zona de stickers (1250–1700 px): "' + txt + '"');
  }
  const pre = document.createElement('pre'); pre.id = 'qa'; pre.textContent = JSON.stringify([...new Set(out)]);
  document.body.appendChild(pre);
}, 300));
</script>`;

async function sondear(htmlFile) {
  const alto = readFileSync(htmlFile, 'utf8').includes('height:1920px') ? 1920 : 1350;
  const qaFile = htmlFile.replace(/\.html$/, '.qa.html');
  writeFileSync(qaFile, readFileSync(htmlFile, 'utf8').replace('</body>', `${SONDA}</body>`));
  try {
    await nav.page.setViewport({ width: 1080, height: alto, deviceScaleFactor: 1 });
    await nav.page.goto(pathToFileURL(qaFile).href, { waitUntil: 'networkidle0', timeout: 60000 });
    const h = await nav.page.waitForSelector('#qa', { timeout: 15000 }).catch(() => null);
    return h ? JSON.parse(await h.evaluate((e) => e.textContent)) : ['no se pudo medir'];
  } finally { rmSync(qaFile, { force: true }); }
}

if (!sinVisual) {
  if (!browser) avisos.push('· No se encontró Chrome ni Edge: se omite la revisión visual.');
  else for (const p of posts) {
    for (const i of (p.slides || []).keys()) {
      const f = join(weekDir, 'html', `${p.id}-${i + 1}.html`);
      if (!existsSync(f)) { E(p.id, `falta el slide ${i + 1} renderizado (corre render.mjs)`); continue; }
      for (const prob of await sondear(f)) (prob.startsWith('pegado') ? A : E)(`${p.id} slide ${i + 1}`, prob);
    }
  }
}

// ---------- 2. Textos ----------
const LOCALES = ['#coquimbo', '#laserena', '#regióndecoquimbo', '#regiondecoquimbo', '#ovalle', '#illapel', '#vicuña', '#elquivalley', '#nortechico', '#ingenieríacoquimbo', '#ingenieriacoquimbo'];
const CTA = /(guarda|comparte|comenta|etiqueta|síguenos|sigue|colégiate|colegiarte|hazte socio|ingenieros\.cl|link|responde|vota|cuéntanos|escríbenos)/i;
const emojis = (s = '') => (s.match(/\p{Extended_Pictographic}/gu) || []).length;
const pares = (s, a, b) => (s.split(a).length - 1) === (s.split(b).length - 1);
let setAnterior = '';
for (const p of [...posts].sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))) {
  if (p.formato === 'historia') continue;
  const cap = p.caption || '';
  const tags = (p.hashtags || []).map((h) => h.toLowerCase());
  if (!cap.trim()) E(p.id, 'sin caption');
  if (cap.length + tags.join(' ').length + 2 > 2200) E(p.id, 'caption + hashtags superan 2.200 caracteres');
  if (tags.length < 8 || tags.length > 15) A(p.id, `${tags.length} hashtags (lo recomendado es 8–15)`);
  if (tags.length > 30) E(p.id, 'más de 30 hashtags');
  if (tags.filter((t) => LOCALES.includes(t)).length < 3) A(p.id, 'menos de 3 hashtags locales');
  if (new Set(tags).size !== tags.length) A(p.id, 'hashtags repetidos');
  const set = [...tags].sort().join(' ');
  if (set && set === setAnterior) A(p.id, 'mismo set de hashtags que el post anterior');
  setAnterior = set;
  if (emojis(cap) > 3) A(p.id, `${emojis(cap)} emojis en el caption (máx. 3)`);
  if (!pares(cap, '¿', '?')) A(p.id, 'revisar signos ¿ ?');
  if (!pares(cap, '¡', '!')) A(p.id, 'revisar signos ¡ !');
  if (!CTA.test(cap)) A(p.id, 'no se detecta llamado a la acción');
  if (!p.alt) A(p.id, 'falta texto alternativo (alt)');
  for (const red of (p.redes || []).filter((r) => r !== 'instagram')) if (!p.versiones?.[red]) A(p.id, `falta la versión para ${red}`);
  if (p.pendiente_confirmar) E(p.id, 'tiene datos pendientes de confirmar');
}

// ---------- 3. Datos contra hechos-verificados ----------
const hechos = readFileSync(join(ROOT, 'marca', 'hechos-verificados.md'), 'utf8').replace(/\./g, '');
const textos = (p) => [p.caption, p.primerComentario, ...(p.slides || []).map((s) => JSON.stringify(s.datos || {}))].join(' ');
for (const p of posts) {
  const cifras = new Set((textos(p).match(/\$?\d[\d.]*(,\d+)?\s?%?/g) || []).map((c) => c.trim()));
  for (const c of cifras) {
    const n = Number(c.replace(/[$%.\s]/g, '').replace(',', '.'));
    const relevante = c.includes('%') || c.includes('$') || n >= 11;
    if (!relevante || /^20\d\d$/.test(c.replace(/\D/g, '')) && Math.abs(n - new Date().getFullYear()) <= 1) continue;
    if (!hechos.includes(c.replace(/[$.\s]/g, '').replace('%', ''))) A(p.id, `la cifra "${c}" no aparece en hechos-verificados.md`);
  }
}

// ---------- 3b. Temas restringidos y sensibles (marca/temas-restringidos.md) ----------
for (const p of posts) {
  const c = clasificar(p);
  if (c.nivel === 'bloqueado') E(p.id, `tema restringido, no se puede aprobar: ${c.motivos.join('; ')}`);
  else if (c.nivel === 'doble') A(p.id, `requiere doble revisión (dos personas): ${c.motivos.join('; ')}`);
}

// ---------- 4. Hojas de contacto ----------
if (!sinVisual && browser) {
  const imgs = posts.flatMap((p) => (p.imagenes || []).map((src, i) => ({ src: join(weekDir, src), etiqueta: `${p.id.slice(5)}${p.formato === 'historia' ? ' H' : ''} · ${i + 1}` })));
  const hojasDir = join(weekDir, 'hojas');
  rmSync(hojasDir, { recursive: true, force: true });
  mkdirSync(hojasDir, { recursive: true });
  const POR_HOJA = 24; // 6 x 4
  for (let h = 0; h * POR_HOJA < imgs.length; h++) {
    const lote = imgs.slice(h * POR_HOJA, (h + 1) * POR_HOJA);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1500px;background:#222;font:600 13px system-ui;color:#ddd;display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px;box-sizing:border-box}
figure{margin:0}img{width:100%;aspect-ratio:4/5;object-fit:contain;background:#000;display:block}figcaption{padding:2px 0}
</style></head><body>${lote.map((x) => `<figure><img src="${pathToFileURL(x.src).href}"><figcaption>${x.etiqueta}</figcaption></figure>`).join('')}</body></html>`;
    const f = join(hojasDir, `hoja-${h + 1}.html`);
    writeFileSync(f, html);
    const filas = Math.ceil(lote.length / 6);
    await nav.capturar(f, join(hojasDir, `hoja-${h + 1}.png`), 1500, 12 + filas * 323, { tipo: 'png' });
    rmSync(f, { force: true });
  }
  avisos.push(`· Hojas de contacto: ${join(hojasDir, 'hoja-*.png')} (${Math.ceil(imgs.length / POR_HOJA)} imágenes para revisar toda la semana)`);
}

if (nav) await nav.cerrar();
console.log(`Revisión de ${posts.length} piezas de ${plan.semana}`);
console.log(errores.length ? `\nERRORES (${errores.length}):\n${errores.join('\n')}` : '\nSin errores.');
if (avisos.length) console.log(`\nAVISOS (${avisos.length}):\n${avisos.join('\n')}`);
process.exit(errores.length ? 1 : 0);
