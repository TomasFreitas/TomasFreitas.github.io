// Tecnologias como um teclado 3D: passar o mouse, tocar ou apertar a tecla física afunda a peça
const caixa = document.getElementById('tecnologias');
try {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const tela = document.getElementById('teclado'), nome = document.getElementById('tec-nome'), texto = document.getElementById('tec-texto'), indice = document.getElementById('tec-indice');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const itens = [...caixa.querySelectorAll('.lista li')].map(li => ({ ...li.dataset, nome: li.textContent }));
  const colunas = Math.ceil(itens.length / 3), linhas = Math.ceil(itens.length / colunas);
  // teclas físicas na mesma posição das teclas da tela
  const fisicas = ['123456', 'qwerty', 'asdfgh'].flatMap(l => [...l.slice(0, colunas)]);

  const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cena = new THREE.Scene(), teclado = new THREE.Group();
  cena.add(teclado);
  // perspectiva, reflexos de estúdio e sombras de verdade
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 100);
  const mira = new THREE.Vector3(2.2, 10, 9.4).normalize();
  const estudio = new THREE.PMREMGenerator(render);
  cena.environment = estudio.fromScene(new RoomEnvironment(), .04).texture;
  cena.environmentIntensity = .45;
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  cena.add(new THREE.HemisphereLight('#ffffff', '#1a1e36', .9));
  const sol = new THREE.DirectionalLight('#ffffff', 2); sol.position.set(-5, 9, 4); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 5; sol.shadow.bias = -.0005;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  cena.add(sol);
  const luzFria = new THREE.DirectionalLight('#7fb2ff', 1.1); luzFria.position.set(6, 3, -6); cena.add(luzFria);

  const passo = 1.28, lx = colunas * passo, lz = linhas * passo;
  const base = new THREE.Mesh(new RoundedBoxGeometry(lx + .5, .7, lz + .5, 6, .24), new THREE.MeshPhysicalMaterial({ color: '#111218', roughness: .34, metalness: .55, clearcoat: .6 }));
  base.position.y = -.72; base.receiveShadow = base.castShadow = true; teclado.add(base);

  // perfil de tecla mecânica: mais larga embaixo e topo menor
  const ALTO = .62;
  const molde = new RoundedBoxGeometry(1.14, ALTO, 1.14, 8, .15), v = molde.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i), y = v.getY(i), z = v.getZ(i), alto = y / ALTO + .5, afina = 1 - .17 * alto;
    v.setXYZ(i, x * afina, y, z * afina);
  }
  molde.computeVertexNormals();
  const face = new THREE.PlaneGeometry(.74, .74).rotateX(-Math.PI / 2).translate(0, ALTO / 2 + .004, 0);
  const haste = new THREE.BoxGeometry(.5, .34, .5), preto = new THREE.MeshStandardMaterial({ color: '#08080b', roughness: .7 });

  function legenda(item) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    g.scale(2, 2); // desenho em 256, textura com o dobro da definição
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (!item.icone) {
      g.fillStyle = '#fff'; g.font = `800 ${item.sigla.length > 3 ? 72 : item.sigla.length > 2 ? 92 : 130}px Manrope, system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(item.sigla, 128, 136);
    } else {
      const img = new Image();
      img.onload = () => { const d = /mysql|postgresql|django|java\.svg/.test(item.icone) ? [-3, 0, 3] : [0];
        for (const dx of d) for (const dy of d) g.drawImage(img, 30 + dx, 30 + dy, 196, 196); // engrossa só os logos de traço fino
        g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'source-over'; t.needsUpdate = true; };
      img.src = item.icone;
    }
    return t;
  }

  const teclas = itens.map((item, i) => {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(molde, new THREE.MeshPhysicalMaterial({ color: item.cor, roughness: .36, clearcoat: .7, clearcoatRoughness: .28 }));
    corpo.castShadow = corpo.receiveShadow = true;
    const topo = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: legenda(item), transparent: true, toneMapped: false }));
    const pino = new THREE.Mesh(haste, preto); pino.position.y = -.36;
    g.add(corpo, topo, pino);
    const naLinha = Math.min(colunas, itens.length - Math.floor(i / colunas) * colunas); // última fileira centralizada
    g.position.set((i % colunas - (naLinha - 1) / 2) * passo, 0, (Math.floor(i / colunas) - (linhas - 1) / 2) * passo);
    g.userData = { i, altura: calmo ? .2 : 5 + i * .7 };
    g.position.y = g.userData.altura;
    teclado.add(g); return g;
  });

  const GIRO = -.34; // vista em diagonal
  teclado.rotation.y = GIRO;
  // índice por grupo, ao lado: acende junto com a tecla e também aperta a tecla
  const nomes = [];
  for (const grupo of ['Linguagens', 'Web', 'Dados', 'Ferramentas']) {
    const col = document.createElement('div'), titulo = document.createElement('p');
    titulo.textContent = grupo; col.append(titulo);
    itens.forEach((t, i) => {
      if (t.grupo !== grupo) return;
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t.nome; b.style.setProperty('--cor', t.cor);
      ['pointerenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => escolhe(i)));
      nomes[i] = b; col.append(b);
    });
    indice.append(col);
  }
  // as palavras do texto surgem em sequência, saindo do desfoque
  function revela(alvo, frase) {
    alvo.replaceChildren(...frase.split(' ').flatMap((p, i) => {
      const s = document.createElement('span');
      s.textContent = p; s.style.setProperty('--i', i);
      return [s, ' '];
    }));
  }

// guarda a altura do texto mais longo, para o bloco não mudar de tamanho a cada troca
  function reserva(alvo, frases) {
    let largura = 0;
    const mede = () => {
      if (alvo.clientWidth === largura) return;
      largura = alvo.clientWidth;
      const c = alvo.cloneNode();
      c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:${largura}px`;
      alvo.after(c);
      alvo.style.minHeight = Math.max(...frases.map(f => (c.textContent = f, c.offsetHeight))) + 'px';
      c.remove();
    };
    new ResizeObserver(mede).observe(alvo);
    document.fonts.ready.then(() => { largura = 0; mede(); });
  }
  reserva(texto, itens.map(t => t.texto));

  let ativa = -1, afunda = -1, ate = 0, quieto = -Infinity, proxima = 0, inicio = 0;
  function escolhe(i, demo) {
    if (!demo) quieto = performance.now();
    afunda = i; ate = performance.now() + 220;
    if (i === ativa) return;
    nomes[ativa]?.classList.remove('ativo'); nomes[i].classList.add('ativo');
    ativa = i; revela(nome, itens[i].nome); revela(texto, itens[i].texto);
    // cores quase pretas (Next.js, Vercel) viram branco para o nome ficar legível
    nome.style.color = /^#(1c1d22|2a2b31)$/.test(itens[i].cor) ? '#fff' : `color-mix(in srgb, ${itens[i].cor} 60%, #fff)`;
  }

  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2();
  let sobre = -1, mx = 0, my = 0;
  function acha(e) {
    const r = tela.getBoundingClientRect();
    ponto.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    mx = ponto.x; my = ponto.y;
    raio.setFromCamera(ponto, camera);
    const o = raio.intersectObjects(teclas, true)[0]?.object;
    return o ? o.parent.userData.i : -1;
  }
  tela.addEventListener('pointermove', e => { sobre = acha(e); tela.style.cursor = sobre < 0 ? '' : 'pointer'; if (sobre >= 0) escolhe(sobre); });
  tela.addEventListener('pointerdown', e => { const i = acha(e); if (i >= 0) escolhe(i); });
  tela.addEventListener('pointerleave', () => { sobre = -1; mx = my = 0; });

  let visivel = false, entrou = false;
  // a página já abre com a primeira tecnologia escrita; aqui só acende o índice e a tecla
  ativa = 0; nomes[0].classList.add('ativo');
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; entrou ||= visivel; }, { threshold: .25 }).observe(tela);
  addEventListener('keydown', e => {
    if (!visivel || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = fisicas.indexOf(e.key.toLowerCase());
    if (i >= 0 && i < itens.length) escolhe(i);
  });

  function ajusta() {
    const { width: w, height: h } = tela.getBoundingClientRect();
    render.setSize(w, h, false);
    const a = w / h, m = Math.max(lx * .58 / a, lz * 1.02);
    camera.aspect = a;
    camera.position.copy(mira).multiplyScalar(m / Math.tan(camera.fov * Math.PI / 360));
    camera.lookAt(0, -.35, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();

  render.setAnimationLoop(agora => {
    if (!entrou) return;
    // sozinho, o teclado se apresenta tecla por tecla até a pessoa mexer
    inicio ||= agora;
    if (!calmo && visivel && agora - inicio > 1800 && agora - quieto > 7000 && agora > proxima) {
      escolhe((ativa + 1) % itens.length, true); proxima = agora + 3200;
    }
    teclas.forEach((t, i) => {
      const alvo = i === afunda && agora < ate ? -.2 : i === sobre ? -.12 : i === ativa ? .26 : 0;
      t.position.y += (alvo - t.position.y) * (t.position.y > 1 ? .09 : .25);
    });
    teclado.rotation.y += (GIRO + (calmo ? 0 : mx * .16 + Math.sin(agora / 2600) * .05) - teclado.rotation.y) * .05;
    teclado.rotation.x += ((calmo ? 0 : -my * .07) - teclado.rotation.x) * .05;
    render.render(cena, camera);
  });
} catch (erro) {
  console.error(erro);
  caixa.classList.add('sem3d');
}
