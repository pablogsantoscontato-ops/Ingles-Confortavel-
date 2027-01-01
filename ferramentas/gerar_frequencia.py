#!/usr/bin/env python3
"""Gera js/dados/frequencia.js: as 10 mil palavras (famílias de formas) mais usadas em
legendas de filmes e séries em inglês, com a contagem de cada uma.

Uso:  python3 ferramentas/gerar_frequencia.py en_50k.txt PASTA_NLTK js/dados/frequencia.js

Entradas (não ficam no repositório):
  en_50k.txt   https://github.com/hermitdave/FrequencyWords (content/2018/en), CC BY-SA 4.0
  PASTA_NLTK   pasta com corpora/wordnet e corpora/names do nltk_data
"""
import collections, sys
import nltk

lista, pasta, saida = sys.argv[1:4]
nltk.data.path = [pasta]
from nltk.corpus import names, wordnet as wn

NOMES = {n.lower() for n in names.words()}
LIMITE = 10000

# Pedaços de contração como aparecem na lista ("don" + "'t").
CONTRACOES = {"'s": "be", "'m": "be", "'re": "be", "'ve": "have", "'ll": "will", "'d": "would", "'t": "not",
  "don": "do", "didn": "do", "doesn": "do", "isn": "be", "aren": "be", "wasn": "be", "weren": "be", "ain": "ain't",
  "haven": "have", "hasn": "have", "hadn": "have", "won": "will", "wouldn": "would", "couldn": "could", "shouldn": "should",
  "mustn": "must", "needn": "need", "cannot": "can", "dont": "do", "im": "be", "ii": None, "'ii": "will", "gon": "gonna", "wan": "wanna"}
# Palavras que não estão no WordNet (ou só com maiúscula) mas são vocabulário de verdade.
MANTER = set("""you the to it that and of we what this for my your they with she if oh her how who from his when could would where or our
gonna hey something because should into anything their than everything which else yourself without since everyone wanna myself
gotta anyone until everybody its shall against yours anybody himself during unless whether whose themselves herself ourselves itself
whom whoever although nor ought among towards toward onto yep nope nah ours whenever gosh outta per yourselves somebody upon goodnight
anytime ouch hers beside theirs via jeans gimme lemme dunno kinda sorta gotcha versus mister monday tuesday wednesday thursday friday saturday
sunday january february march april june july august september october november december christmas english american spanish whatever wherever whichever
them those these him me us i a an in on at by as is no not but so despite except underneath alongside throughout within amid besides online email
internet website smartphone selfie okay ok yeah wow bye hi hello mom dad mum grandma grandpa someone somewhere anywhere everywhere nowhere anyway
and nobody nothing none neither either both each every few several ain't y'all bro dude whilst amongst others though through till""".split())
# Nomes próprios que também são palavras raras, títulos, ruído de legenda e palavrões: ficam fora.
TIRAR = set("""john jack sam joe mike tom peter paul ben james max henry nick bob harry danny jim jimmy tony adam lee billy jane rob
johnny tommy roger martin robert bobby daniel kim jeff dan kevin anna eric al scott pete ed kate dave brian simon jerry andy jason walter matt
smith tim alan kelly alice laura phil rick jenny carl chuck gary leo luke claire fred carter louis josh ted dean hank roman clark blake eve victor
karen steven taylor gordon joey jamie robin morgan howard edward marty barry anne patrick terry ally jackie jesse carol sara stan marie doug molly
sally jo jean linda bruce roy todd lou wilson albert parker joseph oliver donna vincent jay jessica charlotte jordan justin teddy betty marcus
nathan oscar ross lewis tyler nina ali lucas pat ken carlos brad davis wayne ian foster nancy russell beth randy harvey ann dennis kit eva jess
marco cooper ron derek vince owen francis vic casey gus cole keith toby sandy ashley julian ruth craig harold marshall norman nicole lin han von karl
nelson harris raymond neil shane quinn felix warren evan wade mel graham ivan leslie brandon colin con antonio mitch spencer ford rod bonnie lance leonard
jill dana adrian di gabriel franklin benny troy chan dale eli homer rex mitchell cam allen leon walt si hector murphy perry jon bailey lawrence kent
kennedy curtis sid cameron stuart kurt turner ned mick collins joel benjamin min hans morris ty brenda patty nicholas drake bernard wang harrison
wallace adams zach richie rodney georgia ana kirk pedro murray jan arnold glenn austin burt hamilton isaac douglas zack wyatt dee chen meg boyd clarence
chad raj rudy piper lenny palmer hugh marc blair tess fletcher doyle stefan lex dallas clyde otto gil shaw christ jesus
la de da le el du der das und el los las san st co lo del et un que se op ba wa yi yu fu wu tae jin kang jung lt lf ln aii iike mr mrs ms dr
oi er ho ha heh hee ye yo thy thee thou hath art shh whoo ohh uhh ahh aye mon th re ll ve ya em ve ing oo ow hon pos intel b c d e f g h j k l m n o p q r s t u v w x y z
ii iii iv vi vii ma pa ra na ni ne mi li lu su ku ki ka ta sa ga ho hu hun don't sync subtitles subtitle captioned subs www com org http font
michael george david charlie richard steve sarah eddie jake chris charles amy thomas william larry paris london york chffffff
fuck fucking fucker motherfucker motherfucking fuckin shit shitty bullshit bitch asshole ass cunt cock dick pussy whore slut bastard nigger nigga niggas faggot fag
tit tits boob boobs piss crap damn goddamn goddamned dammit damned cum jerk hooker prick dyke retard rape rapist porn nazi nazis penis fart
maria berlin batman miller madame mason holly gene mar christian japan china ls id sec cos sync chap batman
uh um huh hmm hm mm mmm aah ah ooh whoa ugh yay yup shh eek ew boo
grunt groan gasp beep bleep sob scoff growl screech whir chatter indistinct narrator announcer chirp whimper squeal whoop clatter thud
chime creak pant wail moan blare hum caw hoot""".split())
# Formas que o aluno aprende como palavra própria, mesmo parecendo verbo conjugado.
PROPRIAS = set("""meeting building feeling wedding evening morning clothing painting training warning beginning interesting exciting boring amazing
willing interested excited bored tired scared worried married confused supposed left lost being during nothing something anything everything thing king ring string
spring wing ceiling lying surprising surprised embarrassed embarrassing confusing annoying annoyed charming disgusting parking shopping cooking swimming
dancing reading writing acting living dead bed need indeed hundred sacred naked wicked red shed speed seed feed blood used ground wound
us news yes this his its always perhaps series species pants clothes glasses thanks sometimes means times goods stairs headquarters physics politics
mathematics gas bus boss kiss miss pass class glass dress less unless across business mess guess press cross loss bless process access address success
famous serious nervous dangerous various previous curious jealous obvious religious ridiculous delicious suspicious virus bonus focus status
number never ever over under after other another together rather either neither whether mother father brother sister water later matter letter dinner
winter summer paper computer doctor better_ proud latest founded lives_ data media staff saw_ outside upset set let hit cut put shut hurt cost bet quit
only early family bit according congratulations born secret alleged lovely friendly daily holy ugly silly""".split())
IRREG = {}
for linha in """be am is are was were been being|have has had having hath|do does did done doing doth|go goes went gone going|get gets got gotten getting|make made making makes
say said says saying|see saw seen sees seeing|come came coming comes|take took taken taking takes|know knew known knows knowing|think thought thoughts_ thinks thinking|give gave given gives giving
tell told tells telling|find found finds finding|leave leaves leaving|feel felt feels|become became becomes becoming|keep kept keeps keeping|hold held holds holding|bring brought brings bringing
begin began begun begins|write wrote written writes|sit sat sits sitting|stand stood stands standing|hear heard hears hearing|mean meant|meet met meets|pay paid pays paying|send sent sends sending
build built builds|spend spent spends spending|fall fell fallen falls falling|buy bought buys buying|catch caught catches catching|teach taught teaches|lose loses losing|drive drove driven drives driving
eat ate eaten eats eating|drink drank drunk drinks drinking|forget forgot forgotten forgets|wake woke woken wakes waking|wear wore worn wears wearing|choose chose chosen|speak spoke spoken speaks speaking
break broke broken breaks breaking|throw threw thrown throws throwing|fly flew flown flies flying|grow grew grown grows growing|draw drew drawn draws|ride rode ridden rides riding|sing sang sung sings singing
swim swam swum swims|hide hid hidden hides hiding|read reads|run ran runs running|win won wins winning|sleep slept sleeps sleeping|sell sold sells selling|lie lied lies|lay laid lays laying|steal stole stolen steals stealing
shoot shot shoots shooting|fight fought fights fighting|bite bitten bites biting|secret secrets|show showed shown shows showing|a an|soon sooner soonest|blow blew blown blows|shake shook shaken shakes|swear swore sworn swears|stick stuck sticks|strike struck strikes|dig dug digs digging
hang hung hanged hangs hanging|lead led leads leading|lend lent|light lit lights|burn burnt burned burns burning|dream dreamt dreamed dreams dreaming|learn learnt learned learns learning|freeze froze frozen|tear tore torn tears
rise rose_ risen rises rising|ring rang rung|sink sank sunk|deal dealt deals dealing|seek sought|sweep swept|weep wept|bend bent|beat beaten beats beating|bleed bled bleeding|feed fed feeds feeding|forgive forgave forgiven
understand understood understands understanding|child children childs|man men|woman women|foot feet|tooth teeth|mouse mice|person persons|people peoples|wife wives|life lives|knife knives|wolf wolves|half halves|self selves|thief thieves
good better best|bad worse worst|far further farther|little least_|i|us|die died dies dying|tie tied ties|try tried tries trying|lose lost_|happen happened happens happening|kid kids kidding|stop stopped stops stopping
play played plays playing|call called calls calling|travel travelled traveled traveling travelling|cancel cancelled canceled|marry marries|use uses using|suppose supposes|excuse excused|ask asked asks asking
business businesses|boss bosses|kiss kisses kissed kissing|miss misses missed missing|pass passes passed passing|guess guesses guessed guessing|bless blessed|dress dresses dressed|process processes|address addresses""".replace('|', '\n').split('\n'):
    ps = [p for p in linha.split() if not p.endswith('_')]
    for p in ps: IRREG[p] = ps[0]
UK = dict(x.split(':') for x in '''colour:color favour:favor honour:honor neighbour:neighbor realise:realize recognise:recognize favourite:favorite centre:center
theatre:theater grey:gray labour:labor apologise:apologize defence:defense behaviour:behavior rumour:rumor humour:humor harbour:harbor organise:organize licence:license programme:program
apologising:apologize neighbours:neighbor colours:color realised:realize recognised:recognize favours:favor organised:organize judgement:judgment metre:meter litre:liter'''.split())
ADJ = {w + s: w for w in "old young big small high low long short strong weak fast slow hard easy rich poor cheap great nice close cold hot warm cool smart late".split() for s in ("er", "est")}
ADJ.update({(w[:-1] if w.endswith('e') else w) + s: w for w in "nice close late safe large".split() for s in ("er", "est")})
ADJ.update({w + w[-1] + s: w for w in "big hot sad fat thin".split() for s in ("er", "est")})
ADJ.update({w[:-1] + s: w for w in "easy happy crazy funny pretty busy early heavy lucky dirty angry healthy".split() for s in ("ier", "iest")})


def minusculo(w):
    return any(l.name() == w for s in wn.synsets(w) for l in s.lemmas())

def so_maiuscula(w):
    ls = [l.name() for s in wn.synsets(w) for l in s.lemmas() if l.name().lower() == w]
    return bool(ls) and not any(n == w for n in ls)

def lema(w):
    r = lema0(UK.get(w, w))
    return UK.get(r, r)

def lema0(w):
    if w in IRREG: return IRREG[w]
    if w in PROPRIAS or w in MANTER: return w
    if w in ADJ: return ADJ[w]
    if w.endswith('ss') or len(w) < 4: return w
    for pos, fins in ((wn.VERB, ('ing', 'ed', 's')), (wn.NOUN, ('s',))):
        if w.endswith(fins):
            b = wn.morphy(w, pos)
            if b and b != w and len(b) > 1: return b
            # morphy devolve a própria palavra quando ela também é um verbete ("working", "friends")
            for f in fins:
                if w.endswith(f):
                    r = w[:-len(f)]
                    for c in ([r, r + 'e'] + ([r[:-1]] if len(r) > 2 and r[-1] == r[-2] else []) + ([r[:-1] + 'y'] if r.endswith('i') else []) + ([r[:-2] + 'y'] if f == 's' and r.endswith('ie') else [])):
                        if len(c) > 2 and wn.synsets(c, pos) and minusculo(c): return c
    return w

fam, formas = collections.Counter(), collections.defaultdict(collections.Counter)
for linha in open(lista, encoding='utf-8'):
    w, c = linha.split(); c = int(c)
    if w in CONTRACOES:
        if CONTRACOES[w]: fam[CONTRACOES[w]] += c
        if w == 'won': formas['win']['won'] += 1
        continue
    if not (w.isascii() and w.isalpha()): continue
    l = lema(w)
    if {w, l} & TIRAR and l not in MANTER: continue
    if l not in MANTER and l not in PROPRIAS:
        if so_maiuscula(l) or not wn.synsets(l): continue
        if l in NOMES and not minusculo(l): continue
    fam[l] += c; formas[l][w] += c

def verbo(w):
    n = collections.Counter()
    for s in wn.synsets(w):
        for l in s.lemmas():
            if l.name() == w: n['v' if s.pos() == 'v' else 'o'] += l.count() + 0.1
    return n['v'] > 0.25 * (n['v'] + n['o'])

top = fam.most_common(LIMITE)
with open(saida, 'w', encoding='utf-8') as f:
    f.write('/* Gerado por ferramentas/gerar_frequencia.py. Não edite à mão.\n'
            '   Fonte: FrequencyWords (Hermit Dave), a partir do OpenSubtitles 2018. Dados sob CC BY-SA 4.0.\n'
            '   Uma palavra por linha, da mais usada para a menos usada:\n'
            '   palavra|ocorrências em milhares|v se costuma ser verbo|outras formas */\n'
            'export const FREQUENCIA = `')
    f.write('\n'.join(f"{w}|{max(1, round(c / 1000))}|{'v' if verbo(w) else ''}|{' '.join(x for x in formas[w] if x != w)}" for w, c in top))
    f.write('`;\n')
print(len(top), sum(c for _, c in top))
