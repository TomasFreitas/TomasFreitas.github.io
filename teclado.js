// Tecnologias como um teclado 3D: passar o mouse, tocar ou apertar a tecla física afunda a peça
const caixa = document.getElementById('tecnologias');
try {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const tela = document.getElementById('teclado'), nome = document.getElementById('tec-nome'), texto = document.getElementById('tec-texto');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const itens = [...caixa.querySelectorAll('.lista li')].map(li => ({ ...li.dataset, nome: li.textContent }));
  const colunas = Math.ceil(itens.length / 3), linhas = Math.ceil(itens.length / colunas);
  // teclas físicas na mesma posição das teclas da tela
  const fisicas = ['123456', 'qwerty', 'asdfgh'].flatMap(l => [...l.slice(0, colunas)]);

  const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cena = new THREE.Scene(), teclado = new THREE.Group();
  cena.add(teclado);
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 100);
  camera.position.set(2.6, 11, 9); camera.lookAt(0, 0, 0);
  cena.add(new THREE.HemisphereLight('#ffffff', '#20243a', 2));
  const sol = new THREE.DirectionalLight('#ffffff', 1.6); sol.position.set(-4, 8, 5); cena.add(sol);

  const passo = 1.28, lx = colunas * passo, lz = linhas * passo;
  const base = new THREE.Mesh(new RoundedBoxGeometry(lx + .35, .45, lz + .35, 4, .18), new THREE.MeshStandardMaterial({ color: '#14151b', roughness: .5 }));
  base.position.y = -.35; teclado.add(base);

  function legenda(item) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (!item.icone) {
      g.fillStyle = '#fff'; g.font = `800 ${item.sigla.length > 3 ? 72 : item.sigla.length > 2 ? 92 : 130}px Manrope, system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(item.sigla, 128, 136);
    } else {
      const img = new Image();
      img.onload = () => { const d = /mysql|postgresql|django|java\.svg/.test(item.icone) ? [-3, 0, 3] : [0];
        for (const dx of d) for (const dy of d) g.drawImage(img, 30 + dx, 30 + dy, 196, 196); // engrossa só os logos de traço fino
        g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; };
      img.src = item.icone;
    }
    return t;
  }

  const teclas = itens.map((item, i) => {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new RoundedBoxGeometry(1.14, .62, 1.14, 4, .16), new THREE.MeshStandardMaterial({ color: item.cor, roughness: .38 }));
    const topo = new THREE.Mesh(new THREE.PlaneGeometry(.92, .92), new THREE.MeshBasicMaterial({ map: legenda(item), transparent: true, toneMapped: false }));
    topo.rotation.x = -Math.PI / 2; topo.position.y = .316;
    g.add(corpo, topo);
    const naLinha = Math.min(colunas, itens.length - Math.floor(i / colunas) * colunas); // última fileira centralizada
    g.position.set((i % colunas - (naLinha - 1) / 2) * passo, 0, (Math.floor(i / colunas) - (linhas - 1) / 2) * passo);
    g.userData = { i, altura: calmo ? .2 : 5 + i * .7 };
    g.position.y = g.userData.altura;
    teclado.add(g); return g;
  });

  let ativa = -1, afunda = -1, ate = 0;
  function escolhe(i) {
    afunda = i; ate = performance.now() + 220;
    if (i === ativa) return;
    ativa = i; nome.textContent = itens[i].nome; texto.textContent = itens[i].texto;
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
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; entrou ||= visivel; }, { threshold: .25 }).observe(tela);
  addEventListener('keydown', e => {
    if (!visivel || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = fisicas.indexOf(e.key.toLowerCase());
    if (i >= 0 && i < itens.length) escolhe(i);
  });

  function ajusta() {
    const { width: w, height: h } = tela.getBoundingClientRect();
    render.setSize(w, h, false);
    const a = w / h, m = Math.max(lx * .57 / a, lz * .78);
    camera.left = -m * a; camera.right = -camera.left;
    camera.top = m; camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();

  render.setAnimationLoop(agora => {
    if (!entrou) return;
    teclas.forEach((t, i) => {
      const alvo = i === afunda && agora < ate ? -.2 : i === sobre ? -.12 : i === ativa ? .22 : 0;
      t.position.y += (alvo - t.position.y) * (t.position.y > 1 ? .09 : .25);
    });
    teclado.rotation.y += ((calmo ? 0 : mx * .16 + Math.sin(agora / 2600) * .05) - teclado.rotation.y) * .05;
    teclado.rotation.x += ((calmo ? 0 : -my * .07) - teclado.rotation.x) * .05;
    render.render(cena, camera);
  });
} catch (erro) {
  console.error(erro);
  caixa.classList.add('sem3d');
}
