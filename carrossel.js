// Carrossel sem fim dos projetos: o do meio fica em destaque e os outros giram por trás
(() => {
  const caixa = document.querySelector('.carrossel');
  if (!caixa) return;
  const cartas = [...caixa.querySelectorAll('.projeto')], n = cartas.length;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = 0, parado = false, x0 = null, arrastou = false;

  function gira(para) {
    // o projeto aberto é fechado ao sair do centro
    cartas.forEach(c => { c.querySelector('iframe')?.remove(); c.classList.remove('viva'); });
    caixa.classList.remove('aberto');
    atual = (para + n) % n;
    cartas.forEach((c, i) => {
      let o = (i - atual + n) % n;
      if (o > n / 2) o -= n;
      c.style.setProperty('--o', o);
      c.style.setProperty('--d', Math.abs(o));
      c.style.zIndex = n - Math.abs(o);
      c.classList.toggle('ativa', o === 0);
      c.classList.toggle('longe', Math.abs(o) > 1);
      [...c.children].forEach(f => f.inert = o !== 0);
    });
  }

  cartas.forEach((c, i) => c.addEventListener('click', e => {
    if (arrastou) return e.preventDefault();
    if (i !== atual) return gira(i);
    if (e.target.closest('.tela button')) caixa.classList.add('aberto');
  }));
  caixa.querySelector('.ant').addEventListener('click', () => gira(atual - 1));
  caixa.querySelector('.prox').addEventListener('click', () => gira(atual + 1));
  caixa.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') gira(atual - 1);
    if (e.key === 'ArrowRight') gira(atual + 1);
  });
  caixa.addEventListener('pointerdown', e => { x0 = e.clientX; arrastou = false; });
  caixa.addEventListener('pointerup', e => {
    const dx = x0 === null ? 0 : e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { arrastou = true; gira(atual + (dx < 0 ? 1 : -1)); }
  });
  caixa.addEventListener('dragstart', e => e.preventDefault());

  // gira sozinho, e para enquanto a pessoa está usando
  ['pointerenter', 'focusin'].forEach(ev => caixa.addEventListener(ev, () => parado = true));
  ['pointerleave', 'focusout'].forEach(ev => caixa.addEventListener(ev, () => parado = false));
  let visivel = false;
  new IntersectionObserver(es => visivel = es[0].isIntersecting, { threshold: .4 }).observe(caixa);
  if (!calmo) setInterval(() => { if (visivel && !parado && !caixa.classList.contains('aberto') && !document.hidden) gira(atual + 1); }, 4500);

  gira(0);
})();
