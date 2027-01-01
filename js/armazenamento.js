/* Preferências e último resultado, só neste navegador. Sem armazenamento disponível, o site segue funcionando na memória. */
export const VERSAO = 8; // muda quando a análise muda: o resultado antigo é descartado
const PREFIXO = 'ingles-confortavel:';
const PADRAO = { tema: 'escuro', texto: 'normal', animacoes: 'normais', guardar: true, repetidas: true, sentidos: true, parecidas: true, escrita: true };
const ler = (k) => { try { return JSON.parse(localStorage.getItem(PREFIXO + k)); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(PREFIXO + k, JSON.stringify(v)); return true; } catch { return false; } };
const tirar = (k) => { try { localStorage.removeItem(PREFIXO + k); } catch { /* sem acesso */ } };

/* O que está guardado pode ter sido mexido ou ficado pela metade: só entra o que tem o formato certo. */
const OPCOES = { tema: ['escuro', 'claro', 'sistema'], texto: ['normal', 'grande', 'enorme'], animacoes: ['normais', 'reduzidas', 'desligadas'] };
export function prefsValidas(p) {
  const l = { ...PADRAO }; if (!p || typeof p !== 'object') return l;
  for (const k of Object.keys(PADRAO)) if (Object.hasOwn(p, k) && (OPCOES[k] ? OPCOES[k].includes(p[k]) : typeof p[k] === 'boolean')) l[k] = p[k];
  return l;
}
const numeros = (o) => !!o && typeof o === 'object' && Object.values(o).every(Number.isFinite);
const contados = (l) => Array.isArray(l) && l.length > 0 && l.every((x) => x && Number.isFinite(x.n) && Array.isArray(x.ex));
export function resultadoValido(r) {
  try {
    return r.versao === VERSAO && typeof r.nome === 'string' && typeof r.deck === 'string' && !Number.isNaN(Date.parse(r.quando)) && Number.isFinite(r.media) && numeros(r.cartas) && contados(r.gramatica) && contados(r.phrasal) && contados(r.expressoes) && contados(r.troca) && r.troca.every((x) => Array.isArray(x.sug)) && numeros(r.formato)
      && Number.isFinite(r.vocab.cobertura) && Number.isFinite(r.vocab.familias) && ['uso', 'faltam'].every((k) => Array.isArray(r.vocab[k]) && r.vocab[k].every(Number.isInteger)) && r.vocab.tem.every((x) => x.every(Number.isInteger)) && r.vocab.faixas.every(numeros)
      && Number.isFinite(r.nota.total) && numeros(r.nota.partes) && Array.isArray(r.nota.momentos) && !JSON.stringify(r.nota).includes('<') && Array.isArray(r.temas) && Array.isArray(r.parecidas) && Array.isArray(r.sentidos) && Array.isArray(r.fontes) && !!r.revisar;
  } catch { return false; }
}

let atuais = prefsValidas(ler('prefs'));
export const prefs = () => atuais;
export function salvarPrefs(p) { atuais = { ...atuais, ...p }; gravar('prefs', atuais); if (p.guardar === false) { tirar('resultado'); tirarCartas(); } if (p.guardar === true && res && !res.exemplo) { gravar('resultado', res); if (cartas) banco('readwrite', (s) => s.put(cartas, 'cartas')); } window.dispatchEvent(new Event('prefs')); }

let res = atuais.guardar ? ler('resultado') : null;
if (res && !resultadoValido(res)) { res = null; tirar('resultado'); }
export const resultado = () => res;
export function salvarResultado({ todas, ...r }) { res = r; cartas = todas ? { de: r.quando, l: todas } : null; if (r.exemplo) return; if (atuais.guardar) { if (!gravar('resultado', r)) tirar('resultado'); banco('readwrite', (s) => s.put(cartas, 'cartas')); } }
export function apagarResultado() { res = null; cartas = null; tirar('resultado'); tirarCartas(); }

/* As cartas do deck ficam no IndexedDB, que aguenta decks grandes. Sem ele, valem só enquanto a página está aberta. */
let cartas = null;
function banco(modo, fazer) {
  return new Promise((ok) => {
    try {
      const a = indexedDB.open('ingles-confortavel', 1);
      a.onupgradeneeded = () => a.result.createObjectStore('dados'); a.onerror = a.onblocked = () => ok(null);
      a.onsuccess = () => { const b = a.result; try { const t = b.transaction('dados', modo), p = fazer(t.objectStore('dados')); t.oncomplete = () => { b.close(); ok(p.result ?? null); }; t.onerror = t.onabort = () => { b.close(); ok(null); }; } catch { b.close(); ok(null); } };
    } catch { ok(null); }
  });
}
const tirarCartas = () => banco('readwrite', (s) => s.delete('cartas'));
/** As cartas do resultado feito em `quando`, ou null. */
export async function lerCartas(quando) { if (cartas?.de === quando) return cartas.l; const g = await banco('readonly', (s) => s.get('cartas')); if (g?.de !== quando || !Array.isArray(g.l) || !g.l.every((c) => Array.isArray(c) && typeof c[0] === 'string' && typeof c[1] === 'string' && Array.isArray(c[2]) && Array.isArray(c[3]) && Array.isArray(c[4]) && Number.isInteger(c[5]))) return null; cartas = g; return g.l; }
export function apagarTudo() {
  res = null; cartas = null; tirarCartas(); atuais = { ...PADRAO };
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO)).forEach((k) => localStorage.removeItem(k)); } catch { /* sem acesso */ }
  window.dispatchEvent(new Event('prefs'));
}
