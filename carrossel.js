// Galeria de projetos sem fim: desliza sozinha, pode ser arrastada e, depois do último, volta o primeiro.
// A rolagem da página não é tocada: ela desce normalmente.
(() => {
  const galeria = document.querySelector('.galeria');
  if (!galeria) return;
  const pista = galeria.querySelector('.pista'), janela = document.querySelector('.janela');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const originais = [...pista.children];
  originais.filter(c => c.matches('.projeto')).forEach((c, i) => c.querySelector('h3').dataset.n = String(i + 1).padStart(2, '0'));

  // uma cópia da fila antes e outra depois, para a volta não ter emenda
  const copia = () => originais.map(c => {
    const d = c.cloneNode(true);
    d.setAttribute('aria-hidden', 'true');
    d.querySelectorAll('a, button').forEach(e => e.tabIndex = -1);
    return d;
  });
  const antes = copia();
  pista.prepend(...antes);
  pista.append(...copia());
  pista.querySelectorAll('a, img').forEach(e => e.draggable = false);

  let x = 0, impulso = 0, torce = 0, quadro = 0, ultimo = 0, visivel = false, parado = false, toque = null, arrastou = false;

  function desenha() {
    const volta = originais[0].offsetLeft - antes[0].offsetLeft;
    if (!volta) return;
    x = (x % volta + volta) % volta;
    pista.style.transform = `translateX(${-(volta + x)}px)`;
  }
  function anda(agora) {
    quadro = visivel ? requestAnimationFrame(anda) : 0;
    const tempo = Math.min(50, agora - ultimo) / 1000;
    ultimo = agora;
    let passo = 0;
    if (!toque) {
      passo = impulso * tempo;
      impulso *= .92;
      if (!calmo && !parado && !janela.open) passo += 35 * tempo;
      x += passo;
      desenha();
    }
    // as telas inclinam conforme a velocidade
    torce += (Math.max(-6, Math.min(6, (toque ? toque.v : impulso) * .006)) - torce) * .15;
    pista.style.setProperty('--torce', torce.toFixed(2) + 'deg');
  }
  new IntersectionObserver(es => {
    visivel = es[0].isIntersecting;
    if (visivel && !quadro) { ultimo = performance.now(); quadro = requestAnimationFrame(anda); }
  }).observe(galeria);
  new ResizeObserver(desenha).observe(pista);

  // arrastar com o mouse ou o dedo; na vertical o dedo continua rolando a página
  pista.addEventListener('pointerdown', e => {
    if (e.button) return;
    toque = { id: e.pointerId, inicio: e.clientX, antes: e.clientX, quando: e.timeStamp, v: 0, movendo: false };
    arrastou = false; impulso = 0;
  });
  pista.addEventListener('pointermove', e => {
    if (toque?.id !== e.pointerId) return;
    if (!toque.movendo) {
      if (Math.abs(e.clientX - toque.inicio) < 6) return;
      toque.movendo = arrastou = true;
      pista.setPointerCapture(e.pointerId);
    }
    const d = toque.antes - e.clientX;
    toque.v = d / Math.max(8, e.timeStamp - toque.quando) * 1000;
    toque.antes = e.clientX; toque.quando = e.timeStamp;
    x += d;
    desenha();
  });
  const solta = e => {
    if (toque?.id !== e.pointerId) return;
    if (e.timeStamp - toque.quando < 80) impulso = toque.v;
    toque = null;
  };
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);
  // soltar um arrasto em cima de um link não pode abrir o link
  pista.addEventListener('click', e => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);

  // rolagem para o lado no touchpad; a vertical segue para a página
  pista.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    x += e.deltaX;
    desenha();
  }, { passive: false });

  pista.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') parado = true; });
  pista.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') parado = false; });
  // navegando pelo teclado, a fila anda até o projeto em foco
  pista.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    parado = true; impulso = 0;
    x = e.target.closest('.pista > *').offsetLeft - originais[0].offsetLeft;
    desenha();
  });
  pista.addEventListener('focusout', () => parado = false);
})();
