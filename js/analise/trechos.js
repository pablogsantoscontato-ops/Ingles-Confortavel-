/* Reconhece expressões inteiras ou com pequenas mudanças que não alteram o sentido.
   "Do you need any help?" conta para "Do you need help", e "She took a long shower" para "take a shower".
   O que muda o sentido nunca é ignorado: not, never, no, preposições e as palavras principais. */
import { PALAVRAS, familiaDe, verboBase, palavras, ehPalavra, ehBase } from './texto.js';

const S = (t) => new Set(t.split(' '));
// palavras que podem entrar no meio sem mudar a expressão
const ENCHE = S('a an the some any this that these those my your his her our their really very just little bit actually even quite pretty totally always still also too so such honestly definitely probably absolutely completely certainly ever usually often sometimes already please of lot lots more extra enough all both big small good great nice long quick short new old bad huge hot cold warm whole few other another kind sort real terrible serious simple close special deep');
const ARTIGO = S('a an the some any this that another'), POSSE = S('my your his her our their'), SUJEITO = S('i we they he she'), QUALQUER = new Set([...ARTIGO, ...POSSE, ...S('these those one two')]);
const IGUAIS = ['do does did', 'am is are was were be been', 'have has had having', 'can could', 'me him her us them', 'mom mum', 'okay ok'].map(S);
// gramática pura: sozinha não diz qual é a expressão
const VAZIAS = S("i you he she it we they me him her us them my your his our their a an the some any this that these those there here what when where who why how which am is are was were be been do does did have has had having will would can could should may might must not no to of in on at for with by from up down out off over about as so if and or but because then than too also just now well all one ain't y'all will");
// dizem um pouco, mas só valem junto de outras
const FRACAS = S('see know mean get got go going come time way day first last least far end thing point place good great nice like think say take make let doing sure great things');
const NAO_CORTA = S('to and but or so if when because that what who not never no from with for while where how then i he she we they is are was were will would can could should do does did have has had at in on into than as after before until since');
const SEGUE = S('and but so or because when if for in on at with from to today now since i you he she we they too yesterday tomorrow right again last this every'), ABRE = S('and but so well oh yeah yes no ok okay like hey wow because ah hmm'), FECHA = S('and but so now then too thanks thank guys man dude bro');

export const limpa = (v) => v.replace(/^[~=^]+/, '').replace(/[$%]$/, '');
const fam = (w) => { const b = verboBase(w); return familiaDe(b) ?? b; }; // made → make

/** Uma variação da lista → regra de busca. Prefixos: ~ todas as formas do verbo, = só exata, ^ começa a frase, e $ no fim: termina ali. */
function regra(v, i) {
  const pref = /^[~=^]*/.exec(v)[0], t = palavras(limpa(v).replace(/_/g, 'zzz')).filter(ehPalavra), verbo = pref.includes('~');
  const fortes = t.filter((w) => w !== 'zzz' && !VAZIAS.has(w) && !FRACAS.has(w)), fracas = t.filter((w) => FRACAS.has(w));
  const solta = !pref.includes('=') && t.length > 1 && (verbo || fortes.length > 0 || (fracas.length > 0 && t.length >= 4));
  return { i, t, verbo, solta, comeca: pref.includes('^'), termina: v.endsWith('$'), semVerbo: v.endsWith('%'), fortes };
}
const bate = (p, w, r, j) => {
  if (p === w) return true;
  if (p === 'zzz') return true;
  if (r.verbo && j === 0) return fam(p) === fam(w);
  if (!r.solta) return false;
  if (POSSE.has(p)) return POSSE.has(w);
  if (ARTIGO.has(p) && p !== 'that' && p !== 'this') return QUALQUER.has(w);
  if (SUJEITO.has(p)) return SUJEITO.has(w);
  for (const g of IGUAIS) if (g.has(p)) return g.has(w);
  return !VAZIAS.has(p) && !VAZIAS.has(w) && fam(p) === fam(w);
};
/** Tenta casar a partir da posição s. Devolve o índice seguinte ao fim, ou -1. */
function casar(r, so, pausa, s) {
  const { t, solta, verbo } = r, maxPulo = solta ? 3 : 0;
  const ir = (j, k) => {
    if (j === t.length) return k;
    for (let pulo = 0; pulo <= maxPulo && k + pulo < so.length; pulo++) {
      if (pulo) { const w = so[k + pulo - 1]; if (pausa[k + pulo - 2] || !(ENCHE.has(w) || (w.length > 4 && w.endsWith('ly')) || (verbo && j === t.length - 1 && !NAO_CORTA.has(w)))) break; }
      if (bate(t[j], so[k + pulo], r, j)) { const f = ir(j + 1, k + pulo + 1); if (f > 0) return f; }
    }
    // "make a mistake" também vale no plural, sem artigo: "make mistakes"
    if (solta && (t[j] === 'a' || t[j] === 'an') && j === t.length - 2 && k < so.length && so[k] !== t[j + 1] && so[k].endsWith('s') && fam(so[k]) === fam(t[j + 1])) return k + 1;
    return -1;
  };
  return bate(t[0], so[s], r, 0) ? ir(1, s + 1) : -1;
}

/** Monta o buscador para uma lista de expressões, cada uma com suas variações. */
export function criarBuscador(listas) {
  const regras = [];
  listas.forEach((vs, i) => vs.forEach((v) => {
    const r = regra(v, i); regras.push(r);
    // "I have no idea" vale também em "Do you have any idea", "She has no idea": o pedaço depois do sujeito basta quando é forte
    const corte = r.solta && !r.comeca && r.t[0] === 'i' ? (r.t[1] === 'am' ? 2 : 1) : 0, resto = r.t.slice(corte);
    if (corte && resto.length >= 2 && (r.fortes.length || resto.length >= 4)) regras.push({ ...r, t: resto });
  }));
  const ini = new Map(), por = (w, r) => { if (!ini.has(w)) ini.set(w, new Set()); ini.get(w).add(r); };
  for (const r of regras) {
    const p = r.t[0]; por(p, r);
    if (r.verbo || (r.solta && !VAZIAS.has(p))) { const k = familiaDe(p); if (k !== undefined) [PALAVRAS[k].w, ...PALAVRAS[k].formas].forEach((w) => por(w, r)); por(`=${fam(p)}`, r); }
    if (r.solta) { if (SUJEITO.has(p)) SUJEITO.forEach((w) => por(w, r)); if (ARTIGO.has(p)) QUALQUER.forEach((w) => por(w, r)); if (POSSE.has(p)) POSSE.forEach((w) => por(w, r)); IGUAIS.forEach((g) => { if (g.has(p)) g.forEach((w) => por(w, r)); }); }
  }
  // "the mistake I made", "what decision did you make": objeto antes do verbo
  const INVERTE = S('make do take tell ask pay catch miss break save spend waste change'), inv = new Map();
  for (const r of regras) if (r.verbo && INVERTE.has(r.t[0]) && r.fortes.length && r.t.length <= 3 && !VAZIAS.has(r.t.at(-1)) && !r.t.includes('zzz')) { const k = fam(r.t.at(-1)); if (!inv.has(k)) inv.set(k, []); inv.get(k).push(r); }

  return {
    regras,
    achar(toks, achou) {
      const so = [], pausa = [];
      for (const t of toks) if (ehPalavra(t)) { so.push(t); pausa.push(false); } else if (so.length) pausa[so.length - 1] = true;
      for (let s = 0; s < so.length; s++) {
        for (const r of [...(ini.get(so[s]) || []), ...(ini.get(`=${fam(so[s])}`) || [])]) {
          if (achou.has(r.i)) continue;
          if (r.comeca && s && !pausa[s - 1] && !ABRE.has(so[s - 1])) continue;
          const f = casar(r, so, pausa, s); if (f < 0) continue;
          if (r.termina && f < so.length && !pausa[f - 1] && !(r.verbo ? SEGUE : FECHA).has(so[f])) continue;
          if (r.semVerbo && f + 1 < so.length && !pausa[f] && (ehBase(so[f]) || so[f] === 'up' || so[f] === 'by')) continue; // "is used to cut bread", "can't stand up"
          achou.add(r.i);
        }
        const l = inv.size ? inv.get(fam(so[s])) : null;
        if (l) for (const r of l) { if (achou.has(r.i)) continue; for (let k = s + 1; k <= s + 4 && k < so.length && !pausa[k - 1]; k++) if (fam(so[k]) === fam(r.t[0]) && so[k + 1] !== 'to') { achou.add(r.i); break; } }
      }
    },
  };
}

/** Para o que ainda falta: a carta que mais chega perto, com as mesmas palavras-chave na mesma frase. */
export function criarParecidas(buscador, faltam) {
  const por = new Map();
  for (const r of buscador.regras) {
    if (!faltam.has(r.i)) continue;
    const ch = [...new Set(r.t.filter((w) => w !== 'zzz' && !VAZIAS.has(w)).map(fam))]; if (ch.length < 2) continue;
    if (!por.has(ch[0])) por.set(ch[0], []); por.get(ch[0]).push({ i: r.i, ch });
  }
  return (toks) => { const f = new Set(toks.map(fam)), l = []; for (const k of f) for (const x of por.get(k) || []) if (x.ch.every((c) => f.has(c))) l.push(x.i); return l; };
}
