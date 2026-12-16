// Banco de reserva: posts y historias "atemporales" ya APROBADOS y sin fecha, que se usan cuando
// la persona responsable no alcanza a aprobar o a entregar material. Así la cuenta nunca se detiene
// y nada se publica sin aprobación humana (lo de la reserva ya se aprobó antes).
//
// La reserva vive en contenido/reserva/plan.json (mismo esquema que un plan semanal, con "fecha": null).
// Pasa por para-aprobar/ → aprobados/ igual que cualquier post.
//
// Uso:
//   node scripts/reserva.mjs estado                       -> cuántos posts e historias aprobados quedan y para cuántos días alcanzan
//   node scripts/reserva.mjs cubrir <plan.json> [--desde AAAA-MM-DD] [--dias N]
//        -> en cada horario de esos días sin un post aprobado/programado, pone un post de la reserva.
//           Los borradores que ocupaban ese horario quedan "pospuestos" (no se pierden).
//   node scripts/reserva.mjs usar <plan.json> <AAAA-MM-DD> <HH:MM> [--id <idReserva>] [--pilar <pilar>]
//        -> pone un post específico (o el más antiguo de ese pilar) en esa fecha y hora.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registrar, syncAll } from './carpetas.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RES_PATH = join(ROOT, 'contenido', 'reserva', 'plan.json');
const HORARIOS = ['09:00', '13:00', '20:00'];
const MIN_DIAS = 5; // bajo esto, se avisa que hay que reponer la reserva

const leer = (p) => JSON.parse(readFileSync(p, 'utf8'));
const guardar = (p, d) => writeFileSync(p, JSON.stringify(d, null, 2));
const disponibles = (res, formato) => res.posts.filter((p) => p.estado === 'aprobado' && !p.usadoEn && (formato === 'historia' ? p.formato === 'historia' : p.formato !== 'historia'));

function cargarReserva() {
  if (!existsSync(RES_PATH)) {
    mkdirSync(dirname(RES_PATH), { recursive: true });
    guardar(RES_PATH, { semana: 'reserva', estado: 'reserva', posts: [] });
  }
  return leer(RES_PATH);
}

// Copia un post de la reserva al plan semanal, en fecha y hora, con sus imágenes.
function colocar(res, plan, planPath, r, fecha, hora) {
  const weekDir = dirname(planPath);
  const sufijo = r.formato === 'historia' ? `-h${plan.posts.filter((p) => p.fecha === fecha && p.formato === 'historia').length + 1}` : '';
  const id = `${fecha}-${hora.replace(':', '')}${sufijo}`;
  mkdirSync(join(weekDir, 'img'), { recursive: true });
  const imagenes = (r.imagenes || []).map((src, i) => {
    const dest = `img/${id}-${i + 1}.jpg`;
    copyFileSync(join(dirname(RES_PATH), src), join(weekDir, dest));
    return dest;
  });
  const nuevo = { ...structuredClone(r), id, fecha, hora, imagenes, estado: 'aprobado', origen: `reserva:${r.id}` };
  delete nuevo.usadoEn; delete nuevo.socialyncId;
  plan.posts.push(nuevo);
  r.usadoEn = id;
  registrar('aprobado (desde reserva)', nuevo, { via: `reserva ${r.id}` });
  return nuevo;
}

const [cmd, ...rest] = process.argv.slice(2);
const opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : null);

if (cmd === 'estado') {
  const res = cargarReserva();
  const feed = disponibles(res, 'feed'), hist = disponibles(res, 'historia');
  const porPilar = feed.reduce((a, p) => ((a[p.pilar] = (a[p.pilar] || 0) + 1), a), {});
  const dias = Math.floor(feed.length / HORARIOS.length);
  console.log(`Reserva aprobada: ${feed.length} posts de feed (${dias} días) y ${hist.length} historias.`);
  console.log(`Por pilar: ${Object.entries(porPilar).map(([k, v]) => `${k} ${v}`).join(' · ') || '—'}`);
  const borr = res.posts.filter((p) => p.estado === 'borrador').length;
  if (borr) console.log(`${borr} piezas de reserva esperan aprobación en para-aprobar/.`);
  if (dias < MIN_DIAS) console.log(`⚠ La reserva alcanza para menos de ${MIN_DIAS} días: el Agente de Planificación debe proponer piezas nuevas.`);
} else if (cmd === 'cubrir' || cmd === 'usar') {
  const planPath = resolve(rest[0] || '');
  if (!existsSync(planPath)) { console.error('Indica el plan: contenido/<semana>/plan.json'); process.exit(1); }
  const plan = leer(planPath);
  const res = cargarReserva();
  const puestos = [];
  if (cmd === 'usar') {
    const [, fecha, hora] = rest;
    const pool = disponibles(res, 'feed').filter((p) => (!opt('--id') || p.id === opt('--id')) && (!opt('--pilar') || p.pilar === opt('--pilar')));
    if (!pool.length) { console.error('No hay posts aprobados en la reserva que cumplan eso.'); process.exit(1); }
    puestos.push(colocar(res, plan, planPath, pool[0], fecha, hora));
  } else {
    const desde = opt('--desde') || new Date().toLocaleString('sv-SE', { timeZone: 'America/Santiago' }).slice(0, 10);
    const dias = Number(opt('--dias') || 7);
    const fechas = [...new Set(plan.posts.map((p) => p.fecha))].filter((f) => f && f >= desde).sort().slice(0, dias);
    for (const fecha of fechas) {
      for (const hora of HORARIOS) {
        const enSlot = plan.posts.filter((p) => p.fecha === fecha && p.hora === hora && p.formato !== 'historia');
        if (enSlot.some((p) => ['aprobado', 'programado', 'publicado'].includes(p.estado))) continue;
        const pool = disponibles(res, 'feed');
        if (!pool.length) { console.warn(`⚠ Reserva agotada: ${fecha} ${hora} queda vacío.`); continue; }
        // Evita repetir pilar en el mismo día.
        const pilaresDia = plan.posts.filter((p) => p.fecha === fecha && p.estado !== 'pospuesto').map((p) => p.pilar);
        const elegido = pool.find((p) => !pilaresDia.includes(p.pilar)) || pool[0];
        enSlot.forEach((p) => { if (p.estado === 'borrador') { p.estado = 'pospuesto'; p.id = `${p.id}-pospuesto`; } });
        puestos.push(colocar(res, plan, planPath, elegido, fecha, hora));
      }
      // Al menos una historia por día.
      if (!plan.posts.some((p) => p.fecha === fecha && p.formato === 'historia' && p.estado === 'aprobado')) {
        const h = disponibles(res, 'historia')[0];
        if (h) puestos.push(colocar(res, plan, planPath, h, fecha, '12:00'));
      }
    }
  }
  guardar(planPath, plan);
  guardar(RES_PATH, res);
  console.log(puestos.length ? puestos.map((p) => `✓ ${p.id} ← ${p.origen} (${p.pilar}, ${p.tema || p.formato})`).join('\n') : 'No había horarios sin cubrir.');
  syncAll();
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 16).join('\n'));
}
