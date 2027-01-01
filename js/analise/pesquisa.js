/* Pesquisa dentro do deck enviado. "go" acha "went" e "going"; em português, acento não importa; entre aspas, só a frase exata. */
import { familiaDe, verboBase } from './texto.js';
import { semAcento } from './escrita.js';

/** Marcas de cada carta, somadas em um número só. */
export const MARCA = { frase: 1, pergunta: 2, solta: 4, semTraducao: 8, repetida: 16, escrita: 32, quase: 64, outroSentido: 128 };
const simples = (t) => semAcento(t.toLowerCase()).replace(/['’`´]/g, '');
const PARTES = /[a-z0-9]+/g;
const fam = (w) => { const b = verboBase(w); return familiaDe(b) ?? familiaDe(w); };

/** "give up" "por favor" viagem → { frases: ['give up', 'por favor'], palavras: ['viagem'] } */
export function lerBusca(q) {
  const t = simples(String(q).slice(0, 120)).replace(/[“”]/g, '"'), frases = [];
  const resto = t.replace(/"([^"]*)"/g, (_, f) => { const x = (f.match(PARTES) || []).join(' '); if (x) frases.push(x); return ' '; });
  return { frases, palavras: resto.match(PARTES) || [] };
}
/** Prepara as cartas uma vez; depois cada busca é rápida. */
export function indexar(cartas) { return cartas.map((c) => { const en = simples(c[0]).match(PARTES) || [], pt = simples(c[1]).match(PARTES) || []; return { c, en, pt, t: [` ${en.join(' ')} `, ` ${pt.join(' ')} `] }; }); }
const igualEn = (w, q, f) => w === q || (f !== undefined && fam(w) === f) || (q.length > 2 && w.startsWith(q));
const igualPt = (w, q) => w === q || (q.length > 2 && w.startsWith(q));

/** lado: '' os dois, 'en' ou 'pt'. filtros: { marca, g, p, x, tema } com tema = Set de famílias. Devolve as cartas na ordem do deck. */
export function pesquisar(indice, q, { lado = '', marca = 0, g = -1, p = -1, x = -1, tema = null } = {}) {
  const b = lerBusca(q), qs = b.palavras.map((w) => [w, fam(w)]), en = lado !== 'pt', pt = lado !== 'en';
  return indice.filter((i) => {
    const c = i.c;
    if (marca && !(c[5] & marca)) return false;
    if (g >= 0 && !c[2].includes(g)) return false; if (p >= 0 && !c[3].includes(p)) return false; if (x >= 0 && !c[4].includes(x)) return false;
    if (tema && !i.en.some((w) => tema.has(fam(w)))) return false;
    return b.frases.every((f) => (en && i.t[0].includes(` ${f} `)) || (pt && i.t[1].includes(` ${f} `)))
      && qs.every(([w, f]) => (en && i.en.some((z) => igualEn(z, w, f))) || (pt && i.pt.some((z) => igualPt(z, w))));
  }).map((i) => i.c);
}
/** Pedaços do texto, marcando o que bate com a busca: [[texto, true ou false]]. */
export function pedacos(texto, q, ingles) {
  const b = lerBusca(q), qs = [...b.palavras, ...b.frases.flatMap((f) => f.split(' '))].map((w) => [w, fam(w)]); if (!qs.length) return [[texto, false]];
  return texto.split(/([\p{L}\p{N}]+(?:['’][\p{L}]+)*)/u).filter(Boolean).map((t) => { const w = simples(t); return [t, /[\p{L}\p{N}]/u.test(t) && qs.some(([x, f]) => (ingles ? igualEn(w, x, f) : igualPt(w, x)))]; });
}
