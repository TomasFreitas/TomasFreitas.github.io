// Contato em cordas: o cursor puxa a corda, ela vibra ao soltar e o nome balança junto
(() => {
  const lista = document.querySelector('.cordas');
  if (!lista) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cordas = [...lista.querySelectorAll('a')].map(a => ({ a, path: a.querySelector('path'), no: a.querySelector('.no'), px: .5, y: 0, v: 0, alvo: null }));
  let rodando = false;

  function desenha(c) {
    const w = c.a.clientWidth, h = c.a.clientHeight, meio = h / 2, x = c.px * w;
    c.path.setAttribute('d', `M0 ${meio} Q${x} ${meio + c.y * 2} ${w} ${meio}`);
    // quanto a corda se deslocou na posição do nome
    const n = c.no.offsetLeft + c.no.offsetWidth / 2;
    const k = n < x ? n / (x || 1) : (w - n) / (w - x || 1);
    c.no.style.translate = `0 ${(c.y * Math.max(0, k)).toFixed(1)}px`;
  }

  function passo() {
    let vivo = false;
    for (const c of cordas) {
      if (c.alvo !== null) { c.y += (c.alvo - c.y) * .35; c.v = 0; }
      else { c.v = (c.v - c.y * .16) * .94; c.y += c.v; }
      if (Math.abs(c.alvo === null ? c.y : c.alvo - c.y) + Math.abs(c.v) > .1) vivo = true;
      desenha(c);
    }
    rodando = vivo;
    if (vivo) requestAnimationFrame(passo);
  }
  const liga = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };

  cordas.forEach(c => {
    c.a.addEventListener('pointermove', e => {
      if (calmo) return;
      const r = c.a.getBoundingClientRect();
      c.px = Math.min(.95, Math.max(.05, (e.clientX - r.left) / r.width));
      c.alvo = Math.max(-34, Math.min(34, e.clientY - r.top - r.height / 2));
      liga();
    });
    ['pointerleave', 'pointercancel', 'pointerup'].forEach(ev => c.a.addEventListener(ev, () => { c.alvo = null; liga(); }));
    c.a.addEventListener('focus', () => { if (!calmo) { c.v = 9; liga(); } });
  });

  new ResizeObserver(() => cordas.forEach(desenha)).observe(lista);
  // um dedilhado ao aparecer, para mostrar que as cordas se mexem
  if (!calmo) new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    cordas.forEach((c, i) => setTimeout(() => { c.px = .2 + i * .2; c.v = 10; liga(); }, i * 140));
  }, { threshold: .5 }).observe(lista);
})();
