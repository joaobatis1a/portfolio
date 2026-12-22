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
    fullDesc: { pt: "LimpAttack: um RPG em pixel art que ensina higiene para crianças de 6 a 10 anos. A raposa Nala explora a aldeia e enfrenta germes em batalhas por turnos.\nInspirado em Pokémon, o jogo faz a criança escolher o item de higiene certo para vencer cada germe e, no fim, o chefe Rei Mundiça. Foi um projeto acadêmico em equipe de 4 estudantes e foi aplicado com crianças.\nMinha atuação:\n- Criei as mecânicas de batalha e de jogo em Python e Pygame.\n- Projetei o design de produto e a interface, com a tela inicial da Nala e a logo do jogo.\n- Produzi o trailer oficial, com um modo de gravação em 16:9 para capturar as cenas.\n- Desenvolvi a landing page do jogo, em HTML, CSS e JavaScript, que reúne o trailer e leva ao download para Windows.\nResultado: 1º lugar geral na banca avaliadora da UNIFAFIRE e 1º lugar em Maior Impacto Educacional.", en: "LimpAttack: a pixel art RPG that teaches hygiene to kids aged 6 to 10. Nala the fox explores the village and fights germs in turn-based battles.\nInspired by Pokémon, the game has the child pick the right hygiene item to beat each germ and, at the end, the boss Rei Mundiça. It was an academic project by a team of 4 students and was tested with children.\nMy part:\n- I created the battle and game mechanics in Python and Pygame.\n- I designed the product and the interface, including Nala's title screen and the game logo.\n- I produced the official trailer, with a 16:9 recording mode to capture the scenes.\n- I built the game's landing page, in HTML, CSS and JavaScript, which gathers the trailer and leads to the Windows download.\nResult: 1st place overall at the UNIFAFIRE evaluation panel and 1st place in Greatest Educational Impact." },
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
    period: { pt: "Jul 2026 – Dez 2026", en: "Jul 2026 – Dec 2026" },
    shortDesc: { pt: "Plataforma de doações que liga doadores, beneficiários e ONGs, com mapa, estoque e código de retirada.", en: "Donation platform that connects donors, beneficiaries and NGOs, with a map, stock and pickup codes." },
    fullDesc: { pt: "Benevo: uma plataforma de doações que leva roupas, calçados e brinquedos de quem doa a quem precisa, com uma área para cada papel: doador, beneficiário e equipe da ONG.\nQuem doa registra o item, a ONG confere o estoque e quem precisa reserva e retira com um código. Foi um projeto acadêmico em equipe. O site roda no navegador com dados de exemplo, e a API em Java, Spring Boot e MongoDB da equipe ainda não está ligada a ele.\nMinha atuação:\n- Liderei o front-end e atuei como Scrum Master em todos os sprints, definindo a arquitetura de componentes e os padrões visuais das telas.\n- Refiz a interface inteira e a tornei o site principal, com barra de abas no celular e menu lateral na área da ONG.\n- Criei as 19 telas das três áreas, com o catálogo de 27 fotos reais de itens.\n- Implementei o mapa vetorial com as 7 ONGs de exemplo da Região Metropolitana do Recife, em MapLibre.\n- Redesenhei a logo, o favicon e a identidade visual, em azul, areia e amarelo.\nResultado: 2º lugar geral na UNIFAFIRE e 1º lugar em Alinhamento com a ODS.", en: "Benevo: a donation platform that takes clothes, shoes and toys from whoever donates to whoever needs them, with one area for each role: donor, beneficiary and NGO staff.\nDonors register the item, the NGO checks the stock, and whoever needs it reserves and picks it up with a code. It was an academic team project. The site runs in the browser with sample data, and the team's API in Java, Spring Boot and MongoDB is not connected to it yet.\nMy part:\n- I led the front-end and worked as Scrum Master in every sprint, defining the component architecture and the visual patterns of the screens.\n- I rebuilt the whole interface and made it the main site, with a tab bar on mobile and a side menu in the NGO area.\n- I created the 19 screens of the three areas, with a catalog of 27 real item photos.\n- I implemented the vector map with the 7 example NGOs of the Recife metropolitan region, using MapLibre.\n- I redesigned the logo, the favicon and the visual identity, in blue, sand and yellow.\nResult: 2nd place overall at UNIFAFIRE and 1st place in SDG Alignment." },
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
    fullDesc: { pt: "PONTE: uma plataforma que transforma o que jovens de Pernambuco já sabem fazer em habilidades reconhecidas por empresas. O Manguelito, um caranguejo assistente, conversa com o jovem e mostra o que já é habilidade.\nEmpresas do bairro publicam desafios curtos, o jovem entrega e ganha experiência no Ponte Pass, e um gestor acompanha o território. Foi um projeto acadêmico em equipe de 5 pessoas. O site roda com dados de exemplo e ainda não está ligado à API da equipe.\nMinha atuação:\n- Liderei o front-end e atuei como Scrum Master nas sprints.\n- Refiz a interface inteira como uma SPA, com 19 telas para as três contas: jovem, empresa e gestor.\n- Criei a identidade visual e a logo do Manguelito em SVG, com pernas e pinças que se movem.\n- Projetei as animações, como a transição de cada conta e o mapa de bairros do gestor.\nResultado: 1º lugar como melhor proposta na banca avaliadora da UNIFAFIRE.", en: "PONTE: a platform that turns what young people in Pernambuco already know how to do into skills companies recognize. Manguelito, a crab assistant, chats with them and shows what already counts as a skill.\nLocal companies post short challenges, the young person delivers and earns experience on the Ponte Pass, and a manager follows the territory. It was an academic team project with 5 people. The site runs on sample data and is not yet connected to the team's API.\nMy role:\n- I led the front end and worked as Scrum Master across the sprints.\n- I rebuilt the whole interface as an SPA, with 19 screens for the three accounts: youth, company and manager.\n- I created the visual identity and the Manguelito logo in SVG, with legs and claws that move.\n- I designed the animations, such as each account's transition and the manager's neighborhood map.\nResult: 1st place for best proposal with the UNIFAFIRE evaluation panel." },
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
    shortDesc: { pt: "Sistema que reúne documentos, procedimentos e avisos da equipe num lugar só, para empresas que perdem conhecimento na troca de turno.", en: "A system that brings a team's documents, procedures and announcements into one place, for companies that lose knowledge at shift change." },
    fullDesc: { pt: "Praxis: um sistema de gestão do conhecimento que reúne documentos, procedimentos com checklist e avisos de passagem de turno num só lugar, para empresas que perdem conhecimento quando alguém sai. Cada cargo vê só os módulos liberados para ele.\n\nNasceu de um problema que vi no meu trabalho no Grupo ACLF: documentos e procedimentos espalhados e sem padrão, o que atrasava a integração de quem chegava. Foi um projeto pessoal, feito sozinho do banco à tela.\n\nMinha atuação:\n- Projetei a solução e modelei o banco no Postgres, com Row Level Security para isolar cada empresa.\n- Desenvolvi o front-end em React e TypeScript, com design system próprio e tema claro e escuro.\n- Implementei 6 módulos liberados por cargo: biblioteca, procedimentos, avisos, gestão de usuários, cargos e permissões, e configurações.\n- Criei a entrada de novos membros por código de convite, que expira em 5 minutos, e a central de notificações.\n- Publiquei o sistema, uso na minha rotina e apresentei a proposta ao setor.\n\nLimite: o site roda com dados de demonstração de uma empresa fictícia, sem banco de dados ligado.\n\nResultado: sistema no ar e em uso na minha rotina, com contas de demonstração para cada cargo.", en: "Praxis: a knowledge management system that brings documents, procedures with checklists and shift handover notices into one place, for companies that lose knowledge when someone leaves. Each role only sees the modules enabled for it.\n\nIt came from a problem I saw at my job at Grupo ACLF: documents and procedures scattered with no standard, which slowed down the onboarding of new people. It was a personal project, built alone from the database to the interface.\n\nMy role:\n- I designed the solution and modeled the Postgres database, with Row Level Security to isolate each company.\n- I built the front end in React and TypeScript, with its own design system and light and dark themes.\n- I implemented 6 modules enabled per role: library, procedures, notices, user management, roles and permissions, and settings.\n- I built the invitation of new members by code, which expires in 5 minutes, and the notification center.\n- I shipped the system, use it in my daily routine and presented the proposal to my department.\n\nLimit: the site runs on demo data from a fictional company, with no database connected.\n\nResult: system live and in daily use, with demo accounts for each role." },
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
    shortDesc: { pt: "Agendamento pra barbearias: o cliente marca sozinho pelo link e o dono vê agenda, equipe e faturamento num painel.", en: "Booking for barbershops: clients book on their own through a link and the owner tracks schedule, team and revenue in one dashboard." },
    fullDesc: { pt: "Cada barbearia ganha um link próprio pra botar na bio. O cliente escolhe serviço, barbeiro e horário sozinho, e o dono acompanha agenda, equipe e faturamento num painel só. Fiz sozinho, do banco ao deploy, em Next.js e Supabase: cada barbearia fica isolada no Postgres com Row Level Security, a agenda atualiza em tempo real, o app instala como PWA e os e-mails de confirmação e lembrete saem automáticos pela Resend.", en: "Each barbershop gets its own link to put in its bio. Clients pick the service, barber and time on their own, and the owner tracks schedule, team and revenue in a single dashboard. I built it alone, from database to deploy, with Next.js and Supabase: each shop is isolated in Postgres with Row Level Security, the schedule updates in real time, the app installs as a PWA and confirmation and reminder emails go out automatically through Resend." },
    role: { pt: "Desenvolvedor Full-stack (solo)", en: "Full-stack Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "Supabase", "Resend"],
    github: "https://github.com/joaobatis1a/kairos",
    demo: "https://kairos-demo-rouge.vercel.app/",
    trailer: null,
    award: null,
    island: "solo", logo: "/logos/projects/kairos.svg",
    mx: 250, my: 215,
    color: {
      base: "rgba(244,63,94,0.95)",
      glow: "rgba(244,63,94,0.6)",
      bg: "rgba(244,63,94,0.12)",
      border: "rgba(251,113,133,0.4)",
      text: "rgba(253,164,175,0.95)",
      ping: "rgba(244,63,94,0.3)",
      hex: "#f43f5e",
      solid: "rgba(244,63,94,0.08)",
    },
  },
  {
    id: "nina",
    name: "Nina Brinquedos",
    period: { pt: "Set 2026 – Out 2026", en: "Sep 2026 – Oct 2026" },
    shortDesc: { pt: "Loja virtual de brinquedos com busca, filtros, carrinho, favoritos e checkout em etapas.", en: "Toy store with search, filters, cart, favorites and a step-by-step checkout." },
    fullDesc: { pt: "MVP de e-commerce para uma marca fictícia, feito do zero com foco em UX/UI: home com destaques, busca com sugestões, filtros por marca, preço e faixa etária, página de produto com galeria e avaliações, carrinho, favoritos, conta e checkout simulado em etapas, com formulários validados por React Hook Form e Zod. Projeto só de front-end, com dados simulados.", en: "E-commerce MVP for a fictional brand, built from scratch with a focus on UX/UI: home with highlights, search with suggestions, filters by brand, price and age range, product page with gallery and reviews, cart, favorites, account and a simulated step-by-step checkout, with forms validated by React Hook Form and Zod. Front-end only, with mock data." },
    role: { pt: "Desenvolvedor Front-end (solo)", en: "Front-end Developer (solo)" },
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "React Hook Form", "Zod"],
    github: "https://github.com/joaobatis1a/ninabrinquedos",
    demo: "https://ninabrinquedos.vercel.app/",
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
    shortDesc: { pt: "Site oficial de um clube de Pro Clubs no EA FC 26, com elenco, esquema tático interativo, jogos e um painel para atualizar tudo sem mexer no código.", en: "Official website of a Pro Clubs team in EA FC 26, with squad, interactive tactical board, matches and an admin panel to update everything without touching code." },
    fullDesc: { pt: "Site oficial do Driblou Caiu, clube de Pro Clubs no EA FC 26, com identidade visual de futebol de várzea: muro caiado com estêncil, placar de chapa, álbum de figurinhas, lambe-lambe e súmula datilografada. Tem elenco, esquema tático com os 11 slots no campo, próximo jogo com contagem regressiva, súmula de resultados e estatísticas por clube, jogadores, líderes, evolução e confrontos. No rodapé, um muro em que o visitante picha com spray. O painel admin, protegido por senha, registra partidas, monta a escalação arrastando os jogadores e gerencia o elenco; artilharia e aproveitamento são calculados a partir das partidas. Os dados ficam num Redis (Upstash).", en: "Official website of Driblou Caiu, a Pro Clubs team in EA FC 26, with a grassroots-football visual identity: whitewashed wall with stencil lettering, tin scoreboard, sticker album, wheat-paste posters and a typewritten match sheet. It has the squad, a tactical board with the 11 slots on the pitch, next match with countdown, match sheet and stats by club, players, leaders, evolution and head-to-head. At the footer, a wall where visitors spray-paint. The password-protected admin panel logs matches, builds the lineup by dragging players and manages the squad; top scorers and win rate are computed from the matches. Data lives in a Redis (Upstash)." },
    role: { pt: "Papel a confirmar", en: "Role to be confirmed" },
    stack: ["TanStack Start", "React", "TypeScript", "Tailwind", "Framer Motion", "Lenis", "Upstash Redis"],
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
    fullDesc: { pt: "Confluência: uma plataforma cívica que liga quem mora no Recife ao órgão público que pode resolver o problema, do relato no mapa à obra entregue. O morador relata no mapa 3D, a vizinhança apoia e o órgão responde em público, transforma o relato em projeto e abre uma consulta com voto secreto e comprovante verificável.\n\nFoi um projeto acadêmico em equipe de 3 pessoas, no 4º período. O cadastro está fechado no MVP: quem visita entra com contas de demonstração.\n\nMinha atuação:\n- Liderei o time, organizei as entregas semanais e revisei os pull requests.\n- Criei a base do projeto e o Feed, com o mapa 3D do Recife e as colunas de repercussão.\n- Projetei a interface do sistema: landing, entrar, perfil, notificações e a área do órgão.\n- Otimizei os mapas para celulares simples e transformei o site em um app instalável que abre sem internet.\n- Escrevi os 53 testes de ponta a ponta, com checagem de acessibilidade e de segurança.\n\nResultado: 1º lugar em Adequação da Solução ao Problema na UNIFAFIRE.", en: "Confluência: a civic platform that connects people who live in Recife to the public agency that can solve the problem, from the report on the map to the finished work. Residents report on the 3D map, neighbors back the report, and the agency answers in public, turns the report into a project and opens a consultation with a secret ballot and a verifiable receipt.\n\nIt was an academic team project of 3 people, in the 4th semester. Sign-up is closed in the MVP: visitors log in with demo accounts.\n\nMy role:\n- I led the team, organized the weekly deliveries and reviewed the pull requests.\n- I created the project foundation and the Feed, with the 3D map of Recife and the impact columns.\n- I designed the system interface: landing, login, profile, notifications and the agency area.\n- I optimized the maps for low-end phones and turned the site into an installable app that opens offline.\n- I wrote the 53 end-to-end tests, with accessibility and security checks.\n\nResult: 1st place in Solution Fit to the Problem at UNIFAFIRE." },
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
    shortDesc: { pt: "Marketplace de NFTs com preço e estoque em tempo real e uma compra que não quebra com rede lenta ou clique repetido.", en: "NFT marketplace with real-time price and stock and a checkout that doesn't break on a slow network or repeated clicks." },
    fullDesc: { pt: "Marketplace de arte digital com catálogo, favoritos, carrinho, checkout e conta. Preço e estoque mudam em tempo real pelo Socket.IO, e o pedido é idempotente: clique repetido ou resposta perdida nunca criam duas compras. A API e o tempo real são simulados com MSW, com 16 cenários de falha num painel dentro do app. Defini os requisitos e a arquitetura (cache com TanStack Query e reconciliação do tempo real) e rodei e depurei os 41 testes E2E e a auditoria Lighthouse. Projeto pessoal, com marca fictícia.", en: "Digital art marketplace with catalog, favorites, cart, checkout and account. Price and stock change in real time via Socket.IO, and orders are idempotent: a repeated click or a lost response never creates two purchases. The API and real-time layer are mocked with MSW, with 16 failure scenarios in an in-app panel. I defined the requirements and architecture (caching with TanStack Query and real-time reconciliation) and ran and debugged the 41 E2E tests and the Lighthouse audit. Personal project with a fictional brand." },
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
    shortDesc: { pt: "Estúdio criativo com IA para marketing de farmácia, criado no Hacka Business da Avanade.", en: "AI creative studio for pharmacy marketing, built at Avanade's Hacka Business." },
    fullDesc: { pt: "Transforma o briefing de uma campanha em peças para feed, story e banner. Antes de escrever, consulta o que já funcionou, o que está em alta e a sazonalidade da saúde. Cada peça mostra de onde veio cada ideia e passa por um checklist baseado na RDC 96/2008 da Anvisa, que bloqueia o que não pode ir ao ar e explica o motivo; nada é publicado sem aprovação humana. Fui Product Owner e principal desenvolvedor num time de três, com geração via Gemini e RAG e contratos validados com Zod no navegador e no servidor.", en: "It turns a campaign brief into pieces for feed, story and banner. Before writing, it checks what has worked before, what's trending and health seasonality. Each piece shows where every idea came from and goes through a checklist based on Anvisa's RDC 96/2008, which blocks what can't go live and explains why; nothing is published without human approval. I was Product Owner and lead developer on a team of three, with generation via Gemini and RAG and contracts validated with Zod on the client and the server." },
    role: { pt: "Product Owner & dev principal (time de 3)", en: "Product Owner & lead dev (team of 3)" },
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
    fullDesc: { pt: "Landing page editorial para uma marca de roupas fictícia: um fio animado nasce no logo, acompanha a rolagem com curvas e nós e termina amarrado no rodapé. Tem cenas presas ao scroll, galeria horizontal, menu com revelação circular e pedido montado direto no WhatsApp. Fiz sozinho, do conceito ao deploy, com a geometria do fio calculada em JavaScript puro para a rolagem não travar, além de SEO e analytics.", en: "Editorial landing page for a fictional clothing brand: an animated thread is born in the logo, follows the scroll with curves and knots and ends tied at the footer. It has scroll-pinned scenes, a horizontal gallery, a menu with a circular reveal and orders put together straight into WhatsApp. I built it alone, from concept to deploy, with the thread geometry computed in plain JavaScript so scrolling doesn't stutter, plus SEO and analytics." },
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
    shortDesc: { pt: "Site institucional de uma arquiteta de espaços comerciais, em uma página, com processo em maquete 3D.", en: "Institutional site for an architect of commercial spaces, on one page, with a process section in 3D." },
    fullDesc: { pt: "Site institucional em uma página para uma arquiteta especializada em espaços comerciais, com projetos em galeria, serviços em lista, o processo de trabalho com uma maquete 3D que se monta conforme a rolagem (no celular, uma prancha por etapa) e contato direto por WhatsApp e e-mail. Desenvolvido a partir do site atual da profissional.", en: "One-page institutional site for an architect specialized in commercial spaces, with a project gallery, a service list, the work process with a 3D model that assembles as you scroll (on mobile, one board per step) and direct contact by WhatsApp and email. Built from the professional's current site." },
    role: { pt: "Desenvolvedor front-end (solo)", en: "Front-end developer (solo)" },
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
    period: { pt: "Nov 2026", en: "Nov 2026" },
    shortDesc: { pt: "Site de uma incorporadora imobiliária fictícia, com janela em arco que abre no scroll, vitrine de empreendimentos e página própria para cada imóvel.", en: "Website for a fictional real estate developer, with an arched window that opens on scroll, a showcase of developments and a dedicated page for each property." },
    fullDesc: { pt: "Redesign de um site de incorporadora, pensado para vender a sensação de morar antes da ficha técnica. A home abre com uma janela em arco que cresce com o scroll e segue para uma vitrine de empreendimentos, com um palco de fotos que avança sozinho e filtro por fase (lançamento, em obra, pronto). Cada imóvel tem página própria, com reel dos renders, ficha técnica, lazer, galeria com ampliação, planta e contato direto pelo WhatsApp; a listagem filtra por cidade, quartos e nome, sincronizada com a URL. No celular, a navegação vira um dock inferior ao alcance do polegar. Marca, empreendimentos e dados são fictícios, e o projeto é somente front-end, com o conteúdo em arquivos de dados.", en: "Redesign of a real estate developer's website, built to sell the feeling of living there before the spec sheet. The home page opens with an arched window that grows as you scroll and moves on to a showcase of developments, with a photo stage that advances on its own and a filter by phase (launch, under construction, ready). Each property has its own page, with a reel of renders, spec sheet, leisure areas, a gallery with zoom, floor plan and direct contact by WhatsApp; the listing filters by city, bedrooms and name, synced with the URL. On mobile, navigation becomes a bottom dock within thumb reach. Brand, developments and data are fictional, and the project is front-end only, with content in data files." },
    role: { pt: "Desenvolvedor front-end (solo)", en: "Front-end developer (solo)" },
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
