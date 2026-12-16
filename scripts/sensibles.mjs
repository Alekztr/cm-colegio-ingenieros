// Clasifica cada post según marca/temas-restringidos.md:
//   rapida    -> contenido atemporal (efemérides, datos, trivias): se puede aprobar en lote
//   doble     -> coyuntura o postura del Colegio: requiere dos aprobaciones de personas distintas
//   bloqueado -> tema restringido (política partidista, juicios abiertos, etc.): no se puede aprobar
// Un post también puede marcarse a mano con "revision": "doble" en plan.json.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sinTildes = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let reglas = null;
function cargar() {
  if (reglas) return reglas;
  reglas = { bloqueado: [], doble: [] };
  const f = join(ROOT, 'marca', 'temas-restringidos.md');
  if (!existsSync(f)) return reglas;
  let seccion = null;
  for (const l of readFileSync(f, 'utf8').split('\n')) {
    if (/^##\s+Bloqueados/i.test(l)) seccion = 'bloqueado';
    else if (/^##\s+Requieren doble/i.test(l)) seccion = 'doble';
    else if (/^##/.test(l)) seccion = null;
    else if (seccion && /^-\s+[^:]+:/.test(l)) {
      const [tema, palabras] = l.replace(/^-\s+/, '').split(/:(.*)/s);
      reglas[seccion].push({ tema: tema.trim(), palabras: palabras.split(',').map((p) => sinTildes(p.trim())).filter(Boolean) });
    }
  }
  return reglas;
}

const textoDe = (p) => sinTildes([p.tema, p.caption, p.primerComentario, ...(p.slides || []).map((s) => JSON.stringify(s.datos || {}))].join(' ').replace(/\[\[|\]\]/g, ''));
const contiene = (texto, palabra) => new RegExp(`(^|[^a-z0-9])${palabra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(texto);

export function clasificar(p) {
  const r = cargar();
  const t = textoDe(p);
  const hallados = (lista) => lista.map((g) => ({ tema: g.tema, palabras: g.palabras.filter((w) => contiene(t, w)) })).filter((g) => g.palabras.length);
  const bloq = hallados(r.bloqueado);
  if (bloq.length) return { nivel: 'bloqueado', motivos: bloq.map((g) => `${g.tema} (${g.palabras.join(', ')})`) };
  const dob = hallados(r.doble);
  if (dob.length || p.revision === 'doble') return { nivel: 'doble', motivos: [...(p.revision === 'doble' ? ['marcado a mano en plan.json'] : []), ...dob.map((g) => `${g.tema} (${g.palabras.join(', ')})`)] };
  return { nivel: 'rapida', motivos: [] };
}

export const ETIQUETA = { rapida: 'rápida (se puede aprobar en lote)', doble: 'DOBLE REVISIÓN (dos personas distintas)', bloqueado: 'BLOQUEADO (tema restringido)' };
