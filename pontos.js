// Experiência: o logo de cada empresa é formado por pontos que fogem do cursor e se remontam
(() => {
  const tela = document.getElementById('pontos');
  if (!tela) return;
  const g = tela.getContext('2d'), botoes = [...document.querySelectorAll('.nomes button')], fichas = [...document.querySelectorAll('.ficha')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let larg = 0, alt = 0, atual = 0, mx = -999, my = -999, visivel = false, pts = [];
  const logos = botoes.map(b => { const i = new Image(); i.src = b.dataset.logo; return i; });

  // Lê os pixels do logo (ignora o fundo branco); cores escuras viram branco para aparecer no preto
  function amostra(img) {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    const k = Math.min(Math.min(620, larg * (larg < 600 ? .98 : .86)) / img.naturalWidth, alt * .82 / img.naturalHeight);
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    x.drawImage(img, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data, passo = larg < 600 ? 2 : 4, lista = [];
    for (let py = 0; py < c.height; py += passo) for (let px = 0; px < c.width; px += passo) {
      const i = (py * c.width + px) * 4, [r, v, a] = [d[i], d[i + 1], d[i + 2]];
      if (d[i + 3] < 128 || (r > 225 && v > 225 && a > 225)) continue;
      const escuro = .3 * r + .6 * v + .1 * a < 70 || (a > 90 && r < 50 && v < 50);
      lista.push({ x: px + (larg - c.width) / 2, y: py + (alt - c.height) / 2, cor: escuro ? '#eef1ff' : `rgb(${r},${v},${a})` });
    }
    return lista;
  }

  function mostra(i) {
    atual = i;
    botoes.forEach((b, k) => { b.classList.toggle('ativa', k === i); b.setAttribute('aria-pressed', k === i); });
    fichas.forEach((f, k) => f.classList.toggle('ativa', k === i));
    if (!logos[i].complete || !logos[i].naturalWidth) { logos[i].onload = () => atual === i && mostra(i); return; }
    const alvos = amostra(logos[i]).sort(() => Math.random() - .5);
    // reaproveita os pontos que já estão na tela, para um logo se transformar no outro
    pts = alvos.map((a, k) => {
      const p = pts[k] || pts[k % (pts.length || 1)];
      return { x: p ? p.x : Math.random() * larg, y: p ? p.y : Math.random() * alt, vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6, tx: a.x, ty: a.y, cor: a.cor };
    });
    if (calmo) { pts.forEach(p => { p.x = p.tx; p.y = p.ty; }); pinta(); }
  }

  function pinta() {
    g.clearRect(0, 0, larg, alt);
    const t = larg < 600 ? 1.8 : 2.6; // no celular o logo é menor, então os pontos também
    for (const p of pts) { g.fillStyle = p.cor; g.fillRect(p.x - t / 2, p.y - t / 2, t, t); }
  }
  function quadro() {
    requestAnimationFrame(quadro);
    if (!visivel || calmo) return;
    for (const p of pts) {
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 6400 && d2 > 0) { const f = (1 - Math.sqrt(d2) / 80) * 3.2 / Math.sqrt(d2); p.vx += dx * f; p.vy += dy * f; }
      p.vx = (p.vx + (p.tx - p.x) * .035) * .83; p.vy = (p.vy + (p.ty - p.y) * .035) * .83;
      p.x += p.vx; p.y += p.vy;
    }
    pinta();
  }

  function ajusta() {
    const r = tela.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    if (r.width === larg) return;
    larg = r.width; alt = r.height; tela.width = larg * dpr; tela.height = alt * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    mostra(atual);
  }
  botoes.forEach((b, i) => ['click', 'pointerenter', 'focus'].forEach(e => b.addEventListener(e, () => atual !== i && mostra(i))));
  tela.addEventListener('pointermove', e => { const r = tela.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  tela.addEventListener('pointerleave', () => mx = my = -999);
  new ResizeObserver(ajusta).observe(tela);
  new IntersectionObserver(es => visivel = es[0].isIntersecting).observe(tela);
  quadro();
})();
