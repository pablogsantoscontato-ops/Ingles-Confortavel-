/* Do texto do cartão às palavras: limpeza, contrações, famílias e marcas de verbo. Sem acesso à tela: roda também no worker e nos testes. */
import { FREQUENCIA } from '../dados/frequencia.js';

/* ---------- Léxico: palavra → família, posição na lista e uso em legendas ---------- */
export const PALAVRAS = [];          // [{ w, n, verbo }] na ordem da lista
const FAMILIA = new Map();           // forma → índice em PALAVRAS
const EH_VERBO = new Set();
let total = 0;
FREQUENCIA.split('\n').forEach((linha, i) => {
  const [w, n, v, formas] = linha.split('|');
  PALAVRAS.push({ w, n: +n, verbo: v === 'v', formas: formas ? formas.split(' ') : [] });
  total += +n;
  if (!FAMILIA.has(w)) FAMILIA.set(w, i);
  if (formas) formas.split(' ').forEach((f) => { if (!FAMILIA.has(f)) FAMILIA.set(f, i); });
  if (v === 'v') EH_VERBO.add(w);
});
// a própria palavra sempre ganha da forma de outra família
PALAVRAS.forEach((p, i) => FAMILIA.set(p.w, i));
export const TOTAL_USO = total;
export const familiaDe = (w) => FAMILIA.get(w);

/* ---------- Formas irregulares: base passado particípio ---------- */
const IRREG = `be was,were been|have had had|do did done|go went gone|get got gotten,got|make made made|say said said|see saw seen|come came come|take took taken|know knew known
think thought thought|give gave given|tell told told|find found found|leave left left|feel felt felt|become became become|keep kept kept|hold held held|bring brought brought|begin began begun
write wrote written|sit sat sat|stand stood stood|hear heard heard|let let let|mean meant meant|meet met met|pay paid paid|send sent sent|build built built|spend spent spent|fall fell fallen|buy bought bought
catch caught caught|teach taught taught|lose lost lost|drive drove driven|eat ate eaten|drink drank drunk|forget forgot forgotten|wake woke woken|wear wore worn|choose chose chosen|speak spoke spoken
break broke broken|throw threw thrown|fly flew flown|grow grew grown|draw drew drawn|ride rode ridden|sing sang sung|swim swam swum|hide hid hidden|read read read|run ran run|win won won|sleep slept slept
sell sold sold|lie lay lain|lay laid laid|steal stole stolen|shoot shot shot|fight fought fought|bite bit bitten|blow blew blown|shake shook shaken|swear swore sworn|stick stuck stuck|strike struck struck
dig dug dug|hang hung hung|lead led led|lend lent lent|light lit lit|burn burnt burnt|dream dreamt dreamt|learn learnt learnt|freeze froze frozen|tear tore torn|rise rose risen|ring rang rung|sink sank sunk
deal dealt dealt|seek sought sought|sweep swept swept|bend bent bent|beat beat beaten|bleed bled bled|feed fed fed|forgive forgave forgiven|understand understood understood|cut cut cut|put put put|set set set
shut shut shut|hit hit hit|hurt hurt hurt|cost cost cost|bet bet bet|quit quit quit|spread spread spread|show showed shown|prove proved proven|wind wound wound|overcome overcame overcome`.replace(/\n/g, '|').split('|').map((l) => l.trim().split(' '));
const PASSADO = new Map(), PARTICIPIO = new Map();
IRREG.forEach(([b, p, n]) => { EH_VERBO.add(b); p.split(',').forEach((x) => PASSADO.set(x, b)); n.split(',').forEach((x) => PARTICIPIO.set(x, b)); });
`work love like help need want drink dream call play talk walk look turn try use live ask stop start stay watch wait move change open close check care worry plan visit study cook clean travel answer
rest smile laugh cry sign order book fix pick hope wish thank mind matter dance exercise practice pass rain snow cheer hurry mess end point drop follow sleep park guess sound text email google trust name fire
damage surprise wrap wrap trick fool stress list share charge rush cheat bother`.split(/\s+/).forEach((v) => EH_VERBO.add(v));
['being', 'left', 'like', 'well', 'saw', 'felt', 'fell', 'found', 'wound', 'ground', 'lit', 'led'].forEach((w) => w !== 'like' && EH_VERBO.delete(w));
const NAO_ING = new Set('thing nothing something anything everything morning evening king ring spring string wing during ceiling wedding building clothing interesting exciting boring amazing sing bring swing cling sting sibling darling pudding embarrassing annoying disgusting surprising confusing charming sterling'.split(' '));
const NAO_ED = new Set('bed red need speed seed feed blood hundred indeed naked wicked sacred shed bleed breed weed greed exceed succeed proceed embed tired bored excited interested worried scared married embarrassed confused'.split(' '));

/** Marcas: B forma básica, S terceira pessoa, P passado, N particípio, G -ing. */
const marcasCache = new Map();
function marcas(w) {
  let m = marcasCache.get(w);
  if (m !== undefined) return m;
  m = '';
  const i = FAMILIA.get(w), base = i === undefined ? null : PALAVRAS[i].w;
  const v = (b) => b && EH_VERBO.has(b);
  if (w === 'be') m = 'B';
  else if (['am', 'is', 'are', 'us', 'this', 'his', 'its', 'yes', 'always'].includes(w)) m = '';
  else if (w === 'was') m = 'P';
  else {
    if (EH_VERBO.has(w)) m += 'B';
    if (w.endsWith('s') && !w.endsWith('ss') && ((base !== w && v(base)) || v(w.slice(0, -1)))) m += 'S'; // "lives" é de life e de live
    if (PASSADO.has(w)) m += 'P';
    if (PARTICIPIO.has(w)) m += 'N';
    if (w.length > 3 && w.endsWith('ed') && !NAO_ED.has(w) && !PASSADO.has(w)) m += 'PN';
    if (w.length > 4 && w.endsWith('ing') && !NAO_ING.has(w)) m += 'G';
  }
  marcasCache.set(w, m);
  return m;
}
/** Verbo na forma básica, para achar phrasal verbs ("ran" → "run", "left" → "leave"). */
export function verboBase(w) {
  const b = PASSADO.get(w) || PARTICIPIO.get(w); if (b) return b;
  // "saving" e "acting" têm entrada própria na lista, mas também são formas de save e act
  const g = w.length > 5 && !NAO_ING.has(w) && /^(.+)ing$/.exec(w); if (g) for (const x of [g[1], `${g[1]}e`, /(.)\1$/.test(g[1]) ? g[1].slice(0, -1) : '']) if (EH_VERBO.has(x)) return x;
  const i = FAMILIA.get(w); if (i !== undefined) return PALAVRAS[i].w;
  return w;
}

/* ---------- Limpeza do campo do Anki ---------- */
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', mdash: ' - ', ndash: ' - ' };
export function limparCampo(txt) {
  return String(txt || '')
    .replace(/<(style|script)\b[^>]{0,500}>[\s\S]*?(?:<\/\1\s*>|$)/gi, ' ')
    .replace(/\[sound:[^\]]{0,300}\]|\[anki:[^\]]{0,300}\]/gi, ' ')
    .replace(/\{\{c\d+::([\s\S]{0,400}?)(?:::[^}]{0,200})?\}\}/g, '$1')
    .replace(/<\/?(?:b|i|u|em|strong|span|font|mark|a|sub|sup|small)(?:\s[^<>]{0,1000})?>/gi, '')
    .replace(/<[^<>]{0,2000}>/g, ' ')
    .replace(/&#(x?)([0-9a-f]{1,6});/gi, (_, h, n) => { const c = parseInt(n, h ? 16 : 10); return c > 31 && c < 0x110000 ? String.fromCodePoint(c) : ' '; })
    .replace(/&([a-z]{2,6});/gi, (t, n) => ENTIDADES[n.toLowerCase()] ?? t)
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

/* ---------- Palavras, com contrações abertas ---------- */
const CONTR = { "can't": 'can not', "won't": 'will not', "shan't": 'shall not', cannot: 'can not', "let's": 'let us', "y'all": "y'all", "ain't": "ain't", "o'clock": "o'clock", "ma'am": "ma'am", "'cause": 'because', "'em": 'them', im: 'i am', dont: 'do not', didnt: 'did not', doesnt: 'does not', isnt: 'is not', cant: 'can not', ive: 'i have', youre: 'you are', thats: 'that is', "c'mon": 'come on' };
const COM_S = new Set('he she it that what who where when how why there here this everything something nothing everyone everybody someone somebody nobody one'.split(' '));
// "she's worked here" é has; "it's broken" é is
const HAS = new Set('been got had worked lived seen known become heard eaten come grown taken given written met studied learned tried gone always never already'.split(' '));
const SEG_IS = new Set('not a an the going so very really too just my your his her our their'.split(' '));

// "he's finished his homework": particípio com objeto logo depois só pode ser has
const OBJETO = new Set('a an the my your his her our their it me him us them this that'.split(' '));
const temObjeto = (c, j) => marcas(c[j] || '').includes('N') && OBJETO.has(c[j + 1] || '');

/** Uma frase → lista de palavras em minúsculas, mais "," e "?" quando ajudam a entender a estrutura. */
export function palavras(frase) {
  const crus = frase.toLowerCase().replace(/[’‘`´]/g, "'").normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .match(/[a-z]+(?:'[a-z]+)*|'(?:cause|em)\b|[,;:?]/g) || [];
  const out = [];
  for (let i = 0; i < crus.length; i++) {
    const t = crus[i], prox = crus[i + 1] || '';
    if (/^[,;:?]$/.test(t)) { out.push(t === '?' ? '?' : ','); continue; }
    if (Object.hasOwn(CONTR, t)) { out.push(...CONTR[t].split(' ')); continue; }
    let m;
    if ((m = /^([a-z]+)n't('ve)?$/.exec(t))) { out.push(m[1], 'not'); if (m[2]) out.push('have'); continue; }
    if ((m = /^([a-z]+)'(m|re|ve|ll|d|s)('ve)?$/.exec(t))) {
      const [, b, s, ve] = m; out.push(b);
      if (s === 'm') out.push('am');
      else if (s === 're') out.push('are');
      else if (s === 've') out.push('have');
      else if (s === 'll') out.push('will');
      else if (s === 'd') { let j = i + 1; while (/^(not|never|already|just|always|ever)$/.test(crus[j] || '')) j++; const mk = marcas(crus[j] || ''); out.push(prox === 'better' || (mk.includes('N') && !mk.includes('B')) ? 'had' : 'would'); }
      else if (COM_S.has(b) || SEG_IS.has(prox) || marcas(prox).includes('G')) { const q = /^(already|never|always|just|also|only|not)$/.test(prox) ? crus[i + 2] || '' : prox; out.push((HAS.has(q) && b !== 'here') || temObjeto(crus, prox === q ? i + 1 : i + 2) || (/^(?:what|where|who|how)$/.test(b) && /^(?:he|she|it)$/.test(prox) && /^(?:been|got|done|gone|said)$/.test(crus[i + 2] || '')) ? 'has' : 'is'); }
      else if (/^(?:been|gone|got)$/.test(prox)) out.push('has'); // "my brother's been sick"
      if (ve) out.push('have');
      continue;
    }
    out.push(t.replace(/'.*$/, (r) => (r === "'s" ? '' : r)));
  }
  return out;
}
export const ehPalavra = (t) => t !== ',' && t !== '?';
/** Frases de um cartão. "?" fica, para reconhecer perguntas. */
export function frases(txt) {
  return (txt.match(/[^.!?\n]+[.!?]*/g) || []).map((f) => f.trim()).filter((f) => /[a-z]/i.test(f));
}
/** Escrita usada pelos padrões: " i: have:BN been:N working:G ?:" */
export const codificar = (toks) => toks.map((t) => ` ${t}:${ehPalavra(t) ? marcas(t) : ''}`).join('') + ' ';
/** Verbo na forma básica? */
export const ehBase = (w) => EH_VERBO.has(w);
