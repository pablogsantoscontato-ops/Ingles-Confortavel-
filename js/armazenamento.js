/* Preferências e último resultado, só neste navegador. Sem armazenamento disponível, o site segue funcionando na memória. */
const PREFIXO = 'ingles-confortavel:';
const PADRAO = { tema: 'escuro', texto: 'normal', animacoes: 'normais', guardar: true, repetidas: true, sentidos: true, parecidas: true, escrita: true };
const ler = (k) => { try { return JSON.parse(localStorage.getItem(PREFIXO + k)); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(PREFIXO + k, JSON.stringify(v)); return true; } catch { return false; } };
const tirar = (k) => { try { localStorage.removeItem(PREFIXO + k); } catch { /* sem acesso */ } };

let atuais = { ...PADRAO, ...(ler('prefs') || {}) };
export const prefs = () => atuais;
export function salvarPrefs(p) { atuais = { ...atuais, ...p }; gravar('prefs', atuais); if (p.guardar === false) { tirar('resultado'); tirarCartas(); } if (p.guardar === true && res && !res.exemplo) { gravar('resultado', res); if (cartas) banco('readwrite', (s) => s.put(cartas, 'cartas')); } window.dispatchEvent(new Event('prefs')); }

let res = atuais.guardar ? ler('resultado') : null;
if (res && (res.versao !== 5 || !res.nota || !res.vocab)) res = null;
export const resultado = () => res;
export function salvarResultado({ todas, ...r }) { res = r; cartas = todas ? { de: r.quando, l: todas } : null; if (r.exemplo) return; if (atuais.guardar) { gravar('resultado', r); banco('readwrite', (s) => s.put(cartas, 'cartas')); } }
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
export async function lerCartas(quando) { if (cartas?.de === quando) return cartas.l; const g = await banco('readonly', (s) => s.get('cartas')); if (g?.de !== quando) return null; cartas = g; return g.l; }
export function apagarTudo() {
  res = null; cartas = null; tirarCartas(); atuais = { ...PADRAO };
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO)).forEach((k) => localStorage.removeItem(k)); } catch { /* sem acesso */ }
  window.dispatchEvent(new Event('prefs'));
}
