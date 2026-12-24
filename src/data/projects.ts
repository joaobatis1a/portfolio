import type { L10n } from "../i18n/context";

/* ── Data ── */
export interface UnlockedProjectData {
  id: string;
  name: string;
  period: L10n;
  shortDesc: L10n;
  fullDesc: L10n;
  role: L10n;
  stack: string[];
  github: string | null;
  demo: string | null;
  trailer: string | null;
  award: L10n | null;
  /** ilha do arquipélago: projetos solo ou em equipe */
  island: "solo" | "team";
  /** logo do projeto em public/logos/projects */
  logo: string;
  /** placa escura atrás da logo: só para marcas transparentes que somem sobre o brilho (ex.: Praxis) */
  plate?: boolean;
  mx: number;
  my: number;
  color: {
    base: string;
    glow: string;
    bg: string;
    border: string;
    text: string;
    ping: string;
    hex: string;
    solid: string;
  };
}

/* Paleta no formato usado pelos marcadores, a partir de uma cor base (r, g, b) e de uma cor clara para o texto. */
function palette(r: number, g: number, b: number, tr: number, tg: number, tb: number, hex: string) {
  return {
    base: `rgba(${r},${g},${b},0.95)`,
    glow: `rgba(${r},${g},${b},0.6)`,
    bg: `rgba(${r},${g},${b},0.12)`,
    border: `rgba(${r},${g},${b},0.4)`,
    text: `rgba(${tr},${tg},${tb},0.95)`,
    ping: `rgba(${r},${g},${b},0.3)`,
    hex,
    solid: `rgba(${r},${g},${b},0.08)`,
  };
}

export const UNLOCKED: UnlockedProjectData[] = [
  {
    id: "limpattack",
    name: "Limpattack",
    period: { pt: "Mai 2025 – Dez 2026", en: "May 2025 – Dec 2026" },
    shortDesc: { pt: "RPG em pixel art que ensina higiene para crianças de 6 a 10 anos, com batalhas por turnos contra germes.", en: "Pixel art RPG that teaches hygiene to kids aged 6 to 10, with turn-based battles against germs." },
    fullDesc: { pt: "Um RPG em pixel art que ensina higiene para crianças de 6 a 10 anos. A raposa Nala explora a aldeia e enfrenta germes em batalhas por turnos.\nInspirado em Pokémon, o jogo faz a criança escolher o item de higiene certo para vencer cada germe e, no fim, o chefe Rei Mundiça. Foi um projeto acadêmico em equipe de 4 estudantes e foi aplicado com crianças.\nMinha atuação:\n- Criei as mecânicas de batalha e de jogo em Python e Pygame.\n- Projetei o design de produto e a interface, com a tela inicial da Nala e a logo do jogo.\n- Produzi o trailer oficial, com um modo de gravação em 16:9 para capturar as cenas.\n- Desenvolvi a landing page do jogo, em HTML, CSS e JavaScript, que reúne o trailer e leva ao download para Windows.\nResultado: 1º lugar geral na banca avaliadora da UNIFAFIRE e 1º lugar em Maior Impacto Educacional.", en: "A pixel art RPG that teaches hygiene to kids aged 6 to 10. Nala the fox explores the village and fights germs in turn-based battles.\nInspired by Pokémon, the game has the child pick the right hygiene item to beat each germ and, at the end, the boss Rei Mundiça. It was an academic project by a team of 4 students and was tested with children.\nMy part:\n- I created the battle and game mechanics in Python and Pygame.\n- I designed the product and the interface, including Nala's title screen and the game logo.\n- I produced the official trailer, with a 16:9 recording mode to capture the scenes.\n- I built the game's landing page, in HTML, CSS and JavaScript, which gathers the trailer and leads to the Windows download.\nResult: 1st place overall at the UNIFAFIRE evaluation panel and 1st place in Greatest Educational Impact." },
    role: { pt: "Mecânicas, interface, trailer & landing page", en: "Mechanics, interface, trailer & landing page" },
    stack: ["Python", "Pygame", "PyInstaller"],
    github: "https://github.com/joaobatis1a/limpattack",
    demo: "https://limpattack.vercel.app/",
    trailer: "/trailer_limpattack.mp4",
    award: { pt: "🏆 1º Lugar", en: "🏆 1st Place" },
    island: "team", logo: "/logos/projects/limpattack.png",
    mx: 245, my: 430,
    color: {
      base: "rgba(251,191,36,0.95)",
      glow: "rgba(251,191,36,0.6)",
      bg: "rgba(251,191,36,0.12)",
      border: "rgba(251,191,36,0.35)",
      text: "rgba(253,230,138,0.95)",
      ping: "rgba(251,191,36,0.3)",
      hex: "#FBbf24",
      solid: "rgba(251,191,36,0.08)",
    },
  },
  {
    id: "benevo",
    name: "Benevo",
    period: { pt: "Jul 2025 – Dez 2026", en: "Jul 2025 – Dec 2026" },
    shortDesc: { pt: "Plataforma de doações que liga doadores, beneficiários e ONGs, com mapa, estoque e código de retirada.", en: "Donation platform that connects donors, beneficiaries and NGOs, with a map, stock and pickup codes." },
    fullDesc: { pt: "Uma plataforma de doações que leva roupas, calçados e brinquedos de quem doa a quem precisa, com uma área para cada papel: doador, beneficiário e equipe da ONG.\nQuem doa registra o item, a ONG confere o estoque e quem precisa reserva e retira com um código. Foi um projeto acadêmico em equipe. O site roda no navegador com dados de exemplo, e a API em Java, Spring Boot e MongoDB da equipe ainda não está ligada a ele.\nMinha atuação:\n- Liderei o front-end e atuei como Scrum Master em todos os sprints, definindo a arquitetura de componentes e os padrões visuais das telas.\n- Refiz a interface inteira e a tornei o site principal, com barra de abas no celular e menu lateral na área da ONG.\n- Criei as 19 telas das três áreas, com o catálogo de 27 fotos reais de itens.\n- Implementei o mapa vetorial com as 7 ONGs de exemplo da Região Metropolitana do Recife, em MapLibre.\n- Redesenhei a logo, o favicon e a identidade visual, em azul, areia e amarelo.\nResultado: 2º lugar geral na UNIFAFIRE e 1º lugar em Alinhamento com a ODS.", en: "A donation platform that takes clothes, shoes and toys from whoever donates to whoever needs them, with one area for each role: donor, beneficiary and NGO staff.\nDonors register the item, the NGO checks the stock, and whoever needs it reserves and picks it up with a code. It was an academic team project. The site runs in the browser with sample data, and the team's API in Java, Spring Boot and MongoDB is not connected to it yet.\nMy part:\n- I led the front-end and worked as Scrum Master in every sprint, defining the component architecture and the visual patterns of the screens.\n- I rebuilt the whole interface and made it the main site, with a tab bar on mobile and a side menu in the NGO area.\n- I created the 19 screens of the three areas, with a catalog of 27 real item photos.\n- I implemented the vector map with the 7 example NGOs of the Recife metropolitan region, using MapLibre.\n- I redesigned the logo, the favicon and the visual identity, in blue, sand and yellow.\nResult: 2nd place overall at UNIFAFIRE and 1st place in SDG Alignment." },
    role: { pt: "Front-end lead & Scrum Master", en: "Front-end lead & Scrum Master" },
    stack: ["HTML", "CSS", "JavaScript", "Java", "MongoDB"],
    github: "https://github.com/joaobatis1a/benevo",
    demo: "https://benevo-demo.vercel.app/",
    trailer: "/trailer_benevo.mp4",
    award: { pt: "🏆 1º Lugar", en: "🏆 1st Place" },
    island: "team", logo: "/logos/projects/benevo.png",
    mx: 545, my: 200,
    color: {
      base: "rgba(59,130,246,0.95)",
      glow: "rgba(59,130,246,0.6)",
      bg: "rgba(59,130,246,0.12)",
      border: "rgba(59,130,246,0.35)",
      text: "rgba(147,197,253,0.95)",
      ping: "rgba(59,130,246,0.3)",
      hex: "#3b82f6",
      solid: "rgba(59,130,246,0.08)",
    },
  },
  {
    id: "ponte",
    name: "PONTE",
    period: { pt: "Mai 2026 – Dez 2026", en: "May 2026 – Dec 2026" },
    shortDesc: { pt: "Plataforma que transforma o que jovens já sabem fazer em habilidades reconhecidas por empresas, com um caranguejo assistente.", en: "A platform that turns what young people already know how to do into skills companies recognize, with a crab assistant." },
    fullDesc: { pt: "Uma plataforma que transforma o que jovens de Pernambuco já sabem fazer em habilidades reconhecidas por empresas. O Manguelito, um caranguejo assistente, conversa com o jovem e mostra o que já é habilidade.\nEmpresas do bairro publicam desafios curtos, o jovem entrega e ganha experiência no Ponte Pass, e um gestor acompanha o território. Foi um projeto acadêmico em equipe de 5 pessoas. O site roda com dados de exemplo e ainda não está ligado à API da equipe.\nMinha atuação:\n- Liderei o front-end e atuei como Scrum Master nas sprints.\n- Refiz a interface inteira como uma SPA, com 19 telas para as três contas: jovem, empresa e gestor.\n- Criei a identidade visual e a logo do Manguelito em SVG, com pernas e pinças que se movem.\n- Projetei as animações, como a transição de cada conta e o mapa de bairros do gestor.\nResultado: 1º lugar em Melhor Ideia na banca avaliadora da UNIFAFIRE.", en: "A platform that turns what young people in Pernambuco already know how to do into skills companies recognize. Manguelito, a crab assistant, chats with them and shows what already counts as a skill.\nLocal companies post short challenges, the young person delivers and earns experience on the Ponte Pass, and a manager follows the territory. It was an academic team project with 5 people. The site runs on sample data and is not yet connected to the team's API.\nMy part:\n- I led the front end and worked as Scrum Master across the sprints.\n- I rebuilt the whole interface as an SPA, with 19 screens for the three accounts: youth, company and manager.\n- I created the visual identity and the Manguelito logo in SVG, with legs and claws that move.\n- I designed the animations, such as each account's transition and the manager's neighborhood map.\nResult: 1st place in Best Idea at the UNIFAFIRE evaluation panel." },
    role: { pt: "Front-end, Scrum Master & redesign", en: "Front end, Scrum Master & redesign" },
    stack: ["HTML", "CSS", "JavaScript", "FastAPI", "MongoDB", "Figma"],
    github: "https://github.com/joaobatis1a/ponte",
    demo: "https://ponte-demo.vercel.app/",
    trailer: "/trailer_ponte.mp4",
    award: { pt: "🏆 1º Lugar", en: "🏆 1st Place" },
    island: "team", logo: "/logos/projects/ponte.png",
    mx: 255, my: 205,
    color: {
      base: "rgba(249,115,22,0.95)",
      glow: "rgba(249,115,22,0.6)",
      bg: "rgba(249,115,22,0.12)",
      border: "rgba(249,115,22,0.35)",
      text: "rgba(253,186,116,0.95)",
      ping: "rgba(249,115,22,0.3)",
      hex: "#f97316",
      solid: "rgba(249,115,22,0.08)",
    },
  },
  {
    id: "praxis",
    name: "Praxis",
    period: { pt: "Jul 2026 – Dez 2026", en: "Jul 2026 – Dec 2026" },
    shortDesc: { pt: "Documentos, procedimentos e avisos da equipe num só lugar, para empresas que perdem conhecimento quando alguém sai.", en: "A team's documents, procedures and notices in one place, for companies that lose knowledge when someone leaves." },
    fullDesc: { pt: "Um sistema de gestão do conhecimento que reúne documentos, procedimentos com checklist e avisos num só lugar, para empresas que perdem conhecimento quando alguém sai. Cada cargo vê só os módulos liberados para ele.\nNasceu de um problema que vi no meu trabalho no Grupo ACLF: processos espalhados e sem padrão, o que atrasava a integração de quem chegava. Foi um projeto pessoal, feito sozinho. O site roda com dados de demonstração de uma empresa fictícia.\nO que construí:\n- Projetei a solução e modelei o banco no Postgres, com Row Level Security para isolar cada empresa.\n- Desenvolvi o front-end em React e TypeScript, com design system próprio e tema claro e escuro.\n- Implementei 6 módulos que o proprietário liga ou desliga por cargo.\n- Criei a entrada por código de convite, que expira em 5 minutos, e a central de notificações.\n- Publiquei o sistema e apresentei a proposta ao setor.\nResultado: sistema no ar e em uso na minha rotina, com contas de demonstração para cada cargo.", en: "A knowledge management system that brings documents, checklist procedures and notices into one place, for companies that lose knowledge when someone leaves. Each role only sees the modules enabled for it.\nIt came from a problem I saw at my job at Grupo ACLF: processes scattered with no standard, which slowed down the onboarding of new people. It was a personal project, built alone. The site runs on demo data from a fictional company.\nWhat I built:\n- I designed the solution and modeled the Postgres database, with Row Level Security to isolate each company.\n- I built the front end in React and TypeScript, with its own design system and light and dark themes.\n- I implemented 6 modules that the owner turns on or off per role.\n- I built the invitation by code, which expires in 5 minutes, and the notification center.\n- I shipped the system and presented the proposal to my department.\nResult: system live and used in my daily routine, with demo accounts for each role." },
    role: { pt: "Desenvolvedor Full-stack (solo)", en: "Full-stack Developer (solo)" },
    stack: ["React", "TypeScript", "Tailwind", "Supabase", "Vite"],
    github: "https://github.com/joaobatis1a/praxis",
    demo: "https://praxis-ged.vercel.app",
    trailer: "/trailer_praxis.mp4",
    award: null,
    island: "solo", logo: "/logos/projects/praxis.png", plate: true,
    mx: 535, my: 200,
    color: {
      base: "rgba(20,184,166,0.95)",
      glow: "rgba(20,184,166,0.6)",
      bg: "rgba(20,184,166,0.12)",
      border: "rgba(45,212,191,0.4)",
      text: "rgba(153,246,228,0.95)",
      ping: "rgba(20,184,166,0.3)",
      hex: "#14b8a6",
      solid: "rgba(20,184,166,0.08)",
    },
  },
  {
    id: "kairos",
    name: "Kairos",
    period: { pt: "Jun 2026 – o momento", en: "Jun 2026 – present" },
    shortDesc: { pt: "Agendamento para barbearias: o cliente marca sozinho pelo link e o dono acompanha agenda, equipe e faturamento.", en: "Booking for barbershops: clients book on their own through a link and the owner tracks schedule, team and revenue." },
    fullDesc: { pt: "Um sistema de agendamento que dá a cada barbearia um link próprio para o cliente marcar sozinho. O dono acompanha agenda, equipe e faturamento num painel só.\nO cliente escolhe serviço, barbeiro e horário, sem precisar trocar mensagens. Foi um projeto pessoal, feito sozinho do banco ao deploy. A demonstração no ar roda com dados de exemplo.\nO que construí:\n- Modelei o banco no Supabase, com Row Level Security para isolar cada barbearia.\n- Desenvolvi em Next.js o painel do dono e da equipe, a área do cliente e a página pública de agendamento.\n- Implementei a agenda em tempo real e os e-mails de confirmação e lembrete pela Resend.\n- Permiti instalar o site como aplicativo no celular (PWA).\n- Criei um modo de demonstração que funciona sem banco, para qualquer pessoa testar.\nResultado: demonstração publicada e no ar.", en: "A booking system that gives each barbershop its own link so clients can book on their own. The owner tracks schedule, team and revenue in a single dashboard.\nThe client picks the service, barber and time, with no need to exchange messages. It was a personal project, built alone from database to deploy. The live demo runs on sample data.\nWhat I built:\n- I modeled the Supabase database, with Row Level Security to isolate each barbershop.\n- I built the owner and team dashboard, the client area and the public booking page in Next.js.\n- I implemented the real-time schedule and confirmation and reminder emails through Resend.\n- I made the site installable as a mobile app (PWA).\n- I created a demo mode that works without a database, so anyone can try it.\nResult: demo published and live." },
    role: { pt: "Desenvolvedor Full-stack (solo)", en: "Full-stack Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Supabase", "Resend"],
    github: "https://github.com/joaobatis1a/kairos",
    demo: "https://kairos-demo-rouge.vercel.app/",
    trailer: "/trailer_kairos.mp4",
    award: null,
    island: "solo", logo: "/logos/projects/kairos.svg",
    mx: 250, my: 215,
    color: {
      base: "rgba(184,137,59,0.95)",
      glow: "rgba(184,137,59,0.6)",
      bg: "rgba(184,137,59,0.12)",
      border: "rgba(217,180,108,0.4)",
      text: "rgba(233,225,207,0.95)",
      ping: "rgba(184,137,59,0.3)",
      hex: "#b8893b",
      solid: "rgba(184,137,59,0.08)",
    },
  },
  {
    id: "nina",
    name: "Nina Brinquedos",
    period: { pt: "Set 2026 – Out 2026", en: "Sep 2026 – Oct 2026" },
    shortDesc: { pt: "Loja virtual de brinquedos com busca, filtros, carrinho, favoritos e checkout simulado em etapas.", en: "Online toy store with search, filters, cart, favorites and a simulated step-by-step checkout." },
    fullDesc: { pt: "Um MVP de loja virtual de brinquedos que leva quem compra da vitrine ao pedido, com identidade visual própria em vez de um modelo genérico.\nA marca é fictícia e o objetivo foi mostrar construção de produto e cuidado com a interface. Foi um projeto pessoal, feito sozinho do zero. É só front-end: conta, carrinho e pedidos ficam salvos no navegador.\nO que construí:\n- Criei a home, com destaques, categorias, ofertas da semana e vitrine da loja física.\n- Implementei a busca com sugestões e os filtros por marca, preço e faixa etária.\n- Desenvolvi a página de produto, com galeria, avaliações, parcelamento e itens relacionados.\n- Fiz o carrinho, os favoritos, a conta e um checkout simulado em etapas.\n- Validei os formulários com React Hook Form e Zod.\nResultado: loja publicada e no ar.", en: "An online toy store MVP that takes shoppers from the storefront to the order, with its own visual identity instead of a generic template.\nThe brand is fictional and the goal was to show product building and attention to the interface. It was a personal project, built alone from scratch. It is front-end only: account, cart and orders are saved in the browser.\nWhat I built:\n- I created the home page, with highlights, categories, weekly deals and a physical store showcase.\n- I implemented search with suggestions and filters by brand, price and age range.\n- I built the product page, with gallery, reviews, installments and related items.\n- I made the cart, favorites, account and a simulated step-by-step checkout.\n- I validated the forms with React Hook Form and Zod.\nResult: store published and live." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "React Hook Form", "Zod"],
    github: "https://github.com/joaobatis1a/ninabrinquedos",
    demo: "https://ninabrinquedos-mvp.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/nina.svg",
    mx: 555, my: 440,
    color: palette(139, 92, 246, 196, 181, 253, "#8b5cf6"),
  },
  {
    id: "driblou",
    name: "Driblou Caiu",
    period: { pt: "Ago 2026 – Nov 2026", en: "Aug 2026 – Nov 2026" },
    shortDesc: { pt: "Site oficial de um clube de Pro Clubs no EA FC 26, com elenco, esquema tático, jogos e painel de administração.", en: "Official website of a Pro Clubs team in EA FC 26, with squad, tactical board, matches and an admin panel." },
    fullDesc: { pt: "O site oficial de um clube de Pro Clubs no EA FC 26, que reúne elenco, esquema tático e resultados para o time e a torcida. A identidade é de futebol de várzea, com muro pintado, placar de chapa e álbum de figurinhas.\nUm painel protegido por senha permite atualizar tudo sem mexer no código. Foi um projeto pessoal, feito para o clube. A base inicial foi gerada com Lovable; a identidade visual, o servidor, o painel e a escalação são trabalho meu.\nO que construí:\n- Criei a identidade visual e as seções do site, com rolagem suave e animações.\n- Desenvolvi o esquema tático interativo, o hall da fama e a contagem para o próximo jogo.\n- Implementei as estatísticas por clube e jogador, calculadas a partir das partidas registradas.\n- Fiz o painel em que se registram partidas e se monta a escalação arrastando os jogadores.\n- Guardei os dados num Redis (Upstash), com o site funcionando mesmo sem ele.\nResultado: site oficial do clube publicado e no ar.", en: "The official website of a Pro Clubs team in EA FC 26, bringing together squad, tactics and results for the team and its supporters. The identity is grassroots football, with a painted wall, a tin scoreboard and a sticker album.\nA password-protected panel lets the club update everything without touching code. It was a personal project, made for the club. The starting base was generated with Lovable; the visual identity, the server, the panel and the lineup are my work.\nWhat I built:\n- I created the visual identity and the sections of the site, with smooth scrolling and animations.\n- I built the interactive tactical board, the hall of fame and the countdown to the next match.\n- I implemented club and player statistics, computed from the recorded matches.\n- I made the panel where matches are recorded and the lineup is built by dragging players.\n- I stored the data in a Redis (Upstash), with the site working even without it.\nResult: official club website published and live." },
    role: { pt: "Desenvolvedor Full-stack (solo)", en: "Full-stack Developer (solo)" },
    stack: ["TanStack Start", "React", "TypeScript", "Tailwind", "Framer Motion", "Upstash Redis"],
    github: "https://github.com/joaobatis1a/dribloucaiu-landing",
    demo: "https://dribloucaiu-landing.vercel.app",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/driblou.png",
    mx: 120, my: 380,
    color: palette(220, 38, 38, 252, 165, 165, "#dc2626"),
  },
  {
    id: "confluencia",
    name: "Confluência",
    period: { pt: "Out 2026 – Dez 2026", en: "Oct 2026 – Dec 2026" },
    shortDesc: { pt: "Plataforma cívica que leva o problema do relato no mapa 3D até a obra entregue, para quem mora no Recife.", en: "Civic platform that takes a problem from the report on the 3D map to the finished work, for people in Recife." },
    fullDesc: { pt: "Uma plataforma cívica que liga quem mora no Recife ao órgão público que pode resolver o problema, do relato no mapa à obra entregue.\nO morador relata no mapa 3D, a vizinhança apoia e o órgão responde em público, transforma o relato em projeto e abre uma consulta com voto secreto e comprovante verificável. Foi um projeto acadêmico em equipe de 3 pessoas. O cadastro está fechado: quem visita entra com contas de demonstração.\nMinha atuação:\n- Liderei o time, organizei as entregas semanais e revisei os pull requests.\n- Criei a base do projeto e o Feed, com o mapa 3D do Recife e as colunas de repercussão.\n- Projetei a interface do sistema: landing, entrar, perfil, notificações e a área do órgão.\n- Otimizei os mapas para celulares simples e transformei o site em um app instalável.\n- Escrevi os 53 testes de ponta a ponta, com checagem de acessibilidade e de segurança.\nResultado: 1º lugar em Adequação da Solução ao Problema na UNIFAFIRE.", en: "A civic platform that connects people who live in Recife to the public agency that can solve the problem, from the report on the map to the finished work.\nResidents report on the 3D map, neighbors back the report, and the agency answers in public, turns the report into a project and opens a consultation with a secret ballot and a verifiable receipt. It was an academic team project of 3 people. Sign-up is closed: visitors log in with demo accounts.\nMy part:\n- I led the team, organized the weekly deliveries and reviewed the pull requests.\n- I created the project foundation and the Feed, with the 3D map of Recife and the impact columns.\n- I designed the system interface: landing, login, profile, notifications and the agency area.\n- I optimized the maps for low-end phones and turned the site into an installable app.\n- I wrote the 53 end-to-end tests, with accessibility and security checks.\nResult: 1st place in Solution Fit to the Problem at UNIFAFIRE." },
    role: { pt: "Líder, Feed, interface & PWA", en: "Team lead, Feed, interface & PWA" },
    stack: ["React", "TypeScript", "MapLibre GL", "deck.gl", "Supabase", "Playwright"],
    github: "https://github.com/joaobatis1a/confluencia",
    demo: "https://confluencia-liart.vercel.app/",
    trailer: "/trailer_confluencia.mp4",
    award: { pt: "🏆 1º Lugar", en: "🏆 1st Place" },
    island: "team", logo: "/logos/projects/confluencia.png",
    mx: 400, my: 320,
    color: palette(245, 184, 0, 254, 240, 138, "#f5b800"),
  },
  {
    id: "nyxa",
    name: "Nyxa",
    period: { pt: "Out 2026 – Nov 2026", en: "Oct 2026 – Nov 2026" },
    shortDesc: { pt: "Marketplace de NFTs com preço e estoque em tempo real e uma compra que não duplica com clique repetido.", en: "NFT marketplace with real-time price and stock and a checkout that doesn't duplicate on repeated clicks." },
    fullDesc: { pt: "Um marketplace de arte digital em que preço e estoque mudam em tempo real para quem coleciona. A compra continua correta mesmo com rede lenta, resposta perdida ou clique repetido.\nTem catálogo, favoritos, carrinho, checkout e conta. Foi um projeto pessoal, feito sozinho, com marca fictícia. A API e o tempo real são simulados no navegador com MSW.\nO que construí:\n- Defini os requisitos e a arquitetura, com cache no TanStack Query e reconciliação do tempo real.\n- Implementei o pedido idempotente, para um reenvio nunca criar duas compras.\n- Criei um painel com 16 cenários para simular lentidão, erro do servidor e pagamento recusado.\n- Rodei e depurei os 41 testes de ponta a ponta, em computador e celular.\n- Medi o desempenho com o Lighthouse e publiquei o projeto.\nResultado: demonstração no ar, com 41 testes de ponta a ponta.", en: "A digital art marketplace where price and stock change in real time for collectors. The purchase stays correct even with a slow network, a lost response or a repeated click.\nIt has a catalog, favorites, cart, checkout and account. It was a personal project, built alone, with a fictional brand. The API and the real-time layer are mocked in the browser with MSW.\nWhat I built:\n- I defined the requirements and architecture, with TanStack Query caching and real-time reconciliation.\n- I implemented the idempotent order, so a resend never creates two purchases.\n- I created a panel with 16 scenarios to simulate slowness, server errors and declined payments.\n- I ran and debugged the 41 end-to-end tests, on desktop and mobile.\n- I measured performance with Lighthouse and shipped the project.\nResult: live demo, with 41 end-to-end tests." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["React", "TypeScript", "TanStack Query", "Socket.IO", "MSW", "Tailwind"],
    github: "https://github.com/joaobatis1a/nyxa",
    demo: "https://nyxa-nft-marketplace.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/nyxa.svg",
    mx: 395, my: 335,
    color: palette(210, 138, 76, 240, 196, 150, "#d28a4c"),
  },
  {
    id: "capsula",
    name: "Cápsula",
    period: { pt: "Out 2026 – Nov 2026", en: "Oct 2026 – Nov 2026" },
    shortDesc: { pt: "Estúdio criativo com IA para o marketing de farmácia, criado no hackathon da Avanade.", en: "AI creative studio for pharmacy marketing, built at Avanade's hackathon." },
    fullDesc: { pt: "Um estúdio criativo que transforma o briefing de uma campanha em peças para feed, story e banner, para times de marketing de farmácia. Cada peça mostra de onde veio cada ideia.\nAntes de escrever, ela consulta o que já funcionou, o que está em alta e a sazonalidade da saúde. Um checklist baseado na RDC 96/2008 da Anvisa bloqueia o que não pode ir ao ar, e uma pessoa aprova. Foi um projeto de hackathon em equipe de 3 pessoas, com dados de teste e marca fictícia.\nMinha atuação:\n- Atuei como Product Owner e organizei o backlog em duas sprints.\n- Desenvolvi o aplicativo em Next.js, do briefing à galeria e à aprovação.\n- Implementei a geração com Gemini e RAG, a partir das evidências das campanhas.\n- Validei os contratos com Zod, no navegador e no servidor.\nResultado: protótipo entregue no hackathon da Avanade e publicado.", en: "A creative studio that turns a campaign brief into pieces for feed, story and banner, for pharmacy marketing teams. Each piece shows where every idea came from.\nBefore writing, it checks what has worked before, what is trending and health seasonality. A checklist based on Anvisa's RDC 96/2008 blocks what can't go live, and a person approves. It was a hackathon project by a team of 3, with test data and a fictional brand.\nMy part:\n- I worked as Product Owner and organized the backlog in two sprints.\n- I built the app in Next.js, from the brief to the gallery and approval.\n- I implemented generation with Gemini and RAG, based on campaign evidence.\n- I validated the contracts with Zod, in the browser and on the server.\nResult: prototype delivered at the Avanade hackathon and published." },
    role: { pt: "Product Owner & desenvolvedor (time de 3)", en: "Product Owner & developer (team of 3)" },
    stack: ["Next.js", "React", "TypeScript", "Zod", "Gemini"],
    github: "https://github.com/joaobatis1a/capsula",
    demo: "https://capsula-mvp.vercel.app/",
    trailer: null,
    award: null,
    island: "team", logo: "/logos/projects/capsula.svg",
    mx: 560, my: 440,
    color: palette(99, 102, 241, 169, 174, 255, "#4c4fe8"),
  },
  {
    id: "vessa",
    name: "VESSA",
    period: { pt: "Out 2026 – Nov 2026", en: "Oct 2026 – Nov 2026" },
    shortDesc: { pt: "Landing page de moda costurada por um fio animado que acompanha a rolagem do início ao fim.", en: "Fashion landing page stitched together by an animated thread that follows the scroll from start to finish." },
    fullDesc: { pt: "Uma landing page editorial para uma marca de roupas de costura aparente, costurada por um fio animado. O fio nasce no logo, acompanha a rolagem e termina amarrado no rodapé.\nA marca é fictícia e as fotos são ilustrativas. Foi um projeto pessoal, feito sozinho do conceito à publicação. Os pedidos são montados direto numa mensagem de WhatsApp.\nO que construí:\n- Desenhei o fio em SVG, com a geometria calculada em JavaScript puro para a rolagem não travar.\n- Criei as cenas presas à rolagem, a galeria horizontal e o menu com revelação circular.\n- Implementei o produto destaque com pontos na foto e a escolha de tamanho.\n- Fiz o formulário de revenda em 3 etapas.\n- Cuidei do SEO e da medição de cliques no WhatsApp.\nResultado: site publicado e no ar.", en: "An editorial landing page for a clothing brand with visible stitching, sewn together by an animated thread. The thread is born in the logo, follows the scroll and ends tied at the footer.\nThe brand is fictional and the photos are illustrative. It was a personal project, built alone from concept to deploy. Orders are put together straight into a WhatsApp message.\nWhat I built:\n- I drew the thread in SVG, with its geometry computed in plain JavaScript so scrolling doesn't stutter.\n- I created the scroll-pinned scenes, the horizontal gallery and the circular reveal menu.\n- I implemented the featured product with hotspots on the photo and size selection.\n- I made the 3-step reseller form.\n- I handled SEO and the tracking of WhatsApp clicks.\nResult: site published and live." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Framer Motion", "Lenis"],
    github: "https://github.com/joaobatis1a/vessa",
    demo: "https://vessa-atelie.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/vessa.svg",
    mx: 245, my: 440,
    color: palette(232, 195, 175, 250, 228, 215, "#e8c3af"),
  },
  {
    id: "rafa",
    name: "Rafaela Ferreira · Arquitetura",
    period: { pt: "Nov 2026 – Dez 2026", en: "Nov 2026 – Dec 2026" },
    shortDesc: { pt: "Site de uma arquiteta de espaços comerciais, em uma página, com o processo de trabalho em maquete 3D.", en: "One-page site for an architect of commercial spaces, with the work process shown as a 3D model." },
    fullDesc: { pt: "Um site de uma página que apresenta o trabalho de uma arquiteta especializada em espaços comerciais para quem quer contratar. O processo de trabalho aparece como uma maquete 3D que se monta conforme a rolagem.\nFoi desenvolvido a partir do site atual da profissional. É um projeto de portfólio, feito sozinho, e não é o site oficial.\nO que construí:\n- Criei a identidade editorial, em tons de grafite, areia e marfim.\n- Montei a galeria de projetos, com janela de detalhes e navegação por teclado.\n- Desenvolvi a maquete 3D em Three.js, carregada só quando necessária, com uma prancha por etapa no celular.\n- Implementei o contato direto por WhatsApp e e-mail.\n- Cuidei da acessibilidade e gerei as imagens em AVIF e WebP para carregarem mais rápido.\nResultado: site publicado e no ar.", en: "A one-page site that presents the work of an architect specialized in commercial spaces to prospective clients. The work process is shown as a 3D model that assembles as you scroll.\nIt was built from the professional's current site. It is a portfolio project, made alone, and it is not the official site.\nWhat I built:\n- I created the editorial identity, in graphite, sand and ivory tones.\n- I built the project gallery, with a detail window and keyboard navigation.\n- I developed the 3D model in Three.js, loaded only when needed, with one board per step on mobile.\n- I implemented direct contact by WhatsApp and email.\n- I took care of accessibility and generated the images in AVIF and WebP so they load faster.\nResult: site published and live." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["React", "TypeScript", "Vite", "Tailwind", "Framer Motion", "Three.js"],
    github: "https://github.com/joaobatis1a/rafa-portfolio",
    demo: "https://rafa-portfolio-eta.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/rafa.png",
    mx: 620, my: 300,
    color: palette(201, 183, 154, 245, 240, 230, "#c9b79a"),
  },
  {
    id: "alvorada",
    name: "Alvorada Verde",
    period: { pt: "Nov 2026 – Nov 2026", en: "Nov 2026 – Nov 2026" },
    shortDesc: { pt: "Site de incorporadora fictícia, com janela em arco que abre na rolagem e uma página para cada imóvel.", en: "Website for a fictional developer, with an arched window that opens on scroll and a page for each property." },
    fullDesc: { pt: "O site de uma incorporadora imobiliária pensado para vender, a quem procura um imóvel, a sensação de morar antes da ficha técnica. A home abre com uma janela em arco que cresce com a rolagem.\nÉ um redesign de site de incorporadora. A marca, os empreendimentos e os dados são fictícios. Foi um projeto pessoal, feito sozinho, somente com front-end.\nO que construí:\n- Criei a identidade visual, com o arco como forma recorrente.\n- Desenvolvi a vitrine de empreendimentos, com filtro por fase e fotos que avançam sozinhas.\n- Implementei uma página para cada imóvel, com galeria, lazer, planta e contato pelo WhatsApp.\n- Fiz a listagem com filtros de cidade, quartos e nome, sincronizados com o endereço da página.\n- Desenhei o celular à parte, com um menu inferior ao alcance do polegar.\nResultado: site publicado e no ar.", en: "A real estate developer website built to sell home buyers the feeling of living there before the spec sheet. The home page opens with an arched window that grows as you scroll.\nIt is a redesign of a developer's website. The brand, developments and data are fictional. It was a personal project, built alone, front-end only.\nWhat I built:\n- I created the visual identity, with the arch as a recurring shape.\n- I built the showcase of developments, with a filter by phase and photos that advance on their own.\n- I implemented a page for each property, with gallery, leisure areas, floor plan and WhatsApp contact.\n- I made the listing with filters by city, bedrooms and name, synced with the page address.\n- I designed mobile separately, with a bottom menu within thumb reach.\nResult: site published and live." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Motion", "Lenis"],
    github: "https://github.com/joaobatis1a/alvorada-verde",
    demo: "https://alvorada-verde.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/alvorada.png",
    mx: 140, my: 270,
    color: palette(156, 194, 122, 220, 236, 196, "#9cc27a"),
  },
];

/** Quantidade de projetos: a mesma lista da seção Projetos (usada também no texto de Sobre) */
export const PROJECTS_TOTAL = UNLOCKED.length;
