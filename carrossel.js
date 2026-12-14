// Galeria de projetos: a seção trava na tela e a rolagem da página leva os projetos para o lado
(() => {
  const trilho = document.querySelector('.galeria');
  if (!trilho) return;
  const fixo = trilho.querySelector('.fixo'), pista = trilho.querySelector('.pista'), topo = document.querySelector('.topo');
  // no celular, e para quem pede menos movimento, vira uma fila de arrastar com o dedo
  const preso = matchMedia('(min-width: 861px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  let distancia = 0, atual = 0, quadro = 0;

  const alvo = () => Math.min(distancia, Math.max(0, topo.offsetHeight - trilho.getBoundingClientRect().top));
  function anda() {
    const falta = alvo() - atual;
    atual = Math.abs(falta) < .5 ? atual + falta : atual + falta * .12;
    pista.style.transform = `translateX(${-atual}px)`;
    // as telas inclinam conforme a velocidade da rolagem
    pista.style.setProperty('--torce', Math.max(-6, Math.min(6, falta * .025)).toFixed(2) + 'deg');
    quadro = atual === alvo() ? 0 : requestAnimationFrame(anda);
  }
  const acorda = () => { if (preso.matches && !quadro) quadro = requestAnimationFrame(anda); };

  function mede() {
    trilho.classList.toggle('presa', preso.matches);
    document.documentElement.style.setProperty('--topo', topo.offsetHeight + 'px');
    if (!preso.matches) { trilho.style.height = pista.style.transform = ''; return; }
    distancia = Math.max(0, pista.offsetWidth - fixo.clientWidth);
    trilho.style.height = fixo.offsetHeight + distancia + 'px';
    atual = alvo();
    pista.style.transform = `translateX(${-atual}px)`;
  }
  addEventListener('scroll', acorda, { passive: true });
  preso.addEventListener('change', mede);
  new ResizeObserver(mede).observe(fixo);
  new ResizeObserver(mede).observe(pista);

  // navegando pelo teclado, a página rola até o projeto em foco
  pista.addEventListener('focusin', e => {
    if (!preso.matches || !e.target.matches(':focus-visible')) return;
    const item = e.target.closest('.pista > *'), x = item.offsetLeft - parseFloat(getComputedStyle(pista).paddingLeft);
    scrollTo({ top: trilho.getBoundingClientRect().top + scrollY - topo.offsetHeight + Math.min(distancia, x) });
  });
})();
