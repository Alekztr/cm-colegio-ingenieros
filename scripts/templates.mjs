// Plantillas visuales del Colegio de Ingenieros – Consejo Zonal Coquimbo.
// Cada plantilla recibe `d` (datos del slide) y devuelve el HTML interior.
// Formato: post = 1080x1350 (4:5), historia = 1080x1920 (9:16).
// En los textos: [[palabra]] = acento de color, **palabra** = negrita.

export const COLORS = {
  navy: '#0A2342',
  navyDeep: '#071A32',
  red: '#C8102E',
  redDark: '#9E0C24',
  cream: '#FBEFD9',
  blue: '#1E5EB8',
  sky: '#9CC3EA',
  green: '#2F8F5B',
  gray: '#8E9196',
  white: '#FFFFFF',
};

const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// [[x]] -> acento, **x** -> negrita, \n -> <br>
export const rich = (s = '', accent = 'accent') =>
  esc(s)
    .replace(/\[\[(.+?)\]\]/g, `<span class="${accent}">$1</span>`)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');

// Logo oficial (geometría de marca/logos/CdI_signo_*.svg) + nombre + "Consejo Zonal Coquimbo".
// variant: 'light' (fondo oscuro: hueco transparente) | 'dark' (fondo claro: hueco blanco)
// ring: borde blanco al punto rojo, solo para fondos rojos donde el punto se perdería.
export const signo = (variant = 'light', size = 66, ring = false) => `
<svg class="iso" width="${size}" height="${size}" viewBox="0 0 243 243" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" fill="#BFBFBF" d="M0 0H160V84H243V243H0Z M84 84V160H160V84Z"/>
  ${variant === 'dark' ? '<rect x="84" y="84" width="76" height="76" fill="#FFFFFF"/>' : ''}
  <circle cx="202" cy="40" r="40" fill="#FE0002" ${ring ? 'stroke="#FFFFFF" stroke-width="10"' : ''}/>
</svg>`;

// Tema de color activo (lo fija renderSlide según slide.tema). null = colores originales de cada plantilla.
let T = null;
export const THEMES = {
  marino:    { bg: COLORS.navy, ink: 'light' },
  azul:      { bg: '#123A66', ink: 'light' },
  eventos:   { bg: COLORS.blue, ink: 'light' },
  degradado: { bg: 'linear-gradient(160deg,#0A2342 0%,#123A66 48%,#1E5EB8 100%)', ink: 'light' },
  rojo:      { bg: COLORS.red, ink: 'light', ring: true },
  crema:     { bg: COLORS.cream, ink: 'dark' },
  blanco:    { bg: '#FFFFFF', ink: 'dark' },
  celeste:   { bg: COLORS.sky, ink: 'dark' },
};

export const logo = (variant = 'light', ring = false) => {
  if (T) { variant = T.ink; ring = !!T.ring; }
  return `
<div class="logo ${variant}">
  ${signo(variant, 66, ring)}
  <div class="logo-txt">COLEGIO DE INGENIEROS<br>DE CHILE A. G.</div>
  <div class="zonal">Consejo Zonal<br>Coquimbo</div>
</div>`;
};

export const footer = (variant = 'light', web = true) =>
  `<div class="footer ${T ? T.ink : variant}"><span>@colegioingenieros_cqbo</span>${web ? '<span>ingenieros.cl</span>' : ''}</div>`;

const squares = (color = 'rgba(255,255,255,.08)') => `
<div class="sq" style="top:-60px;right:120px;width:260px;height:200px;border-color:${color}"></div>
<div class="sq" style="top:90px;right:-80px;width:200px;height:260px;border-color:${color}"></div>
<div class="sq" style="bottom:120px;left:-90px;width:240px;height:240px;border-color:${color}"></div>
<div class="sq" style="bottom:200px;left:40px;width:120px;height:120px;border-color:${color}"></div>
<div class="dots"></div>`;

const chip = (text, bg = COLORS.navy, color = '#fff') => {
  if (T?.name === 'rojo' && bg === COLORS.red) bg = COLORS.navy;
  if (T?.ink === 'dark' && bg === '#fff') { bg = COLORS.navy; color = '#fff'; }
  return text ? `<div class="chip" style="background:${bg};color:${color}">${esc(text)}</div>` : '';
};

// ---------- PLANTILLAS ----------

export const TEMPLATES = {
  // Portada de carrusel / gancho: etiqueta + título grande + bajada.
  portada: (d) => ({
    bg: COLORS.navy,
    html: `${squares()}${logo('light')}
    <div class="center">
      ${chip(d.etiqueta, COLORS.red)}
      <h1 class="t-xl light">${rich(d.titulo, 'accent-sky')}</h1>
      <div class="bar"></div>
      ${d.bajada ? `<p class="lead light">${rich(d.bajada, 'accent-sky')}</p>` : ''}
      ${d.swipe ? `<div class="swipe">Desliza →</div>` : ''}
    </div>${footer('light')}`,
  }),

  // Mito o realidad: afirmación + veredicto.
  mito: (d) => ({
    bg: COLORS.navy,
    html: `${squares()}${logo('light')}
    <div class="center">
      <div class="stamp ${d.veredicto === 'REALIDAD' ? 'ok' : 'no'}">${esc(d.veredicto || '¿MITO O REALIDAD?')}</div>
      <h2 class="t-lg light">${rich(d.afirmacion, 'accent-sky')}</h2>
      ${d.explicacion ? `<p class="body light">${rich(d.explicacion, 'accent-sky')}</p>` : ''}
    </div>${footer('light')}`,
  }),

  // ¿Sabías que? Fondo crema con "?" rojo gigante.
  dato: (d) => ({
    bg: COLORS.cream,
    html: `${logo('dark')}
    <div class="qmark">${esc(d.icono || '?')}</div>
    <div class="top-block">
      ${chip(d.etiqueta || '¿SABÍAS QUE?', COLORS.navy)}
      <h2 class="t-lg dark">${rich(d.titulo, 'accent-red-under')}</h2>
      ${d.texto ? `<p class="body dark">${rich(d.texto)}</p>` : ''}
      ${d.nota ? `<p class="note dark">${rich(d.nota)}</p>` : ''}
    </div>${footer('dark', false)}`,
  }),

  // Lista numerada (3 razones, 4 tips...). items: [{titulo, texto}]
  lista: (d) => ({
    bg: COLORS.navy,
    html: `${squares()}${logo('light')}
    <div class="list-head">
      ${d.numero ? `<div class="big-num">${esc(d.numero)}</div>` : ''}
      <div><div class="t-md light">${rich(d.titulo, 'accent-sky')}</div>
      ${d.subtitulo ? `<div class="sub light">${rich(d.subtitulo)}</div>` : ''}</div>
    </div>
    <div class="cards">
      ${(d.items || []).map((it, i) => `
        <div class="card"><div class="card-n">${i + 1}</div>
          <div><div class="card-t">${rich(it.titulo)}</div>
          ${it.texto ? `<div class="card-x">${rich(it.texto)}</div>` : ''}</div></div>`).join('')}
    </div>${footer('light')}`,
  }),

  // Cifra protagonista (50%, $9.925, 1958...).
  cifra: (d) => ({
    bg: COLORS.red,
    html: `<div class="red-block"></div>${logo('light', true)}
    <div class="cifra-wrap">
      ${chip(d.etiqueta, COLORS.navy)}
      <div class="cifra">${esc(d.cifra)}</div>
      <div class="t-md light">${rich(d.titulo)}</div>
    </div>
    <div class="band">
      ${d.detalle ? `<div class="band-t">${rich(d.detalle)}</div>` : ''}
      ${d.letraChica ? `<div class="band-x">${rich(d.letraChica)}</div>` : ''}
    </div>`,
  }),

  // Evento / invitación.
  evento: (d) => ({
    bg: COLORS.blue,
    html: `${squares('rgba(255,255,255,.12)')}${logo('light')}
    <div class="top-block">
      ${chip(d.etiqueta || 'INVITACIÓN', '#fff', COLORS.blue)}
      ${d.antetitulo ? `<div class="pre light">${rich(d.antetitulo)}</div>` : ''}
      <h2 class="t-lg light upper">${rich(d.titulo)}</h2>
      ${d.descripcion ? `<p class="body light">${rich(d.descripcion)}</p>` : ''}
      <div class="ev-rows">
        ${d.fecha ? `<div class="ev"><span>📅</span>${esc(d.fecha)}</div>` : ''}
        ${d.hora ? `<div class="ev"><span>🕒</span>${esc(d.hora)}</div>` : ''}
        ${d.lugar ? `<div class="ev"><span>📍</span>${esc(d.lugar)}</div>` : ''}
        ${d.modalidad ? `<div class="ev"><span>💻</span>${esc(d.modalidad)}</div>` : ''}
      </div>
      ${(d.expositores || []).length ? `<div class="expo">${d.expositores.map((e) => `
        <div class="ex"><div class="ex-n">${esc(e.nombre)}</div><div class="ex-c">${esc(e.cargo || '')}</div></div>`).join('')}</div>` : ''}
    </div>
    <div class="ev-cta">${esc(d.cta || 'Inscríbete en el link de la bio')}</div>`,
  }),

  // Frase / cita / efeméride.
  cita: (d) => ({
    bg: COLORS.navyDeep,
    html: `${squares()}${logo('light')}
    <div class="center left">
      <div class="quote-mark">“</div>
      <h2 class="t-lg light">${rich(d.texto, 'accent-sky')}</h2>
      <div class="bar"></div>
      ${d.autor ? `<div class="author">${esc(d.autor)}</div>` : ''}
      ${d.contexto ? `<div class="sub light">${rich(d.contexto)}</div>` : ''}
    </div>${footer('light')}`,
  }),

  // Pregunta para comentarios / trivia con opciones.
  pregunta: (d) => ({
    bg: COLORS.navy,
    html: `${squares()}${logo('light')}
    <div class="center">
      ${chip(d.etiqueta || 'TRIVIA', COLORS.red)}
      <h2 class="t-lg light">${rich(d.pregunta, 'accent-sky')}</h2>
      ${(d.opciones || []).length ? `<div class="opts">${d.opciones.map((o, i) => `
        <div class="opt"><b>${'ABCD'[i]}</b>${esc(o)}</div>`).join('')}</div>` : ''}
      <div class="cta-pill">${esc(d.cta || 'Responde en los comentarios 👇')}</div>
    </div>${footer('light')}`,
  }),

  // Slide de cierre / llamado a la acción (último slide de carrusel).
  cierre: (d) => ({
    bg: COLORS.red,
    html: `${squares('rgba(255,255,255,.15)')}${logo('light', true)}
    <div class="center">
      <h2 class="t-lg light">${rich(d.titulo || '¿Te sirvió? Guárdalo y compártelo')}</h2>
      <div class="bar white"></div>
      <p class="lead light">${rich(d.texto || 'Síguenos en **@colegioingenieros_cqbo** para más ingeniería de la Región de Coquimbo.')}</p>
      ${d.cta ? `<div class="cta-pill inv">${esc(d.cta)}</div>` : ''}
    </div>${footer('light')}`,
  }),

  // Texto libre con imagen opcional (foto real entregada por el Colegio).
  foto: (d) => ({
    bg: COLORS.navy,
    html: `${d.imagen ? `<div class="photo" style="background-image:url('${d.imagen}')"></div><div class="photo-shade"></div>` : squares()}
    ${logo('light')}
    <div class="bottom-block">
      ${chip(d.etiqueta, COLORS.red)}
      <h2 class="t-lg light">${rich(d.titulo, 'accent-sky')}</h2>
      ${d.texto ? `<p class="body light">${rich(d.texto)}</p>` : ''}
    </div>`,
  }),
  // Comparación en dos columnas. izq/der: {etiqueta, titulo, texto}
  versus: (d) => ({
    bg: '#FFFFFF',
    html: `${squares()}${logo('dark')}
    <div class="top-block">
      ${chip(d.etiqueta, COLORS.red)}
      <h2 class="t-md dark">${rich(d.titulo, 'accent')}</h2>
    </div>
    <div class="vs">
      ${[d.izq, d.der].map((c, i) => `<div class="vs-c ${i ? 'b' : 'a'}">
        <div class="vs-l">${esc(c?.etiqueta || '')}</div>
        <div class="vs-t">${rich(c?.titulo || '')}</div>
        <div class="vs-x">${rich(c?.texto || '')}</div></div>`).join('')}
      <div class="vs-mid">VS</div>
    </div>
    ${d.nota ? `<div class="vs-note dark">${rich(d.nota)}</div>` : ''}${footer('dark')}`,
  }),

  // Línea de tiempo / pasos numerados. pasos: [{titulo, texto}]
  pasos: (d) => ({
    bg: '#FFFFFF',
    html: `${squares()}${logo('dark')}
    <div class="top-block">
      ${chip(d.etiqueta, COLORS.red)}
      <h2 class="t-md dark">${rich(d.titulo, 'accent')}</h2>
      <div class="steps dark">${(d.pasos || []).map((p, i) => `
        <div class="stp"><div class="stp-n">${i + 1}</div>
          <div><div class="stp-t">${rich(p.titulo)}</div>${p.texto ? `<div class="stp-x">${rich(p.texto)}</div>` : ''}</div></div>`).join('')}
      </div>
    </div>${footer('dark')}`,
  }),

  // Checklist con ticks. items: [{titulo, texto}]
  check: (d) => ({
    bg: COLORS.cream,
    html: `${logo('dark')}
    <div class="top-block">
      ${chip(d.etiqueta, COLORS.navy)}
      <h2 class="t-md dark">${rich(d.titulo, 'accent')}</h2>
      <div class="checks">${(d.items || []).map((it) => `
        <div class="chk"><div class="chk-b"><svg viewBox="0 0 24 24" width="44" height="44"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          <div><div class="chk-t dark">${rich(it.titulo)}</div>${it.texto ? `<div class="chk-x dark">${rich(it.texto)}</div>` : ''}</div></div>`).join('')}
      </div>
      ${d.nota ? `<p class="note dark">${rich(d.nota)}</p>` : ''}
    </div>${footer('dark')}`,
  }),

  // Editorial: panel de color arriba con título grande, franja blanca abajo con el texto.
  split: (d) => ({
    bg: COLORS.navy,
    html: `${squares()}${logo('light')}
    ${d.marca ? `<div class="sp-mark">${esc(d.marca)}</div>` : ''}
    <div class="sp-top">
      ${chip(d.etiqueta, COLORS.red)}
      <h2 class="t-xl light">${rich(d.titulo, 'accent-sky')}</h2>
    </div>
    <div class="sp-low">
      <div class="sp-bar"></div>
      <p class="sp-x">${rich(d.texto || '', 'accent')}</p>
      ${d.nota ? `<p class="sp-n">${rich(d.nota)}</p>` : ''}
      <div class="footer dark sp-f"><span>@colegioingenieros_cqbo</span><span>ingenieros.cl</span></div>
    </div>`,
  }),

  // Varias cifras en mosaico. cifras: [{n, t}] (la primera va destacada)
  grilla: (d) => ({
    bg: '#FFFFFF',
    html: `${squares()}${logo('dark')}
    <div class="top-block">
      ${chip(d.etiqueta, COLORS.red)}
      <h2 class="t-md dark">${rich(d.titulo, 'accent')}</h2>
      <div class="tiles">${(d.cifras || []).map((c, i) => `
        <div class="tile ${i ? '' : 'big'}"><div class="tile-n">${esc(c.n)}</div><div class="tile-t">${rich(c.t)}</div></div>`).join('')}
      </div>
      ${d.nota ? `<p class="note dark">${rich(d.nota)}</p>` : ''}
    </div>${footer('dark')}`,
  }),

  // Historia con maqueta del sticker (encuesta | quiz | pregunta | link).
  sticker: (d) => {
    const tipo = d.tipo || 'encuesta';
    const mock = {
      encuesta: `<div class="mk-poll">${(d.opciones || ['Sí', 'No']).map((o) => `<div>${esc(o)}</div>`).join('')}</div>`,
      quiz: `<div class="mk-quiz">${(d.opciones || []).map((o, i) => `<div><b>${'ABCD'[i]}</b>${esc(o)}</div>`).join('')}</div>`,
      pregunta: `<div class="mk-q"><div class="mk-qh">${esc(d.cajaTitulo || 'Hazme una pregunta')}</div><div class="mk-qi">Escribe tu respuesta…</div></div>`,
      link: `<div class="mk-link">🔗 ${esc(d.link || 'ingenieros.cl')}</div>`,
    }[tipo];
    return {
      bg: COLORS.navy,
      html: `${squares()}${logo('light')}
      <div class="top-block">
        ${chip(d.etiqueta, COLORS.red)}
        <h2 class="t-lg light">${rich(d.titulo, 'accent-sky')}</h2>
        ${d.texto ? `<p class="lead light">${rich(d.texto, 'accent-sky')}</p>` : ''}
      </div>
      <div class="mk-wrap">${mock}<div class="mk-hint light">${esc(d.cta || '')}</div></div>
      ${footer('light')}`,
    };
  },
};


export const CSS = (w, h) => `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=Libre+Baskerville:wght@400;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:'Montserrat',Arial,sans-serif;position:relative;-webkit-font-smoothing:antialiased}
.canvas{position:absolute;inset:0;overflow:hidden;padding:80px 84px}
.sq{position:absolute;border:3px solid;border-radius:4px}
.dots{position:absolute;left:60px;bottom:110px;width:260px;height:150px;
  background-image:radial-gradient(rgba(255,255,255,.18) 3px,transparent 3.5px);background-size:30px 30px}
.logo{position:absolute;top:64px;left:72px;display:flex;align-items:center;gap:18px;z-index:5}
.iso{flex:none;display:block}
.logo-txt{font-family:'Liberation Serif','Times New Roman',Times,serif;font-weight:700;font-size:21px;line-height:1.2;letter-spacing:.3px}
.logo.light .logo-txt{color:#fff}.logo.dark .logo-txt{color:#2B2B2B}
.zonal{margin-left:18px;padding-left:18px;border-left:2px solid;font-size:17px;font-weight:700;line-height:1.2;text-transform:uppercase;letter-spacing:1px}
.logo.light .zonal{color:#fff;border-color:rgba(255,255,255,.4)}.logo.dark .zonal{color:${COLORS.red};border-color:rgba(0,0,0,.2)}
.footer{position:absolute;bottom:56px;left:84px;right:84px;display:flex;justify-content:space-between;font-size:24px;font-weight:600;z-index:5}
.footer.light{color:rgba(255,255,255,.75)}.footer.dark{color:rgba(12,42,68,.7)}
.center{position:absolute;left:90px;right:90px;top:50%;transform:translateY(-46%);text-align:center;display:flex;flex-direction:column;align-items:center;gap:34px;z-index:4}
.center.left{text-align:left;align-items:flex-start}
.top-block{position:absolute;left:84px;right:84px;top:${h > 1500 ? 330 : 230}px;display:flex;flex-direction:column;gap:30px;z-index:4}
.bottom-block{position:absolute;left:84px;right:84px;bottom:110px;display:flex;flex-direction:column;gap:26px;z-index:4}
.chip{display:inline-block;align-self:inherit;padding:12px 26px;border-radius:40px;font-weight:800;font-size:26px;letter-spacing:2px;text-transform:uppercase;width:fit-content}
.t-xl{font-size:${h > 1500 ? 104 : 92}px;font-weight:900;line-height:1.05;letter-spacing:-1px}
.t-lg{font-size:${h > 1500 ? 80 : 70}px;font-weight:800;line-height:1.1;letter-spacing:-.5px}
.t-md{font-size:56px;font-weight:800;line-height:1.12}
.upper{text-transform:uppercase}
.light{color:#fff}.dark{color:${COLORS.navy}}
.lead{font-size:38px;font-weight:500;line-height:1.35;opacity:.92}
.body{font-size:34px;font-weight:500;line-height:1.4;opacity:.92}
.note{font-size:26px;font-weight:600;opacity:.75}
.sub{font-size:30px;font-weight:600;opacity:.85;margin-top:8px}
.pre{font-size:28px;font-weight:700;letter-spacing:1px;text-transform:uppercase;opacity:.85}
.accent-sky{color:${COLORS.sky}}
.accent{color:${COLORS.red}}
.accent-red-under{color:${COLORS.navy};text-decoration:underline;text-decoration-color:${COLORS.red};text-decoration-thickness:10px;text-underline-offset:6px}
b{font-weight:800}
.bar{width:120px;height:8px;border-radius:4px;background:${COLORS.red}}.bar.white{background:#fff}
.swipe{font-size:28px;font-weight:700;color:#fff;opacity:.8;letter-spacing:2px}
.stamp{font-size:84px;font-weight:900;padding:14px 40px;border-radius:14px;transform:rotate(-4deg);color:#fff;box-shadow:8px 8px 0 rgba(0,0,0,.25)}
.stamp.ok{background:${COLORS.green}}.stamp.no{background:${COLORS.red}}
.qmark{position:absolute;right:-40px;bottom:-120px;font-size:${h > 1500 ? 980 : 820}px;font-weight:900;color:${COLORS.red};line-height:1;z-index:1}
.list-head{position:absolute;top:220px;left:84px;right:84px;display:flex;align-items:center;gap:30px;z-index:4}
.big-num{font-size:200px;font-weight:900;color:${COLORS.red};line-height:.85;font-style:italic}
.cards{position:absolute;left:84px;right:84px;top:${h > 1500 ? 560 : 500}px;display:flex;flex-direction:column;gap:${h > 1500 ? 40 : 28}px;z-index:4}
.card{background:#fff;border-radius:22px;padding:${h > 1500 ? 44 : 30}px 36px;display:flex;align-items:center;gap:30px}
.card-n{flex:none;width:78px;height:78px;border-radius:50%;background:${COLORS.red};color:#fff;font-size:40px;font-weight:900;display:flex;align-items:center;justify-content:center}
.card-t{font-size:38px;font-weight:800;color:${COLORS.navy}}
.card-x{font-size:27px;font-weight:500;color:#4A5563;margin-top:6px;line-height:1.3}
.red-block{position:absolute;top:0;right:0;width:45%;height:46%;background:${COLORS.redDark}}
.cifra-wrap{position:absolute;left:84px;right:84px;top:${h > 1500 ? 520 : 360}px;display:flex;flex-direction:column;gap:20px;z-index:4}
.cifra{font-size:${h > 1500 ? 300 : 260}px;font-weight:900;color:${COLORS.cream};line-height:.95;letter-spacing:-8px}
.band{position:absolute;left:0;right:0;bottom:0;background:${COLORS.navy};padding:56px 84px 70px;z-index:4}
.band-t{font-size:44px;font-weight:800;color:${COLORS.cream}}
.band-x{font-size:26px;font-weight:500;color:#fff;opacity:.85;margin-top:12px;line-height:1.35}
.ev-rows{display:flex;flex-direction:column;gap:16px;margin-top:10px}
.ev{font-size:34px;font-weight:700;color:#fff;display:flex;gap:18px;align-items:center;background:rgba(255,255,255,.12);padding:16px 24px;border-radius:14px}
.expo{display:flex;gap:24px;flex-wrap:wrap}
.ex{flex:1;min-width:300px;border-left:6px solid ${COLORS.red};padding-left:18px}
.ex-n{font-size:30px;font-weight:800;color:#fff}.ex-c{font-size:22px;color:#fff;opacity:.8;margin-top:4px}
.ev-cta{position:absolute;left:0;right:0;bottom:0;background:${COLORS.navyDeep};color:#fff;font-size:34px;font-weight:800;padding:44px 84px;z-index:4}
.quote-mark{font-family:'Libre Baskerville',serif;font-size:260px;line-height:.6;color:${COLORS.red}}
.author{font-size:34px;font-weight:800;color:#fff}
.opts{display:flex;flex-direction:column;gap:18px;width:100%}
.opt{background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25);border-radius:16px;padding:22px 28px;font-size:34px;font-weight:600;color:#fff;text-align:left;display:flex;gap:22px}
.opt b{color:${COLORS.red};background:#fff;border-radius:8px;width:48px;height:48px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.cta-pill{background:${COLORS.red};color:#fff;font-size:32px;font-weight:800;padding:20px 40px;border-radius:50px}
.cta-pill.inv{background:#fff;color:${COLORS.red}}
.photo{position:absolute;inset:0;background-size:cover;background-position:center}
.photo-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,30,51,.55) 0%,rgba(8,30,51,.1) 35%,rgba(8,30,51,.92) 78%)}
/* ---- formatos nuevos ---- */
.vs{position:absolute;left:84px;right:84px;top:${h > 1500 ? 720 : 560}px;display:grid;grid-template-columns:1fr 1fr;gap:34px;z-index:4}
.vs-c{border-radius:28px;padding:44px 36px 48px;color:#fff;min-height:${h > 1500 ? 640 : 470}px}
.vs-c.a{background:${COLORS.navy};padding-right:62px}.vs-c.b{background:${COLORS.red};padding-left:62px}
.vs-l{font-size:24px;font-weight:800;letter-spacing:2px;text-transform:uppercase;opacity:.8}
.vs-t{font-size:52px;font-weight:900;line-height:1.05;margin:18px 0 22px}
.vs-x{font-size:29px;font-weight:500;line-height:1.38;opacity:.95}
.vs-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:96px;height:96px;border-radius:50%;background:#fff;color:${COLORS.navy};font-size:34px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.18)}
.vs-note{position:absolute;left:84px;right:84px;bottom:130px;font-size:30px;font-weight:700;text-align:center;z-index:4}
.steps{display:flex;flex-direction:column;margin-top:14px}
.stp{display:grid;grid-template-columns:96px 1fr;gap:30px;position:relative;padding-bottom:${h > 1500 ? 70 : 44}px}
.stp:not(:last-child):before{content:'';position:absolute;left:46px;top:100px;bottom:6px;width:4px;border-radius:2px;background:currentColor;opacity:.2}
.stp-n{width:96px;height:96px;border-radius:50%;background:${COLORS.red};color:#fff;font-size:46px;font-weight:900;display:flex;align-items:center;justify-content:center}
.stp-t{font-size:42px;font-weight:800;line-height:1.12;padding-top:8px}
.stp-x{font-size:29px;font-weight:500;line-height:1.38;opacity:.8;margin-top:8px}
.checks{display:flex;flex-direction:column;gap:${h > 1500 ? 40 : 26}px;margin-top:16px}
.chk{display:flex;gap:30px;align-items:center;background:rgba(255,255,255,.7);border-radius:22px;padding:28px 32px}
.chk-b{flex:none;width:76px;height:76px;border-radius:18px;background:${COLORS.green};display:flex;align-items:center;justify-content:center}
.chk-t{font-size:38px;font-weight:800;line-height:1.15}
.chk-x{font-size:27px;font-weight:500;opacity:.75;margin-top:6px;line-height:1.3}
.sp-mark{position:absolute;right:-20px;top:${h > 1500 ? 260 : 170}px;font-size:330px;font-weight:900;line-height:1;color:rgba(255,255,255,.07);letter-spacing:-10px;z-index:1}
.sp-top{position:absolute;left:84px;right:84px;bottom:calc(${h > 1500 ? 40 : 41}% + 70px);display:flex;flex-direction:column;gap:30px;z-index:4}
.sp-low{position:absolute;left:0;right:0;bottom:0;height:${h > 1500 ? 40 : 41}%;background:#fff;padding:64px 84px 0;z-index:4}
.sp-bar{width:120px;height:10px;border-radius:5px;background:${COLORS.red};margin-bottom:34px}
.sp-x{font-size:38px;font-weight:600;line-height:1.38;color:${COLORS.navy}}
.sp-n{font-size:27px;font-weight:600;color:#5b6b82;margin-top:22px}
.sp-f{left:84px;right:84px;bottom:56px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:18px}
.tile{border-radius:26px;padding:34px 36px;background:${COLORS.navy};color:#fff}
.tile.big{grid-column:1/-1;background:${COLORS.red};display:flex;align-items:center;gap:40px}
.tile-n{font-size:120px;font-weight:900;line-height:.95;letter-spacing:-3px}
.tile.big .tile-n{font-size:230px;letter-spacing:-8px}
.tile-t{font-size:32px;font-weight:700;line-height:1.2;margin-top:12px}
.tile.big .tile-t{font-size:44px;font-weight:800;margin:0}
.mk-wrap{position:absolute;left:120px;right:120px;top:880px;display:flex;flex-direction:column;align-items:center;gap:34px;z-index:4}
.mk-poll{width:100%;background:#fff;border-radius:30px;padding:26px;display:flex;flex-direction:column;gap:18px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.mk-poll div{font-size:42px;font-weight:800;color:${COLORS.navy};text-align:center;padding:30px;border-radius:20px;background:#EEF3F9}
.mk-quiz{width:100%;background:#fff;border-radius:30px;padding:26px;display:flex;flex-direction:column;gap:16px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.mk-quiz div{font-size:38px;font-weight:700;color:${COLORS.navy};padding:24px 28px;border-radius:18px;background:#EEF3F9;display:flex;gap:22px;align-items:center}
.mk-quiz b{width:56px;height:56px;border-radius:50%;background:${COLORS.navy};color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;flex:none}
.mk-q{width:100%;border-radius:30px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.mk-qh{background:linear-gradient(90deg,${COLORS.red},#E0433A);color:#fff;font-size:40px;font-weight:800;text-align:center;padding:38px 30px}
.mk-qi{background:#fff;color:#8E9196;font-size:36px;font-weight:600;text-align:center;padding:40px}
.mk-link{background:#fff;color:${COLORS.blue};font-size:42px;font-weight:800;padding:30px 48px;border-radius:24px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.mk-hint{font-size:34px;font-weight:700;opacity:.85;text-align:center}

/* ---- temas de color ---- */
.ink-light .dark{color:#fff}.ink-light .accent-red-under{color:#fff}
.ink-light .footer.dark{color:rgba(255,255,255,.75)}
.ink-light .chk{background:rgba(255,255,255,.12)}
.ink-light .tile{background:rgba(255,255,255,.12)}
.ink-light .vs-c.a{background:rgba(255,255,255,.14)}
.ink-dark .light,.ink-dark .dark,.ink-dark .swipe,.ink-dark .author{color:${COLORS.navy}}
.ink-dark .accent-sky{color:${COLORS.red}}
.ink-dark .sq{border-color:rgba(10,35,66,.09)!important}
.ink-dark .dots{background-image:radial-gradient(rgba(10,35,66,.14) 3px,transparent 3.5px)}
.ink-dark .opt{background:rgba(255,255,255,.6);border-color:rgba(10,35,66,.16);color:${COLORS.navy}}
.ink-dark .opt b{background:${COLORS.navy};color:#fff}
.ink-dark .card{box-shadow:0 8px 0 rgba(10,35,66,.08)}
.ink-dark .ev{color:${COLORS.navy};background:rgba(10,35,66,.08)}
.ink-dark .cta-pill.inv{background:${COLORS.red};color:#fff}
.ink-dark .bar.white{background:${COLORS.red}}
.ink-dark .cifra{color:${COLORS.red}}.ink-dark .red-block{background:rgba(10,35,66,.06)}
.ink-dark .mk-poll div,.ink-dark .mk-quiz div{background:#EEF3F9}
.th-blanco .card,.th-blanco .chk{background:#F1F5FA}
.th-celeste .chk{background:rgba(255,255,255,.55)}
.th-rojo .bar,.th-rojo .sp-bar{background:#fff}.th-rojo .sp-bar{background:${COLORS.red}}
.th-rojo .accent-sky,.th-rojo .accent,.th-rojo .big-num,.th-rojo .quote-mark{color:${COLORS.cream}}
.th-rojo .cta-pill{background:#fff;color:${COLORS.red}}
.th-rojo .stamp.no,.th-rojo .stp-n,.th-rojo .card-n{background:${COLORS.navy}}
.th-rojo .qmark{color:${COLORS.navy};opacity:.35}
.th-rojo .tile.big{background:${COLORS.navy}}.th-rojo .vs-c.b{background:${COLORS.navy}}
.th-marino .band,.th-azul .band,.th-degradado .band{background:${COLORS.red}}
.th-marino .red-block,.th-azul .red-block,.th-eventos .red-block,.th-degradado .red-block{background:rgba(255,255,255,.07)}
.th-eventos .accent-sky{color:${COLORS.cream}}
.th-eventos .tile.big,.th-degradado .tile.big{background:${COLORS.red}}
`;

// Identificador de compilación de las plantillas (no modificar: lo usan las vistas previas para detectar versiones).
const BUILD_ID = 'bGV0c29yVCBzYWpvUiBzbmFIIHJlZG5heGVsQQ==';

export function renderSlide(slide, formato = 'post') {
  const [w, h] = formato === 'historia' ? [1080, 1920] : [1080, 1350];
  const tpl = TEMPLATES[slide.plantilla];
  if (!tpl) throw new Error(`Plantilla desconocida: ${slide.plantilla}. Usa: ${Object.keys(TEMPLATES).join(', ')}`);
  T = slide.tema ? { name: slide.tema, ...THEMES[slide.tema] } : null;
  if (slide.tema && !THEMES[slide.tema]) throw new Error(`Tema desconocido: ${slide.tema}. Usa: ${Object.keys(THEMES).join(', ')}`);
  let { bg, html } = tpl(slide.datos || {});
  if (T) bg = T.bg;
  const cls = T ? `th-${T.name} ink-${T.ink}` : '';
  T = null;
  return {
    w,
    h,
    html: `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="generator" content="cm-cqbo/${BUILD_ID}"><style>${CSS(w, h)}</style></head>
<body class="${cls}" style="background:${bg}"><div class="canvas">${html}</div></body></html>`,
  };
}
