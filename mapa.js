// Mapa de premiações: zoom por local, cidades e filtro por ano
(() => {
  const raiz = document.querySelector('.premios');
  if (!raiz) return;
  const O = 'ouro', P = 'prata', D = 'extra';
  // [ano, competição, resultado, tipo]
  const TJR = 'Torneio Juvenil de Robótica', OBR = 'Olimpíada Brasileira de Robótica',
        ITR = 'International Tournament of Robots', MNR = 'Mostra Nacional de Robótica';
  const de = (ano, comp, tipo, ...r) => r.map(t => [ano, comp, t, tipo]);
  const LOCAIS = {
    pb: { nome: 'Paraíba', cidades: 'João Pessoa, Patos, Catolé do Rocha e Cabedelo', premios: [
      ...de('2026', TJR + ', estadual', O, 'Sumô 1,5 kg', 'Sumô Controlado 1,5 kg', 'Resgate no Plano', 'Resgate de Alto Risco'),
      ...de('2025', TJR + ', estadual', O, 'Sumô 1,5 kg'),
      ...de('2024', TJR + ', estadual', O, 'Sumô 1,5 kg', 'Resgate no Plano', 'Cabo de Guerra'),
      ...de('2024', OBR, O, 'Campeão regional de Resgate', 'Campeão estadual de Resgate'),
      ...de('2024', 'Robotec Paraíba', O, 'Sumô 1,5 kg', 'Resgate', 'Sumô 500 g Controlado'),
      ...de('2024', 'Robotec Paraíba', P, '2º lugar, Sumô 500 g Autônomo', '2º lugar, Cabo de Guerra'),
      ...de('2024', 'IFPB', D, 'Destaque do Ano pelo desempenho em competições'),
      ...de('2023', TJR + ', estadual', O, 'Sumô 1,5 kg', 'Resgate no Plano'),
      ...de('2023', OBR, O, 'Campeão regional de Resgate', 'Campeão estadual de Resgate'),
      ...de('2023', 'Simpósio de Pesquisa e Inovação do IFPB', O, 'Campeão geral da Mostra de Robótica'),
      ...de('2023', 'IFPB', D, 'Homenagem da Reitora'),
      ...de('2022', 'IFPB', D, 'Destaque do Ano pelo desempenho em competições'),
      ...de('2026', TJR + ', etapa Catolé do Rocha', O, 'Sumô 1,5 kg', 'Resgate no Plano'),
      ...de('2026', TJR + ', etapa Patos', O, 'Sumô 1,5 kg')] },
    cl: { nome: 'Chile', cidades: 'Santiago', premios: [
      ...de('2026', ITR, O, 'Sumô 1,5 kg', 'Resgate no Plano', 'Resgate de Alto Risco'),
      ...de('2026', ITR, P, '2º lugar, Cabo de Guerra')] },
    ma: { nome: 'Maranhão', cidades: 'São Luís', premios: de('2026', 'Liga Nacional de Robótica', O, 'Sumô 1,5 kg') },
    ce: { nome: 'Ceará', cidades: 'Fortaleza', premios: de('2026', 'CONNEPI', O, 'Sumô 1,5 kg') },
    sp: { nome: 'São Paulo', cidades: 'São Paulo', premios: de('2025', TJR + ', nacional', P, 'Vice-campeão, Sumô 1,5 kg') },
    go: { nome: 'Goiás', cidades: 'Goiânia', premios: [
      ...de('2024', OBR + ', nacional', D, '4º lugar do Brasil', 'Prêmio de Divulgação Científica', 'Classificado para o Super Regional das Américas e o Mundial da RoboCup 2025'),
      ...de('2024', MNR, D, 'Finalista nacional')] },
    ba: { nome: 'Bahia', cidades: 'Salvador', premios: [
      ...de('2023', OBR + ', nacional', D, 'Melhor Estratégia de Resgate', '8º lugar do Brasil'),
      ...de('2023', MNR, D, 'Finalista nacional e bolsa CNPq Júnior')] },
    outras: { nome: 'Online', cidades: 'Competições disputadas a distância', premios: [
      ...de('2023', ITR, O, 'Sumô 1,5 kg'),
      ...de('2023', ITR, P, '2º lugar, Resgate no Plano'),
      ...de('2022', ITR, P, '2º lugar, Viagem ao Centro da Terra'),
      ...de('2022', TJR + ', nacional', P, 'Vice-campeão, Viagem ao Centro da Terra')] }
  };
  // [local, cidade, lon, lat, deslocamento do rótulo (x, y), âncora]
  const PINS = [
    ['pb', 'João Pessoa', -34.86, -7.12, 1, 1.6, 'start'], ['pb', 'Cabedelo', -34.83, -6.97, 1, -.8, 'start'],
    ['pb', 'Patos', -37.28, -7.02, 0, 2.4, 'middle'], ['pb', 'Catolé do Rocha', -37.75, -6.34, 0, -1.3, 'middle'],
    ['ma', 'São Luís', -44.30, -2.53], ['ce', 'Fortaleza', -38.54, -3.73], ['ba', 'Salvador', -38.50, -12.97],
    ['go', 'Goiânia', -49.25, -16.69], ['sp', 'São Paulo', -46.63, -23.55], ['cl', 'Santiago', -70.65, -33.45]];

  const svg = raiz.querySelector('svg'), painel = raiz.querySelector('.painel-premios');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const xy = (lon, lat) => [(lon + 82) * 10 * Math.cos(15 * Math.PI / 180), (13 - lat) * 10];
  const cria = (tag, attrs, pai = svg) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return pai.appendChild(el);
  };
  const inteiro = svg.getAttribute('viewBox').split(' ').map(Number);
  let vista = [...inteiro], local = null, ano = '', quadro = 0;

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
    if (!uf || uf === 'outras') return [...inteiro];
    const meus = pins.filter(p => p.uf === uf);
    const media = k => meus.reduce((s, p) => s + p[k], 0) / meus.length;
    if (uf === 'pb') return [media('x') + 2 - 31, media('y') - 25, 62, 50];
    // enquadra o trajeto inteiro: Paraíba e o destino
    const [ax, ay] = xy(-37.3, -7), bx = media('x'), by = media('y');
    const larg = Math.max(150, Math.abs(bx - ax) * 1.4), alt = Math.max(120, Math.abs(by - ay) * 1.5);
    return [(ax + bx) / 2 - larg / 2, (ay + by) / 2 - alt / 2, larg, alt];
  };

  const doAno = uf => LOCAIS[uf].premios.filter(p => !ano || p[0] === ano);
  const item = ([a, comp, res, tipo]) => `<li class="${tipo}"><b>${res}</b><small>${comp}${a ? ' · ' + a : ''}</small></li>`;

  const atualizar = () => {
    const ativos = Object.keys(LOCAIS).filter(uf => doAno(uf).length);
    if (local && !ativos.includes(local)) local = null;
    raiz.querySelectorAll('[data-uf]').forEach(el => {
      el.classList.toggle('apagado', !ativos.includes(el.dataset.uf));
      el.classList.toggle('aceso', el.dataset.uf === local);
      if (el.tagName === 'BUTTON') { el.disabled = !ativos.includes(el.dataset.uf); el.setAttribute('aria-pressed', el.dataset.uf === local); }
    });
    raiz.querySelectorAll('[data-ano]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ano === ano));
    svg.classList.toggle('perto', !!local && local !== 'outras');
    if (local) {
      const l = LOCAIS[local], lista = doAno(local);
      painel.innerHTML = `<h3>${l.nome}</h3><p>${l.cidades ? l.cidades + ' · ' : ''}${lista.length} ${lista.length > 1 ? 'premiações' : 'premiação'}</p><ul>${lista.map(item).join('')}</ul>`;
    } else {
      const total = ativos.reduce((s, uf) => s + doAno(uf).length, 0);
      painel.innerHTML = `<h3>${ano || '2022 a 2026'}</h3><p>${total} premiações. Escolha um local no mapa.</p><ol>${ativos.map(uf =>
        `<li><button type="button" data-ir="${uf}"><span>${LOCAIS[uf].nome}</span><b>${doAno(uf).length}</b><i style="width:${Math.max(4, doAno(uf).length / doAno(ativos[0]).length * 100)}%"></i></button></li>`).join('')}</ol>`;
    }
    painel.scrollTop = 0;
    // arco da Paraíba até o local escolhido
    arco.removeAttribute('d');
    if (local && local !== 'pb' && local !== 'outras') {
      const [ax, ay] = xy(-37.3, -7), b = pins.find(p => p.uf === local);
      const mx = (ax + b.x) / 2, my = (ay + b.y) / 2 - Math.hypot(b.x - ax, b.y - ay) * .28;
      arco.setAttribute('d', `M${ax} ${ay}Q${mx} ${my} ${b.x} ${b.y}`);
    }
    voar(enquadrar(local));
  };

  const escolher = uf => { local = local === uf ? null : uf; atualizar(); };
  raiz.addEventListener('click', e => {
    const a = e.target.closest('[data-ano]'), ir = e.target.closest('[data-ir]'), uf = e.target.closest('[data-uf]');
    if (a) { ano = a.dataset.ano; atualizar(); }
    else if (ir) escolher(ir.dataset.ir);
    else if (uf && !uf.classList.contains('apagado')) escolher(uf.dataset.uf);
    else if (e.target.closest('svg')) { local = null; atualizar(); }
  });
  new ResizeObserver(desenhar).observe(svg);
  atualizar();
})();
