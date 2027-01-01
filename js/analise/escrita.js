/* Acentos e escrita. Português: acento que falta ou sobra (com a regra nova). Inglês: apóstrofo, acento que não existe e erros comuns.
   Só aponta casos seguros. Palavras que existem dos dois jeitos ("esta" e "está", "e" e "é") dependem das palavras em volta. */
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// escritas certas; a versão sem acento não existe em português ou é rara demais para aparecer em uma carta
const CERTAS = `não você vocês também já só até então amanhã manhã irmão irmãos irmã irmãs mãe mães pão pães mão mãos alguém ninguém além porém parabéns três mês inglês português francês café cafés lá aí há água águas
fácil difícil fáceis difíceis possível impossível incrível terrível horrível disponível responsável confortável agradável saudável útil inútil móvel automóvel túnel nível
música músicas médico médica médicos último última últimos próximo próxima próximos rápido rápida único única número números página páginas público pública ônibus avião aviões céu chapéu herói ténis tênis lápis açúcar
história histórias família famílias negócio negócios sério séria aniversário horário horários necessário necessária escritório relógio salário dicionário calendário cemitério mistério remédio remédios prédio prédios sábado sábados domicílio
saída saúde país países juízo raiz egoísta ruído viúva faísca baú saúva açaí
são estão vão dão serão farão terão poderão eram avô avó avós bebê bebês português você chinês japonês holandês
coração corações opinião opiniões reunião reuniões milhão milhões razão razões limão feijão macarrão verão balcão cartão cartões botão botões caminhão caminhões patrão televisão decisão decisões versão pressão impressão discussão
lâmpada câmera âncora pêssego trânsito exército crédito débito hábito hábitos círculo óculos ótimo ótima péssimo péssima máquina máquinas fábrica fábricas cérebro estômago pássaro pássaros árvore árvores câncer caráter repórter açougue praça preço preços começo cabeça força peça dança criança crianças março almoço serviço serviços endereço lençol calça calças braço braços moço moça terça açucareiro
polícia notícia notícias ciência experiência experiências paciência diferença diferenças presença distância importância ausência agência emergência frequência existência violência polêmica matemática política político prática básico clássico mágico mágica lógico elétrico técnico típico romântico fantástico plástico trágico simpático simpática automático doméstico econômico
rédea área áreas aéreo início município princípio exercício exercícios edifício benefício sacrifício comércio silêncio prêmio gênio vários várias dúvida dúvidas líquido sólido vôlei básica cômodo cômoda incômodo estúpido tímido tímida ingênuo contínuo óbvio óbvia próprio própria próprios contrário contrária necessários temporário solitário voluntário funcionário funcionários usuário usuários
fôlego êxito índice ângulo bônus vírus gás atrás através talvez detrás convés marquês freguês
ninguém armazém refém também contêm mantém contém obtém convém`.split(/\s+/);
const AMBIGUAS = new Set('seria serias esta estas da de por para pais saia sai sabia secretaria medico publico pratica duvida numero inicio negocio exercicio silencio premio ai ca e as avo la ate raiz incomodo comodo principio deposito transito habito credito debito circulo tecnico eram critica serio ha so ma calculo historia influencia experiencia agencia noticia evidencia distancia denuncia presencia domicilio musica magica politica fabrica maquina vomito animo intimo'.split(' '));
const MAPA_PT = new Map();
CERTAS.forEach((w) => { const s = semAcento(w); if (s !== w && !AMBIGUAS.has(s)) MAPA_PT.set(s, w); });
[['numero', 'número'], ['medico', 'médico'], ['musica', 'música'], ['historia', 'história'], ['serio', 'sério'], ['ha', 'há'], ['so', 'só'], ['la', 'lá'], ['ate', 'até'], ['silencio', 'silêncio'], ['negocio', 'negócio'], ['experiencia', 'experiência'], ['noticia', 'notícia'],
  ['inicio', 'início'], ['maquina', 'máquina'], ['distancia', 'distância'], ['policia', 'polícia'], ['publico', 'público'], ['politica', 'política'], ['exercicio', 'exercício'], ['ta', 'tá'], ['ne', 'né'],
  // regra antiga ou acento que não existe
  ['idéia', 'ideia'], ['idéias', 'ideias'], ['vôo', 'voo'], ['vôos', 'voos'], ['lêem', 'leem'], ['vêem', 'veem'], ['crêem', 'creem'], ['dêem', 'deem'], ['enjôo', 'enjoo'], ['platéia', 'plateia'], ['assembléia', 'assembleia'], ['jóia', 'joia'], ['jóias', 'joias'], ['bóia', 'boia'], ['heróico', 'heroico'], ['estréia', 'estreia'], ['colméia', 'colmeia'], ['paranóia', 'paranoia'], ['feiúra', 'feiura'], ['péra', 'pera'], ['pêlo', 'pelo'], ['pêlos', 'pelos'],
  ['tranqüilo', 'tranquilo'], ['tranqüila', 'tranquila'], ['freqüente', 'frequente'], ['freqüência', 'frequência'], ['lingüiça', 'linguiça'], ['agüentar', 'aguentar'], ['cinqüenta', 'cinquenta'], ['seqüência', 'sequência'], ['conseqüência', 'consequência'], ['bilíngüe', 'bilíngue'], ['pingüim', 'pinguim'],
  ['rúbrica', 'rubrica'], ['gratuíto', 'gratuito'], ['ítem', 'item'], ['ítens', 'itens'], ['nóz', 'noz'], ['vóz', 'voz'], ['vêzes', 'vezes'], ['alí', 'ali'], ['aquí', 'aqui'], ['assím', 'assim'], ['voçê', 'você'], ['voçe', 'você'], ['coméçar', 'começar'], ['saúdade', 'saudade'], ['concerteza', 'com certeza'], ['derrepente', 'de repente'], ['apartir', 'a partir'], ['porisso', 'por isso'], ['denovo', 'de novo'], ['oque', 'o que'], ['anciosa', 'ansiosa'], ['ancioso', 'ansioso'], ['excessão', 'exceção'], ['nois', 'nós']].forEach(([a, b]) => MAPA_PT.set(a, b));
// "-cao" só existe sem til em "cacau"... e afins: informacao → informação
const FINAIS = [[/^([a-zà-ÿ]{2,})cao$/, '$1ção'], [/^([a-zà-ÿ]{2,})coes$/, '$1ções'], [/^([a-zà-ÿ]{3,})sao$/, '$1são'], [/^([a-zà-ÿ]{3,})soes$/, '$1sões'], [/^([a-zà-ÿ]{2,})avel$/, '$1ável'], [/^([a-zà-ÿ]{2,})ivel$/, '$1ível'], [/^([a-zà-ÿ]{2,})encia$/, '$1ência']];
const CONTEXTO = [
  [/(?<![\p{L}-])(eu|ele|ela|você|voce|isso|isto|tudo|não|nao|já|ja|quem|onde|como|que|também|ainda|sempre|tempo) esta(?= (?!semana|noite|tarde|manhã|vez|casa|hora|parte|palavra|frase)\p{L})/giu, 'esta', 'está'],
  [/(?<!\p{L})esta(?= \p{L}{2,}(?:ando|endo|indo)(?!\p{L}))/giu, 'esta', 'está'],
  [/(?<!\p{L})(isso|isto|ele|ela|você|aquilo|qual|quem|onde|aqui|hoje|nome|problema) e(?= (?:um|uma|muito|muita|tão|melhor|mais|bom|boa|meu|minha|seu|sua|verdade|legal|importante|difícil|fácil|o meu|a minha)(?!\p{L}))/giu, 'e', 'é'],
  [/(?<!\p{L})as vezes(?!\p{L})/giu, 'as vezes', 'às vezes'],
  [/(?<!\p{L})da para(?= \p{L}+(?:ar|er|ir)(?!\p{L}))/giu, 'da para', 'dá para'],
  [/(?:^|[.!?] )porque (?=[^.!?]*\?)/giu, 'porque', 'por que', (t) => !/\bporque\b[^.!?]*[.!]/i.test(t)],
  [/(?<!\p{L})a gente vamos(?!\p{L})/giu, 'a gente vamos', 'a gente vai'],
  [/(?<!\p{L})(?:faz|fazem|há|ha) (?:\p{L}+ )?(?:anos|dias|meses) atraz(?!\p{L})/giu, 'atraz', 'atrás'],
];
/** Problemas de escrita do lado em português: [[como está, como deve ser]]. */
export function conferirPortugues(txt) {
  const l = [], t = txt.normalize('NFC');
  for (const p of t.match(/\p{L}+(?:-\p{L}+)*/gu) || []) {
    if (/^\p{Lu}{2,}$/u.test(p)) continue; // siglas
    for (const w of p.toLowerCase().split('-').length > 1 && /-(l[ao]s?)$/i.test(p) ? [p.toLowerCase().replace(/-l[ao]s?$/, '')] : [p.toLowerCase()]) {
      let c = MAPA_PT.get(w); if (!c) for (const [re, por] of FINAIS) if (re.test(w)) { c = w.replace(re, por); break; }
      if (c) l.push([w, c]);
    }
  }
  for (const [re, de, para, se] of CONTEXTO) if ((!se || se(t)) && re.test(t)) l.push([de, para]);
  CONTEXTO.forEach(([re]) => { re.lastIndex = 0; });
  return l;
}

const EMPRESTADAS = new Set('café cafés résumé résumés naïve cliché clichés fiancé fiancée fiancés touché déjà vu à la carte sauté sautéed crème brûlée entrée entrées décor piñata jalapeño jalapeños über señor señorita protégé façade soufflé purée pâté matinée exposé blasé risqué vis-à-vis voilà açaí crêpe crêpes première papier-mâché'.split(' '));
const MAPA_EN = new Map(Object.entries({ dont: "don't", didnt: "didn't", doesnt: "doesn't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", cant: "can't", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't", havent: "haven't", hasnt: "hasn't", hadnt: "hadn't", im: "I'm", ive: "I've", youre: "you're", youve: "you've", theyre: "they're", thats: "that's", whats: "what's", theres: "there's", hes: "he's", shes: "she's", wont: "won't", youll: "you'll", theyll: "they'll", itll: "it'll",
  alot: 'a lot', recieve: 'receive', recieved: 'received', beleive: 'believe', belive: 'believe', definately: 'definitely', seperate: 'separate', tommorow: 'tomorrow', tomorow: 'tomorrow', tommorrow: 'tomorrow', untill: 'until', wich: 'which', becouse: 'because', becuase: 'because', beacuse: 'because', freind: 'friend', wierd: 'weird', realy: 'really', allways: 'always', grammer: 'grammar', thier: 'their', accomodation: 'accommodation', neccessary: 'necessary', necesary: 'necessary', occured: 'occurred', begining: 'beginning', writting: 'writing', comming: 'coming', diferent: 'different', dificult: 'difficult', confortable: 'comfortable', responsable: 'responsible', enviroment: 'environment', goverment: 'government', existance: 'existence', truely: 'truly', buisness: 'business', calender: 'calendar', embarass: 'embarrass', embarassed: 'embarrassed', embarassing: 'embarrassing', foward: 'forward', probaly: 'probably', suprise: 'surprise', suprised: 'surprised', teh: 'the', yestarday: 'yesterday', yesturday: 'yesterday', breakfeast: 'breakfast', restaurent: 'restaurant', vegtables: 'vegetables', tought: 'thought', whit: 'with', englisch: 'English' }));
const CONTEXTO_EN = [
  [/\bits(?= (?:a|an|the|not|very|so|too|ok|okay|been|going|raining|my|your|time|just)\b)/gi, 'its', "it's"], [/\byour(?= (?:welcome|going|not|gonna|wrong|kidding)\b)/gi, 'your', "you're"],
  [/\b(?:could|should|would|must|might) of\b(?! course)/gi, 'could of', 'could have'], [/\b(?:better|worse|more|less|older|younger|bigger|smaller|faster|cheaper|easier|harder|taller|rather) then\b/gi, 'then', 'than'], [/\bto much\b/gi, 'to much', 'too much'], [/\blets(?= (?:go|see|do|get|talk|start|eat|play|try|take|meet|have|make)\b)/gi, 'lets', "let's"],
  [/(?:^|[\s"(])i(?=[\s']|$)/g, 'i', 'I'], [/\p{L}[´`]\p{L}/gu, '´', "'"],
];
/** Problemas de escrita do lado em inglês: [[como está, como deve ser]]. */
export function conferirIngles(txt) {
  const l = [], t = txt.normalize('NFC').replace(/[’‘]/g, "'");
  for (const p of t.match(/[\p{L}]+(?:['-][\p{L}]+)*/gu) || []) {
    const w = p.toLowerCase();
    if (MAPA_EN.has(w)) l.push([w, MAPA_EN.get(w)]);
    else if (semAcento(w) !== w && !/^\p{Lu}/u.test(p) && !EMPRESTADAS.has(w)) l.push([w, semAcento(w)]); // nomes próprios ficam de fora
  }
  for (const [re, de, para] of CONTEXTO_EN) { re.lastIndex = 0; if (re.test(t)) l.push([de, para]); re.lastIndex = 0; }
  return l;
}
export { semAcento };
