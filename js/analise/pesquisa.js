/* Pesquisa dentro do deck enviado. "go" acha "went" e "going"; em português, acento não importa; entre aspas, só a frase exata. */
import { familiaDe, verboBase } from './texto.js';
import { raizDe } from './raizes.js';
import { semAcento } from './escrita.js';

/** Marcas de cada carta, somadas em um número só. */
export const MARCA = { frase: 1, pergunta: 2, solta: 4, semTraducao: 8, repetida: 16, escrita: 32, quase: 64, outroSentido: 128, devolver: 256, seguir: 512, reagir: 1024, tempo: 2048, hesitar: 4096, emendar: 8192, reduzida: 16384, dialogo: 32768 }; // os oito últimos: js/analise/troca.js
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
/** modo: familia (go, went, going), exata (só go) ou raiz (happy, unhappy, happiness). */
const igualEn = (w, q, f, modo) => w === q || (modo !== 'exata' && ((f !== undefined && (fam(w) === f || (modo === 'raiz' && raizDe(fam(w)) === raizDe(f)))) || (q.length > 2 && w.startsWith(q))));
const igualPt = (w, q, modo) => w === q || (modo !== 'exata' && q.length > 2 && w.startsWith(q));

/** lado: '' os dois, 'en' ou 'pt'. filtros: { marca, g, p, x, tema } com tema = Set de famílias. Devolve as cartas na ordem do deck. */
export function pesquisar(indice, q, { lado = '', modo = 'familia', faixa = 0, marca = 0, marca2 = 0, g = -1, p = -1, x = -1, tema = null } = {}) {
  const b = lerBusca(q), qs = b.palavras.map((w) => [w, fam(w)]), en = lado !== 'pt', pt = lado !== 'en';
  return indice.filter((i) => {
    const c = i.c;
    if (marca && !(c[5] & marca)) return false; if (marca2 && !(c[5] & marca2)) return false;
    if (g >= 0 && !c[2].includes(g)) return false; if (p instanceof Set ? !c[3].some((k) => p.has(k)) : p >= 0 && !c[3].includes(p)) return false; if (x >= 0 && !c[4].includes(x)) return false;
    if (faixa && !naFaixa(i, faixa)) return false;
    if (tema && !i.en.some((w) => tema.has(fam(w)))) return false;
    return b.frases.every((f) => (en && i.t[0].includes(` ${f} `)) || (pt && i.t[1].includes(` ${f} `)))
      && qs.every(([w, f]) => (en && i.en.some((z) => igualEn(z, w, f, modo))) || (pt && i.pt.some((z) => igualPt(z, w, modo))));
  }).map((i) => i.c);
}
/** 1: todas entre as 1.000 mais usadas. 2: tem palavra de 1.001 a 3.000. 3: tem palavra mais rara. */
function naFaixa(i, n) { i.pos ??= (() => { let m = 0, meio = false; for (const w of i.en) { if (/\d/.test(w) || w.length < 2) continue; const k = CURTAS.has(w) ? 0 : fam(w) ?? 9e9; if (k > m) m = k; if (k >= 1000 && k < 3000) meio = true; } return { m, meio }; })(); return n === 1 ? i.pos.m < 1000 : n === 2 ? i.pos.meio : i.pos.m >= 3000; }
const CURTAS = new Set('im ive id ill youre youve youll youd hes shes its were weve well theyre theyve theyll thats whats wheres whos theres heres lets dont doesnt didnt isnt arent wasnt werent cant couldnt wont wouldnt shouldnt havent hasnt hadnt aint yall gonna wanna gotta'.split(' '));
/** Pedaços do texto, marcando o que bate com a busca: [[texto, true ou false]]. */
export function pedacos(texto, q, ingles, modo = 'familia') {
  const b = lerBusca(q), qs = [...b.palavras, ...b.frases.flatMap((f) => f.split(' '))].map((w) => [w, fam(w)]); if (!qs.length) return [[texto, false]];
  return texto.split(/([\p{L}\p{N}]+(?:['’][\p{L}]+)*)/u).filter(Boolean).map((t) => { const w = simples(t); return [t, /[\p{L}\p{N}]/u.test(t) && qs.some(([x, f]) => (ingles ? igualEn(w, x, f, modo) : igualPt(w, x, modo)))]; });
}
