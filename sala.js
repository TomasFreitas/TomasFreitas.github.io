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
  render.toneMappingExposure = 1.2;
  const cena = new THREE.Scene(), sala = new THREE.Group();
  cena.add(sala);
  cena.environment = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), .04).texture;
  cena.environmentIntensity = .18;
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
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
  bloco(.4, 6.6, 10.4, '#121842', -5.2, 3.05, -.1);
  bloco(10.4, 6.6, .4, '#171f52', .1, 3.05, -5.2);
  bloco(.12, .22, 10, '#3a4170', -4.96, .12, 0); bloco(10, .22, .12, '#3a4170', 0, .12, -4.96);
  bloco(.08, .08, 10, brilho('#4f7dff'), -4.96, 6.1, 0); bloco(10, .08, .08, brilho('#b45cff'), 0, 6.1, -4.96);

  // Janela em arco: noite no sertão, com lua, serras e mandacarus
  const janela = grupo(-4.98, 3.55, -2.85);
  janela.rotation.y = Math.PI / 2;
  const vista = textura(600, 725, g => {
    g.beginPath(); g.moveTo(0, 725); g.lineTo(0, 300); g.arc(300, 300, 300, Math.PI, 0); g.lineTo(600, 725); g.clip();
    const ceu = g.createLinearGradient(0, 0, 0, 725);
    [[0, '#070b26'], [.5, '#1d2766'], [.78, '#6a4a8f'], [1, '#e08a72']].forEach(([p, c]) => ceu.addColorStop(p, c));
    g.fillStyle = ceu; g.fillRect(0, 0, 600, 725);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.25 + (i % 6) * .13})`; g.beginPath(); g.arc((i * 137.5) % 600, (i * 83) % 430, .8 + (i % 4) * .5, 0, 7); g.fill(); }
    const halo = g.createRadialGradient(405, 215, 40, 405, 215, 190);
    halo.addColorStop(0, 'rgba(255,238,200,.55)'); halo.addColorStop(1, 'rgba(255,238,200,0)');
    g.fillStyle = halo; g.fillRect(200, 20, 400, 400);
    g.fillStyle = '#fff1cf'; g.beginPath(); g.arc(405, 215, 66, 0, 7); g.fill();
    g.fillStyle = 'rgba(200,180,150,.35)'; [[385, 195, 15], [428, 232, 11], [408, 250, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    const serra = (cor, pontos) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, 725); pontos.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(600, 725); g.fill(); };
    serra('#3d2d66', [[0, 560], [90, 505], [170, 540], [290, 470], [380, 535], [470, 500], [600, 555]]);
    serra('#221a45', [[0, 610], [130, 580], [240, 620], [360, 575], [480, 625], [600, 590]]);
    serra('#0d0a1f', [[0, 670], [160, 650], [320, 675], [460, 655], [600, 672]]);
    // mandacarus
    g.strokeStyle = '#0d0a1f'; g.lineCap = 'round'; g.lineJoin = 'round';
    const braco = (l, ...p) => { g.lineWidth = l; g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); };
    braco(30, [105, 680], [105, 470]); braco(19, [105, 590], [58, 590], [58, 522]); braco(19, [105, 560], [150, 560], [150, 498]);
    braco(20, [505, 680], [505, 560]); braco(13, [505, 625], [540, 625], [540, 582]); braco(13, [505, 645], [474, 645], [474, 612]);
  });
  peca(new THREE.PlaneGeometry(2.4, 2.9), new THREE.MeshBasicMaterial({ map: vista, transparent: true, toneMapped: false }), 0, .25, .02, janela);
  const moldura = mat('#c89a6b', { roughness: .45 });
  peca(new THREE.TorusGeometry(1.24, .085, 12, 64, Math.PI), moldura, 0, .5, .06, janela);
  [-1.24, 1.24].forEach(x => bloco(.17, 1.75, .16, moldura, x, -.34, .06, janela));
  bloco(.06, 2.9, .07, moldura, 0, .25, .05, janela); bloco(2.4, .06, .07, moldura, 0, .5, .05, janela);
  bloco(2.85, .14, .46, moldura, 0, -1.25, .2, janela);
  // Vasos no peitoril
  [[-.82, .2], [.85, .15]].forEach(([x, r]) => {
    cil(r * .8, r * .62, r * 1.3, '#c9674a', x, -1.18 + r * .65, .28, janela);
    bola(r * .62, '#2fa866', x, -1.18 + r * 1.75, .28, janela).scale.set(.75, 1.5, .75);
  });
  // Luar entrando no quarto
  const luar = textura(256, 256, g => {
    const l = g.createLinearGradient(0, 0, 256, 0); l.addColorStop(0, 'rgba(150,180,255,.3)'); l.addColorStop(1, 'rgba(150,180,255,0)');
    g.fillStyle = l; g.beginPath(); g.moveTo(0, 40); g.lineTo(256, 0); g.lineTo(256, 256); g.lineTo(0, 216); g.fill();
  });
  const faixa = peca(new THREE.PlaneGeometry(3.6, 2.8), new THREE.MeshBasicMaterial({ map: luar, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -3.15, .025, -2.65);
  faixa.rotation.x = -Math.PI / 2; faixa.castShadow = faixa.receiveShadow = false;

  // ---------- Bancada ----------
  const monitores = grupo(); monitores.userData = { alvo: '#projetos', nome: 'Projetos' };
  const tampo = '#b98a5e';
  bloco(5.6, .16, 1.9, tampo, -.7, 1.92, -3.9);
  [-3.3, 1.9].forEach(x => [-4.65, -3.15].forEach(z => bloco(.13, 1.86, .13, metal('#2b2f3d'), x, .93, z)));
  bloco(1.3, 1.1, 1.5, '#8f6745', 1.1, 1.28, -3.9);
  [1.55, 1.02].forEach(y => { bloco(1.16, .46, .05, '#a5784f', 1.1, y, -3.13); bloco(.4, .05, .05, metal('#ddd'), 1.1, y, -3.09); });

  bloco(5.3, .04, .04, brilho('#7a5cff'), -.7, 1.82, -3.02);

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

  [[-1.62, codigo, .12], [.68, vitrine, -.12]].forEach(([x, map, ang]) => {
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
  cil(.2, .24, .08, metal('#d9a441'), -3.22, 2.04, -3.72);
  fio([[-3.22, 2.05, -3.72], [-3.42, 2.7, -3.8], [-3.18, 3.14, -3.68]], '#d9a441', .04);
  const cupula = cil(.08, .22, .28, metal('#d9a441'), -3.08, 3.08, -3.6); cupula.rotation.set(-.4, 0, .6);
  bola(.075, brilho('#ffdf9a', 3), -3.02, 2.95, -3.55);
  const abajur = new THREE.PointLight('#ffcf80', 6, 4); abajur.position.set(-2.95, 2.8, -3.4); sala.add(abajur);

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
  });

  // ---------- Parede do fundo ----------
  // Certificados emoldurados
  const certificado = (x, y, titulo, detalhe) => {
    bloco(2.12, 1.55, .08, metal('#d9a441'), x, y, -4.96);
    plano(1.96, 1.4, textura(740, 530, g => {
      g.fillStyle = '#f8f3e6'; g.fillRect(0, 0, 740, 530);
      g.strokeStyle = '#b98a2e'; g.lineWidth = 10; g.strokeRect(22, 22, 696, 486);
      g.lineWidth = 2; g.strokeRect(40, 40, 660, 450);
      g.textAlign = 'center';
      g.fillStyle = '#8a6418'; g.font = '700 54px Georgia, serif'; g.fillText('CERTIFICADO', 370, 122);
      g.fillStyle = '#555'; g.font = 'italic 24px Georgia, serif'; g.fillText('concedido a', 370, 166);
      g.fillStyle = '#1c1c28'; g.font = 'italic 700 52px Georgia, serif'; g.fillText('Tomás Freitas', 370, 232);
      g.fillStyle = '#999'; g.fillRect(190, 250, 360, 2);
      g.fillStyle = '#1c1c28'; titulo.forEach((l, i) => { g.font = '700 34px Georgia, serif'; g.fillText(l, 370, 302 + i * 40); });
      g.fillStyle = '#555'; g.font = '24px Georgia, serif'; g.fillText(detalhe, 370, 392);
      g.fillStyle = '#c0392b'; [[350, 470], [390, 470]].forEach(([a, b], i) => { g.beginPath(); g.moveTo(a - 16, b - 30); g.lineTo(a + 16, b - 30); g.lineTo(a + (i ? 26 : -26), b + 40); g.lineTo(a, b + 24); g.fill(); });
      g.fillStyle = '#d9a441'; g.beginPath(); g.arc(370, 446, 36, 0, 7); g.fill();
      g.strokeStyle = '#f8f3e6'; g.lineWidth = 3; g.beginPath(); g.arc(370, 446, 26, 0, 7); g.stroke();
      g.fillStyle = '#555'; [[100, 455], [500, 455]].forEach(([a, b]) => g.fillRect(a, b, 140, 2));
    }), x, y, -4.91);
  };
  certificado(3.6, 4.75, ['International Tournament', 'of Robots'], 'Três vezes campeão, Chile 2026');
  certificado(3.6, 2.95, ['Olimpíada Brasileira', 'de Robótica'], 'Bicampeão Estadual');

  // Prateleira com livros
  bloco(3.4, .1, .55, '#b98a5e', -1.1, 4.55, -4.72);
  [['#e24b4b', .7], ['#2f55d4', .85], ['#3ee6b0', .65], ['#f5b83d', .78], ['#8b7bff', .72], ['#e6eaf5', .8]].forEach(([c, h], i) => {
    bloco(.16, h, .42, c, -2.55 + i * .19, 4.6 + h / 2, -4.72); bloco(.1, .03, .01, '#fff', -2.55 + i * .19, 4.45 + h, -4.5);
  });
  // Planta na prateleira
  cil(.2, .15, .3, '#d9d2c5', .1, 4.76, -4.7);
  for (let i = 0; i < 14; i++) { const a = i * 2.4; const f = bola(.13, i % 2 ? '#2fa866' : '#237a4b', .1 + Math.cos(a) * .17, 4.98 + (i % 4) * .09, -4.7 + Math.sin(a) * .15); f.scale.set(1, .5, .7); f.rotation.z = a; }

  // ---------- Pista e robô ----------
  // Traçado do seguidor de linha: o mesmo caminho é desenhado no tapete e percorrido pelo robô
  const curva = new THREE.CatmullRomCurve3([[-.9, .25], [.5, -.25], [2.2, -.25], [3.5, .25], [3.9, 1.5], [3.5, 2.85], [2.2, 3.35], [.5, 3.35], [-.9, 2.85], [-1.3, 1.55]]
    .map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const tapete = textura(1280, 1080, g => {
    const px = p => [(p.x + 1.9) / 6.4 * 1280, (p.z + 1.1) / 5.4 * 1080];
    g.fillStyle = '#d7dcea'; g.fillRect(0, 0, 1280, 1080);
    g.strokeStyle = '#b9c0d4'; g.lineWidth = 3; for (let i = 0; i <= 1280; i += 160) g.strokeRect(i, 0, 160, 1080);
    g.strokeRect(0, 360, 1280, 360);
    g.strokeStyle = '#0c0d12'; g.lineWidth = 26; g.lineJoin = 'round'; g.beginPath();
    curva.getSpacedPoints(400).forEach((p, i) => i ? g.lineTo(...px(p)) : g.moveTo(...px(p))); g.closePath(); g.stroke();
    // largada quadriculada
    const d = curva.getTangentAt(.14); g.save(); g.translate(...px(curva.getPointAt(.14))); g.rotate(Math.atan2(d.z, d.x));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#0c0d12' : '#fff'; g.fillRect(i * 16 - 16, j * 16 - 64, 16, 16); }
    g.restore();
  });
  bloco(6.55, .04, 5.55, '#222845', 1.3, 0, 1.6, sala, .015);
  peca(new THREE.PlaneGeometry(6.4, 5.4), mat('#fff', { map: tapete, roughness: .8 }), 1.3, .03, 1.6).rotation.x = -Math.PI / 2;

  const robo = grupo(); robo.userData = { alvo: '#sobre', nome: 'Sobre mim' };
  const corpo = grupo(0, 0, 0, robo); corpo.scale.setScalar(1.55);
  const chassi = mat('#1c1e27', { roughness: .35, metalness: .3 }), amarelo = mat('#f4c21f', { roughness: .45 }), preto = mat('#15161c', { roughness: .55 });
  const rodas = [];
  [-.5, .5].forEach(z => {
    const r = grupo(-.34, .27, z, corpo); rodas.push(r);
    const lado = Math.sign(z);
    peca(new THREE.TorusGeometry(.19, .08, 16, 40), mat('#121318', { roughness: .95 }), 0, 0, 0, r).scale.z = 1.25;
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; bloco(.035, .022, .19, '#1d1e25', Math.cos(a) * .268, Math.sin(a) * .268, 0, r, .005).rotation.z = a; }
    cil(.135, .135, .15, mat('#eef1f8'), 0, 0, 0, r).rotation.x = Math.PI / 2;
    [0, 1, 2].forEach(k => bloco(.035, .2, .02, '#9aa3b8', 0, 0, lado * .082, r).rotation.z = k * Math.PI / 3);
    cil(.035, .035, .03, metal('#dfe5f0'), 0, 0, lado * .095, r).rotation.x = Math.PI / 2;
    bloco(.44, .17, .14, amarelo, -.22, .27, z * .62, corpo, .04); // motor
  });
  // Chassi recortado: traseira larga, pescoço fino e cabeça dos sensores
  const forma = new THREE.Shape([[-.56, -.27], [.05, -.27], [.26, -.11], [.54, -.11], [.8, -.42], [.96, -.42], [.96, .42], [.8, .42], [.54, .11], [.26, .11], [.05, .27], [-.56, .27]]
    .map(([x, y]) => new THREE.Vector2(x, y)));
  peca(new THREE.ExtrudeGeometry(forma, { depth: .05, bevelThickness: .015, bevelSize: .015, bevelSegments: 2 }), chassi, 0, .17, 0, corpo).rotation.x = -Math.PI / 2;
  // Bateria
  bloco(.4, .17, .46, preto, -.3, .33, 0, corpo, .03);
  // Placa controladora com chips, pinos e porta USB
  bloco(.42, .035, .36, mat('#c4232f', { roughness: .35 }), .14, .26, 0, corpo, .008);
  bloco(.16, .04, .07, '#0b0c10', .12, .3, .05, corpo, .006);
  bloco(.11, .08, .1, metal('#cfd6e4'), -.02, .31, -.09, corpo, .008);
  [-.13, .13].forEach(x => bloco(.07, .07, .07, mat('#1f9d55'), .14 + x, .31, -.14, corpo, .008)); // bornes
  [-.15, .15].forEach(z => bloco(.34, .06, .03, '#0b0c10', .15, .3, z, corpo, .004));
  [.26, .31].forEach(x => bola(.016, brilho('#3ee6b0', 3), x, .29, -.07, corpo));
  // Sensores de linha na frente, em arco
  bloco(.15, .035, .74, mat('#0d0e14', { roughness: .4 }), .82, .25, 0, corpo, .008);
  for (let i = 0; i < 7; i++) { const z = -.3 + i * .1; bloco(.045, .03, .045, brilho('#4fb8ff', 2.5), .88 - z * z * 1.1, .28, z, corpo, .008); }
  [[.8, -.36], [.8, .36], [.92, -.37], [.92, .37]].forEach(([x, z]) => cil(.018, .018, .03, mat('#eef1f8'), x, .245, z, corpo));
  bola(.07, metal('#eee'), .76, .09, 0, corpo); // roda boba
  // Fios
  fio([[.02, .31, .1], [-.08, .52, .16], [-.28, .43, .1]], '#e23b4a', .012, corpo);
  fio([[.05, .31, .12], [-.1, .48, .24], [-.45, .36, .28]], '#f4c21f', .012, corpo);
  ['#8a5a2b', '#e23b4a', '#ff8a1f', '#f4c21f', '#2fa866', '#2f7bff'].forEach((cor, i) => {
    const z = -.045 + i * .018;
    fio([[.33, .3, z], [.5, .4, z], [.68, .34, z], [.8, .28, z]], cor, .009, corpo);
  });
  // Aerofólio com o nome da equipe
  [-.17, .17].forEach(z => bloco(.05, .42, .05, chassi, -.55, .43, z, corpo, .01).rotation.z = .25);
  const asa = grupo(-.62, .66, 0, corpo); asa.rotation.z = .2;
  bloco(.24, .045, .78, chassi, 0, 0, 0, asa, .015);
  [-.4, .4].forEach(z => bloco(.26, .13, .035, chassi, 0, .03, z, asa, .012));
  const nome = textura(512, 128, g => { g.fillStyle = '#16171d'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = '800 92px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ARES', 256, 70); });
  const placa = plano(.68, .17, nome, 0, .025, 0, asa); placa.rotation.set(-Math.PI / 2, 0, Math.PI / 2);

  cena.add(new THREE.HemisphereLight('#8a9bff', '#0d0a18', .8));
  const sol = new THREE.DirectionalLight('#c8d2ff', .8);
  sol.position.set(7, 12, 8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004;
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  cena.add(sol);
  const luz = (cor, x, y, z) => { const l = new THREE.PointLight(cor, 18, 9); l.position.set(x, y, z); cena.add(l); };
  luz('#2f55ff', -3.5, 4.8, 2); luz('#a04bff', 2.5, 5, -3.5); luz('#8fd0ff', -1, 3.2, -3.2);

  // Interação: girar, apontar e clicar
  const raio = new THREE.Raycaster(), ponto = new THREE.Vector2(9, 9), alvos = [monitores, trofeus, robo];
  const dica = document.getElementById('dica'), textoDica = dica.textContent;
  const orbita = new OrbitControls(camera, tela);
  orbita.target.set(0, 2, 0);
  Object.assign(orbita, { enableZoom: false, enablePan: false, enableDamping: !calmo, dampingFactor: .06, rotateSpeed: .8,
    minAzimuthAngle: Math.PI / 4 - .75, maxAzimuthAngle: Math.PI / 4 + .75, minPolarAngle: Math.PI / 4.5, maxPolarAngle: Math.PI / 2.15 });
  tela.style.touchAction = 'pan-y'; // no celular, arrastar na vertical continua rolando a página
  orbita.update();
  let inicio = [0, 0];
  function acha(e) {
    const r = tela.getBoundingClientRect();
    ponto.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raio.setFromCamera(ponto, camera);
    let o = raio.intersectObjects(sala.children, true)[0]?.object;
    while (o && !alvos.includes(o)) o = o.parent;
    return o;
  }
  tela.addEventListener('pointerdown', e => inicio = [e.clientX, e.clientY]);
  tela.addEventListener('pointermove', e => {
    const o = acha(e);
    tela.style.cursor = o ? 'pointer' : '';
    dica.textContent = o ? o.userData.nome + ': clique para ver' : textoDica;
  });
  tela.addEventListener('click', e => { const o = Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) < 6 && acha(e); if (o) document.querySelector(o.userData.alvo).scrollIntoView(); });

  function ajusta() {
    const { width: w, height: h } = tela.getBoundingClientRect();
    render.setSize(w, h, false);
    const a = w / h, m = 7.3;
    camera.left = -m * Math.max(1, a); camera.right = -camera.left;
    camera.top = m * Math.max(1, 1 / a); camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(ajusta).observe(tela); ajusta();

  const comprimento = curva.getLength();
  let visivel = true, t = 0, antes = performance.now();
  new IntersectionObserver(es => visivel = es[0].isIntersecting).observe(tela);
  render.setAnimationLoop(agora => {
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    if (!visivel) return;
    if (!calmo) t += dt * .065;
    const atras = curva.getPointAt(t % 1), frente = curva.getPointAt((t + 1.85 / comprimento) % 1);
    const d = frente.sub(atras).normalize();
    robo.position.set(atras.x + d.x * .52, 0, atras.z + d.z * .52); robo.rotation.y = -Math.atan2(d.z, d.x);
    if (!calmo) { rodas.forEach(r => r.rotation.z -= dt * 5); helices.forEach(h => h.rotation.x += dt * 8); }
    orbita.update();
    render.render(cena, camera);
  });
} catch (erro) {
  console.error(erro);
  caixaCena.classList.add('sem3d');
  document.getElementById('sala').remove();
  document.getElementById('dica').remove();
}
