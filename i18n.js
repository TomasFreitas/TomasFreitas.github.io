// Idioma do site: português por padrão; em inglês, troca os textos pelo dicionário abaixo.
// A escolha fica salva no navegador e a página recarrega já no idioma novo.
(() => {
  const EN = {
  "Tomás Freitas | Engenheiro de software e competidor de robótica": "Tomás Freitas | Software engineer and robotics competitor",
  "Portfólio de Tomás Freitas: engenheiro de software e competidor internacional de robótica.": "Portfolio of Tomás Freitas: software engineer and international robotics competitor.",
  "Tomás Freitas | Engenheiro de software e robótica": "Tomás Freitas | Software engineering and robotics",
  "Engenheiro de software e competidor internacional de robótica, 25 vezes campeão. Projetos, trajetória e premiações.": "Software engineer and international robotics competitor, 25 times champion. Projects, career and awards.",
  "Ir para o conteúdo": "Skip to content",
  "Seções": "Sections",
  "Sobre": "About",
  "Tecnologias": "Technologies",
  "Trajetória": "Career",
  "Robótica": "Robotics",
  "Projetos": "Projects",
  "Contato": "Contact",
  "Engenheiro de Software": "Software Engineer",
  "Competidor Internacional de Robótica": "International Robotics Competitor",
  "Sobre o Tomás": "About Tomás",
  "Formação": "Education",
  "Ver projetos": "View projects",
  "Tomás Freitas sorrindo, de óculos e suéter azul-marinho": "Tomás Freitas smiling, wearing glasses and a navy sweater",
  "Passe o mouse nas teclas ou nos nomes, ou digite no seu teclado.": "Hover over the keys or the names, or type on your keyboard.",
  "Toque nas teclas ou nos nomes.": "Tap the keys or the names.",
  "Linguagens": "Languages",
  "Dados": "Data",
  "Ferramentas": "Tools",
  "Trajetória profissional": "Professional experience",
  "Logo da empresa selecionada, formado por pontos": "Logo of the selected company, drawn in dots",
  "Atual": "Current",
  "Anterior": "Previous",
  "Engenheiro de Software, Inovação": "Software Engineer, Innovation",
  "Frente de inovação de uma plataforma portuguesa de gestão para consultorias, com concepção e desenvolvimento de novas funcionalidades.": "Innovation lead at a Portuguese management platform for consulting firms, designing and building new features.",
  "Liderança técnica dos produtos microSaaS da empresa: arquitetura, desenvolvimento e entrega de cada solução.": "Technical leadership of the company's microSaaS products: architecture, development and delivery of each solution.",
  "Desenvolvedor de Sistemas": "Systems Developer",
  "Soluções para um provedor de internet e TV por assinatura: ferramentas internas de produtividade para as equipes e sistemas voltados aos clientes.": "Solutions for an internet and pay-TV provider: internal productivity tools for the teams and customer-facing systems.",
  "Capitão do time Ares, Tomás atua diretamente no desenvolvimento de cada projeto, da engenharia até a programação.": "Captain of Team Ares, Tomás works directly on every project, from engineering to programming.",
  "Mapa da América do Sul com Paraíba, Ceará, Maranhão, Bahia, São Paulo, Goiás e Chile destacados": "Map of South America with Paraíba, Ceará, Maranhão, Bahia, São Paulo, Goiás and Chile highlighted",
  "vezes campeão": "times champion",
  "Escolha um lugar no mapa ou na lista.": "Pick a place on the map or in the list.",
  "Estadual": "State",
  "Institucional": "Institutional",
  "Internacional": "International",
  "Nacional": "National",
  "Norte e Nordeste": "North and Northeast",
  "Regional e estadual": "Regional and state",
  "Olimpíada Brasileira de Robótica": "Brazilian Robotics Olympiad",
  "Olimpíada Brasileira de Robótica, 2023": "Brazilian Robotics Olympiad, 2023",
  "Olimpíada Brasileira de Robótica, 2024": "Brazilian Robotics Olympiad, 2024",
  "Mostra Nacional de Robótica, 2023": "National Robotics Exhibition, 2023",
  "Mostra Nacional de Robótica, 2024": "National Robotics Exhibition, 2024",
  "Torneio Juvenil de Robótica": "Youth Robotics Tournament",
  "Torneio Juvenil de Robótica, 2022": "Youth Robotics Tournament, 2022",
  "Torneio Juvenil de Robótica, 2025": "Youth Robotics Tournament, 2025",
  "Liga Nacional de Robótica, 2026": "National Robotics League, 2026",
  "Instituto Federal da Paraíba": "Federal Institute of Paraíba",
  "2º lugar na Viagem ao Centro da Terra": "2nd place in Journey to the Center of the Earth",
  "2º lugar no Cabo de Guerra": "2nd place in Tug of War",
  "2º lugar no Resgate no Plano": "2nd place in Flat Rescue",
  "2º lugar no Sumô 500 g Autônomo": "2nd place in 500 g Autonomous Sumo",
  "4º lugar do Brasil": "4th place in Brazil",
  "8º lugar do Brasil": "8th place in Brazil",
  "Campeão estadual de Resgate (2023 e 2024)": "State champion in Rescue (2023 and 2024)",
  "Campeão regional de Resgate (2023 e 2024)": "Regional champion in Rescue (2023 and 2024)",
  "Campeão geral da Mostra de Robótica (2023)": "Overall champion of the Robotics Exhibition (2023)",
  "Campeão no Cabo de Guerra (2024)": "Champion in Tug of War (2024)",
  "Campeão no Resgate": "Champion in Rescue",
  "Campeão no Resgate de Alto Risco": "Champion in High-Risk Rescue",
  "Campeão no Resgate de Alto Risco (2026)": "Champion in High-Risk Rescue (2026)",
  "Campeão no Resgate no Plano": "Champion in Flat Rescue",
  "Campeão no Resgate no Plano (2023, 2024 e 2026)": "Champion in Flat Rescue (2023, 2024 and 2026)",
  "Campeão no Sumô 1,5 kg": "Champion in 1.5 kg Sumo",
  "Campeão no Sumô 1,5 kg (2023 a 2026)": "Champion in 1.5 kg Sumo (2023 to 2026)",
  "Campeão no Sumô 500 g Controlado": "Champion in 500 g Remote-Controlled Sumo",
  "Campeão no Sumô Controlado 1,5 kg (2026)": "Champion in 1.5 kg Remote-Controlled Sumo (2026)",
  "Convocado para a Super Regional das Américas": "Selected for the Americas Super Regional",
  "Convocado para o Mundial da RoboCup 2025": "Selected for the RoboCup 2025 World Championship",
  "Destaque do Ano (2022 e 2024)": "Standout of the Year (2022 and 2024)",
  "Finalista nacional": "National finalist",
  "Homenagem da Reitora (2023)": "Honored by the Rector (2023)",
  "Melhor Estratégia de Resgate": "Best Rescue Strategy",
  "Premiado com bolsa CNPq Júnior": "Awarded a CNPq Junior scholarship",
  "Prêmio de Divulgação Científica": "Science Outreach Award",
  "Vice-campeão na Viagem ao Centro da Terra": "Runner-up in Journey to the Center of the Earth",
  "Vice-campeão nacional no Sumô 1,5 kg": "National runner-up in 1.5 kg Sumo",
  "Escolha um projeto": "Choose a project",
  "Tela de Prosa": "Screenshot of Prosa",
  "Tela de Doctor Gym": "Screenshot of Doctor Gym",
  "Tela de Cristalume": "Screenshot of Cristalume",
  "Tela de Team Ares": "Screenshot of Team Ares",
  "Tela de The Ronaldo Quiz": "Screenshot of The Ronaldo Quiz",
  "Testar aqui mesmo": "Try it right here",
  "Plataforma de aprendizado de idiomas baseada em diálogos do cotidiano.": "Language-learning platform built around everyday conversations.",
  "Gestão de academia com acessos para recepção, professor e aluno.": "Gym management with access for front desk, trainers and members.",
  "Jogo de plataforma 2D em pixel art, desenvolvido em Python com Pygame.": "2D pixel-art platformer, built in Python with Pygame.",
  "Site institucional do time de robótica, desenvolvido em colaboração.": "Website of the robotics team, built collaboratively.",
  "Quiz interativo com dez perguntas e pontuação em tempo real.": "Interactive quiz with ten questions and real-time scoring.",
  "Abrir": "Open",
  "Código": "Code",
  "Jogar": "Play",
  "Visitar": "Visit",
  "Mais projetos no GitHub": "More projects on GitHub",
  "Projeto aberto": "Open project",
  "Fechar": "Close",
  "Fale com o Tomás": "Talk to Tomás",
  "Escolha por onde começar.": "Choose where to start.",
  "Iniciar conversa": "Start a chat",
  "Idioma": "Language",
  "Aos 20 anos, Tomás é entusiasta da tecnologia e apaixonado por resolver problemas. Extrovertido e de comunicação clara, transita bem entre equipes, clientes e apresentações.": "At 20, Tomás is a technology enthusiast who loves solving problems. Outgoing and a clear communicator, Tomás moves comfortably between teams, clients and presentations.",
  "Cursa Análise e Desenvolvimento de Sistemas no IFPB.\nTécnico em Informática pelo IFPB.": "Systems Analysis and Development student at IFPB.\nIT Technician, IFPB.",
  "Linguagem de alto nível, de sintaxe simples e com um grande ecossistema de bibliotecas. É usada em sistemas web, automação, análise de dados, inteligência artificial e jogos, como o Cristalume.": "High-level language with simple syntax and a large ecosystem of libraries. Used in web systems, automation, data analysis, artificial intelligence and games, such as Cristalume.",
  "Framework web em Python que já traz autenticação, painel administrativo, acesso ao banco de dados por ORM e proteções de segurança. Serve para construir aplicações completas sem montar essa base do zero.": "Python web framework that ships with authentication, an admin panel, ORM database access and security protections. It builds complete applications without assembling that foundation from scratch.",
  "Linguagem fortemente tipada e orientada a objetos, executada na máquina virtual Java (JVM), o que permite rodar o mesmo código em diferentes sistemas. É muito usada em back-end corporativo e aplicativos Android.": "Strongly typed, object-oriented language that runs on the Java Virtual Machine (JVM), so the same code runs on different systems. Widely used in enterprise back ends and Android apps.",
  "Linguagem compilada e próxima do hardware, com controle direto da memória. É a base de sistemas operacionais e de microcontroladores, como os usados em robótica.": "Compiled language close to the hardware, with direct control of memory. It is the foundation of operating systems and microcontrollers, such as those used in robotics.",
  "Evolução do C com classes, orientação a objetos e uma ampla biblioteca padrão, sem abrir mão do desempenho. É usada em jogos, sistemas embarcados, robótica e softwares que exigem resposta rápida.": "An evolution of C with classes, object orientation and a broad standard library, without giving up performance. Used in games, embedded systems, robotics and software that demands fast response.",
  "Linguagem compilada criada no Google, simples de ler e com concorrência nativa por meio de goroutines. É indicada para APIs, microsserviços e ferramentas de infraestrutura.": "Compiled language created at Google, easy to read and with native concurrency through goroutines. Well suited to APIs, microservices and infrastructure tools.",
  "Linguagem que roda no navegador e torna as páginas interativas, e que também funciona no servidor com Node.js. O Prosa e os efeitos deste portfólio são feitos com ela.": "Language that runs in the browser and makes pages interactive, and also works on the server with Node.js. Prosa and the effects of this portfolio are built with it.",
  "Framework baseado em React que reúne front-end e back-end no mesmo projeto, com rotas por arquivos e renderização no servidor. Resulta em páginas rápidas e mais fáceis de encontrar em buscadores.": "React-based framework that brings front end and back end into the same project, with file-based routing and server rendering. The result is fast pages that are easier to find in search engines.",
  "Linguagem de marcação que define a estrutura de uma página: títulos, textos, imagens, formulários e links. É a base que o navegador interpreta e que leitores de tela percorrem.": "Markup language that defines the structure of a page: headings, text, images, forms and links. It is the foundation that browsers interpret and screen readers navigate.",
  "Linguagem de estilos que define cores, tipografia, posicionamento e animações de uma página. Também adapta o mesmo conteúdo a telas de computador e de celular.": "Style language that defines the colors, typography, layout and animations of a page. It also adapts the same content to desktop and mobile screens.",
  "Sistema de controle de versão que registra cada alteração do código. Permite trabalhar em ramificações, comparar mudanças e voltar a uma versão anterior quando algo dá errado.": "Version control system that records every change to the code. It allows working in branches, comparing changes and going back to an earlier version when something goes wrong.",
  "Plataforma que hospeda repositórios Git e organiza o trabalho em equipe, com revisão de código por pull requests, registro de problemas e automações. Também publica sites, como este.": "Platform that hosts Git repositories and organizes teamwork, with code review through pull requests, issue tracking and automation. It also publishes websites, like this one.",
  "Linguagem padrão dos bancos de dados relacionais. Serve para criar tabelas, inserir, consultar, atualizar e cruzar informações entre elas.": "Standard language of relational databases. Used to create tables and to insert, query, update and combine data across them.",
  "Banco de dados relacional de código aberto, conhecido pela simplicidade e pelo bom desempenho em leitura. É bastante usado em sites, lojas virtuais e sistemas web.": "Open-source relational database, known for its simplicity and strong read performance. Widely used in websites, online stores and web systems.",
  "Banco de dados relacional de código aberto, com forte garantia de integridade, consultas avançadas, campos JSON e extensões. Atende desde aplicações pequenas até grandes volumes de dados.": "Open-source relational database with strong integrity guarantees, advanced queries, JSON fields and extensions. It serves everything from small applications to large volumes of data.",
  "Plataforma de back-end construída sobre o PostgreSQL, que entrega banco de dados, autenticação, armazenamento de arquivos, atualizações em tempo real e APIs prontas.": "Back-end platform built on PostgreSQL that provides a database, authentication, file storage, real-time updates and ready-made APIs.",
  "Plataforma de hospedagem que publica a aplicação a cada envio de código, gera um endereço de prévia para cada alteração e distribui o conteúdo em servidores pelo mundo. É mantida pelos criadores do Next.js.": "Hosting platform that deploys the application on every code push, creates a preview address for each change and distributes content across servers worldwide. It is maintained by the creators of Next.js."
};
  let lang = 'pt';
  try { lang = localStorage.getItem('idioma') === 'en' ? 'en' : 'pt'; } catch {}
  const raiz = document.documentElement;
  raiz.lang = lang === 'en' ? 'en' : 'pt-BR';

  document.querySelectorAll('.idioma button').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.lang === lang);
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      try { localStorage.setItem('idioma', b.dataset.lang); } catch {}
      location.reload();
    });
  });
  if (lang !== 'en') { raiz.classList.remove('traduzindo'); return; }

  const traduz = s => EN[s] ?? EN[s.trim()] ?? EN[s.replace(/\s+/g, ' ').trim()];
  const ATRIBUTOS = ['alt', 'aria-label', 'title', 'data-texto', 'data-sub'];
  function texto(n) {
    const t = traduz(n.nodeValue);
    if (t) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), t);
  }
  function percorre(no) {
    if (no.nodeType === 3) return texto(no);
    if (no.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(no.tagName)) return;
    for (const a of ATRIBUTOS) { const v = no.getAttribute(a); const t = v && traduz(v); if (t) no.setAttribute(a, t); }
    no.childNodes.forEach(percorre);
  }
  percorre(document.body);
  document.title = traduz(document.title) || document.title;
  document.querySelectorAll('meta[name="description"], meta[property^="og:"]').forEach(m => { const t = traduz(m.content); if (t) m.content = t; });
  // o que os outros scripts escreverem depois também sai em inglês
  new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? texto(m.target) : m.addedNodes.forEach(percorre)))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  raiz.classList.remove('traduzindo');
})();
