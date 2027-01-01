/* Linguagem curtinha para descrever estruturas do inglês, traduzida para expressões regulares.
   Cada parte separada por espaço vale por uma palavra:
     a/b/c   uma destas palavras          @B @S @P @N @G   verbo na forma básica, terceira pessoa, passado, particípio, -ing
     =classe uma palavra da classe        _                qualquer palavra         *er  palavra terminada em "er"
     x|y     uma coisa ou outra           ? * {0,2}        repetição (no fim da parte)
     !x      a próxima NÃO é x            <!x              a anterior NÃO é x       x+y  x seguida de y
     ^  $    começo e fim da frase        ,  ?             vírgula e interrogação */
export const CLASSES = {
  sj: "i/you/he/she/it/we/they/this/that/there/everyone/everybody/someone/somebody/anyone/anybody/nobody/people/y'all",
  obj: 'me/you/him/her/it/us/them/people/everyone/someone/anyone',
  det: 'the/a/an/my/your/his/her/our/their/this/that/these/those/some',
  adv: 'not/never/ever/just/already/always/also/only/really/still/even/probably/actually/recently/finally/usually/often/sometimes/definitely/almost/all/both/so/now/currently/kind',
  aux: 'do/does/did/am/is/are/was/were/have/has/had/will/would/can/could/should/must/might/may',
  pron: 'i/you/he/she/it/we/they',
  parente: 'mom/mother/dad/father/brother/sister/son/daughter/wife/husband/boyfriend/girlfriend/friend/boss/neighbor/teacher/roommate/uncle/aunt/cousin/grandma/grandpa/grandmother/grandfather/dog/cat/phone/car/job/head/back/stomach',
  modal: 'will/would/can/could/should/must/might/may/not',
  adjn: 'been/had/done/gone/got/gotten/come/become/used/supposed/married/tired/scared/bored/excited/interested/worried/left/let/run/put/set/read/cut/hit/bet/quit/red/shed/meant/kept/felt/become/drunk/finished/cost/hurt/closed/broken/lost/crowded/surprised/pleased/disappointed/annoyed/located/exhausted/relaxed/stressed',
};
const TOK = (w) => ` ${w}:[BSPNG]*(?= )`;
function atomo(a) {
  if (a === '^') return '^';
  if (a === '$') return '(?: [,?]:(?= ))* $';
  if (a === '_') return TOK("[a-z'-]+");
  if (a === ',' || a === '?') return ` [${a}]:(?= )`;
  if (a.startsWith('@')) return ` [a-z']+:[BSPNG]*${a[1]}[BSPNG]*(?= )`;
  if (a.startsWith('=')) return atomo(CLASSES[a.slice(1)]);
  return TOK(`(?:${a.split('/').map((w) => (w.startsWith('*') ? `[a-z]{2,}${w.slice(1)}` : w)).join('|')})`);
}
// "a/b/=classe" vira alternativas; "x+y" vira sequência
const parte = (p) => p.split('|').map((alt) => {
  const itens = alt.split('/');
  const comuns = itens.filter((x) => !x.includes('+') && !x.startsWith('=') && !x.startsWith('@')), outros = itens.filter((x) => !comuns.includes(x));
  return [...(comuns.length ? [atomo(comuns.join('/'))] : []), ...outros.map((x) => (x.includes('+') ? x.split('+').map(atomo).join('') : atomo(x)))].join('|');
}).join('|');

export function compilar(padrao) {
  const fonte = padrao.split(' ').map((p) => {
    if (p === '^' || p === '$' || p === ',' || p === '?') return atomo(p);
    let antes = '', rep = '', m;
    if (p.startsWith('<!')) { const x = p.slice(2); return x === '^' ? '(?<!^)' : `(?<!${parte(x).replaceAll('(?= )', '')})(?= )`; }
    if (p.startsWith('!')) return `(?!${parte(p.slice(1))})`;
    if ((m = /(\?|\*|\{\d,\d\})$/.exec(p)) && p.length > m[1].length) { rep = m[1]; p = p.slice(0, -rep.length); }
    return `${antes}(?:${parte(p)})${rep}`;
  }).join('');
  return new RegExp(fonte);
}

/* ---------- Condicionais: olham a frase inteira ---------- */
const TEM_IF = / if:/, INDIRETO = / (?:ask|asks|asked|asking|tell|told|wonder|wondered|see|know|check|find out):[BSPNG]* (?:me|you|him|her|us|them):[BSPNG]* if:| (?:know|knows|knew|wonder|wondering|ask|asked|asking|sure|see|check|tell me|care|mind|remember|even|as|only|what|like):?[BSPNG]* if:/;
const TERCEIRO = / (?:would|could|might|should):[A-Z]*(?: not:)? (?:[a-z]+:[A-Z]* )?have:[A-Z]*(?: [a-z]+:[A-Z]*)? [a-z]+:[A-Z]*N/;
const SEGUNDO_IF = / if:(?: [a-z']+:[A-Z]*){1,3}? (?:were:|[a-z]+:[A-Z]*P|did:|could:)/, MODAL_2 = / (?:would|could|might):/;
const FUTURO = / (?:will|can|should|must|may|might|gonna|could):| going:G to:/;
const IMPERATIVO = compilar('^ please? @B'), IMPERATIVO_FIM = / ,: (?:please:B? |just: |then: |do:[A-Z]* not: )?(?!i:|you:|he:|she:|it:|we:|they:)[a-z]+:[A-Z]*B/;
/** 0 a 3, ou -1 se a frase não é condicional. */
export function tipoCondicional(cod) {
  if (!TEM_IF.test(cod) || INDIRETO.test(cod)) return -1;
  if (/ had:/.test(cod) && TERCEIRO.test(cod)) return 3;
  if (SEGUNDO_IF.test(cod) && MODAL_2.test(cod)) return 2;
  if (MODAL_2.test(cod) && !FUTURO.test(cod)) return 2;
  if (FUTURO.test(cod) || IMPERATIVO.test(cod) || IMPERATIVO_FIM.test(cod)) return 1;
  return cod.trim().split(' ').length >= 6 ? 0 : -1;
}
