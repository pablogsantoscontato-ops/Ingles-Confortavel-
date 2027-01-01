/* Roda antes de desenhar a página: aplica tema, tamanho do texto e animações (evita "piscar"). JavaScript antigo de propósito. */
(function () {
  var h = document.documentElement;
  // dentro da página de outra pessoa, o site não abre: evita cliques enganados e cópias que fingem ser ele
  if (window.top !== window.self) {
    h.style.display = 'none';
    document.addEventListener('DOMContentLoaded', function () {
      document.body.textContent = ''; var a = document.createElement('a'); a.href = location.origin + location.pathname; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Abrir o Inglês Confortável'; a.style.cssText = 'display:block;padding:32px;font-size:18px';
      document.body.appendChild(a); h.style.display = '';
    });
    window.emMoldura = true; return;
  }
  try {
    var p = JSON.parse(localStorage.getItem('ingles-confortavel:prefs') || '{}'), t = p.tema || 'escuro';
    if (t === 'sistema') t = matchMedia('(prefers-color-scheme: light)').matches ? 'claro' : 'escuro';
    h.setAttribute('data-tema', t === 'claro' ? 'claro' : 'escuro');
    if (p.animacoes === 'desligadas') h.classList.add('sem-anim');
    if (p.texto === 'grande' || p.texto === 'enorme') h.classList.add('texto-' + p.texto);
  } catch (e) { /* segue com o padrão */ }
  setTimeout(function () {
    var m = document.getElementById('conteudo');
    if (m && !m.children.length) m.innerHTML = '<div class="pagina"><div class="card"><h1>O site não conseguiu abrir</h1><p>' + (location.protocol === 'file:'
      ? 'Abra pelo endereço do site, não pelo arquivo no computador.' : 'Recarregue a página. Se continuar assim, atualize o navegador ou use outro.') + '</p></div></div>';
  }, 9000);
})();
