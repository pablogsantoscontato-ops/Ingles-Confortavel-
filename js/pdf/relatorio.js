/* Relatório em PDF, criado no aparelho da pessoa. Usa os mesmos números e textos da tela (analise/veredito.js). */
import * as F from './fontes.js';
import { ESTRUTURAS, GRUPOS } from '../dados/gramatica.js';
import { SITUACOES } from '../dados/expressoes.js';
import { PALAVRAS } from '../analise/texto.js';
import { ALVO_CARTAS, PARECIDAS, SENTIDOS } from '../analise/motor.js';
import { NIVEIS, PESOS } from '../analise/nota.js';
import { PARTES, RESPOSTA, sinal, nivelDe, pctCob, explicarPerguntas, prioridades, cartoesSugeridos, pontosFortes, assuntos, LISTAS, fonte } from '../analise/veredito.js';

const SITE = 'https://pablogsantoscontato-ops.github.io/Ingles-Confortavel-/';
const C = { tinta: '#14171C', cinza: '#525A66', claro: '#DDE1E8', fundo: '#F3F5F9', marca: '#1F4FD8', marcaClara: '#E7EDFD', verde: '#167347', amarelo: '#8A5A0E', vermelho: '#B3423A', azulMedio: '#9DB4F0', branco: '#FFFFFF' };
const FUNDO = { verde: '#E4F4EB', amarelo: '#FBF0DA', vermelho: '#FBE9E7' };
const n0 = (n) => Math.round(n).toLocaleString('pt-BR');
const pc = (x) => (x > 0 && x < 1 ? '<1%' : `${x < 100 ? Math.min(99, Math.round(x)) : 100}%`);
const pl = (n, um, varios) => `${n0(n)} ${n === 1 ? um : varios}`;
/** Troca o que a fonte do PDF não tem (emoji, outros alfabetos) para nunca sair um símbolo quebrado. */
export const limpar = (t) => [...String(t).normalize('NFC')].map((c) => (F.LETRAS.has(c.codePointAt(0)) ? c : c === '›' ? '>' : /\s/.test(c) ? ' ' : '')).join('').replace(/\s+/g, ' ').trim();

let carregando = null;
function biblioteca() {
  if (globalThis.jspdf) return Promise.resolve(globalThis.jspdf.jsPDF);
  carregando ||= new Promise((ok, erro) => { const s = document.createElement('script'); s.src = new URL('../../vendor/jspdf.umd.min.js', import.meta.url).href; s.onload = () => ok(globalThis.jspdf.jsPDF); s.onerror = () => { carregando = null; erro(new Error('jsPDF não carregou')); }; document.head.append(s); });
  return carregando;
}

const L = 210, A = 297, M = 17, W = L - 2 * M, PE = A - 19; // folha A4 em milímetros
function folha(jsPDF) {
  const d = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (const [id, b] of [['texto', F.texto], ['forte', F.forte], ['titulo', F.titulo]]) { d.addFileToVFS(`${id}.ttf`, b); d.addFont(`${id}.ttf`, id, 'normal'); }
  const p = { d, y: M };
  p.fonte = (f, t, c = C.tinta) => { d.setFont(f, 'normal'); d.setFontSize(t); d.setTextColor(c); };
  p.quebra = (t, w, f = 'texto', tam = 10.5) => { p.fonte(f, tam); return d.splitTextToSize(limpar(t), w); };
  p.altura = (tam) => tam * 0.3528 * 1.42;
  p.nova = () => { d.addPage(); p.y = M + 4; };
  p.cabe = (h) => { if (p.y + h > PE) { p.nova(); return false; } return true; };
  p.linha = (t, x, y, f = 'texto', tam = 10.5, c = C.tinta, o) => { p.fonte(f, tam, c); d.text(limpar(t), x, y, o); };
  /** Parágrafo que continua na próxima página se precisar. */
  p.texto = (t, { x = M, w = W, f = 'texto', tam = 10.5, c = C.tinta, depois = 2.5 } = {}) => { const h = p.altura(tam); p.quebra(t, w, f, tam).forEach((l) => { p.cabe(h); p.fonte(f, tam, c); d.text(l, x, p.y + h * 0.72); p.y += h; }); p.y += depois; };
  p.caixa = (x, y, w, h, cor, r = 2.5) => { d.setFillColor(cor); d.roundedRect(x, y, w, h, r, r, 'F'); };
  p.barra = (x, y, w, pct, cor, h = 2.6) => { p.caixa(x, y, w, h, C.claro, h / 2); const v = (w * Math.min(100, pct)) / 100; if (pct > 0) p.caixa(x, y, Math.max(h, v), h, cor, h / 2); };
  p.etiqueta = (t, x, y, cor) => { p.fonte('forte', 8.5, C[cor]); const w = d.getTextWidth(t) + 5; p.caixa(x - w, y - 3.7, w, 5.4, FUNDO[cor], 1.3); p.fonte('forte', 8.5, C[cor]); d.text(t, x - w + 2.5, y); return w; };
  p.indice = [];
  p.secao = (t, sub) => { p.nova(); p.indice.push([t, d.getNumberOfPages()]); d.outline.add(null, t, { pageNumber: d.getNumberOfPages() }); p.linha(t, M, p.y + 5, 'titulo', 20); p.y += 11; if (sub) p.texto(sub, { c: C.cinza, depois: 5 }); };
  p.sub = (t, minimo = 22) => { p.cabe(minimo); p.y += 2; p.linha(t, M, p.y + 4, 'titulo', 13); p.y += 8.5; };
  p.fio = () => { d.setDrawColor(C.claro); d.setLineWidth(0.2); d.line(M, p.y, L - M, p.y); };
  return p;
}

function capa(p, r, dados) {
  const { d } = p, n = nivelDe(r), cor = { otimo: C.verde, bom: C.marca, construcao: C.amarelo, inicio: C.vermelho }[n.id];
  d.setFillColor(C.marca); d.rect(0, 0, L, 47, 'F');
  // marca: três cartas, como no site
  d.setFillColor('#7D9FFF'); d.roundedRect(M + 4, 11, 11, 14, 1.6, 1.6, 'F'); d.setFillColor('#B9CBFF'); d.roundedRect(M + 2, 12.5, 11, 14, 1.6, 1.6, 'F'); p.caixa(M, 14, 11, 14, C.branco, 1.6);
  d.setDrawColor(C.marca); d.setLineWidth(1.1); d.setLineCap('round'); d.lines([[2, 2.2], [4, -4.6]], M + 2.6, 21); d.setLineCap('butt');
  p.linha('Inglês Confortável', M + 20, 18.5, 'titulo', 17, C.branco); p.linha('Relatório do seu deck de inglês', M + 20, 25, 'texto', 10.5, '#DCE6FF');
  const nome = r.exemplo ? 'Deck de exemplo' : limpar(r.deck.replaceAll('::', ' > ')) || limpar(r.nome.replace(/\.\w+$/, '')) || 'Seu deck';
  let titulo = nome; p.fonte('forte', 11, C.branco); while (d.getTextWidth(titulo) > 105 && titulo.length > 4) titulo = `${titulo.slice(0, -4).trimEnd()}...`;
  p.linha(titulo, M, 39, 'forte', 11, C.branco); p.linha(`${pl(r.cartas.analisadas, 'carta', 'cartas')} em ${new Date(r.quando).toLocaleDateString('pt-BR')}`, L - M, 39, 'texto', 10.5, '#DCE6FF', { align: 'right' });
  // nota e veredito
  const cx = M + 20, cy = 78, ra = 17;
  const arco = (ate, c) => { d.setDrawColor(c); d.setLineWidth(4.2); d.setLineCap('round'); const q = Math.max(2, Math.ceil(90 * ate)); let [x, y] = [cx, cy - ra]; const seg = []; for (let i = 1; i <= q; i++) { const a = -Math.PI / 2 + (i / q) * ate * 2 * Math.PI, nx = cx + ra * Math.cos(a), ny = cy + ra * Math.sin(a); seg.push([nx - x, ny - y]); [x, y] = [nx, ny]; } d.lines(seg, cx, cy - ra, [1, 1], 'S'); d.setLineCap('butt'); };
  arco(1, C.claro); if (r.nota.total > 0) arco(Math.min(0.9999, r.nota.total / 100), cor);
  p.linha(String(r.nota.total), cx, cy + 2.5, 'titulo', 30, C.tinta, { align: 'center' }); p.linha('de 100', cx, cy + 8.5, 'texto', 9, C.cinza, { align: 'center' });
  let x = M + 47; for (const v of [...NIVEIS].reverse()) { p.fonte('forte', 9); const w = d.getTextWidth(v.nome) + 7, on = v.id === n.id; p.caixa(x, 57, w, 7, on ? cor : C.fundo, 1.6); p.linha(v.nome, x + 3.5, 61.8, 'forte', 9, on ? C.branco : C.cinza); x += w + 2; }
  p.y = 69; p.texto(n.frase, { x: M + 47, w: W - 47, f: 'titulo', tam: 13.5, depois: 1.5 });
  p.texto(`Ele prepara bem para ${r.nota.prontos} de ${r.nota.momentos.length} situações de conversa e cobre ${pctCob(r)}% das palavras faladas no dia a dia.`, { x: M + 47, w: W - 47, c: C.cinza, depois: 0 });
  // três perguntas
  p.y = Math.max(p.y, 99) + 5;
  const qs = explicarPerguntas(r), gw = (W - 8) / 3, partes = qs.map((q) => [p.quebra(q.p, gw - 9, 'forte', 9.8), p.quebra(q.texto, gw - 9, 'texto', 8.8)]);
  const h = Math.max(...partes.map(([a, b]) => a.length * 4.9 + b.length * 4.5)) + 19, y0 = p.y, maxP = Math.max(...partes.map((q) => q[0].length));
  qs.forEach((q, i) => { const [cn, ct] = RESPOSTA[q.s], gx = M + i * (gw + 4); p.caixa(gx, y0, gw, h, FUNDO[cn]); let y = y0 + 7.2; p.fonte('forte', 9.8); partes[i][0].forEach((l, k) => d.text(l, gx + 4.5, y + k * 4.9)); y += maxP * 4.9 + 2.6; p.linha(ct, gx + 4.5, y, 'titulo', 15, C[cn]); y += 6.4; p.fonte('texto', 8.8, C.tinta); partes[i][1].forEach((l, k) => d.text(l, gx + 4.5, y + k * 4.5)); });
  p.y = y0 + h + 6;
  // números
  const f = Object.fromEntries(r.vocab.faixas.map((v) => [v.ate, v])), tp = r.phrasal.filter((v) => v.n).length, te = r.expressoes.filter((v) => v.n).length, as = assuntos(r);
  const nums = [[pc(f[500].pct), 'das 500 mais usadas'], [pc(f[1000].pct), 'das 1.000 mais usadas'], [pc(f[3000].pct), 'das 3.000 mais usadas'], [pc(f[5000].pct), 'das 5.000 mais usadas'],
    [`${r.nota.presentes} de ${ESTRUTURAS.length}`, 'estruturas de gramática'], [`${tp} de ${dados.PHRASAL.length}`, 'phrasal verbs úteis'], [`${te} de ${dados.EXPRESSOES.length}`, 'expressões de conversa'], [`${as.filter((a) => a.pct >= 70).length} de ${as.length}`, 'assuntos bem cobertos']];
  const nw = (W - 9) / 4; nums.forEach(([a, b], i) => { const nx = M + (i % 4) * (nw + 3), ny = p.y + Math.floor(i / 4) * 21; p.caixa(nx, ny, nw, 18, C.fundo); p.linha(a, nx + 4, ny + 8.3, 'titulo', 14.5); p.linha(b, nx + 4, ny + 13.8, 'texto', 7.9, C.cinza); });
  p.y += 45;
  // pontos fortes e fracos
  const pf = pontosFortes(r, dados), pr = prioridades(r, dados), cw = (W - 8) / 2, yb = p.y; let fim = yb;
  [['Pontos fortes', pf.length ? pf : ['Ainda não há um ponto forte claro. Comece pelos itens ao lado.'], C.verde], ['Onde precisa melhorar', pr.length ? pr.slice(0, 4).map((v) => `${v.titulo}.`) : ['Nada urgente. Continue revisando.'], C.amarelo]].forEach(([t, l, c], i) => {
    const bx = M + i * (cw + 8); let y = yb + 4; p.linha(t, bx, y, 'titulo', 12.5, c); y += 6.2; l.forEach((v) => { const ls = p.quebra(v, cw - 5, 'texto', 9.5); d.setFillColor(c); d.circle(bx + 1, y - 1.1, 0.8, 'F'); p.fonte('texto', 9.5); ls.forEach((t2, k) => d.text(t2, bx + 4.5, y + k * 4.6)); y += ls.length * 4.6 + 1.8; }); fim = Math.max(fim, y); });
  p.y = fim;
}

function plano(p, r, dados) {
  const { d } = p, pr = prioridades(r, dados);
  p.secao('O que melhorar', pr.length ? 'Comece pelo primeiro item: é o que mais ajuda o seu deck agora.' : 'Seu deck já cobre bem o que mais se usa em conversa. Continue revisando e acrescente frases do que você ouve e lê.');
  pr.forEach((v, i) => { const t = p.quebra(v.texto, W - 14), ti = p.quebra(v.titulo, W - 14, 'forte', 11.5), h = ti.length * 5.6 + t.length * 5.2 + 6; p.cabe(h); p.caixa(M, p.y, 8.5, 8.5, C.marcaClara, 2); p.linha(String(i + 1), M + 4.25, p.y + 6, 'titulo', 12, C.marca, { align: 'center' }); let y = p.y + 4.6; p.fonte('forte', 11.5); ti.forEach((l) => { d.text(l, M + 13, y); y += 5.6; }); p.fonte('texto', 10.5, C.cinza); t.forEach((l) => { d.text(l, M + 13, y); y += 5.2; }); p.y += h; });
  p.sub('Como está cada parte', 52);
  PARTES.forEach(([k, t]) => { const v = r.nota.partes[k], s = sinal(v); p.cabe(10); p.linha(t, M, p.y + 5, 'forte', 10.5); p.barra(M + 38, p.y + 2.7, 78, v, C[s[0]]); p.linha(pc(v), M + 131, p.y + 5, 'forte', 10.5, C.tinta, { align: 'right' }); p.etiqueta(s[1], L - M, p.y + 5, s[0]); p.y += 9.5; });
  p.y += 1; p.texto(`A nota junta vocabulário (${PESOS.vocabulario}%), gramática (${PESOS.gramatica}%), phrasal verbs (${PESOS.phrasal}%) e expressões (${PESOS.expressoes}%).`, { tam: 9.5, c: C.cinza });
  const c = r.cartas;
  const fatos = [['Cartas no arquivo', n0(c.total)], ['Cartas analisadas', n0(c.analisadas)], ['Famílias de palavras diferentes', n0(r.vocab.familias)], ['Palavras por carta, em média', r.media.toLocaleString('pt-BR', { maximumFractionDigits: 1 })], ['Cartas com frase (4 palavras ou mais)', `${n0(c.frases)} (${pc((c.frases / c.analisadas) * 100)})`], ['Cartas com uma palavra só', n0(c.soltas)], ['Cartas repetidas', n0(c.repetidas)], ['Cartas sem tradução', r.temTraducao ? n0(c.semTraducao) : 'O arquivo não tem tradução']];
  if (c.semIngles + c.outraLingua) fatos.push(['Cartas puladas por não ter inglês', n0(c.semIngles + c.outraLingua)]);
  p.sub('Suas cartas', 30); const cw = (W - 8) / 2; for (let i = 0; i < fatos.length; i += 2) { p.cabe(7.6); fatos.slice(i, i + 2).forEach(([a, b], k) => { const x = M + k * (cw + 8); p.linha(a, x, p.y + 4.8, 'texto', 9.5, C.cinza); p.linha(b, x + cw, p.y + 4.8, 'forte', 9.5, C.tinta, { align: 'right' }); }); p.y += 7.4; p.fio(); }
}

function corrida(p, palavras) { p.texto(palavras.join(', ') + '.', { tam: 10.5, depois: 4 }); }

function vocabulario(p, r) {
  const { d } = p; p.secao('Vocabulário', `Seu deck cobre ${pctCob(r)}% das palavras faladas no dia a dia. Em um estudo, a maioria das pessoas entendeu bem histórias faladas conhecendo 90% das palavras, e os autores sugerem 95% como meta mais segura.`);
  p.barra(M, p.y, W, r.vocab.cobertura, C.marca, 5); [90, 95].forEach((v, i) => { const x = M + (W * v) / 100; d.setDrawColor(C.tinta); d.setLineWidth(0.5); d.line(x, p.y - 1.2, x, p.y + 6.4); p.linha(`${v}%`, x, p.y + 10.2, 'forte', 8.5, C.cinza, { align: i ? 'left' : 'right' }); }); p.y += 15;
  p.sub('Quanto você tem das mais usadas', 60);
  r.vocab.faixas.forEach((f) => { const s = sinal(f.pct); p.linha(`${n0(f.ate)} mais usadas`, M, p.y + 5, 'texto', 10.5); p.barra(M + 42, p.y + 2.7, 78, f.pct, C[s[0]]); p.linha(`${n0(f.tem)} de ${n0(f.ate)}`, M + 155, p.y + 5, 'texto', 10.5, C.cinza, { align: 'right' }); p.linha(pc(f.pct), L - M, p.y + 5, 'forte', 10.5, C.tinta, { align: 'right' }); p.y += 8; });
  p.y += 1; p.texto('Cada família conta uma vez: "go, goes, went, gone, going" é uma só.', { tam: 9.5, c: C.cinza });
  p.sub('Conferido com listas de pesquisadores', 64);
  LISTAS.forEach(([id, t]) => { const f = fonte(r, id); p.linha(t, M, p.y + 5, 'texto', 10.5); p.barra(M + 68, p.y + 2.7, 58, f.pct, C[sinal(f.pct)[0]]); p.linha(`${n0(f.tem)} de ${n0(f.n)}`, M + 155, p.y + 5, 'texto', 10.5, C.cinza, { align: 'right' }); p.linha(pc(f.pct), L - M, p.y + 5, 'forte', 10.5, C.tinta, { align: 'right' }); p.y += 8; });
  p.y += 1; p.texto('O NGSL foi feito a partir do Cambridge English Corpus. Os níveis A1 a B2 vêm do CEFR-J e mostram as palavras do deck, não o seu nível de inglês.', { tam: 9.5, c: C.cinza });
  // mapa: um quadrinho por família
  const nv = new Uint8Array(3000); r.vocab.tem.forEach(([k, q]) => { nv[k] = q >= 3 ? 2 : 1; });
  const col = 100, q = W / col; p.sub('Mapa das 3.000 palavras mais usadas', 78);
  [[C.marca, 'Em 3 cartas ou mais'], [C.azulMedio, 'Em 1 ou 2 cartas'], [C.claro, `Falta (${n0(r.vocab.faltam.length)})`]].forEach(([c, t], i) => { d.setFillColor(c); d.rect(M + i * 46, p.y, 3, 3, 'F'); p.linha(t, M + 4.5 + i * 46, p.y + 2.7, 'texto', 9, C.cinza); }); p.y += 6.5;
  ['As 1.000 mais usadas', 'De 1.001 a 2.000', 'De 2.001 a 3.000'].forEach((t, b) => { p.linha(t, M, p.y + 2.4, 'forte', 8.5, C.cinza); p.y += 4; for (let i = 0; i < 1000; i++) { d.setFillColor([C.claro, C.azulMedio, C.marca][nv[b * 1000 + i]]); d.rect(M + (i % col) * q, p.y + Math.floor(i / col) * q, q * 0.8, q * 0.8, 'F'); } p.y += 10 * q + 3; });
  const grupos = [[0, 1000, 'Faltam entre as 1.000 mais usadas'], [1000, 2000, 'Faltam entre 1.001 e 2.000'], [2000, 3000, 'Faltam entre 2.001 e 3.000']];
  const ff = fonte(r, 'falado').faltam; if (ff.length) { p.sub(`Comece por estas: faltam na lista de inglês falado (${n0(ff.length)})`, 26); corrida(p, ff.slice(0, 150)); if (ff.length > 150) { p.y -= 2; p.texto('Aqui estão as 150 mais usadas em conversa. O site marca todas com um ponto azul.', { tam: 9.5, c: C.cinza }); } }
  for (const [a, b, t] of grupos) { const l = r.vocab.faltam.filter((k) => k >= a && k < b); if (!l.length) continue; const max = a ? 80 : 150; p.sub(`${t} (${n0(l.length)})`, 26); corrida(p, l.slice(0, max).map((k) => PALAVRAS[k].w)); if (l.length > max) { p.y -= 2; p.texto(`Aqui estão as ${max} mais usadas desta faixa. A lista completa está no site.`, { tam: 9.5, c: C.cinza }); } }
}

/** Linha com título, detalhe embaixo e etiqueta à direita. */
function item(p, titulo, detalhe, cor, tag) {
  const { d } = p, t = p.quebra(titulo, W - 46, 'forte', 10.5), s = detalhe ? p.quebra(detalhe, W - 46, 'texto', 9.3) : [], h = t.length * 5 + s.length * 4.5 + 4; p.cabe(h);
  let y = p.y + 4.8; p.fonte('forte', 10.5); t.forEach((l) => { d.text(l, M, y); y += 5; }); p.fonte('texto', 9.3, C.cinza); s.forEach((l) => { d.text(l, M, y - 0.3); y += 4.5; }); p.etiqueta(tag, L - M, p.y + 4.9, cor); p.y += h; p.fio();
}

function gramatica(p, r) {
  p.secao('Gramática', `${r.nota.presentes} das ${ESTRUTURAS.length} estruturas mais usadas em conversa aparecem no seu deck, e ${pl(r.nota.firmes, 'está bem coberta', 'estão bem cobertas')}. O exemplo mostra como a estrutura é usada.`);
  for (const [id, nome] of GRUPOS) { p.sub(nome, 32); ESTRUTURAS.forEach((e, i) => { if (e.grupo !== id) return; const n = r.gramatica[i].n, cor = !n ? 'vermelho' : n < ALVO_CARTAS[e.peso] ? 'amarelo' : 'verde'; item(p, e.nome, `${e.ex} (${e.pt.replace(/\.$/, '')})`, cor, n ? pl(n, 'carta', 'cartas') : 'Falta'); }); p.y += 3; }
}
/** Nome, significado, exemplo e tradução, dois por linha. */
function duasColunas(p, l) {
  const { d } = p, w = (W - 8) / 2;
  for (let i = 0; i < l.length; i += 2) {
    const par = l.slice(i, i + 2).map((x) => [[p.quebra(`${x.nome}: ${x.sig}`, w, 'forte', 10), 'forte', 10, C.tinta, 4.8], [p.quebra(x.ex, w, 'texto', 9.3), 'texto', 9.3, C.tinta, 4.5], [p.quebra(x.pt, w, 'texto', 9.3), 'texto', 9.3, C.cinza, 4.5]]);
    const h = Math.max(...par.map((b) => b.reduce((s, x) => s + x[0].length * x[4], 0))) + 3.5; p.cabe(h);
    par.forEach((b, k) => { let y = p.y + 4.8; b.forEach(([ls, f, t, c, a]) => { p.fonte(f, t, c); ls.forEach((v) => { d.text(v, M + k * (w + 8), y); y += a; }); }); }); p.y += h; p.fio();
  }
}
function phrasal(p, r, { PHRASAL }) {
  const falta = PHRASAL.filter((_, i) => !r.phrasal[i].n), tem = PHRASAL.filter((_, i) => r.phrasal[i].n), ess = falta.filter((x) => x.nivel === 1), out = falta.filter((x) => x.nivel === 2), alem = falta.filter((x) => x.nivel === 3).length;
  p.secao('Phrasal verbs', `${tem.length} dos ${PHRASAL.length} phrasal verbs mais úteis em conversa estão no seu deck. Dos essenciais, você tem ${r.nota.essenciaisPhr}%.`);
  if (ess.length) { p.sub(`Essenciais que faltam (${ess.length})`, 30); duasColunas(p, ess); p.y += 3; }
  if (out.length) { p.sub(`Outros que faltam (${out.length})`, 26); corrida(p, out.map((x) => `${x.nome} (${x.sig.split(/[,;]/)[0]})`)); }
  if (alem) p.texto(`${out.length || ess.length ? 'Faltam também' : 'Faltam'} ${alem} menos comuns, que pesam pouco na nota. A lista completa está no site.`, { tam: 9.8, c: C.cinza, depois: 3 });
  if (tem.length) { p.sub(`Já estão no seu deck (${tem.length})`, 26); corrida(p, tem.map((x) => x.nome)); }
}
function expressoes(p, r, { EXPRESSOES }) {
  const tot = r.expressoes.filter((x) => x.n).length;
  p.secao('Expressões de conversa', `${tot} de ${EXPRESSOES.length} expressões comuns aparecem no seu deck. São frases prontas e palavras que costumam andar juntas, como "make a decision".`);
  for (const [id, nome] of SITUACOES) { const l = EXPRESSOES.map((e, i) => [e, r.expressoes[i].n]).filter(([e]) => e.sit === id), todas = l.filter((x) => !x[1]), falta = todas.filter(([e]) => e.nivel === 1), alem = todas.length - falta.length, tem = l.length - todas.length, v = (tem / l.length) * 100;
    p.cabe(20); p.linha(nome, M, p.y + 5, 'forte', 11); p.linha(`${tem} de ${l.length}`, L - M, p.y + 5, 'forte', 10.5, C.tinta, { align: 'right' }); p.barra(M, p.y + 7.6, W, v, C[sinal(v)[0]]); p.y += 13;
    p.texto(falta.length ? `Faltam: ${falta.map(([e]) => `${e.en.replace(/[?!.]+$/, (m) => (m === '?' || m === '!' ? m : ''))} (${e.pt.replace(/\.$/, '')})`).join('; ')}.${alem ? ` E mais ${alem} menos ${alem > 1 ? 'comuns' : 'comum'}, no site.` : ''}` : alem ? `Você tem todas as mais usadas. ${alem > 1 ? `Faltam ${alem} menos comuns` : 'Falta 1 menos comum'}, no site.` : 'Você tem todas as desta situação.', { tam: 9.8, c: C.cinza, depois: 4 }); }
}
/** Só o que a pessoa escolheu conferir. */
function revisao(p, r, { prefs: pf = {} }) {
  const on = (k) => pf[k] !== false; if (!['repetidas', 'escrita', 'parecidas', 'sentidos'].some(on)) return;
  const v = r.revisar; p.secao('Revisão das cartas', 'Avisos para você conferir carta por carta. Esta parte não entra na nota.');
  const linhas = (t, l) => { if (!l.length) return; p.cabe(16); p.texto(t, { f: 'forte', depois: 0.5 }); l.forEach((x) => p.texto(x, { tam: 9.5, c: C.cinza, depois: 0.8 })); p.y += 2.5; };
  if (on('repetidas')) { const iguais = r.cartas.repetidas - v.nOutra; p.sub('Cartas repetidas', 24); if (!iguais && !v.nOutra && !v.nQuase) p.texto('Nenhuma carta repetida.', { c: C.cinza }); linhas(`Iguais: ${iguais}`, iguais ? r.repetidos.slice(0, 12) : []); linhas(`Mesma frente, tradução diferente: ${v.nOutra}`, v.outra.slice(0, 10).map(([a, b, c]) => `${a} (${b} / ${c})`)); linhas(`Quase iguais no inglês: ${v.nQuase}`, v.quase.slice(0, 10).map(([a, b]) => `${a} / ${b}`)); }
  if (on('escrita')) { p.sub('Acentos e escrita', 24); if (!v.portugues.length && !v.ingles.length) p.texto('Nenhum problema de acento ou escrita encontrado.', { c: C.cinza }); [['Português', v.portugues], ['Inglês', v.ingles]].forEach(([t, l]) => linhas(t, l.length ? [l.slice(0, 40).map((x) => `"${x.de}" no lugar de "${x.para}" (${pl(x.n, 'carta', 'cartas')})`).join('; ') + '.'] : [])); }
  if (on('parecidas')) { const l = PARECIDAS.map((q, i) => [q, r.parecidas[i].map((x) => x.n)]), m = l.filter(([, n]) => n.some(Boolean) && n.some((x) => !x)); p.sub('Parecidas, mas com outro sentido', 24); p.texto(`Seu deck mostra a diferença em ${l.filter(([, n]) => n.every(Boolean)).length} de ${l.length} casos.${m.length ? ' Estes têm só um dos lados, e falta:' : ''}`, { c: C.cinza }); duasColunas(p, m.slice(0, 30).flatMap(([q, n]) => q.lados.filter((_, j) => !n[j]))); p.y += 3; }
  if (on('sentidos') && r.temTraducao) { const l = SENTIDOS.map((s, i) => [s, r.sentidos[i]]).filter(([, a]) => a.n), f = l.flatMap(([s, a]) => s.sentidos.filter((_, j) => !a.tem[j]).map((x) => ({ nome: s.w, sig: x.nome, ex: x.ex, pt: x.pt }))); p.sub('Palavras com mais de um sentido', 24); p.texto(f.length ? `Estas palavras já estão no seu deck, mas falta um sentido comum delas (${f.length}).` : 'Nenhum sentido comum faltando nas palavras conferidas.', { c: C.cinza }); duasColunas(p, f.slice(0, 40)); }
}
function temas(p, r) {
  const l = assuntos(r); p.secao('Assuntos do dia a dia', `${l.filter((a) => a.pct >= 70).length} de ${l.length} assuntos têm pelo menos 70% das palavras que o site confere. Começa pelo que está mais fraco. Esta parte não entra na nota.`);
  l.forEach((a) => { const c = sinal(a.pct)[0]; p.cabe(21); p.linha(a.nome, M, p.y + 5, 'forte', 11); p.linha(`${a.tem} de ${a.n} palavras`, L - M, p.y + 5, 'forte', 10, C.tinta, { align: 'right' }); p.barra(M, p.y + 7.6, W, a.pct, C[c]); p.y += 13; p.texto(a.faltam.length ? `Faltam: ${a.faltam.join(', ')}.` : 'Você tem todas.', { tam: 9.8, c: C.cinza, depois: 3.5 }); });
}
function momentos(p, r) {
  p.secao('Em uma conversa de verdade', `Seu deck prepara bem para ${r.nota.prontos} das ${r.nota.momentos.length} situações abaixo. Cada uma junta a gramática, as expressões e os phrasal verbs de que você precisa nessa hora.`);
  [...r.nota.momentos].sort((a, b) => a.pct - b.pct).forEach((m) => { const s = sinal(m.pct); p.cabe(21); p.linha(m.nome, M, p.y + 5, 'forte', 11); p.linha(`${m.pct}%`, L - M, p.y + 5, 'forte', 10.5, C.tinta, { align: 'right' }); p.barra(M, p.y + 7.6, W, m.pct, C[s[0]]); p.y += 13; p.texto(m.faltam.length ? `Para melhorar: ${m.faltam.slice(0, 6).join('; ')}.` : m.pct === 100 ? 'Você tem tudo o que o site confere aqui.' : 'Tudo já aparece, mas em poucas cartas. Mais algumas frases ajudam a fixar.', { tam: 9.8, c: C.cinza, depois: 3.5 }); });
}
function cartas(p, r, dados) {
  const todas = cartoesSugeridos(r, dados), cs = todas.slice(0, 30); if (!cs.length) return;
  p.secao('Cartas sugeridas para o seu deck', 'Frases escolhidas pelo que falta no seu deck, começando pelas que mais ajudam. No site, você baixa estas e outras já no formato do Anki.');
  const { d } = p; cs.forEach(([en, pt, m]) => { const a = p.quebra(en, W / 2 - 5, 'forte', 10), b = p.quebra(pt, W / 2 - 2, 'texto', 10), c = p.quebra(m, W, 'texto', 8.6), h = Math.max(a.length, b.length) * 4.9 + c.length * 4.1 + 4.5; p.cabe(h); p.fonte('forte', 10); a.forEach((t, k) => d.text(t, M, p.y + 5 + k * 4.9)); p.fonte('texto', 10); b.forEach((t, k) => d.text(t, M + W / 2 + 2, p.y + 5 + k * 4.9)); p.fonte('texto', 8.6, C.cinza); c.forEach((t, k) => d.text(t, M, p.y + 4.7 + Math.max(a.length, b.length) * 4.9 + k * 4.1)); p.y += h; p.fio(); });
}
function metodo(p) {
  const { d } = p; p.secao('Como ler este relatório');
  [['Como foi feito', 'O site leu todas as cartas, sem amostra e sem inteligência artificial. As listas de palavras e as regras fazem parte do próprio site e rodam no seu aparelho. O arquivo não foi enviado para nenhum lugar.'],
    ['O que é cobertura', 'De cada 100 palavras faladas no dia a dia, quantas são de famílias que aparecem no seu deck. A contagem vem de legendas, que registram a fala. Não é o quanto você entende: isso também depende de ouvido, velocidade e prática.'],
    ['O que não dá para medir', 'O que você já sabe de cor, sua pronúncia, qual sentido da palavra a carta ensina e se a tradução está certa. Gramática, phrasal verbs e expressões são reconhecidos por padrões, e uma frase ou outra pode ser contada a mais ou a menos.'],
    ['Sobre a nota', 'Os pesos são uma escolha do site, não uma medida oficial. O resultado é uma estimativa para ajudar no estudo, não um teste de nível nem um certificado.']].forEach(([t, x]) => { p.sub(t, 24); p.texto(x, { c: C.cinza }); });
  p.sub('Estudos e fontes', 40);
  [['van Zeeland e Schmitt (2013), Applied Linguistics: cobertura de palavras e compreensão ao ouvir.', 'https://doi.org/10.1093/applin/ams074'], ['Webb e Rodgers (2009), Applied Linguistics: as 3.000 famílias mais usadas e nomes próprios cobriram 95,76% das palavras de 318 filmes.', 'https://doi.org/10.1093/applin/amp010'], ['Browne, Culligan e Phillips (2013), New General Service List e NGSL-Spoken, versão 1.2 (CC BY-SA 4.0).', 'https://www.newgeneralservicelist.com'], ['Tono, CEFR-J Wordlist 1.5, Tokyo University of Foreign Studies: níveis A1 a B2.', 'https://www.cefr-j.org'], ['Liu (2011) e Garnier e Schmitt (2015): os phrasal verbs mais frequentes, com dados do COCA, de inglês americano.', 'https://doi.org/10.1177/1362168814559798'], ['Lista de palavras: FrequencyWords, de Hermit Dave, a partir do OpenSubtitles 2018 (CC BY-SA 4.0).', 'https://github.com/hermitdave/FrequencyWords']].forEach(([t, u]) => { p.texto(t, { tam: 9.8, depois: 0 }); p.cabe(6); p.fonte('texto', 9.3, C.marca); d.textWithLink(u, M, p.y + 3.4, { url: u }); p.y += 7.5; });
  p.cabe(30); p.y += 3; p.caixa(M, p.y, W, 24, C.marcaClara); p.linha('Criado por Pablo Gonçalves Santos', M + 6, p.y + 9, 'titulo', 13, C.marca); p.linha('Com a ajuda do Claude. O site e este relatório são grátis.', M + 6, p.y + 15, 'texto', 10); p.fonte('texto', 9.3, C.marca); d.textWithLink(SITE, M + 6, p.y + 20, { url: SITE });
}

export async function montarPDF(r, dados, jsPDF) {
  const p = folha(jsPDF), { d } = p;
  d.setProperties({ title: 'Inglês Confortável: relatório do deck', author: 'Pablo Gonçalves Santos', creator: 'Inglês Confortável' }); d.setLanguage('pt-BR');
  capa(p, r, dados); plano(p, r, dados); momentos(p, r); cartas(p, r, dados); vocabulario(p, r); gramatica(p, r); phrasal(p, r, dados); expressoes(p, r, dados); temas(p, r); revisao(p, r, dados); metodo(p);
  const t = d.getNumberOfPages();
  for (let i = 1; i <= t; i++) { d.setPage(i); d.setDrawColor(C.claro); d.setLineWidth(0.2); d.line(M, A - 14.5, L - M, A - 14.5); p.linha('Inglês Confortável, por Pablo Gonçalves Santos', M, A - 9.5, 'texto', 8.5, C.cinza); p.linha(`Página ${i} de ${t}`, L - M, A - 9.5, 'texto', 8.5, C.cinza, { align: 'right' }); }
  return d;
}
export async function gerarPDF(r, dados) {
  const d = await montarPDF(r, dados, await biblioteca());
  return { blob: d.output('blob'), nome: `ingles-confortavel-${r.quando.slice(0, 10)}.pdf` };
}
