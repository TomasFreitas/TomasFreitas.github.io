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
  // as setas: mostram quem vem, são atraídas pelo cursor e fazem os cards virarem junto
  const setas = { '-1': caixa.querySelector('.ant'), '1': caixa.querySelector('.prox') };
  const marca = () => Object.entries(setas).forEach(([p, b]) => {
    const vem = cartas[pos.findIndex(o => (o - 2 * p + 2 * n) % n === 0)];
    b.querySelector('img').src = vem.querySelector('.tela img').getAttribute('src');
    b.querySelector('b').textContent = vem.querySelector('h3 a').firstChild.textContent.trim();
  });
  let volta = 0;
  const anda = passo => {
    gira(atual + passo, passo);
    marca();
    if (calmo) return;
    clearTimeout(volta);
    cartas.forEach(c => c.style.setProperty('--ry', passo * -22 + 'deg'));
    volta = setTimeout(() => cartas.forEach(c => c.style.removeProperty('--ry')), 380);
  };
  Object.entries(setas).forEach(([p, b]) => b.addEventListener('click', () => anda(Number(p))));
  if (!calmo) {
    caixa.addEventListener('pointermove', e => {
      const r = caixa.getBoundingClientRect();
      Object.values(setas).forEach(b => {
        const dx = e.clientX - r.left - b.offsetLeft - b.offsetWidth / 2, dy = e.clientY - r.top - b.offsetTop - b.offsetHeight / 2;
        const forca = Math.hypot(dx, dy) < 170 ? .28 : 0;
        b.style.translate = `${dx * forca}px ${dy * forca}px`;
      });
    });
    caixa.addEventListener('pointerleave', () => Object.values(setas).forEach(b => b.style.translate = ''));
  }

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
  caixa.querySelector('.relogio circle').addEventListener('animationiteration', () => anda(1));
  new IntersectionObserver(es => caixa.classList.toggle('na-tela', es[0].isIntersecting), { threshold: .4 }).observe(caixa);

  gira(0);
  marca();
})();
