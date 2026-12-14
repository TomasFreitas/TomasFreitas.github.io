const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const todos = s => document.querySelectorAll(s);

// Palavra que troca no título
const palavra = document.getElementById('palavra');
const lista = ['software.', 'robôs.', 'jogos.', 'produtos.'];
let n = 0;
if (!calmo) setInterval(() => {
  palavra.classList.add('sai');
  setTimeout(() => {
    palavra.textContent = lista[++n % lista.length];
    palavra.classList.replace('sai', 'entra');
    palavra.offsetWidth; // força o navegador a aplicar o estado antes de animar
    palavra.classList.remove('entra');
  }, 350);
}, 2200);

// Entrada dos blocos
const olho = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
}), { threshold: .12 });
todos('.surge').forEach(el => olho.observe(el));

// Projeto rodando dentro da própria página
todos('[data-ao-vivo]').forEach(tela => tela.querySelector('button').addEventListener('click', () => {
  const q = document.createElement('iframe');
  q.src = tela.dataset.aoVivo; q.title = tela.querySelector('img').alt;
  tela.append(q);
  tela.closest('.projeto').classList.add('viva');
  tela.scrollIntoView({ block: 'center' });
  q.focus();
}));

// Brilho nos cartões
todos('.marco').forEach(el => el.addEventListener('pointermove', e => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--x', e.clientX - r.left + 'px');
  el.style.setProperty('--y', e.clientY - r.top + 'px');
}));


// Empresa em destaque: passe o mouse ou clique no nome
const botoes = [...todos('.empresas button')], paineis = [...todos('.painel')];
botoes.forEach((b, i) => ['click', 'pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => {
  botoes.forEach((o, k) => { o.classList.toggle('ativa', k === i); o.setAttribute('aria-pressed', k === i); });
  paineis.forEach((p, k) => p.classList.toggle('ativa', k === i));
})));

// A logo inclina conforme o cursor
todos('.vitrine').forEach(v => {
  const p = v.querySelector('.placa');
  v.addEventListener('pointermove', e => {
    if (calmo) return;
    const r = v.getBoundingClientRect();
    p.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 26 + 'deg');
    p.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 22 + 'deg');
  });
  v.addEventListener('pointerleave', () => { p.style.removeProperty('--rx'); p.style.removeProperty('--ry'); });
});
