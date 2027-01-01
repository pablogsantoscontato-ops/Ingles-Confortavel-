/* O mapa das 3.000 palavras: um quadrinho por família, da mais usada para a menos usada. Aceso = está no deck. */
import { movimentoReduzido, num } from './ui.js';

/**
 * @param {HTMLElement} caixa
 * @param {{niveis: Uint8Array|number[], rotulo?: (i:number)=>string, resumo: string}} op  níveis: 0 falta, 1 aparece em 1 ou 2 cartas, 2 em 3 ou mais
 * @returns função que desliga tudo
 */
export function mapa(caixa, { niveis, rotulo, resumo, animar = true }) {
  const N = niveis.length;
  caixa.innerHTML = '<canvas role="img"></canvas><div class="mapa-dica" hidden></div>';
  const cv = caixa.querySelector('canvas'), dica = caixa.querySelector('.mapa-dica'), ctx = cv.getContext('2d');
  cv.setAttribute('aria-label', resumo);
  let cols, passo, raio, vao, quadro = 0, foco = -1, fim = false, t0 = 0;
  const cor = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  let cores;
  const pos = (i) => { const b = Math.floor(i / 1000), l = Math.floor((i % 1000) / cols); return [(i % 1000 % cols) * passo, 22 + b * (Math.ceil(1000 / cols) * passo + 34) + l * passo]; };
  function medir() {
    const w = caixa.clientWidth; if (!w) return;
    passo = w < 420 ? 8 : w < 700 ? 9 : w < 1000 ? 11 : 12; cols = Math.floor(w / passo); passo = w / cols; raio = passo * 0.78; vao = (passo - raio) / 2;
    const linhas = Math.ceil(1000 / cols), h = Math.ceil(N / 1000) * (linhas * passo + 34) - 12, d = Math.min(3, devicePixelRatio || 1);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = `${h}px`; ctx.setTransform(d, 0, 0, d, 0, 0);
    cores = { nada: cor('--mapa-0'), um: cor('--mapa-1'), tres: cor('--mapa-2'), texto: cor('--texto-2'), foco: cor('--acento') };
    desenhar(fim || !animar || movimentoReduzido() ? 1 : 0);
  }
  function desenhar(p) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.font = `600 12px ${cor('--fonte') || 'sans-serif'}`; ctx.textBaseline = 'top'; ctx.fillStyle = cores.texto;
    ['As 1.000 mais usadas', 'De 1.001 a 2.000', 'De 2.001 a 3.000'].forEach((t, b) => { if (b * 1000 < N) { ctx.globalAlpha = 1; ctx.fillText(t, 0, pos(b * 1000)[1] - 20); } });
    const frente = p * (N + 500);
    for (let i = 0; i < N; i++) {
      const [x, y] = pos(i), n = niveis[i], k = Math.max(0, Math.min(1, (frente - i) / 500));
      ctx.globalAlpha = 1; ctx.fillStyle = cores.nada; ctx.fillRect(x + vao, y + vao, raio, raio);
      if (n && k > 0) { ctx.globalAlpha = k; ctx.fillStyle = n > 1 ? cores.tres : cores.um; const r = raio * (1 + 0.5 * Math.sin(k * Math.PI)); ctx.fillRect(x + passo / 2 - r / 2, y + passo / 2 - r / 2, r, r); }
    }
    ctx.globalAlpha = 1;
    if (foco >= 0) { const [x, y] = pos(foco); ctx.strokeStyle = cores.foco; ctx.lineWidth = 2; ctx.strokeRect(x, y, passo, passo); }
  }
  function animacao(t) { t0 ||= t; const p = Math.min(1, (t - t0) / 1500); desenhar(1 - (1 - p) ** 2); if (p < 1) quadro = requestAnimationFrame(animacao); else fim = true; }

  const ro = new ResizeObserver(medir); ro.observe(caixa);
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting) && !fim && !quadro && animar && !movimentoReduzido()) quadro = requestAnimationFrame(animacao); }, { threshold: 0.15 }); io.observe(caixa);
  if (rotulo) {
    const achar = (e) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = Math.floor(x / passo); let i = -1;
      for (let b = 0; b * 1000 < N; b++) { const l = Math.floor((y - pos(b * 1000)[1]) / passo); if (l >= 0 && l * cols < 1000 && c >= 0 && c < cols && l * cols + c < 1000) i = b * 1000 + l * cols + c; }
      if (i === foco) return; foco = i; if (fim || movimentoReduzido() || !animar) desenhar(1);
      dica.hidden = i < 0; if (i < 0) return;
      dica.textContent = rotulo(i); const [px, py] = pos(i); dica.style.left = `${Math.max(0, Math.min(caixa.clientWidth - dica.offsetWidth, px - dica.offsetWidth / 2))}px`; dica.style.top = `${py - dica.offsetHeight - 6}px`;
    };
    cv.addEventListener('pointermove', achar); cv.addEventListener('pointerdown', achar);
    cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { foco = -1; dica.hidden = true; if (fim) desenhar(1); } });
  }
  return { parar() { cancelAnimationFrame(quadro); ro.disconnect(); io.disconnect(); }, recolorir: medir };
}
export const legenda = (r) => `<ul class="mapa-legenda"><li><i class="m2"></i>Em 3 cartas ou mais</li><li><i class="m1"></i>Em 1 ou 2 cartas</li><li><i class="m0"></i>${r ? `Falta (${num(r)})` : 'Falta no deck'}</li></ul>`;
export function niveisDe(r) { const n = new Uint8Array(3000); r.vocab.tem.forEach(([k, q]) => { n[k] = q >= 3 ? 2 : 1; }); return n; }
