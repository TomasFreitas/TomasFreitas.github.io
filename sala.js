// Oficina de robótica em 3D, montada só com formas simples
const caixaCena = document.getElementById('cena');
try {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = document.getElementById('sala');
  const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.shadowMap.enabled = true;
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.15;
  const cena = new THREE.Scene(), sala = new THREE.Group();
  cena.add(sala);
  cena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), .04).texture;
  cena.environmentIntensity = .35;
  const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, .1, 100);
  camera.position.set(14, 12, 14); camera.lookAt(0, 2, 0);

  const mat = (cor, extra) => new THREE.MeshStandardMaterial({ color: cor, roughness: .65, ...extra });
  const metal = (cor, extra) => mat(cor, { metalness: .85, roughness: .28, ...extra });
  const brilho = (cor, f = 2) => mat(cor, { emissive: cor, emissiveIntensity: f });
  function peca(geo, m, x, y, z, pai = sala) {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o;
  }
  // Caixa de cantos arredondados
  const bloco = (w, h, d, m, x, y, z, pai, r = .04) =>
    peca(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), typeof m === 'string' ? mat(m) : m, x, y, z, pai);
  const cil = (r1, r2, h, m, x, y, z, pai) => peca(new THREE.CylinderGeometry(r1, r2, h, 32), typeof m === 'string' ? mat(m) : m, x, y, z, pai);
  const bola = (r, m, x, y, z, pai) => peca(new THREE.SphereGeometry(r, 24, 16), typeof m === 'string' ? mat(m) : m, x, y, z, pai);
  const fio = (pontos, cor, raio = .018, pai) =>
    peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p))), 40, raio, 8), mat(cor), 0, 0, 0, pai);
  const grupo = (x = 0, y = 0, z = 0, pai = sala) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };

  function textura(w, h, desenha) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenha(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const plano = (w, h, map, x, y, z, pai) => peca(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false }), x, y, z, pai);

  // ---------- Arquitetura ----------
  bloco(10.4, .5, 10.4, '#10121c', -.1, -.3, -.1, sala, .12);
  const madeira = ['#2a2438', '#2e2740', '#262034', '#312a44'];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++)
    bloco(.6, .06, 2.46, madeira[(i * 3 + j * 5) % 4], -4.7 + i * .625, -.02, -3.75 + j * 2.5 + (i % 2) * .3 - .15, sala, .012);
  bloco(.4, 6.6, 10.4, '#1b1f3a', -5.2, 3.05, -.1);
  bloco(10.4, 6.6, .4, '#20264a', .1, 3.05, -5.2);
  bloco(.12, .22, 10, '#3a4170', -4.96, .12, 0); bloco(10, .22, .12, '#3a4170', 0, .12, -4.96);
  bloco(.08, .08, 10, brilho('#4f7dff'), -4.96, 6.1, 0); bloco(10, .08, .08, brilho('#b45cff'), 0, 6.1, -4.96);

  // Janela com cidade à noite
  plano(2.5, 1.9, textura(500, 380, g => {
    const ceu = g.createLinearGradient(0, 0, 0, 380); ceu.addColorStop(0, '#070b22'); ceu.addColorStop(1, '#3b2a68');
    g.fillStyle = ceu; g.fillRect(0, 0, 500, 380);
    for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.fillRect((i * 83) % 500, (i * 47) % 200, 2, 2); }
    g.fillStyle = '#f5f1d8'; g.beginPath(); g.arc(395, 75, 32, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) {
      const alt = 90 + (i * 67) % 150; g.fillStyle = '#0c0f20'; g.fillRect(i * 58, 380 - alt, 52, alt);
      for (let y = 395 - alt; y < 370; y += 22) for (let x = i * 58 + 8; x < i * 58 + 44; x += 14)
        if ((x * 7 + y * 3) % 5 < 2) { g.fillStyle = '#ffd37a'; g.fillRect(x, y, 6, 9); }
    }
  }), -4.98, 3.9, -2.9).rotation.y = Math.PI / 2;
  [[0, 1.02], [0, -1.02], [0, 0]].forEach(([, dy]) => bloco(.12, .09, 2.7, '#d8ddeb', -4.95, 3.9 + dy, -2.9));
  [-1.32, 0, 1.32].forEach(dz => bloco(.12, 2.1, .09, '#d8ddeb', -4.95, 3.9, -2.9 + dz));

  // ---------- Bancada ----------
  const monitores = grupo(); monitores.userData = { alvo: '#projetos', nome: 'Projetos' };
  const tampo = '#b98a5e';
  bloco(5.6, .16, 1.9, tampo, -.7, 1.92, -3.9);
  [-3.3, 1.9].forEach(x => [-4.65, -3.15].forEach(z => bloco(.13, 1.86, .13, metal('#2b2f3d'), x, .93, z)));
  bloco(1.3, 1.1, 1.5, '#8f6745', 1.1, 1.28, -3.9);
  [1.55, 1.02].forEach(y => { bloco(1.16, .46, .05, '#a5784f', 1.1, y, -3.13); bloco(.4, .05, .05, metal('#ddd'), 1.1, y, -3.09); });

  // Editor de código
  const codigo = textura(800, 480, g => {
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, 800, 480);
    g.fillStyle = '#161b26'; g.fillRect(0, 0, 800, 44); g.fillRect(0, 44, 150, 436);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 24, 22, 8, 0, 7); g.fill(); });
    g.font = '18px "JetBrains Mono", monospace';
    ['src', ' robo.py', ' sensores.py', ' pid.py', ' main.py', 'web', ' app.js'].forEach((l, i) => { g.fillStyle = i === 3 ? '#fff' : '#7d8799'; g.fillText(l, 16, 82 + i * 30); });
    [['#c678dd', 'class ', '#e5c07b', 'SeguidorDeLinha:'], ['#c678dd', '    def ', '#61afef', 'seguir(self):'],
     ['#abb2bf', '        erro = ', '#61afef', 'self.sensores.ler()'], ['#abb2bf', '        p = ', '#d19a66', 'KP * erro'],
     ['#abb2bf', '        d = ', '#d19a66', 'KD * (erro - self.ultimo)'], ['#abb2bf', '        ajuste = ', '#98c379', 'p + d'],
     ['#61afef', '        self.motores', '#abb2bf', '.mover(BASE, ajuste)'], ['#abb2bf', '        self.ultimo = ', '#98c379', 'erro'],
     ['#5c6370', '', '#5c6370', ''], ['#c678dd', 'while ', '#d19a66', 'True:'], ['#abb2bf', '    robo', '#61afef', '.seguir()']]
      .forEach(([c1, a, c2, b], i) => { const y = 82 + i * 34; g.fillStyle = '#495162'; g.fillText(String(i + 1).padStart(2), 168, y);
        g.fillStyle = c1; g.fillText(a, 214, y); g.fillStyle = c2; g.fillText(b, 214 + g.measureText(a).width, y); });
  });
  // Monitor que alterna as telas dos projetos
  const vitrine = textura(800, 480, g => { g.fillStyle = '#10142a'; g.fillRect(0, 0, 800, 480); });
  const nomes = ['Cristalume', 'Prosa', 'Team Ares', 'The Ronaldo Quiz'];
  const fotos = ['cristalume', 'prosa', 'ares', 'quiz'].map(n => { const i = new Image(); i.src = `assets/${n}.png`; return i; });
  let atual = 0;
  function mostra() {
    const i = fotos[atual % 4]; if (!i.complete || !i.naturalWidth) return;
    const g = vitrine.image.getContext('2d');
    g.fillStyle = '#10142a'; g.fillRect(0, 0, 800, 480);
    const k = Math.max(800 / i.naturalWidth, 410 / i.naturalHeight);
    g.save(); g.beginPath(); g.rect(0, 0, 800, 410); g.clip(); g.drawImage(i, (800 - i.naturalWidth * k) / 2, 0, i.naturalWidth * k, i.naturalHeight * k); g.restore();
    g.fillStyle = '#fff'; g.font = '700 34px Manrope, sans-serif'; g.fillText(nomes[atual % 4], 26, 455);
    nomes.forEach((_, n) => { g.fillStyle = n === atual % 4 ? '#7fb2ff' : '#3a4366'; g.fillRect(640 + n * 36, 440, 26, 7); });
    vitrine.needsUpdate = true;
  }
  fotos[0].onload = mostra;
  setInterval(() => { atual++; mostra(); }, 2600);

  [[-2.15, codigo, .14], [.2, vitrine, -.14]].forEach(([x, map, ang]) => {
    const m = grupo(x, 3.02, -4.3, monitores); m.rotation.y = ang;
    bloco(2.2, 1.36, .09, '#0b0c11', 0, 0, 0, m);
    plano(2.1, 1.26, map, 0, 0, .05, m);
    bloco(.14, .5, .08, metal('#3a3f4f'), 0, -.82, -.08, m);
    bloco(.7, .05, .4, metal('#3a3f4f'), 0, -1.06, 0, m);
    bloco(.06, .02, .02, brilho('#3ee6b0'), .98, -.66, .05, m);
  });
  // Teclado tecla por tecla, mouse e tapete
  bloco(2.9, .03, .85, '#1a1d29', -.75, 2.02, -3.45);
  bloco(1.6, .08, .58, '#20232f', -1.15, 2.07, -3.45);
  for (let l = 0; l < 4; l++) for (let c = 0; c < 13; c++)
    bloco(.095, .06, .095, (l + c) % 9 === 0 ? brilho('#7fb2ff', .8) : mat('#e6eaf5'), -1.87 + c * .12, 2.13, -3.64 + l * .125, sala, .02);
  bloco(.24, .11, .36, '#e6eaf5', .25, 2.09, -3.42, sala, .09);
  fio([[.25, 2.09, -3.6], [.1, 2.04, -4], [-.4, 2.03, -4.4]], '#111');
  // Caneca com café
  cil(.17, .14, .34, '#e24b4b', 1.45, 2.17, -3.5); cil(.145, .145, .02, '#3a2013', 1.45, 2.34, -3.5);
  peca(new THREE.TorusGeometry(.1, .03, 10, 20), mat('#e24b4b'), 1.63, 2.18, -3.5);
  // Luminária articulada
  cil(.24, .28, .08, metal('#d9a441'), -3.05, 2.04, -4.2);
  fio([[-3.05, 2.05, -4.2], [-3.25, 2.75, -4.2], [-2.95, 3.25, -4.05]], '#d9a441', .04);
  const cupula = cil(.1, .28, .32, metal('#d9a441'), -2.85, 3.18, -3.95); cupula.rotation.set(-.4, 0, .5);
  bola(.09, brilho('#ffdf9a', 3), -2.8, 3.04, -3.9);
  const abajur = new THREE.PointLight('#ffcf80', 6, 4); abajur.position.set(-2.7, 2.9, -3.7); sala.add(abajur);

  // Gabinete com ventoinhas
  const pc = grupo(-2.75, 0, -3.85);
  bloco(.8, 1.55, 1.35, '#11131b', 0, .8, 0, pc, .08);
  bloco(.04, 1.35, 1.15, mat('#6f86c9', { transparent: true, opacity: .25 }), .41, .8, 0, pc);
  const helices = [.45, 1.15].map((y, i) => {
    peca(new THREE.TorusGeometry(.27, .03, 8, 32), brilho(i ? '#b45cff' : '#4f7dff'), .42, y, 0, pc).rotation.y = Math.PI / 2;
    const h = grupo(.42, y, 0, pc); [0, 1, 2].forEach(k => bloco(.02, .48, .08, '#2b2f40', 0, 0, 0, h).rotation.x = k * Math.PI / 3); return h;
  });

  // Cadeira gamer
  const cad = grupo(-.9, 0, -2.15); cad.rotation.y = -.35;
  bloco(1.15, .22, 1.1, '#232733', 0, 1.15, 0, cad, .1);
  bloco(1.05, 1.7, .22, '#232733', 0, 2.12, .55, cad, .1).rotation.x = .08;
  bloco(.32, 1.5, .05, '#2f55d4', 0, 2.1, .69, cad).rotation.x = .08;
  bloco(.65, .32, .14, '#2f55d4', 0, 2.75, .46, cad, .07);
  [-.66, .66].forEach(x => { bloco(.14, .12, .75, '#11131a', x, 1.55, .05, cad, .05); bloco(.1, .4, .1, metal('#444'), x, 1.32, .2, cad); });
  cil(.09, .09, .85, metal('#aab'), 0, .65, 0, cad);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5, pe = bloco(.75, .09, .14, '#14161e', Math.cos(a) * .35, .25, Math.sin(a) * .35, cad); pe.rotation.y = -a;
    bola(.11, '#0b0c10', Math.cos(a) * .72, .14, Math.sin(a) * .72, cad);
  }

  // ---------- Troféus e medalhas ----------
  const trofeus = grupo(); trofeus.userData = { alvo: '#robotica', nome: 'Títulos' };
  [2.55, 4.15].forEach(y => { bloco(.95, .1, 4.4, '#b98a5e', -4.52, y, 1.6, trofeus); [-.3, 3.5].forEach(z => bloco(.6, .09, .09, metal('#333'), -4.7, y - .1, z, trofeus)); });
  const perfil = [[0, 0], [.1, 0], [.07, .08], [.05, .28], [.11, .34], [.24, .48], [.3, .72], [.33, .9], [.29, .9], [.26, .72], [.18, .52], [0, .46]].map(p => new THREE.Vector2(...p));
  [[2.6, .2, 1, '#f5b83d'], [2.6, 1.5, 1.3, '#f5b83d'], [2.6, 2.85, .85, '#d5dbe6'], [4.2, .7, .9, '#c57a3d'], [4.2, 2.3, 1.15, '#f5b83d']].forEach(([y, z, s, cor]) => {
    const t = grupo(-4.5, y, z, trofeus); t.scale.setScalar(s);
    const m = metal(cor, { side: THREE.DoubleSide });
    bloco(.46, .2, .46, '#171922', 0, .1, 0, t); bloco(.02, .09, .26, metal(cor), .235, .1, 0, t);
    peca(new THREE.LatheGeometry(perfil, 40), m, 0, .2, 0, t);
    [-.31, .31].forEach(dz => peca(new THREE.TorusGeometry(.14, .026, 10, 28), m, 0, .9, dz, t).rotation.y = Math.PI / 2);
  });
  // Troféu em forma de estrela
  bloco(.4, .18, .4, '#171922', -4.5, 4.3, 3.35, trofeus); cil(.04, .04, .3, metal('#f5b83d'), -4.5, 4.52, 3.35, trofeus);
  peca(new THREE.OctahedronGeometry(.26), metal('#f5b83d'), -4.5, 4.9, 3.35, trofeus);
  ['#f5b83d', '#d5dbe6', '#c57a3d', '#f5b83d', '#d5dbe6', '#f5b83d', '#f5b83d'].forEach((cor, i) => {
    const z = -.1 + i * .54, fita = ['#2f55d4', '#1faa62', '#c0392b'][i % 3];
    [-.07, .07].forEach(dz => bloco(.02, .62, .09, fita, -4.93, 2.17, z + dz, trofeus).rotation.x = dz * 2.2);
    cil(.21, .21, .05, metal(cor), -4.9, 1.72, z, trofeus).rotation.z = Math.PI / 2;
    peca(new THREE.TorusGeometry(.14, .018, 8, 28), metal('#ffffff'), -4.87, 1.72, z, trofeus).rotation.y = Math.PI / 2;
  });

  // ---------- Parede do fundo ----------
  const quadro = (w, h, x, y, map) => { bloco(w + .14, h + .14, .07, '#0b0c10', x, y, -4.96); plano(w, h, map, x, y, -4.91); };
  quadro(1.9, 1.15, 3.5, 4.5, textura(500, 300, g => {
    g.fillStyle = '#0e0e11'; g.fillRect(0, 0, 500, 300); g.fillStyle = '#e8262d'; g.textAlign = 'center';
    g.font = '800 120px Manrope, sans-serif'; g.fillText('ARES', 250, 180); g.fillStyle = '#fff'; g.font = '700 30px Manrope, sans-serif'; g.fillText('R O B Ó T I C A', 250, 240);
  }));
  quadro(1.25, 1.55, 3.5, 2.75, textura(400, 500, g => {
    g.fillStyle = '#c98a2b'; g.fillRect(0, 0, 400, 500); g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '800 62px Manrope, sans-serif'; g.fillText('CAMPEÃO', 200, 150); g.fillText('SUL', 200, 250); g.fillText('AMERICANO', 200, 320);
    g.font = '700 34px Manrope, sans-serif'; g.fillText('CHILE', 200, 430);
  }));
  // Prateleira com livros
  bloco(3.4, .1, .55, '#b98a5e', -1.1, 4.55, -4.72);
  [['#e24b4b', .7], ['#2f55d4', .85], ['#3ee6b0', .65], ['#f5b83d', .78], ['#8b7bff', .72], ['#e6eaf5', .8]].forEach(([c, h], i) => {
    bloco(.16, h, .42, c, -2.55 + i * .19, 4.6 + h / 2, -4.72); bloco(.1, .03, .01, '#fff', -2.55 + i * .19, 4.45 + h, -4.5);
  });
  // Planta na prateleira
  cil(.2, .15, .3, '#d9d2c5', .1, 4.76, -4.7);
  for (let i = 0; i < 14; i++) { const a = i * 2.4; const f = bola(.13, i % 2 ? '#2fa866' : '#237a4b', .1 + Math.cos(a) * .17, 4.98 + (i % 4) * .09, -4.7 + Math.sin(a) * .15); f.scale.set(1, .5, .7); f.rotation.z = a; }

  // ---------- Pista e robô ----------
  const curva = new THREE.EllipseCurve(1.3, 1.6, 2.6, 2.1);
  const tapete = textura(1024, 896, g => {
    g.fillStyle = '#f1f3f7'; g.fillRect(0, 0, 1024, 896);
    g.strokeStyle = '#d5d9e2'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 128) { g.strokeRect(i, 0, 128, 896); g.strokeRect(0, i, 1024, 128); }
    g.strokeStyle = '#111'; g.lineWidth = 24; g.beginPath(); g.ellipse(512, 448, 2.6 / 6.4 * 1024, 2.1 / 5.4 * 896, 0, 0, 7); g.stroke();
    g.fillStyle = '#1faa62'; g.fillRect(470, 40, 40, 62); g.fillRect(520, 40, 40, 62);
    g.fillStyle = '#d23b3b'; g.fillRect(920, 420, 70, 56);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(450 + i * 16, 790, 16, 34); }
  });
  peca(new THREE.PlaneGeometry(6.4, 5.4), mat('#fff', { map: tapete }), 1.3, .03, 1.6).rotation.x = -Math.PI / 2;

  const robo = grupo(); robo.userData = { alvo: '#sobre', nome: 'Sobre mim' };
  const corpo = grupo(0, 0, 0, robo); corpo.scale.setScalar(1.25);
  const rodas = [];
  [-.47, .47].forEach(z => {
    const r = grupo(-.2, .27, z, corpo); rodas.push(r);
    peca(new THREE.TorusGeometry(.2, .075, 12, 32), mat('#14151a', { roughness: .95 }), 0, 0, 0, r);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; bloco(.05, .03, .15, '#0a0a0d', Math.cos(a) * .27, Math.sin(a) * .27, 0, r).rotation.z = a; }
    cil(.13, .13, .12, metal('#f5b83d'), 0, 0, 0, r).rotation.x = Math.PI / 2;
    [0, 1, 2].forEach(k => bloco(.035, .24, .13, metal('#ccd'), 0, 0, 0, r).rotation.z = k * Math.PI / 3);
    bloco(.3, .17, .17, '#f0c419', -.2, .27, z * .62, corpo);
  });
  bloco(1.05, .08, .7, mat('#0f9d72', { metalness: .4, roughness: .3 }), .02, .26, 0, corpo, .03);
  [[-.28, -.24], [-.28, .24], [.28, -.24], [.28, .24]].forEach(([x, z]) => cil(.028, .028, .24, metal('#d9a441'), x, .42, z, corpo));
  bloco(.8, .06, .62, mat('#3ee6b0', { transparent: true, opacity: .75 }), 0, .56, 0, corpo, .03);
  bloco(.46, .05, .4, '#1656a8', -.1, .62, 0, corpo); bloco(.14, .05, .14, '#0b0c10', -.12, .66, 0, corpo);
  for (let i = 0; i < 7; i++) [-.17, .17].forEach(z => bloco(.028, .08, .028, metal('#f5b83d'), -.28 + i * .055, .68, z, corpo, .005));
  bloco(.11, .1, .18, metal('#ccd'), -.36, .66, -.05, corpo);
  // Sensor ultrassônico (os "olhos")
  bloco(.08, .22, .5, '#1656a8', .42, .7, 0, corpo);
  [-.13, .13].forEach(z => { cil(.1, .1, .1, metal('#d5dbe6'), .5, .7, z, corpo).rotation.z = Math.PI / 2; cil(.06, .06, .02, '#0b0c10', .56, .7, z, corpo).rotation.z = Math.PI / 2; });
  // Barra de sensores de linha e roda boba
  bloco(.16, .05, .8, '#12131a', .66, .14, 0, corpo); bloco(.24, .04, .12, metal('#99a'), .54, .2, 0, corpo);
  for (let i = 0; i < 6; i++) bloco(.05, .03, .05, brilho('#ff3b30', 3), .72, .18, -.3 + i * .12, corpo);
  bola(.08, metal('#eee'), .38, .09, 0, corpo);
  fio([[-.2, .65, .12], [.05, .92, .2], [.4, .78, .12]], '#e24b4b', .014, corpo);
  fio([[-.15, .65, -.12], [.15, .86, -.22], [.4, .76, -.12]], '#f5b83d', .014, corpo);
  fio([[-.3, .65, .05], [-.45, .5, .2], [.2, .22, .25], [.62, .17, .2]], '#4f7dff', .014, corpo);
  cil(.014, .014, .38, metal('#bbb'), -.38, .8, .2, corpo); bola(.055, brilho('#ff4b4b', 3), -.38, 1.01, .2, corpo);

  // Caixa de peças no canto
  bloco(1.1, .55, .8, '#2f55d4', -3.9, .3, 4.1, sala, .06);
  bloco(1.18, .09, .88, '#24439f', -3.9, .6, 4.1);
  [[-4.15, '#f5b83d'], [-3.85, '#e24b4b'], [-3.6, '#3ee6b0']].forEach(([x, c], i) => peca(new THREE.TorusGeometry(.12, .045, 8, 20), mat(c), x, .7, 4 + i * .1).rotation.x = Math.PI / 2);

  cena.add(new THREE.HemisphereLight('#aab8ff', '#1a1020', 1.7));
  const sol = new THREE.DirectionalLight('#ffffff', 1.8);
  sol.position.set(7, 12, 8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004;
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
    const a = w / h, m = 7.3;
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
    if (!calmo) { rodas.forEach(r => r.rotation.z -= dt * 5); helices.forEach(h => h.rotation.x += dt * 8); }
    sala.rotation.y += (giro + (calmo ? 0 : parallax) - sala.rotation.y) * .08;
    render.render(cena, camera);
  });
} catch (erro) {
  console.error(erro);
  caixaCena.classList.add('sem3d');
  document.getElementById('sala').remove();
  document.getElementById('dica').remove();
}
