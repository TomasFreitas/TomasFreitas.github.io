// Carrossel sem fim dos projetos: três à vista, do mesmo tamanho, girando em fila e saltando da tela
(() => {
  const caixa = document.querySelector('.carrossel');
  if (!caixa) return;
  const cartas = [...caixa.querySelectorAll('.projeto')], n = cartas.length;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pos = cartas.map((_, i) => i - 1);
  let atual = 0, x0 = null, arrastou = false;

  function gira(para, passo = 0) {
    // o projeto aberto é fechado quando a fila anda
    cartas.forEach(c => { c.querySelector('iframe')?.remove(); c.classList.remove('viva'); });
    caixa.classList.remove('aberto');
    atual = (para + n) % n;
    cartas.forEach((c, i) => {
      // posições -1, 0 e 1 aparecem; o resto espera escondido fora da fila
      let o = pos[i];
      if (passo) {
        // antes de andar, quem saiu dá a volta sem atravessar os demais
        if ((passo > 0 && o < -1) || (passo < 0 && o > 1)) {
          o += passo * n;
          c.style.transition = 'none';
          c.style.setProperty('--o', o);
          c.offsetWidth;
          c.style.transition = '';
        }
        o -= passo;
      }
      pos[i] = o;
      c.style.setProperty('--o', o);
      c.classList.toggle('longe', Math.abs(o) > 1);
      c.inert = Math.abs(o) > 1;
    });
  }
  // índice com o nome de cada projeto; o traço do que está no meio é o relógio
  const indice = caixa.querySelector('.indice');
  const nomes = cartas.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.querySelector('h3 a').firstChild.textContent.trim();
    b.append(document.createElement('i'));
    b.addEventListener('click', () => { const p = pos[i]; for (let k = 0; k < Math.abs(p); k++) anda(Math.sign(p)); });
    indice.append(b);
    return b;
  });
  const marca = () => nomes.forEach((b, i) => b.setAttribute('aria-current', pos[i] === 0));
  const anda = passo => { gira(atual + passo, passo); marca(); };

  // o card inclina na direção do cursor e um reflexo acompanha
  if (!calmo) cartas.forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--ry', (x * 18).toFixed(2) + 'deg');
      c.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (x + .5) * 100 + '%');
      c.style.setProperty('--my', (y + .5) * 100 + '%');
    });
    c.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach(v => c.style.removeProperty(v)));
  });

  cartas.forEach(c => c.addEventListener('click', e => {
    if (arrastou) return e.preventDefault();
    if (e.target.closest('.tela button')) caixa.classList.add('aberto');
  }));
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

  // gira sozinho só quando está na tela; o CSS pausa enquanto a pessoa usa
  indice.addEventListener('animationiteration', () => anda(1));
  new IntersectionObserver(es => caixa.classList.toggle('na-tela', es[0].isIntersecting), { threshold: .4 }).observe(caixa);

  gira(0);
  marca();
})();
