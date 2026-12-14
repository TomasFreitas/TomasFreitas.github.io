// Carrossel sem fim dos projetos: três lado a lado, do mesmo tamanho, girando em fila
(() => {
  const caixa = document.querySelector('.carrossel');
  if (!caixa) return;
  const cartas = [...caixa.querySelectorAll('.projeto')], n = cartas.length;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = 1, parado = false, x0 = null, arrastou = false;

  function gira(para, passo = 0) {
    // o projeto aberto é fechado quando a fila anda
    cartas.forEach(c => { c.querySelector('iframe')?.remove(); c.classList.remove('viva'); });
    caixa.classList.remove('aberto');
    atual = (para + n) % n;
    cartas.forEach((c, i) => {
      let o = (i - atual + n) % n;
      if (o > n / 2) o -= n;
      // quem dá a volta entra pelo outro lado, sem atravessar os demais
      if (passo && o === passo) {
        c.style.transition = 'none';
        c.style.setProperty('--o', o + passo);
        c.offsetWidth;
        c.style.transition = '';
      }
      c.style.setProperty('--o', o);
      c.classList.toggle('longe', Math.abs(o) > 1);
      c.inert = Math.abs(o) > 1;
    });
  }
  const anda = passo => gira(atual + passo, passo);

  cartas.forEach(c => c.addEventListener('click', e => {
    if (arrastou) return e.preventDefault();
    if (e.target.closest('.tela button')) caixa.classList.add('aberto');
  }));
  caixa.querySelector('.ant').addEventListener('click', () => anda(-1));
  caixa.querySelector('.prox').addEventListener('click', () => anda(1));
  caixa.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') anda(-1);
    if (e.key === 'ArrowRight') anda(1);
  });
  caixa.addEventListener('pointerdown', e => { x0 = e.clientX; arrastou = false; });
  caixa.addEventListener('pointerup', e => {
    const dx = x0 === null ? 0 : e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { arrastou = true; anda(dx < 0 ? 1 : -1); }
  });
  caixa.addEventListener('dragstart', e => e.preventDefault());

  // gira sozinho, e para enquanto a pessoa está usando
  ['pointerenter', 'focusin'].forEach(ev => caixa.addEventListener(ev, () => parado = true));
  ['pointerleave', 'focusout'].forEach(ev => caixa.addEventListener(ev, () => parado = false));
  let visivel = false;
  new IntersectionObserver(es => visivel = es[0].isIntersecting, { threshold: .4 }).observe(caixa);
  if (!calmo) setInterval(() => { if (visivel && !parado && !caixa.classList.contains('aberto') && !document.hidden) anda(1); }, 4500);

  gira(1);
})();
