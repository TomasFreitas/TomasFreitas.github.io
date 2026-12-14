// Carreira como pista de seguidor de linha: o robô anda até cada empresa
(() => {
  const svg = document.getElementById('pista');
  if (!svg) return;
  const caminho = svg.querySelector('#linha'), rastro = svg.querySelector('#rastro'), robo = svg.querySelector('#carro');
  const paradas = [...svg.querySelectorAll('.parada')], fichas = [...document.querySelectorAll('.ficha')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, estreito = matchMedia('(max-width:700px)');
  const total = caminho.getTotalLength();

  // A pista só avança para a direita, então dá para achar o ponto de um x por busca binária
  const comprimentoEm = x => {
    let a = 0, b = total;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; caminho.getPointAtLength(m).x < x ? a = m : b = m; }
    return a;
  };
  const pontos = paradas.map(p => comprimentoEm(+p.dataset.x));

  let atual = -1, pos = 0, alvo = pontos[0], angulo = 0, arrastando = false, passeio = null;
  rastro.style.strokeDasharray = total;

  function marca(i) {
    if (i === atual) return;
    atual = i;
    paradas.forEach((p, k) => { p.classList.toggle('ativa', k === i); p.setAttribute('aria-pressed', k === i); });
    fichas.forEach((f, k) => f.classList.toggle('ativa', k === i));
    svg.closest('.trilha').style.setProperty('--tom', paradas[i].style.getPropertyValue('--tom'));
  }
  const vaiPara = i => { alvo = pontos[i]; marca(i); };
  let assumido = false;
  const parar = () => { clearInterval(passeio); passeio = null; };
  const assumir = () => { assumido = true; parar(); };

  paradas.forEach((p, i) => {
    p.addEventListener('click', () => { assumir(); vaiPara(i); });
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); assumir(); vaiPara(i); } });
  });

  // Arrastar o robô (ou qualquer ponto da pista)
  const maisPerto = l => pontos.reduce((m, p, i) => Math.abs(p - l) < Math.abs(pontos[m] - l) ? i : m, 0);
  function puxa(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    alvo = comprimentoEm(Math.max(40, Math.min(1060, p.x)));
    marca(maisPerto(alvo));
  }
  robo.addEventListener('pointerdown', e => { e.preventDefault(); assumir(); arrastando = true; svg.setPointerCapture(e.pointerId); svg.classList.add('pegando'); });
  svg.addEventListener('pointermove', e => { if (arrastando) puxa(e); });
  const solta = () => { if (!arrastando) return; arrastando = false; svg.classList.remove('pegando'); alvo = pontos[atual]; };
  svg.addEventListener('pointerup', solta);
  svg.addEventListener('pointercancel', solta);

  function desenha() {
    const p = caminho.getPointAtLength(pos);
    robo.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angulo})`);
    rastro.style.strokeDashoffset = total - pos;
    // no celular a câmera acompanha o robô
    svg.setAttribute('viewBox', estreito.matches ? `${Math.max(0, Math.min(640, p.x - 230))} 36 460 274` : '0 36 1100 274');
  }
  function quadro() {
    const falta = alvo - pos;
    if (calmo) pos = alvo;
    else if (Math.abs(falta) > .5) pos += Math.sign(falta) * Math.min(Math.abs(falta), Math.max(1.5, Math.abs(falta) * .055));
    const a = caminho.getPointAtLength(Math.max(0, pos - 6)), b = caminho.getPointAtLength(Math.min(total, pos + 6));
    // de ré quando volta, como um carrinho de verdade
    angulo = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    robo.classList.toggle('andando', Math.abs(falta) > .5);
    desenha();
    requestAnimationFrame(quadro);
  }

  marca(0);
  quadro();
  // Quando a seção aparece, o robô faz o passeio sozinho até alguém assumir
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    if (!calmo && !assumido) passeio = setInterval(() => { if (atual < paradas.length - 1) vaiPara(atual + 1); else parar(); }, 3800);
  }, { threshold: .6 }).observe(svg);
})();
