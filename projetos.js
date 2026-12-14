// Projetos: escolher um nome troca a tela; sem ninguém mexer, a vitrine passa sozinha para o próximo
(() => {
  const vitrine = document.querySelector('.vitrine');
  if (!vitrine) return;
  const nomes = [...vitrine.querySelectorAll('.escolhas button')], obras = [...vitrine.querySelectorAll('.obra')];
  const janela = document.querySelector('.janela');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEMPO = 6000;
  let ativa = 0, relogio = 0, visivel = false, mexendo = false;

  function revela(alvo) {
    const frase = alvo.dataset.frase ??= alvo.textContent;
    alvo.replaceChildren(...frase.split(' ').flatMap((p, i) => {
      const s = document.createElement('span');
      s.textContent = p; s.style.setProperty('--i', i);
      return [s, ' '];
    }));
  }
  function mostra(i) {
    if (i === ativa) return;
    nomes[ativa].removeAttribute('aria-current'); obras[ativa].classList.remove('ativa');
    ativa = i;
    nomes[i].setAttribute('aria-current', 'true'); obras[i].classList.add('ativa');
    obras[i].querySelector('img').loading = 'eager';
    revela(obras[i].querySelector('.desc'));
    // no celular, a lista corre até o nome escolhido
    if (getComputedStyle(nomes[i].closest('.escolhas')).display === 'flex')
      nomes[i].closest('.escolhas').scrollTo({ left: nomes[i].offsetLeft - 20, behavior: 'smooth' });
    agenda();
  }
  function agenda() {
    clearTimeout(relogio);
    const roda = !calmo && visivel && !mexendo && !janela.open;
    vitrine.classList.remove('rodando');
    if (!roda) return;
    void vitrine.offsetWidth; // reinicia a barra de tempo
    vitrine.style.setProperty('--tempo', TEMPO + 'ms');
    vitrine.classList.add('rodando');
    relogio = setTimeout(() => mostra((ativa + 1) % nomes.length), TEMPO);
  }

  nomes.forEach((b, i) => ['pointerenter', 'focus', 'click'].forEach(ev => b.addEventListener(ev, () => mostra(i))));
  vitrine.addEventListener('pointerenter', () => { mexendo = true; agenda(); });
  vitrine.addEventListener('pointerleave', () => { mexendo = false; agenda(); });
  vitrine.addEventListener('focusin', () => { mexendo = true; agenda(); });
  vitrine.addEventListener('focusout', () => { mexendo = false; agenda(); });
  janela.addEventListener('close', agenda);
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; agenda(); }, { threshold: .35 }).observe(vitrine);

  // no computador, a lista fica no meio da altura da tela do projeto, não do bloco com o texto
  const lista = vitrine.querySelector('.escolhas'), moldura = obras[0].querySelector('.moldura');
  const alinha = () => {
    const lado = getComputedStyle(vitrine).gridTemplateColumns.split(' ').length > 1;
    lista.style.marginTop = lado ? (moldura.offsetHeight - lista.offsetHeight) / 2 + 'px' : '';
  };
  new ResizeObserver(alinha).observe(moldura);
  document.fonts.ready.then(alinha);

  // a tela inclina e a luz segue o mouse, como na foto do topo
  if (!calmo) obras.forEach(o => {
    const m = o.querySelector('.moldura');
    m.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      m.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      m.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      m.style.setProperty('--lx', x * 100 + '%'); m.style.setProperty('--ly', y * 100 + '%');
    });
    m.addEventListener('pointerleave', () => { m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); });
  });
})();
