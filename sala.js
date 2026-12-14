// Oficina de robótica em 3D, montada só com formas simples
const caixaCena = document.getElementById('cena');
try {
  const THREE = await import('three');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = document.getElementById('sala');
  const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.shadowMap.enabled = true;
  const cena = new THREE.Scene(), sala = new THREE.Group();
  cena.add(sala);
  const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, .1, 100);
  camera.position.set(14, 12, 14); camera.lookAt(0, 2, 0);

  const mat = (cor, extra) => new THREE.MeshStandardMaterial({ color: cor, roughness: .7, ...extra });
  function peca(geo, m, x, y, z, pai = sala) {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o;
  }
  const bloco = (w, h, d, cor, x, y, z, pai, extra) => peca(new THREE.BoxGeometry(w, h, d), mat(cor, extra), x, y, z, pai);
  const cilindro = (r1, r2, h, cor, x, y, z, pai, extra) => peca(new THREE.CylinderGeometry(r1, r2, h, 24), mat(cor, extra), x, y, z, pai);

  function textura(w, h, desenha) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenha(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const aviso = (texto, cor, fundo) => textura(512, 256, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.fillStyle = cor; g.font = '800 92px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, w / 2, h / 2);
  });
  const codigo = textura(512, 320, g => {
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 512, 320);
    const cores = ['#7fb2ff', '#3ee6b0', '#ffa04d', '#c9d4ea'];
    for (let i = 0; i < 12; i++) {
      let x = 24 + (i % 4) * 22;
      for (let j = 0; j < 3; j++) { const l = 40 + ((i * 37 + j * 53) % 90); g.fillStyle = cores[(i + j) % 4]; g.fillRect(x, 24 + i * 24, l, 9); x += l + 14; }
    }
  });

  // Piso e paredes
  bloco(10, .4, 10, '#171a26', 0, -.2, 0);
  bloco(.4, 6.5, 10, '#1d2140', -5.2, 3.05, 0);
  bloco(10.4, 6.5, .4, '#232850', -.2, 3.05, -5.2);
  bloco(.1, .1, 10, '#7fb2ff', -4.95, 5.9, 0, sala, { emissive: '#3f6bff', emissiveIntensity: 2 });
  bloco(10, .1, .1, '#c07bff', 0, 5.9, -4.95, sala, { emissive: '#8b3fff', emissiveIntensity: 2 });

  // Bancada com dois monitores (levam aos projetos)
  const monitores = new THREE.Group(); monitores.userData = { alvo: '#projetos', nome: 'Projetos' }; sala.add(monitores);
  bloco(5, .2, 1.8, '#c9a27a', -.8, 1.9, -3.9);
  [-3.1, 1.5].forEach(x => bloco(.18, 1.9, 1.5, '#2b2f3d', x, .95, -3.9));
  [-2, .4].forEach((x, i) => {
    bloco(2.1, 1.35, .12, '#0c0d12', x, 3.05, -4.35, monitores);
    peca(new THREE.PlaneGeometry(1.95, 1.2), new THREE.MeshBasicMaterial({ map: i ? aviso('PROJETOS', '#fff', '#2343a8') : codigo }), x, 3.05, -4.28, monitores);
    bloco(.14, .45, .1, '#22242e', x, 2.2, -4.35, monitores);
  });
  bloco(1.7, .08, .55, '#e8edf7', -1.2, 2.04, -3.5);
  // Cadeira
  bloco(1.2, .2, 1.2, '#2f55d4', -.9, 1.2, -2.2); bloco(1.2, 1.5, .2, '#2f55d4', -.9, 2.05, -1.65);
  cilindro(.09, .09, 1.1, '#888', -.9, .6, -2.2); cilindro(.7, .7, .1, '#22242e', -.9, .1, -2.2);

  // Estante de troféus e medalhas (levam à robótica)
  const trofeus = new THREE.Group(); trofeus.userData = { alvo: '#robotica', nome: 'Títulos' }; sala.add(trofeus);
  const ouro = { metalness: .7, roughness: .25, emissive: '#5a3b00' };
  [2.6, 4.3].forEach(y => bloco(.9, .14, 4.2, '#c9a27a', -4.55, y, 1.2, trofeus));
  [[2.67, -.3, 1], [2.67, 1.2, 1.35], [2.67, 2.6, .9], [4.37, .4, .9], [4.37, 2.1, 1.15]].forEach(([y, z, s]) => {
    const t = new THREE.Group(); t.position.set(-4.5, y, z); t.scale.setScalar(s); trofeus.add(t);
    bloco(.45, .2, .45, '#22242e', 0, .1, 0, t);
    cilindro(.07, .1, .35, '#f5b83d', 0, .37, 0, t, ouro);
    cilindro(.34, .14, .5, '#f5b83d', 0, .78, 0, t, ouro);
    [-.34, .34].forEach(dz => peca(new THREE.TorusGeometry(.14, .035, 8, 20), mat('#f5b83d', ouro), 0, .82, dz, t).rotation.y = Math.PI / 2);
  });
  ['#f5b83d', '#d5dbe6', '#c57a3d', '#f5b83d', '#d5dbe6', '#f5b83d'].forEach((cor, i) => {
    const z = -.3 + i * .55;
    bloco(.03, .7, .14, i % 2 ? '#c0392b' : '#2f55d4', -4.93, 1.95, z, trofeus);
    cilindro(.22, .22, .07, cor, -4.9, 1.5, z, trofeus, ouro).rotation.z = Math.PI / 2;
  });

  // Quadro da equipe
  peca(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: aviso('ARES', '#ff4b4b', '#0e0e10') }), 3.2, 4.2, -4.97);

  // Pista de competição com o robô
  const curva = new THREE.EllipseCurve(1.3, 1.5, 2.7, 2.3);
  const tapete = textura(512, 512, g => {
    g.fillStyle = '#eef1f6'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#111'; g.lineWidth = 16; g.beginPath(); g.ellipse(256, 256, 2.7 / 6.4 * 512, 2.3 / 5.6 * 512, 0, 0, 7); g.stroke();
    g.fillStyle = '#1faa62'; g.fillRect(230, 20, 52, 52);
  });
  peca(new THREE.PlaneGeometry(6.4, 5.6), mat('#fff', { map: tapete }), 1.3, .02, 1.5).rotation.x = -Math.PI / 2;
  const robo = new THREE.Group(); robo.userData = { alvo: '#sobre', nome: 'Sobre mim' }; sala.add(robo);
  bloco(1, .35, .85, '#3ee6b0', 0, .42, 0, robo);
  bloco(.55, .22, .5, '#11131a', -.1, .72, 0, robo);
  [-.52, .52].forEach(z => cilindro(.3, .3, .18, '#15161c', -.15, .3, z, robo).rotation.x = Math.PI / 2);
  [-.22, 0, .22].forEach(z => bloco(.08, .08, .08, '#fff', .53, .42, z, robo, { emissive: '#ffffff', emissiveIntensity: 2 }));
  cilindro(.03, .03, .5, '#aaa', -.3, 1, .2, robo);
  peca(new THREE.SphereGeometry(.09, 16, 16), mat('#ff4b4b', { emissive: '#ff2020', emissiveIntensity: 2 }), -.3, 1.28, .2, robo);

  cena.add(new THREE.HemisphereLight('#aab8ff', '#1a1020', 1.7));
  const sol = new THREE.DirectionalLight('#ffffff', 1.8);
  sol.position.set(7, 12, 8); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  cena.add(sol);
  const luz = (cor, x, y, z) => { const l = new THREE.PointLight(cor, 18, 9); l.position.set(x, y, z); cena.add(l); };
  luz('#3f6bff', -3.5, 4.5, 2); luz('#a04bff', 2, 4.5, -3.5);

  // Interação: girar, apontar e clicar
  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2(9, 9), alvos = [monitores, trofeus, robo];
  const dica = document.getElementById('dica'), textoDica = dica.textContent;
  let giro = 0, parallax = 0, arraste = null, andou = 0;
  function acha(e) {
    const r = tela.getBoundingClientRect();
    ponto.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raio.setFromCamera(ponto, camera);
    let o = raio.intersectObjects(sala.children, true)[0]?.object;
    while (o && !alvos.includes(o)) o = o.parent;
    return o;
  }
  tela.addEventListener('pointerdown', e => { arraste = e.clientX; andou = 0; });
  addEventListener('pointerup', () => arraste = null);
  addEventListener('pointercancel', () => arraste = null);
  addEventListener('pointermove', e => {
    parallax = (e.clientX / innerWidth - .5) * .25;
    if (arraste !== null) { const d = e.clientX - arraste; giro = Math.max(-.6, Math.min(.6, giro + d * .006)); andou += Math.abs(d); arraste = e.clientX; }
  });
  tela.addEventListener('pointermove', e => {
    const o = acha(e);
    tela.style.cursor = o ? 'pointer' : '';
    dica.textContent = o ? o.userData.nome + ': clique para ver' : textoDica;
  });
  tela.addEventListener('click', e => { const o = andou < 6 && acha(e); if (o) document.querySelector(o.userData.alvo).scrollIntoView(); });

  function ajusta() {
    const { width: w, height: h } = tela.getBoundingClientRect();
    render.setSize(w, h, false);
    const a = w / h, m = 7.6;
    camera.left = -m * Math.max(1, a); camera.right = -camera.left;
    camera.top = m * Math.max(1, 1 / a); camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();

  let visivel = true, t = 0, antes = performance.now();
  new IntersectionObserver(es => visivel = es[0].isIntersecting).observe(tela);
  render.setAnimationLoop(agora => {
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    if (!visivel) return;
    if (!calmo) t += dt * .11;
    const p = curva.getPoint(t % 1), d = curva.getTangent(t % 1);
    robo.position.set(p.x, 0, p.y); robo.rotation.y = -Math.atan2(d.y, d.x);
    sala.rotation.y += (giro + (calmo ? 0 : parallax) - sala.rotation.y) * .08;
    render.render(cena, camera);
  });
} catch (erro) {
  console.error(erro);
  caixaCena.classList.add('sem3d');
  document.getElementById('sala').remove();
  document.getElementById('dica').remove();
}
