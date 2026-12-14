// Mapa de premiações: zoom por local, cidades e filtro por ano
(() => {
  const raiz = document.querySelector('.premios');
  if (!raiz) return;
  const LOCAIS = {
    pb: ['Paraíba', [
      ['Torneio Juvenil de Robótica', 'Campeão 13 vezes, em estaduais e etapas, de 2023 a 2026'],
      ['Olimpíada Brasileira de Robótica', 'Bicampeão regional e estadual de Resgate'],
      ['Robotec Paraíba', 'Campeão no Sumô 1,5 kg, no Resgate e no Sumô 500 g. Dois segundos lugares, em 2024'],
      ['Instituto Federal da Paraíba', 'Campeão geral da Mostra de Robótica, destaque do ano e homenagem da Reitora']]],
    cl: ['Chile', [['International Tournament of Robots, 2026', 'Campeão no Sumô, no Resgate no Plano e no Resgate de Alto Risco. 2º no Cabo de Guerra']]],
    ma: ['Maranhão', [['Liga Nacional de Robótica, 2026', 'Campeão no Sumô 1,5 kg']]],
    ce: ['Ceará', [['CONNEPI, 2026', 'Campeão no Sumô 1,5 kg']]],
    sp: ['São Paulo', [['Torneio Juvenil de Robótica, 2025', 'Vice-campeão nacional no Sumô 1,5 kg']]],
    go: ['Goiás', [
      ['Olimpíada Brasileira de Robótica, 2024', 'Finalista nacional: 4º lugar do Brasil, Prêmio de Divulgação Científica e vaga na RoboCup 2025'],
      ['Mostra Nacional de Robótica, 2024', 'Finalista nacional']]],
    ba: ['Bahia', [
      ['Olimpíada Brasileira de Robótica, 2023', 'Finalista nacional: 8º lugar do Brasil e Melhor Estratégia de Resgate'],
      ['Mostra Nacional de Robótica, 2023', 'Finalista nacional e bolsa CNPq Júnior']]],
    online: ['Online', [
      ['International Tournament of Robots, 2023', 'Campeão no Sumô e 2º no Resgate no Plano'],
      ['Torneios de 2022', 'Vice-campeão nacional na Viagem ao Centro da Terra']]]
  };
  // [local, cidade, lon, lat, deslocamento do rótulo (x, y), âncora]
  const PINS = [
    ['pb', 'João Pessoa', -34.86, -7.12, 1, 1.6, 'start'], ['pb', 'Cabedelo', -34.83, -6.97, 1, -.8, 'start'],
    ['pb', 'Patos', -37.28, -7.02, 0, 2.4, 'middle'], ['pb', 'Catolé do Rocha', -37.75, -6.34, 0, -1.3, 'middle'],
    ['ma', 'São Luís', -44.30, -2.53], ['ce', 'Fortaleza', -38.54, -3.73], ['ba', 'Salvador', -38.50, -12.97],
    ['go', 'Goiânia', -49.25, -16.69], ['sp', 'São Paulo', -46.63, -23.55], ['cl', 'Santiago', -70.65, -33.45]];

  const svg = raiz.querySelector('svg'), lista = raiz.querySelector('.lugares');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const xy = (lon, lat) => [(lon + 82) * 10 * Math.cos(15 * Math.PI / 180), (13 - lat) * 10];
  const cria = (tag, attrs, pai = svg) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return pai.appendChild(el);
  };
  const inteiro = svg.getAttribute('viewBox').split(' ').map(Number);
  let vista = [...inteiro], local = null, quadro = 0;

  const arco = cria('path', { class: 'arco' });
  const pins = PINS.map(([uf, cidade, lon, lat, dx = 0, dy = -1.3, ancora = 'middle']) => {
    const [x, y] = xy(lon, lat);
    const g = cria('g', { class: 'pin', 'data-uf': uf });
    const onda = cria('circle', { class: 'onda', cx: x, cy: y }, g), ponto = cria('circle', { class: 'ponto', cx: x, cy: y }, g);
    const texto = cria('text', { 'text-anchor': ancora }, g);
    texto.textContent = cidade;
    return { uf, x, y, dx, dy, g, onda, ponto, texto };
  });

  // Pins e rótulos mantêm o mesmo tamanho na tela em qualquer zoom
  const desenhar = () => {
    svg.setAttribute('viewBox', vista.join(' '));
    const u = 1 / Math.min(svg.clientWidth / vista[2] || 1, svg.clientHeight / vista[3] || 1);
    pins.forEach(p => {
      p.ponto.setAttribute('r', 5 * u); p.onda.setAttribute('r', 9 * u);
      p.texto.style.fontSize = 13 * u + 'px';
      p.texto.setAttribute('x', p.x + p.dx * 11 * u);
      p.texto.setAttribute('y', p.y + p.dy * 11 * u);
    });
  };
  const voar = alvo => {
    cancelAnimationFrame(quadro);
    const de0 = [...vista], t0 = performance.now();
    if (calmo) { vista = alvo; return desenhar(); }
    const passo = t => {
      const k = Math.min((t - t0) / 800, 1), s = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      vista = de0.map((v, i) => v + (alvo[i] - v) * s);
      desenhar();
      if (k < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  };
  const enquadrar = uf => {
    if (!uf || uf === 'online') return [...inteiro];
    const meus = pins.filter(p => p.uf === uf);
    const media = k => meus.reduce((s, p) => s + p[k], 0) / meus.length;
    if (uf === 'pb') return [media('x') + 2 - 31, media('y') - 25, 62, 50];
    // enquadra o estado inteiro junto com a Paraíba, de onde sai o trajeto
    const [ax, ay] = xy(-37.3, -7), c = svg.querySelector(`path[data-uf="${uf}"]`).getBBox();
    const x0 = Math.min(ax, c.x), x1 = Math.max(ax, c.x + c.width), y0 = Math.min(ay, c.y), y1 = Math.max(ay, c.y + c.height);
    const larg = Math.max(150, (x1 - x0) * 1.5), alt = Math.max(120, (y1 - y0) * 1.5);
    return [(x0 + x1) / 2 - larg / 2, (y0 + y1) / 2 - alt / 2, larg, alt];
  };

  lista.innerHTML = Object.entries(LOCAIS).map(([uf, [nome, feitos]]) =>
    `<li data-uf="${uf}"><button type="button" aria-expanded="false">${nome}</button><div class="feitos"><dl>${
      feitos.map(([c, t]) => `<dt>${c}</dt><dd>${t}</dd>`).join('')}</dl></div></li>`).join('');

  const atualizar = () => {
    raiz.querySelectorAll('[data-uf]').forEach(el => el.classList.toggle('aceso', el.dataset.uf === local));
    lista.querySelectorAll('li').forEach(li => li.firstChild.setAttribute('aria-expanded', li.dataset.uf === local));
    svg.classList.toggle('perto', !!local && local !== 'online');
    // arco da Paraíba até o local escolhido
    arco.removeAttribute('d');
    if (local && local !== 'pb' && local !== 'online') {
      const [ax, ay] = xy(-37.3, -7), b = pins.find(p => p.uf === local);
      const mx = (ax + b.x) / 2, my = (ay + b.y) / 2 - Math.hypot(b.x - ax, b.y - ay) * .28;
      arco.setAttribute('d', `M${ax} ${ay}Q${mx} ${my} ${b.x} ${b.y}`);
    }
    voar(enquadrar(local));
  };

  raiz.addEventListener('click', e => {
    const alvo = e.target.closest('button, path.premiado, .pin');
    if (alvo) { const uf = alvo.closest('[data-uf]').dataset.uf; local = local === uf ? null : uf; }
    else if (e.target.closest('svg')) local = null;
    else return;
    atualizar();
  });
  new ResizeObserver(desenhar).observe(svg);
  desenhar();
})();
