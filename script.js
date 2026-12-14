const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const todos = s => document.querySelectorAll(s);

// Assuntos sobre o Tomás, no topo: o traço desliza até a aba e o texto surge palavra por palavra
const faceta = document.getElementById('faceta'), abas = document.querySelector('.facetas');
const risco = document.createElement('span');
risco.className = 'risco'; abas.append(risco);
function revela(alvo, frase) {
  alvo.replaceChildren(...frase.split(' ').flatMap((p, i) => {
    const s = document.createElement('span');
    s.textContent = p; s.style.setProperty('--i', i);
    return [s, ' '];
  }));
}
function marca() {
  const b = abas.querySelector('[aria-pressed="true"]');
  risco.style.cssText = `left:${b.offsetLeft}px;width:${b.offsetWidth}px`;
}
todos('.facetas button').forEach(botao => ['click', 'pointerenter'].forEach(ev => botao.addEventListener(ev, () => {
  if (botao.getAttribute('aria-pressed') === 'true') return;
  todos('.facetas button').forEach(b => b.setAttribute('aria-pressed', b === botao));
  revela(faceta, botao.dataset.texto);
  marca();
})));
new ResizeObserver(marca).observe(abas);
document.fonts.ready.then(marca);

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
reserva(faceta, [...todos('.facetas button')].map(b => b.dataset.texto));

// Entrada dos blocos
const olho = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
}), { threshold: .12 });
todos('.surge').forEach(el => olho.observe(el));

// Projeto rodando em uma janela por cima da própria página
const janela = document.querySelector('.janela');
// um só ouvinte, para valer também nas cópias da fila
document.addEventListener('click', e => {
  const tela = e.target.closest('button')?.closest('[data-ao-vivo]');
  if (!tela) return;
  const q = document.createElement('iframe');
  q.src = tela.dataset.aoVivo; q.title = tela.querySelector('img').alt;
  janela.append(q);
  janela.showModal();
  q.focus();
});
janela?.addEventListener('close', () => janela.querySelector('iframe')?.remove());

// Brilho nos cartões
todos('.marco').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--x', e.clientX - r.left + 'px');
  el.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// A foto do topo e a luz sobre ela seguem o cursor
const retrato = document.querySelector('.retrato');
if (!calmo) document.querySelector('.hero').addEventListener('pointermove', e => {
  const r = retrato.getBoundingClientRect();
  retrato.style.setProperty('--dx', (e.clientX / innerWidth - .5).toFixed(3));
  retrato.style.setProperty('--dy', (e.clientY / innerHeight - .5).toFixed(3));
  retrato.style.setProperty('--lx', e.clientX - r.left + 'px');
  retrato.style.setProperty('--ly', e.clientY - r.top + 'px');
});

// Contato: o título vira a rede escolhida e o fundo ganha a cor dela
const contato = document.getElementById('contato'), chamada = contato.querySelector('.chamada');
const titulo = document.getElementById('chamada'), sub = document.getElementById('chamada-sub');
const padrao = [titulo.textContent, sub.textContent];
let espera;
function mostra(t, s, cor) {
  contato.style.setProperty('--luz', cor);
  clearTimeout(espera);
  if (titulo.textContent === t) return chamada.classList.remove('troca');
  chamada.classList.add('troca');
  espera = setTimeout(() => { titulo.textContent = t; sub.textContent = s; chamada.classList.remove('troca'); }, calmo ? 0 : 200);
}
contato.querySelectorAll('.redes a').forEach(a => {
  const entra = () => mostra(a.dataset.titulo, a.dataset.sub, getComputedStyle(a).getPropertyValue('--tom'));
  const sai = () => mostra(...padrao, '#16233d');
  a.addEventListener('pointerenter', entra); a.addEventListener('focus', entra);
  a.addEventListener('pointerleave', sai); a.addEventListener('blur', sai);
});
