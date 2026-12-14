// Foto em blocos: monta na entrada e se espalha onde o cursor (ou o dedo) passa
(() => {
  const caixa = document.getElementById('retrato');
  if (!caixa || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const img = caixa.querySelector('img'), tela = caixa.querySelector('canvas'), g = tela.getContext('2d');
  const fonte = document.createElement('canvas');
  let blocos = [], lado = 0, mx = -1e4, my = -1e4, rodando = false, raio = 0;

  function monta(espalhado) {
    const { width, height } = caixa.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
    if (!width) return;
    tela.width = fonte.width = Math.round(width * dpr);
    tela.height = fonte.height = Math.round(height * dpr);
    const e = Math.max(fonte.width / img.naturalWidth, fonte.height / img.naturalHeight);
    fonte.getContext('2d').drawImage(img, (fonte.width - img.naturalWidth * e) / 2, (fonte.height - img.naturalHeight * e) / 2, img.naturalWidth * e, img.naturalHeight * e);
    lado = Math.round(7 * dpr); raio = 55 * dpr; blocos = [];
    for (let y = 0; y < fonte.height; y += lado) for (let x = 0; x < fonte.width; x += lado)
      blocos.push({ x, y, px: x + (espalhado ? (Math.random() - .5) * fonte.width : 0), py: y + (espalhado ? (Math.random() - .5) * fonte.height : 0), vx: 0, vy: 0 });
    caixa.classList.add('vivo');
    liga();
  }

  function liga() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  function passo() {
    let parado = true;
    g.clearRect(0, 0, tela.width, tela.height);
    for (const b of blocos) {
      const dx = b.px - mx, dy = b.py - my, d = Math.hypot(dx, dy);
      if (d < raio && d > 0) { const f = (1 - d / raio) * lado * .2; b.vx += dx / d * f; b.vy += dy / d * f; }
      b.vx = (b.vx + (b.x - b.px) * .06) * .8; b.vy = (b.vy + (b.y - b.py) * .06) * .8;
      b.px += b.vx; b.py += b.vy;
      if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.x - b.px) + Math.abs(b.y - b.py) > .4) parado = false;
      g.drawImage(fonte, b.x, b.y, lado, lado, b.px, b.py, lado, lado);
    }
    // em repouso, desenha a foto inteira, sem emendas
    if (parado) { g.clearRect(0, 0, tela.width, tela.height); g.drawImage(fonte, 0, 0); rodando = false; }
    else requestAnimationFrame(passo);
  }

  const move = e => {
    const r = tela.getBoundingClientRect(), k = tela.width / r.width;
    mx = (e.clientX - r.left) * k; my = (e.clientY - r.top) * k; liga();
  };
  const sai = () => { mx = my = -1e4; liga(); };
  tela.addEventListener('pointermove', move);
  tela.addEventListener('pointerdown', move);
  tela.addEventListener('pointerleave', sai);
  tela.addEventListener('pointercancel', sai);
  tela.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') sai(); });

  img.decode().then(() => {
    monta(true);
    let largura = caixa.clientWidth;
    new ResizeObserver(() => { if (caixa.clientWidth !== largura) { largura = caixa.clientWidth; monta(false); } }).observe(caixa);
  }, () => {});
})();
