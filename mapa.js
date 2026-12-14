// Mapa de premiações: zoom por local, cidades e filtro por ano
(() => {
  const raiz = document.querySelector('.premios');
  if (!raiz) return;
  // Uma conquista por linha
  const LOCAIS = {
    pb: ['Paraíba', [
      ['Torneio Juvenil de Robótica', ['Campeão no Sumô 1,5 kg (2023 a 2026)', 'Campeão no Resgate no Plano (2023, 2024 e 2026)', 'Campeão no Cabo de Guerra (2024)', 'Campeão no Sumô Controlado 1,5 kg (2026)', 'Campeão no Resgate de Alto Risco (2026)'], 'Estadual'],
      ['Olimpíada Brasileira de Robótica', ['Campeão regional de Resgate (2023 e 2024)', 'Campeão estadual de Resgate (2023 e 2024)'], 'Regional e estadual'],
      ['Sumô Sertão Challenge, Cajazeiras', ['Campeão no Sumô 1,5 kg']],
      ['Robotec Paraíba, 2024', ['Campeão no Sumô 1,5 kg', 'Campeão no Resgate', 'Campeão no Sumô 500 g Controlado', '2º lugar no Sumô 500 g Autônomo', '2º lugar no Cabo de Guerra']],
      ['Instituto Federal da Paraíba', ['Campeão geral da Mostra de Robótica (2023)', 'Homenagem da Reitora (2023)', 'Destaque do Ano (2022 e 2024)'], 'Institucional']]],
    cl: ['Chile', [['International Tournament of Robots, 2026', ['Campeão no Sumô 1,5 kg', 'Campeão no Resgate no Plano', 'Campeão no Resgate de Alto Risco', '2º lugar no Cabo de Guerra'], 'Internacional']]],
    ma: ['Maranhão', [['Liga Nacional de Robótica, 2026', ['Campeão no Sumô 1,5 kg'], 'Nacional']]],
    ce: ['Ceará', [['CONNEPI, 2026', ['Campeão no Sumô 1,5 kg'], 'Norte e Nordeste']]],
    sp: ['São Paulo', [['Torneio Juvenil de Robótica, 2025', ['Vice-campeão nacional no Sumô 1,5 kg'], 'Nacional']]],
    go: ['Goiás', [
      ['Olimpíada Brasileira de Robótica, 2024', ['Finalista nacional', '4º lugar do Brasil', 'Prêmio de Divulgação Científica', 'Convocado para a Super Regional das Américas', 'Convocado para o Mundial da RoboCup 2025'], 'Nacional'],
      ['Mostra Nacional de Robótica, 2024', ['Finalista nacional'], 'Nacional']]],
    ba: ['Bahia', [
      ['Olimpíada Brasileira de Robótica, 2023', ['Finalista nacional', '8º lugar do Brasil', 'Melhor Estratégia de Resgate'], 'Nacional'],
      ['Mostra Nacional de Robótica, 2023', ['Finalista nacional', 'Premiado com bolsa CNPq Júnior'], 'Nacional']]],
    online: ['Online', [
      ['International Tournament of Robots, 2023', ['Campeão no Sumô 1,5 kg', '2º lugar no Resgate no Plano'], 'Internacional'],
      ['International Tournament of Robots, 2022', ['2º lugar na Viagem ao Centro da Terra'], 'Internacional'],
      ['Torneio Juvenil de Robótica, 2022', ['Vice-campeão na Viagem ao Centro da Terra']]]]
  };
  // [local, cidade, lon, lat, deslocamento do rótulo (x, y), âncora]
  const PINS = [
    ['pb', 'João Pessoa', -34.86, -7.12, 1, 1.6, 'start'], ['pb', 'Cabedelo', -34.83, -6.97, 1, -.8, 'start'],
    ['pb', 'Cajazeiras', -38.56, -6.89, -.6, 1.6, 'end'],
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

  const ORDEM = ['cl', 'sp', 'pb', 'ma', 'go', 'ce', 'ba', 'online'];
  lista.innerHTML = ORDEM.map(uf => `<li data-uf="${uf}"><button type="button" aria-pressed="false">${LOCAIS[uf][0]}</button></li>`).join('');
  const texto = raiz.querySelector('.feitos');
  // enquanto nada é escolhido, o espaço da lista mostra o total
  // um ponto do anel para cada título
  const TOTAL = 25;
  const convite = `<div class="convite"><div class="medalha"><div class="anel" aria-hidden="true">${Array.from({ length: TOTAL }, (_, i) => `<i style="--a:${i * 360 / TOTAL}deg;--i:${i}"></i>`).join('')}</div><b>${TOTAL}</b></div><p>vezes campeão</p><span>Escolha um lugar no mapa ou na lista.</span></div>`;

  // o número sobe de 0 até o total toda vez que aparece
  let contagem = 0;
  const contar = () => {
    const b = texto.querySelector('.convite b');
    cancelAnimationFrame(contagem);
    if (!b || calmo) return;
    const inicio = performance.now();
    const passo = agora => {
      const t = Math.min(1, (agora - inicio) / 1400);
      b.textContent = Math.round(TOTAL * (1 - (1 - t) ** 3));
      if (t < 1) contagem = requestAnimationFrame(passo);
    };
    passo(inicio);
  };
  new IntersectionObserver(es => es[0].isIntersecting && contar(), { threshold: .5 }).observe(texto);

  // a medalha inclina na direção do cursor
  if (!calmo) {
    texto.addEventListener('pointermove', e => {
      const r = texto.getBoundingClientRect();
      texto.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 40 + 'deg');
      texto.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 30 + 'deg');
    });
    texto.addEventListener('pointerleave', () => ['--rx', '--ry'].forEach(v => texto.style.removeProperty(v)));
  }

  // Cada estado cresce no próprio lugar; os menores crescem mais
  const estados = [...svg.querySelectorAll('path.premiado')];
  estados.forEach(p => { const c = p.getBBox(); p.style.setProperty('--s', Math.min(1.35, Math.max(1.07, 1 + 14 / Math.max(c.width, c.height)))); });

  let fixo = null, espera = 0;
  // aproximar: a câmera só se move quando o mouse está fora do mapa, para o estado não fugir do cursor
  const mostrar = (uf, aproximar) => {
    const mudou = uf !== local;
    local = uf;
    raiz.querySelectorAll('[data-uf]').forEach(el => el.classList.toggle('aceso', el.dataset.uf === uf));
    lista.querySelectorAll('li').forEach(li => li.firstChild.setAttribute('aria-pressed', li.dataset.uf === uf));
    const estado = estados.find(p => p.dataset.uf === uf);
    if (estado && estado.nextSibling !== arco) svg.insertBefore(estado, arco);
    svg.classList.toggle('perto', aproximar && !!uf && uf !== 'online');
    if (mudou) {
      texto.innerHTML = uf ? `<div class="${LOCAIS[uf][1].flatMap(g => g[1]).length > 8 ? 'longo' : ''}">${LOCAIS[uf][1].map(([c, linhas, nivel]) =>
        `<section><h4>${nivel ? `<small>${nivel}</small>` : ''}${c}</h4><ul>${linhas.map(t => `<li>${t}</li>`).join('')}</ul></section>`).join('')}</div>` : convite;
      if (!uf) contar();
      arco.removeAttribute('d');
      if (uf && uf !== 'pb' && uf !== 'online') {
        const [ax, ay] = xy(-37.3, -7), b = pins.find(p => p.uf === uf);
        const mx = (ax + b.x) / 2, my = (ay + b.y) / 2 - Math.hypot(b.x - ax, b.y - ay) * .28;
        arco.setAttribute('d', `M${ax} ${ay}Q${mx} ${my} ${b.x} ${b.y}`);
      }
    }
    voar(enquadrar(aproximar ? uf : null));
  };
  const agendar = (uf, aproximar) => { clearTimeout(espera); espera = setTimeout(() => mostrar(uf, aproximar), 90); };

  raiz.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const alvo = e.target.closest('button, path.premiado, .pin');
    if (!alvo) return;
    const uf = alvo.closest('[data-uf]').dataset.uf, naLista = alvo.tagName === 'BUTTON';
    if (uf !== local || naLista !== svg.classList.contains('perto')) agendar(uf, naLista);
  });
  [svg, lista].forEach(area => area.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch') agendar(fixo, false);
  }));
  lista.addEventListener('focusin', e => mostrar(e.target.closest('li').dataset.uf, true));
  raiz.addEventListener('click', e => {
    const alvo = e.target.closest('button, path.premiado, .pin');
    if (!alvo && !e.target.closest('svg')) return;
    fixo = alvo ? alvo.closest('[data-uf]').dataset.uf : null;
    clearTimeout(espera);
    mostrar(fixo, !!fixo);
  });
  new ResizeObserver(desenhar).observe(svg);
  desenhar();
  mostrar(null, false);
  texto.innerHTML = convite;
})();
