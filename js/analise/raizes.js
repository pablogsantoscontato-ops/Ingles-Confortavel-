/* Palavras da mesma raiz: happy, happiness, unhappy, happily. Regras de prefixos e sufixos conferidas contra a lista do site. */
import { PALAVRAS, familiaDe } from './texto.js';
// parecem da mesma raiz, mas não são (ou o sentido se perdeu)
const NAO = new Set(`hardly lately shortly barely likely early family only belly jelly bully supply apply reply rely ally ugly lonely
number matter letter master sister corner flower tower shower power paper dinner summer better butter offer cover counter order river liver finger hammer ladder meter bitter pepper later water rather bother bumper cracker latter litter temper tender ginger cancer officer trigger border soldier barrier carrier career former latter feather leather weather mother father brother daughter gather together layer player's drawer poster locker rubber banner boxer charter chapter character quarter monster minister prayer passenger holder folder shoulder stranger danger anger hunger eager proper super copper supper slipper whisper buffer fever lever clever never ever over under per her after tiger lawyer layer leader's bur mister toaster roster foster plaster lobster oyster header filter sober timber member remember december october november september consider wonder surrender laser poker joker
business witness illness's harness department apartment moment comment element document compliment parliament cement experiment instrument argument's tournament garment basement
capable table cable stable vegetable constable liable
season reason prison person lesson poison bacon weapon cannon canon lemon common
station nation ration caution section session mission passion fashion mention portion potion lotion cushion million billion region religion legion union onion version pension tension mansion option question function junction fiction auction
body city party story pretty very any many every baby lady army enemy copy pity duty navy ivy county country century factory memory history victory theory glory theory belly holy ready study empty heavy lobby hobby puppy penny money honey monkey kidney turkey jersey journey valley alley
real deal meal seal final general animal hospital capital medal metal pedal rival oval royal loyal legal total local vocal signal journal ideal appeal reveal arrival's manual annual casual usual
under until unit uncle union unite uniform universe unique understand
display disease discuss dish district distance dispute distant disco disc discount disaster discover
ready real really red reach reply rest report record result return's reward remain remember remind remove repair repeat request require respect respond review reason receive recent recipe reduce refer refuse regard region regret regular relate release relief rely research reserve resist resort resource restore restaurant reveal revenge reverse recover relax relative represent recall recount remark reform resolve resign respect repress's rescue resident
inside into indeed index infant inform insult intend invest invite income input import important impress improve impact image immediate impose impulse invent inch interest incident increase industry inn indent inform incline intact intent intense instant instance instinct insist install insert inspect
mission missile miss mister misty
live listen often open even seven eleven garden chicken kitchen golden's written broken hidden children women men token siren raven heaven oven linen dozen happen
list exist assist insist resist twist wrist fist mist consist waist christ
active native motive relative detective captive cooperative festive
rubbish finish punish polish establish vanish publish perish varnish furnish cherish parish radish british english irish spanish fish dish wish
awful's belief bashful
pressure measure treasure leisure figure nature culture future picture lecture creature structure furniture temperature
price prince princess process access success
bargain captain certain curtain fountain mountain
purse nurse curse horse worse course source
tiny many pony deny
mate date rate state late plate climate private pirate debate
missing pass passage passenger message sausage village cottage garage manage damage image savage cabbage language average
trying spring string
pity ability's
cared scary's wary diary library military primary salary secretary january february
invaluable
candy handy dandy sandy brandy comedy tragedy remedy
bossy's
still hill
ferry merry sherry cherry berry
fairy dairy hairy's airy
count discount account
pose purpose suppose oppose expose compose
prove approve improve
press express depress impress compress suppress
dressing blessing
mustache
bear beard's
dirt
corporal coral floral moral mortal portal postal
offensive's expensive defensive's massive passive missive
ban banish bruise
unless untill unify
misery's artery battery celery gallery grocery
colony ceremony harmony
envy's
trolley volley barley parley
notion canal offence putty manic happy probation probable minion policy phony signor sonic faction hideous hospitality invoice honor mater fatal finance finer barren discard treaty former buddy carry missy dismiss trader's tradition vanity several impound commune communion gravy gravity curly irony ironic injury booty vacate ducky panic potty liter literal batter penal penance sandal cavity gorgeous petal petty inventory inhabit tally commend recommend admiral charity logic distract traction portable laden audition dispatch rotation deposition corny forty priority internal marshal stallion bunny inhale harper gently insect dissect imposter sewer paddy importance scatter revive archive archer convent convention torment radical pastor shiny virtual tutor dolly compassion tammy pollen resent mineral distribute tribute recite incite rational mutation flourish chilly tummy intuition reflex voucher wager stagger gibberish tinker conversion magic waver grateful granny wally nanny universal's invade reserve's error disposal's position loafer buster stretcher trailer toaster ration hopper kiddy teeny sorry worry hurry curry carry marry trolley shrink suspension's cater ladder rider's mummy poppy tonic`.split(/\s+/).map((w) => w.replace(/'s$/, '')));
const SUF = [['iness', 'y'], ['ness', ''], ['ily', 'y'], ['bly', 'ble'], ['ly', ''], ['ly', 'e'], ['ally', ''], ['iful', 'y'], ['ful', ''], ['less', ''], ['ment', ''], ['able', ''], ['able', 'e'], ['ation', ''], ['ation', 'e'], ['ation', 'ate'], ['ition', 'e'], ['ition', 'ite'], ['ion', ''], ['ion', 'e'], ['ssion', 't'], ['sion', 'd'], ['sion', 'de'], ['ance', ''], ['ence', ''], ['ity', ''], ['ity', 'e'], ['ility', 'le'], ['ous', ''], ['ous', 'e'], ['ious', 'y'], ['ist', ''], ['ism', ''], ['ive', ''], ['ive', 'e'], ['ish', ''], ['ship', ''], ['hood', ''], ['dom', ''], ['al', ''], ['al', 'e'], ['ic', ''], ['ical', ''], ['en', ''], ['y', ''], ['y', 'e']];
const AGENTE = [['er', ''], ['er', 'e'], ['or', ''], ['or', 'e'], ['ier', 'y']]; // só a partir de verbo
const PRE = ['un', 'dis', 'mis', 'non', 're', 'over', 'im', 'in', 'ir', 'il'];
const PRE_COM_VERBO = new Set(['dis', 'mis', 're', 'over']);
// mudam demais para uma regra, mas são da mesma raiz
const MESMAS = 'important importance|long length|strong strength|wide width|deep depth|high height|die death dead|live life alive|choose choice|sell sale|speak speech|think thought|know knowledge|lose loss|fly flight|see sight|give gift|grow growth|warm warmth|hot heat|proud pride|angry anger|hungry hunger|marry marriage|arrive arrival|advice advise|believe belief|prove proof|succeed success|sit seat|tell tale|variety vary|beautiful beauty|explain explanation|laugh laughter|weigh weight|free freedom|please pleasure pleasant|able ability|busy business|receive receipt|describe description|decide decision|pronounce pronunciation';
let pai = null;
function montar() {
  pai = PALAVRAS.map((_, i) => i);
  const topo = (i) => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  const base = (w, i) => { const k = familiaDe(w); return k !== undefined && k !== i && PALAVRAS[k].w === w && w.length > 2 ? k : -1; };
  const liga = (i, k) => { const a = topo(i), b = topo(k); if (a !== b) pai[a] = b; };
  PALAVRAS.forEach(({ w }, i) => {
    if (w.length < 5 || NAO.has(w)) return;
    for (const [s, r] of SUF) if (w.endsWith(s) && w.length - s.length > 2) { const t = w.slice(0, -s.length) + r; let k = base(t, i); if (k < 0 && !r && /([bdgmnprt])\1$/.test(t)) k = base(t.slice(0, -1), i); if (k >= 0 && !NAO.has(PALAVRAS[k].w + '>')) { liga(i, k); break; } }
    for (const [s, r] of AGENTE) if (w.endsWith(s) && w.length - s.length > 2) { const t = w.slice(0, -s.length) + r; let k = base(t, i); if (k < 0 && !r && /([bdgmnprt])\1$/.test(t)) k = base(t.slice(0, -1), i); if (k >= 0 && PALAVRAS[k].verbo) { liga(i, k); break; } }
    for (const p of PRE) if (w.startsWith(p) && w.length - p.length > 3) { const k = base(w.slice(p.length), i); if (k >= 0 && (!PRE_COM_VERBO.has(p) || PALAVRAS[k].verbo || p === 'dis')) { liga(i, k); break; } }
  });
  MESMAS.split('|').forEach((l) => { const [a, ...r] = l.split(' ').map(familiaDe); r.forEach((k) => { if (a !== undefined && k !== undefined) liga(k, a); }); });
  PALAVRAS.forEach((_, i) => { pai[i] = topo(i); });
}
/** Número da raiz de uma família. Duas palavras da mesma raiz têm o mesmo número. */
export function raizDe(k) { if (!pai) montar(); return k === undefined ? undefined : pai[k]; }
let grupos = null;
/** Outras famílias da mesma raiz, da mais usada para a menos usada. */
export function parentes(k) {
  if (!grupos) { grupos = new Map(); PALAVRAS.forEach((_, i) => { const r = raizDe(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(i); }); }
  return grupos.get(raizDe(k)).filter((i) => i !== k);
}
