/* Porta de entrada do arquivo: o que pode entrar, limites e leitura do formato do Anki.
   Nada do arquivo é executado: ele é lido como texto puro. */
export const LIMITES = {
  bytes: 10 * 1024 * 1024,   // 10 MB
  cartas: 20000,
  linhas: 60000,
  campo: 2000,               // letras analisadas por lado do cartão
  colunas: 60,
  tempoMs: 45000,            // tempo máximo de análise
};
const MB = (b) => (b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export class ErroArquivo extends Error {
  constructor(codigo, titulo, texto) { super(titulo); this.codigo = codigo; this.titulo = titulo; this.texto = texto; }
}
const erro = (...a) => { throw new ErroArquivo(...a); };

/* Assinaturas de formatos que às vezes chegam com a extensão trocada para .txt */
const ASSINATURAS = [
  [[0x50, 0x4b, 0x03, 0x04], 'um arquivo compactado (ZIP, .apkg ou Word)'], [[0x4d, 0x5a], 'um programa do Windows'], [[0x7f, 0x45, 0x4c, 0x46], 'um programa'],
  [[0x25, 0x50, 0x44, 0x46], 'um PDF'], [[0x89, 0x50, 0x4e, 0x47], 'uma imagem'], [[0xff, 0xd8, 0xff], 'uma imagem'], [[0x47, 0x49, 0x46, 0x38], 'uma imagem'],
  [[0x52, 0x61, 0x72, 0x21], 'um arquivo compactado (RAR)'], [[0x37, 0x7a, 0xbc, 0xaf], 'um arquivo compactado (7z)'], [[0x1f, 0x8b], 'um arquivo compactado'],
  [[0x53, 0x51, 0x4c, 0x69, 0x74, 0x65], 'um banco de dados'], [[0xca, 0xfe, 0xba, 0xbe], 'um programa'], [[0xd0, 0xcf, 0x11, 0xe0], 'um documento antigo do Office'],
];

/** Confere nome e tamanho antes de ler qualquer coisa. */
export function conferirArquivo({ name = '', size = 0 }) {
  if (/\.(apkg|colpkg)$/i.test(name)) erro('apkg', 'Este é o pacote do Anki, não o TXT', 'No Anki, abra Arquivo > Exportar e escolha "Notas em texto simples (.txt)".');
  if (!/\.(txt|tsv|csv)$/i.test(name)) erro('tipo', 'Só arquivos .txt, .tsv ou .csv são aceitos', 'Exporte seu deck do Anki, ou de outro aplicativo de revisão, como texto simples.');
  if (size === 0) erro('vazio', 'O arquivo está vazio', 'Exporte o deck de novo no Anki e confira se ele tem cartas.');
  if (size > LIMITES.bytes) erro('tamanho', `O arquivo tem ${MB(size)} MB e o limite é ${MB(LIMITES.bytes)} MB`, 'Exporte um deck por vez, ou divida o arquivo em partes menores.');
}

/** Bytes → texto, recusando o que não é texto de verdade. */
export function decodificar(buffer) {
  const b = new Uint8Array(buffer);
  if (b.length > LIMITES.bytes) erro('tamanho', `O limite é ${MB(LIMITES.bytes)} MB`, 'Exporte um deck por vez, ou divida o arquivo em partes menores.');
  const disfarce = ASSINATURAS.find(([s]) => s.every((x, i) => b[i] === x));
  // "MZ" também pode ser começo de texto: só recusa se vierem bytes de controle depois
  if (disfarce && (disfarce[0].length > 2 || b.subarray(0, 512).some((x) => x === 0))) erro('disfarce', `Este arquivo não é um TXT: parece ser ${disfarce[1]}`, 'Trocar o nome do arquivo para .txt não muda o conteúdo. Exporte o deck do Anki como texto simples.');
  let texto;
  if (b[0] === 0xff && b[1] === 0xfe) texto = new TextDecoder('utf-16le').decode(b);
  else if (b[0] === 0xfe && b[1] === 0xff) texto = new TextDecoder('utf-16be').decode(b);
  else {
    try { texto = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { texto = new TextDecoder('windows-1252').decode(b); }
  }
  let ruins = 0; const passo = Math.max(1, Math.floor(texto.length / 200000)); let vistos = 0;
  for (let i = 0; i < texto.length; i += passo) { const c = texto.charCodeAt(i); vistos++; if ((c < 32 && c !== 9 && c !== 10 && c !== 13) || c === 0xfffd || (c >= 0x7f && c < 0xa0)) ruins++; }
  if (ruins > vistos * 0.01) erro('binario', 'Este arquivo não é um texto', 'Ele parece ter dados de outro tipo de arquivo. Exporte o deck do Anki como texto simples (.txt).');
  return texto.replace(/^\ufeff/, '');
}

const SEPARADORES = { tab: '\t', comma: ',', semicolon: ';', pipe: '|', colon: ':', space: ' ' };
/** Lê registros separados, respeitando campos entre aspas com quebra de linha dentro. */
function lerRegistros(texto, sep) {
  const regs = []; let campo = '', linha = [], i = 0; const n = texto.length;
  const fimLinha = () => { linha.push(campo); campo = ''; if (linha.some((c) => c.trim())) regs.push(linha); linha = []; if (regs.length > LIMITES.linhas) erro('linhas', 'O arquivo tem linhas demais', `O limite é de ${LIMITES.cartas.toLocaleString('pt-BR')} cartas. Exporte um deck por vez.`); };
  while (i < n) {
    if (campo === '' && texto[i] === '"') {
      let j = i + 1, fim = -1;
      // anda pelas aspas; "" dentro do campo é uma aspa de verdade
      while (j < n) { const q = texto.indexOf('"', j); if (q < 0) break; if (texto[q + 1] === '"') { j = q + 2; continue; } fim = q; break; }
      const dep = fim < 0 ? '' : texto[fim + 1];
      if (fim > 0 && (dep === undefined || dep === sep || dep === '\n' || dep === '\r' || texto.startsWith(sep, fim + 1))) { campo = texto.slice(i + 1, fim).replaceAll('""', '"') || ' '; i = fim + 1; continue; }
      campo += '"'; i++; continue; // aspa solta no começo da frase: é texto
    }
    if (texto.startsWith(sep, i)) { if (linha.length < LIMITES.colunas) linha.push(campo); campo = ''; i += sep.length; continue; }
    if (texto[i] === '\n') { fimLinha(); i++; continue; }
    // pula direto até o próximo caractere que importa
    let p = i + 1; while (p < n && texto[p] !== '\n' && texto[p] !== sep[0]) p++;
    campo += texto.slice(i, p); i = p;
  }
  fimLinha();
  return regs;
}

/** Texto do arquivo → { linhas: [[campos]], ignorar: índices de colunas técnicas, colunaDeck } */
export function lerAnki(texto) {
  texto = texto.replace(/\r\n?/g, '\n');
  let sep = null; const tecnicas = new Set(); let colunaDeck = -1, deck = '';
  while (texto.startsWith('#')) {
    const fim = texto.indexOf('\n'); const l = (fim < 0 ? texto : texto.slice(0, fim)).trim();
    const m = /^#([a-z ]+):\s*(.*)$/i.exec(l); if (!m) break;
    const chave = m[1].toLowerCase();
    if (chave === 'separator') sep = (Object.hasOwn(SEPARADORES, m[2].toLowerCase()) ? SEPARADORES[m[2].toLowerCase()] : null) ?? (m[2].length === 1 ? m[2] : null);
    else if (/ column$/.test(chave)) { const c = parseInt(m[2], 10) - 1; tecnicas.add(c); if (chave === 'deck column') colunaDeck = c; }
    else if (chave === 'deck') deck = m[2].slice(0, 200);
    texto = fim < 0 ? '' : texto.slice(fim + 1);
  }
  if (!sep) {
    const am = texto.split('\n', 300).filter((l) => l.trim());
    const em = (s) => am.filter((l) => l.includes(s)).length / (am.length || 1);
    sep = ['\t', ';', '|', ' = ', ' - ', ' – ', ','].find((s) => em(s) >= (s === ',' ? 0.9 : 0.7)) || '\t';
  }
  const linhas = lerRegistros(texto, sep);
  if (linhas.length > LIMITES.cartas) erro('cartas', `O arquivo tem ${linhas.length.toLocaleString('pt-BR')} cartas e o limite é ${LIMITES.cartas.toLocaleString('pt-BR')}`, 'Exporte um deck por vez, ou divida o arquivo em partes menores.');
  return { linhas, tecnicas, colunaDeck, deck };
}
