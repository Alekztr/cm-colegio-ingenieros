// Arma la carpeta por-aprobar-escuela/ (posts, carruseles, historias) y el PDF de aprobación
// para la directiva del Colegio, a partir de propuestas/escuela/plan.json ya renderizado.
// Uso: node scripts/plan-escuela.mjs && node scripts/render.mjs propuestas/escuela/plan.json && node scripts/propuesta-escuela.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { imprimirPdf } from './navegador.mjs';

const ROOT = resolve('.');
const SRC = join(ROOT, 'propuestas', 'escuela');
const OUT = join(ROOT, 'por-aprobar-escuela');
const plan = JSON.parse(readFileSync(join(SRC, 'plan.json'), 'utf8'));

const PILAR = {
  region: ['Ingeniería en la región', 'Obras, energía, agua, astronomía y riesgo sísmico de la Región de Coquimbo.'],
  interaccion: ['Interacción', 'Trivias, mito o realidad y encuestas para que la gente comente y vote.'],
  educativo: ['Educativo', 'Conceptos de ingeniería explicados de forma simple.'],
  beneficios: ['Beneficios de colegiarse', 'Por qué y cómo hacerse socio del Colegio.'],
  comunidad: ['Comunidad y el Zonal', 'Actividades del Consejo Zonal y la red nacional del Colegio.'],
  carrera: ['Carrera profesional', 'Consejos para ingenieros jóvenes.'],
};
const FORMATO = { post: ['posts', 'Post de una imagen'], carrusel: ['carruseles', 'Carrusel'], historia: ['historias', 'Historia'] };
const FUENTE = {
  1: 'ingenieros.cl (hitos del Consejo Zonal Coquimbo)', 2: 'ingenieros.cl', 3: 'Contenido propio (consejos)',
  4: 'Dato público general', 5: 'ingenieros.cl/hazte-socio', 6: 'Dato público general', 7: 'Dato público general',
  8: 'Contenido propio (lema del Colegio)', 9: 'Dato público (terremoto de Illapel, 2015)', 10: 'Dato público general',
  11: 'Dato público (Planbim, Corfo)', 12: 'Dato público general', 13: 'ingenieros.cl/hazte-socio', 14: 'Dato público general',
  15: 'Contenido propio', 16: 'Contenido propio', 17: 'Contenido propio', 18: 'ingenieros.cl/hazte-socio',
  19: 'Dato público general', 20: 'Contenido propio',
};
const COLOR = { marino: 'Azul marino', azul: 'Azul', eventos: 'Azul eventos', degradado: 'Degradado azul', rojo: 'Rojo', crema: 'Crema', blanco: 'Blanco', celeste: 'Celeste' };
const FMT = { portada: 'Portada', mito: 'Mito o realidad', dato: '¿Sabías que?', lista: 'Lista numerada', cifra: 'Cifra destacada', cita: 'Frase', pregunta: 'Trivia', cierre: 'Cierre', split: 'Editorial dividido', grilla: 'Mosaico de cifras', check: 'Checklist', pasos: 'Paso a paso', versus: 'Comparación', sticker: 'Historia con sticker' };

const clean = (s) => s.replace(/[\\/:*?"<>|¿]/g, '').replace(/\s+/g, ' ').trim();
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- 1) Carpetas ----------
if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
for (const p of plan.posts) {
  const dir = join(OUT, FORMATO[p.formato][0], `${p.id} - ${clean(p.tema)}`);
  mkdirSync(dir, { recursive: true });
  p.imagenes.forEach((img, i) => copyFileSync(join(SRC, img), join(dir, `${String(i + 1).padStart(2, '0')}.jpg`)));
  const sticker = p.formato === 'historia';
  writeFileSync(join(dir, 'texto.txt'), [
    `Publicación ${p.id} de 20 · ${FORMATO[p.formato][1]}${p.slides.length > 1 ? ` (${p.slides.length} láminas)` : ''}`,
    `Temática: ${PILAR[p.pilar][0]}`,
    `Tema: ${p.tema}`,
    `Objetivo: ${p.objetivo}`,
    `Fuente de los datos: ${FUENTE[+p.id]}`,
    '',
    sticker ? 'STICKER AL SUBIRLA' : 'TEXTO DE LA PUBLICACIÓN',
    p.caption,
    ...(p.hashtags.length ? ['', p.hashtags.join(' ')] : []),
    ...(p.primerComentario ? ['', `Primer comentario: ${p.primerComentario}`] : []),
    '',
    'Decisión:  [ ] Aprobada   [ ] Rechazada   [ ] Aprobada con cambios',
    'Comentarios:',
    '',
  ].join('\r\n'), 'utf8');
}

// ---------- 2) PDF ----------
const by = (f) => plan.posts.filter((p) => p.formato === f);
const temas = new Set(), fmts = new Set();
plan.posts.forEach((p) => p.slides.forEach((s) => { if (s.tema) temas.add(s.tema); fmts.add(s.plantilla); }));

const pilarRows = Object.entries(PILAR).map(([k, [n, d]]) => {
  const ps = plan.posts.filter((p) => p.pilar === k);
  return ps.length ? `<tr><td class="n">${n}</td><td>${d}</td><td class="c">${ps.map((p) => p.id).join(', ')}</td></tr>` : '';
}).join('');

const card = (p) => {
  const story = p.formato === 'historia';
  const imgs = p.imagenes.map((src) => `<img src="${src}">`).join('');
  return `<article class="pub ${p.formato}">
    <div class="head"><span class="num">${p.id}</span>
      <div><div class="kind">${FORMATO[p.formato][1]}${p.slides.length > 1 ? ` · ${p.slides.length} láminas` : ''} · ${PILAR[p.pilar][0]}</div>
      <h3>${esc(p.tema)}</h3></div></div>
    <div class="body">
      <div class="imgs n${p.imagenes.length}">${imgs}</div>
      <div class="info">
        <p><b>Objetivo:</b> ${esc(p.objetivo)}</p>
        <p class="cap"><b>${story ? 'Sticker al subirla' : 'Texto'}:</b> ${esc(p.caption).replace(/\n+/g, ' ')}</p>
        ${p.primerComentario ? `<p class="cap"><b>Primer comentario:</b> ${esc(p.primerComentario)}</p>` : ''}
        <p class="src">Fuente: ${FUENTE[+p.id]}</p>
      </div>
    </div>
    <div class="vote"><span>☐ Aprobada</span><span>☐ Rechazada</span><span>☐ Con cambios</span><span class="line">Comentarios:</span></div>
  </article>`;
};

// 2 publicaciones por página (las historias, 3 por página)
const pages = [];
for (const f of ['post', 'carrusel', 'historia']) {
  const list = by(f), per = f === 'historia' ? 3 : 2;
  for (let i = 0; i < list.length; i += per) pages.push({ f, items: list.slice(i, i + per) });
}
const footer = (n) => `<div class="f"><span>Propuesta de publicaciones · @colegioingenieros_cqbo</span><span>${n}</span></div>`;
let pg = 2;
const pubPages = pages.map(({ f, items }) => {
  pg++;
  return `<section class="p">
    <div class="sect">${FORMATO[f][1] === 'Carrusel' ? 'Carruseles' : FORMATO[f][1] === 'Historia' ? 'Historias' : 'Posts de una imagen'}</div>
    <div class="${f === 'historia' ? 'grid3' : 'stack'}">${items.map(card).join('')}</div>${footer(pg)}</section>`;
}).join('');

const summary = plan.posts.map((p) => `<tr><td class="c">${p.id}</td><td>${esc(p.tema)}</td><td>${{ post: 'Post', carrusel: 'Carrusel', historia: 'Historia' }[p.formato]}</td><td class="bx">☐</td><td class="bx">☐</td><td class="bx">☐</td><td></td></tr>`).join('');

const sw = [...temas].map((t) => {
  const bg = { marino: '#0A2342', azul: '#123A66', eventos: '#1E5EB8', degradado: 'linear-gradient(160deg,#0A2342,#1E5EB8)', rojo: '#C8102E', crema: '#FBEFD9', blanco: '#FFFFFF', celeste: '#9CC3EA' }[t];
  return `<div class="sw"><i style="background:${bg}"></i>${COLOR[t]}</div>`;
}).join('');

const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Propuesta de 20 publicaciones</title><style>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap');
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:400 9.6pt/1.45 Montserrat,Arial,sans-serif;color:#22324a;-webkit-print-color-adjust:exact}
.p{width:210mm;height:297mm;padding:15mm 16mm 16mm;position:relative;overflow:hidden;break-after:page}.p:last-child{break-after:auto}
h1{font-size:25pt;line-height:1.12;font-weight:800;color:#fff}
h2{font-size:14pt;font-weight:800;color:#0A2342;margin:0 0 3mm}
b{font-weight:700;color:#0A2342}p+p{margin-top:2mm}
.top{background:#0A2342;margin:-15mm -16mm 0;padding:13mm 16mm 11mm;color:#d5e4f5}
.top img{height:21mm;display:block;margin-bottom:7mm}.top p{font-size:11pt;margin-top:3mm;max-width:160mm}
.sec{margin-top:7mm}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:6mm}
.kpi{border-radius:3mm;padding:4mm 5mm;color:#fff}.kpi b{display:block;font-size:24pt;line-height:1;color:#fff;font-weight:800}
.k1{background:#C8102E}.k2{background:#1E5EB8}.k3{background:#0A2342}
ol.how{padding-left:5mm}ol.how li{margin-bottom:1.6mm}
table{width:100%;border-collapse:collapse;font-size:9pt}
th{text-align:left;font-weight:700;color:#0A2342;border-bottom:.5mm solid #0A2342;padding:1.6mm 2.5mm 1.6mm 0}
td{padding:1.8mm 2.5mm 1.8mm 0;border-bottom:.2mm solid #d3dbe6;vertical-align:top}
td.n{font-weight:700;color:#0A2342;white-space:nowrap}td.c{white-space:nowrap;color:#5b6b82}
.sws{display:flex;flex-wrap:wrap;gap:3mm 5mm;margin-top:3mm}.sw{display:flex;align-items:center;gap:2mm;font-size:8.6pt}
.sw i{width:7mm;height:7mm;border-radius:1.5mm;border:.2mm solid #c9d2de;display:inline-block}
.chips{display:flex;flex-wrap:wrap;gap:2mm;margin-top:3mm}.chips span{background:#EEF3F9;border-radius:4mm;padding:1mm 3mm;font-size:8.4pt;font-weight:600;color:#0A2342}
.mini{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin-top:4mm}.mini img{width:100%;border-radius:1mm;display:block}
.sect{font-size:8pt;font-weight:800;letter-spacing:.3mm;text-transform:uppercase;color:#C8102E;margin-bottom:3mm}
.stack{display:flex;flex-direction:column;gap:6mm}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm}
.pub{border:.3mm solid #d3dbe6;border-radius:3mm;padding:4mm 4.5mm;break-inside:avoid}
.head{display:flex;gap:3.5mm;align-items:center;margin-bottom:3mm}
.num{flex:none;width:10mm;height:10mm;border-radius:50%;background:#0A2342;color:#fff;font-weight:800;font-size:11pt;display:flex;align-items:center;justify-content:center}
.kind{font-size:7.6pt;font-weight:700;color:#C8102E;text-transform:uppercase;letter-spacing:.2mm}
h3{font-size:11.5pt;font-weight:800;color:#0A2342;line-height:1.2}
.body{display:grid;grid-template-columns:auto 1fr;gap:4.5mm}
.imgs{display:flex;gap:1.6mm}.imgs img{height:58mm;border-radius:1mm;display:block}
.imgs.n4 img{height:43mm}.imgs.n5 img{height:35mm}
.carrusel .body{grid-template-columns:1fr}.carrusel .imgs img{height:50mm}.carrusel .imgs.n5 img{height:40mm}
.info{font-size:8.6pt}.cap{color:#3a4a60}.src{font-size:7.8pt;color:#5b6b82;margin-top:2mm}
.historia .body{grid-template-columns:1fr}.historia .imgs img{height:auto;width:100%}
.historia .info{font-size:8pt}.historia h3{font-size:10pt}
.vote{display:flex;gap:5mm;align-items:center;margin-top:3mm;padding-top:2.5mm;border-top:.2mm dashed #c2ccd9;font-size:8.6pt;font-weight:600;color:#0A2342;flex-wrap:wrap}
.vote .line{flex:1;min-width:40mm;border-bottom:.2mm solid #9aa7b8;padding-bottom:1mm;color:#5b6b82;font-weight:500}
.historia .vote{gap:2mm 4mm}
.sum td{padding:1.25mm 2mm 1.25mm 0;font-size:8.4pt}td.bx{text-align:center;font-size:10.5pt;color:#0A2342}
.sign{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;margin-top:16mm}.sign div{border-top:.3mm solid #0A2342;padding-top:1.5mm;font-size:8.6pt;color:#5b6b82}
.f{position:absolute;left:16mm;right:16mm;bottom:8mm;font-size:7.6pt;color:#5b6b82;display:flex;justify-content:space-between}
</style></head><body>

<section class="p">
<div class="top"><img src="../../marca/logos/CdI_logo_completo_negativo.png" alt="">
<h1>Propuesta de 20 publicaciones para Instagram</h1>
<p>Consejo Zonal Coquimbo · @colegioingenieros_cqbo. Documento para revisar y aprobar o rechazar cada publicación antes de programarla.</p></div>
<div class="kpis"><div class="kpi k1"><b>${by('post').length}</b>posts de una imagen</div><div class="kpi k2"><b>${by('carrusel').length}</b>carruseles</div><div class="kpi k3"><b>${by('historia').length}</b>historias</div></div>

<div class="sec"><h2>Cómo revisar</h2>
<ol class="how">
<li>Cada publicación trae su imagen, el texto que la acompaña, su objetivo y la fuente de los datos.</li>
<li>Marque <b>Aprobada</b>, <b>Rechazada</b> o <b>Con cambios</b>, y anote los cambios en «Comentarios».</li>
<li>Para responder rápido, use la hoja resumen de la última página o indique los números por correo (por ejemplo: «apruebo 1 al 14, cambiar el 16»).</li>
<li>Nada se publica sin aprobación. Solo lo aprobado se programa en Instagram.</li>
</ol></div>

<div class="sec"><h2>Temáticas</h2>
<table><tr><th>Temática</th><th>De qué trata</th><th>Publicaciones</th></tr>${pilarRows}</table></div>

${footer(1)}</section>

<section class="p">
<div><h2>Variedad de diseño</h2>
<p>La propuesta usa la paleta oficial del Colegio en ${temas.size} fondos distintos y ${fmts.size} formatos, para que el feed no se vea repetido. El logo y la tipografía se mantienen en todas las piezas.</p>
<div class="sws">${sw}</div>
<div class="chips">${[...fmts].map((f) => `<span>${FMT[f] || f}</span>`).join('')}</div>
<div class="mini">${plan.posts.filter((p) => p.formato !== 'historia').map((p) => p).concat([]).slice(0, 12).map((p) => `<img src="${p.imagenes[0]}">`).join('')}</div>
</div>
<div class="sec"><h2>Antes de aprobar</h2>
<ul style="padding-left:5mm">
<li><b>Historias:</b> la imagen muestra una maqueta del sticker (encuesta, quiz, pregunta o link). El sticker real e interactivo se agrega al subirla a Instagram, sobre esa misma zona.</li>
<li><b>Fuentes:</b> los datos del Colegio salen de ingenieros.cl. Los marcados como «dato público general» son conocimiento público (observatorios, embalses, sismos). Si alguno debe ajustarse, basta con indicarlo.</li>
<li><b>Fechas:</b> las publicaciones aún no tienen fecha. Las aprobadas se programan en los horarios habituales: 09:00, 13:00 y 20:00.</li>
<li><b>Fotos reales:</b> ninguna pieza usa fotos de personas. Si el Zonal entrega fotos de sus actividades, se pueden sumar al formato «editorial dividido».</li>
</ul>
</div><div class="sec"><h2>Archivos</h2>
<p>Junto a este PDF va la carpeta <b>por-aprobar-escuela</b>, con tres subcarpetas: <b>posts</b>, <b>carruseles</b> e <b>historias</b>. Cada publicación tiene su propia carpeta con las imágenes en tamaño real (01.jpg, 02.jpg…) y un archivo <b>texto.txt</b> con el texto, los hashtags y espacio para la decisión.</p></div>
${footer(2)}</section>

${pubPages}

<section class="p">
<h2>Hoja resumen de aprobación</h2>
<p>Marque una opción por publicación. Puede devolver solo esta página, firmada o escaneada.</p>
<table class="sum" style="margin-top:4mm"><tr><th>N.º</th><th>Tema</th><th>Formato</th><th style="text-align:center">Aprobada</th><th style="text-align:center">Rechazada</th><th style="text-align:center">Cambios</th><th style="width:45mm">Comentarios</th></tr>${summary}</table>
<div class="sign"><div>Nombre</div><div>Cargo</div><div>Fecha y firma</div></div>
${footer(pg + 1)}</section>
</body></html>`;

const htmlFile = join(SRC, 'propuesta.html');
writeFileSync(htmlFile, html);
const pdf = join(OUT, 'Propuesta-20-publicaciones.pdf');
await imprimirPdf(htmlFile, pdf);
console.log(`Listo: ${OUT}\n  ${plan.posts.length} publicaciones · PDF: ${pdf}`);
