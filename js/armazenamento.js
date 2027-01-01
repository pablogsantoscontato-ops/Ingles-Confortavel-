/* Preferências e último resultado, só neste navegador. Sem armazenamento disponível, o site segue funcionando na memória. */
const PREFIXO = 'ingles-confortavel:';
const PADRAO = { tema: 'escuro', texto: 'normal', animacoes: 'normais', guardar: true, repetidas: true, sentidos: true, parecidas: true, escrita: true };
const ler = (k) => { try { return JSON.parse(localStorage.getItem(PREFIXO + k)); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(PREFIXO + k, JSON.stringify(v)); return true; } catch { return false; } };
const tirar = (k) => { try { localStorage.removeItem(PREFIXO + k); } catch { /* sem acesso */ } };

let atuais = { ...PADRAO, ...(ler('prefs') || {}) };
export const prefs = () => atuais;
export function salvarPrefs(p) { atuais = { ...atuais, ...p }; gravar('prefs', atuais); if (p.guardar === false) tirar('resultado'); if (p.guardar === true && res && !res.exemplo) gravar('resultado', res); window.dispatchEvent(new Event('prefs')); }

let res = atuais.guardar ? ler('resultado') : null;
if (res && (res.versao !== 4 || !res.nota || !res.vocab)) res = null;
export const resultado = () => res;
export function salvarResultado(r) { res = r; if (atuais.guardar && !r.exemplo) gravar('resultado', r); }
export function apagarResultado() { res = null; tirar('resultado'); }
export function apagarTudo() {
  res = null; atuais = { ...PADRAO };
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO)).forEach((k) => localStorage.removeItem(k)); } catch { /* sem acesso */ }
  window.dispatchEvent(new Event('prefs'));
}
