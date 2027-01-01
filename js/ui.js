/* Utilitários de interface (mesma base do Proficiency Study). */
import { icone } from './icones.js';
import { prefs } from './armazenamento.js';

export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

export function esc(txt) {
  return String(txt ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function debounce(fn, ms = 200) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/** true quando o usuário pediu menos movimento (sistema ou Configurações). */
export function movimentoReduzido() {
  const p = prefs().animacoes;
  if (p === 'desligadas' || p === 'reduzidas') return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export const animacoesDesligadas = () => prefs().animacoes === 'desligadas';

export function aplicarPreferenciasVisuais() {
  const p = prefs();
  const html = document.documentElement;
  let tema = p.tema;
  if (tema === 'sistema') tema = window.matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'escuro';
  html.dataset.tema = tema;
  html.classList.toggle('menos-mov', movimentoReduzido());
  html.classList.toggle('sem-anim', p.animacoes === 'desligadas');
  html.classList.toggle('texto-grande', p.texto === 'grande');
  html.classList.toggle('texto-enorme', p.texto === 'enorme');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = tema === 'claro' ? '#F3F4F6' : '#0D0F12';
}

/* ---------- Avisos (toast) ---------- */
export function aviso(texto, tipo = 'ok', ms = 3200) {
  const area = $('#avisos');
  const el = document.createElement('div');
  el.className = `aviso aviso-${tipo}`;
  el.setAttribute('role', 'status');
  const ic = tipo === 'erro' ? 'alerta' : tipo === 'info' ? 'sobre' : tipo === 'festa' ? 'estrela' : 'check';
  el.innerHTML = `<span class="aviso-ic">${icone(ic)}</span><span class="aviso-txt"></span>`;
  el.querySelector('.aviso-txt').textContent = texto;
  area.appendChild(el);
  requestAnimationFrame(() => el.classList.add('vis'));
  setTimeout(() => { el.classList.remove('vis'); setTimeout(() => el.remove(), 400); }, ms);
}

/* ---------- Diálogo de confirmação acessível ---------- */
export function confirmar({ titulo, texto, ok = 'Confirmar', cancelar = 'Cancelar', perigo = false }) {
  return new Promise((resolve) => {
    const fundo = document.createElement('div');
    fundo.className = 'modal-fundo';
    fundo.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mdt">
      <h3 id="mdt"></h3><p class="modal-txt"></p>
      <div class="modal-acoes"><button class="btn btn-fantasma" data-r="0"></button><button class="btn ${perigo ? 'btn-perigo' : 'btn-primario'}" data-r="1"></button></div></div>`;
    fundo.querySelector('h3').textContent = titulo;
    fundo.querySelector('.modal-txt').textContent = texto;
    fundo.querySelector('[data-r="0"]').textContent = cancelar;
    fundo.querySelector('[data-r="1"]').textContent = ok;
    const anterior = document.activeElement;
    const fechar = (v) => {
      fundo.classList.remove('vis');
      document.removeEventListener('keydown', tecla, true);
      setTimeout(() => fundo.remove(), 250);
      if (anterior && anterior.focus) anterior.focus();
      resolve(v);
    };
    const tecla = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); fechar(false); }
      if (e.key === 'Tab') {
        const bts = $$('button', fundo); const i = bts.indexOf(document.activeElement);
        e.preventDefault(); bts[(i + (e.shiftKey ? -1 : 1) + bts.length) % bts.length].focus();
      }
    };
    fundo.addEventListener('click', (e) => { if (e.target === fundo) fechar(false); const b = e.target.closest('[data-r]'); if (b) fechar(b.dataset.r === '1'); });
    document.addEventListener('keydown', tecla, true);
    document.body.appendChild(fundo);
    requestAnimationFrame(() => { fundo.classList.add('vis'); fundo.querySelector('[data-r="1"]').focus(); });
  });
}

/* ---------- Efeito de ondulação ---------- */
export function instalarOndulacao() {
  document.addEventListener('pointerdown', (e) => {
    const alvo = e.target.closest('.btn, .card-clicavel, .chip, .nav-item, .bn-item');
    if (!alvo || animacoesDesligadas()) return;
    const r = alvo.getBoundingClientRect();
    const o = document.createElement('span');
    o.className = 'onda';
    const t = Math.max(r.width, r.height) * 2;
    o.style.cssText = `width:${t}px;height:${t}px;left:${e.clientX - r.left - t / 2}px;top:${e.clientY - r.top - t / 2}px`;
    alvo.appendChild(o);
    setTimeout(() => o.remove(), 600);
  }, { passive: true });
}

/* ---------- Números que contam até o valor ---------- */
export function contar(el, ate, { dur = 900, formatar = (v) => Math.round(v) } = {}) {
  if (ate === null || ate === undefined || Number.isNaN(ate)) return;
  if (movimentoReduzido()) { el.textContent = formatar(ate); return; }
  const ini = performance.now();
  const passo = (t) => {
    const p = Math.min(1, (t - ini) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = formatar(ate * e);
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

/* ---------- Anel de progresso SVG ---------- */
export function anel({ pct = 0, tam = 120, esp = 10, cls = '', conteudo = '', cor = 'var(--marca)' }) {
  const r = (tam - esp) / 2, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct ?? 0));
  return `<div class="anel ${cls}" style="width:${tam}px;height:${tam}px">
    <svg viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}" aria-hidden="true">
      <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="anel-trilho" stroke-width="${esp}" fill="none"/>
      <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" class="anel-valor" stroke="${cor}" stroke-width="${esp}" fill="none"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-alvo="${c * (1 - p / 100)}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/>
    </svg><div class="anel-centro">${conteudo}</div></div>`;
}
/** Preenche suavemente anéis e barras dentro de um elemento. */
export function animarProgresso(raiz) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.anel-valor', raiz).forEach((c) => { c.style.strokeDashoffset = c.dataset.alvo; });
    $$('.barra-valor', raiz).forEach((b) => { b.style.width = b.dataset.alvo + '%'; });
  }));
}

/** Entrada escalonada: aplica atraso progressivo aos elementos .entra */
export function escalonar(raiz) { $$('.entra', raiz).forEach((el, i) => { el.style.animationDelay = Math.min(i * 45, 400) + 'ms'; }); }
/** Texto comparável nas buscas: sem acento e sem pontuação. */
export function normalizar(txt) {
  return String(txt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
export const num = (n, casas = 0) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: 0 });
/** Porcentagem que nunca arredonda para 100 sem ser 100, nem para 0 sem ser 0. */
export const porc = (x) => (x > 0 && x < 1 ? '<1%' : `${x < 100 ? Math.min(99, Math.round(x)) : 100}%`);
export const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
export async function copiar(txt, ok = 'Copiado') {
  try { await navigator.clipboard.writeText(txt); aviso(ok); return; } catch { /* tenta do jeito antigo */ }
  const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
  let foi = false; try { foi = document.execCommand('copy'); } catch { /* sem permissão */ } t.remove();
  aviso(foi ? ok : 'Não foi possível copiar neste navegador', foi ? 'ok' : 'erro');
}
export function baixar(nome, conteudo, tipo = 'text/plain;charset=utf-8') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(conteudo instanceof Blob ? conteudo : new Blob([conteudo], { type: tipo }));
  a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

export const vazio = ({ icone: ic = 'lua', titulo, texto, acao = '' }) => `<div class="vazio">${icone(ic, 'vazio-ic')}<h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${acao}</div>`;
