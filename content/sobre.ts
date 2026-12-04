import type { Locale } from "@/i18n/routing";

// Textos da página Sobre. O que for salvo no painel (/painel/sobre) vale no lugar destes.

export type Sobre = {
  frase: string;
  apresentacao: string;
  vaga: { mostrar: boolean; titulo: string; funcoes: string[]; nota: string };
  historia: string[];
  habilidades: { nome: string; itens: string[]; texto: string }[];
  construi: { nome: string; etiqueta: string; texto: string; url: string }[];
  aprendendo: { nome: string; texto: string }[];
};

export const sobre: Record<Locale, Sobre> = {
  pt: {
    frase: "Desenvolvedora full stack na Chateau Labs",
    apresentacao:
      "Construo sistemas do banco de dados à tela e IAs que atendem clientes no WhatsApp. Também criei produtos próprios que estão no ar, como o Belgado, meu app de gestão de rebanho no Google Play.",
    vaga: {
      mostrar: false,
      titulo: "Dev Chateau Labs",
      funcoes: ["Desenvolvedora Full-Stack", "Mobile", "Games", "Saas"],
      nota: "Remoto · disponível para começar",
    },
    historia: [
      "Comecei a programar pela vontade de resolver problemas reais. O Belgado nasceu dessa raiz: transformar o caderno de anotações do produtor em um app simples de gestão de rebanho. Cuidei de tudo: modelagem de dados, servidor, interface, app para celular e publicação na loja.",
      "Na Chateau Labs, uma agência de automação e IA, trabalho em sistemas que empresas usam no dia a dia. Construí as IAs que hoje atendem os clientes de uma imobiliária e de uma empresa de energia solar e faço a auditoria de segurança semanal de 10 sistemas.",
      "Gosto de conhecer todas as etapas porque isso me dá autonomia: consigo pegar uma ideia ainda vaga e levá-la até um produto funcionando, decidindo a estrutura e o design no caminho. Programo com a ajuda de IA e confiro o resultado com testes automáticos.",
      "Estou sempre construindo e aprendendo algo novo. Este site é parte disso.",
    ],
    habilidades: [
      { nome: "IA aplicada", itens: ["Agentes de IA", "LLMs", "OpenAI API", "MCP"], texto: "IAs que atendem clientes com limites claros, respostas conferidas e custo medido." },
      { nome: "Back-end e dados", itens: ["Node.js", "PostgreSQL", "Drizzle", "APIs REST"], texto: "Modelagem de dados, integrações, filas e regras de acesso dentro do próprio banco." },
      { nome: "Front-end", itens: ["React", "Next.js", "TypeScript", "Tailwind CSS"], texto: "Interfaces rápidas, acessíveis e caprichadas nos detalhes." },
      { nome: "Qualidade e segurança", itens: ["Vitest", "Playwright", "GitHub Actions"], texto: "Testes automáticos, auditoria toda semana e correção do que ela encontra." },
      { nome: "Mobile", itens: ["Capacitor", "PWA"], texto: "Do protótipo à publicação no Google Play." },
      { nome: "Games", itens: ["Luau", "Roblox Studio"], texto: "Crio experiências do Roblox por hobby e diversão." },
    ],
    construi: [
      { nome: "Belgado", etiqueta: "Fundadora e única desenvolvedora", texto: "App de gestão de rebanho para produtores rurais, criado do zero e publicado no Google Play. Animais, vacinas, pesagens e pastos no celular.", url: "https://controledegado.app" },
      { nome: "BELAGRO", etiqueta: "Produto próprio", texto: "Portal que reúne notícias do agronegócio de 39 fontes e usa IA para resumir e destacar o que importa para o produtor.", url: "/agro" },
      { nome: "ESCUTA 14", etiqueta: "Trabalho de turma, com o site feito por mim", texto: "Ouvidoria anônima do meu colégio, com protocolo, painel da direção e mural público.", url: "https://escuta14.vercel.app" },
      { nome: "Northwest Paraná", etiqueta: "Produto próprio", texto: "Guia de turismo com 70 cidades e 242 lugares.", url: "https://northwest-parana.vercel.app" },
    ],
    aprendendo: [
      { nome: "Fundamentos de computação", texto: "Algoritmos, Python, redes e cibersegurança." },
      { nome: "Jogos no Roblox Studio", texto: "Curso da studio.dev com a linguagem Luau: lógica de jogo, física e experiência do jogador." },
    ],
  },
  en: {
    frase: "Full stack developer at Chateau Labs",
    apresentacao:
      "I build systems from the database to the screen and AI agents that serve customers on WhatsApp. I also created products of my own that are live, like Belgado, my livestock management app on Google Play.",
    vaga: {
      mostrar: false,
      titulo: "Open to new opportunities",
      funcoes: ["Full-Stack Developer", "Mobile", "Games", "SaaS"],
      nota: "Remote · available to start",
    },
    historia: [
      "I started programming out of a desire to solve real problems. Belgado was born from that: turning the farmer's paper notebook into a simple livestock management app. I handled everything: data modeling, server, interface, mobile app and publishing to the store.",
      "At Chateau Labs, an automation and AI agency, I work on systems that companies use in their daily routine. I built the AI agents that now serve customers of a real estate agency and a solar energy company, and I run the weekly security audit of 10 systems.",
      "I like knowing every stage because it makes me autonomous: I can take a vague idea and carry it to a working product, deciding architecture and design along the way. I code with the help of AI and check the result with automated tests.",
      "I'm always building and learning something new. This site is part of that.",
    ],
    habilidades: [
      { nome: "Applied AI", itens: ["AI agents", "LLMs", "OpenAI API", "MCP"], texto: "AI that serves customers with clear limits, checked replies and measured cost." },
      { nome: "Back end and data", itens: ["Node.js", "PostgreSQL", "Drizzle", "REST APIs"], texto: "Data modeling, integrations, job queues and access rules inside the database itself." },
      { nome: "Front end", itens: ["React", "Next.js", "TypeScript", "Tailwind CSS"], texto: "Fast, accessible interfaces with attention to detail." },
      { nome: "Quality and security", itens: ["Vitest", "Playwright", "GitHub Actions"], texto: "Automated tests, an audit every week and fixes for what it finds." },
      { nome: "Mobile", itens: ["Capacitor", "PWA"], texto: "From prototype to publishing on Google Play." },
      { nome: "Games", itens: ["Luau", "Roblox Studio"], texto: "I create Roblox experiences as a hobby, for fun." },
    ],
    construi: [
      { nome: "Belgado", etiqueta: "Founder and only developer", texto: "Livestock management app for farmers, created from scratch and published on Google Play. Animals, vaccines, weighing and pastures on the phone.", url: "https://controledegado.app" },
      { nome: "BELAGRO", etiqueta: "Own product", texto: "A portal that gathers Brazilian agribusiness news from 39 sources and uses AI to summarize and highlight what matters to farmers.", url: "/agro" },
      { nome: "ESCUTA 14", etiqueta: "Class project, with the site built by me", texto: "Anonymous ombudsman site for my school, with tracking codes, a dashboard for the principal and a public board.", url: "https://escuta14.vercel.app" },
      { nome: "Northwest Paraná", etiqueta: "Own product", texto: "Tourism guide with 70 cities and 242 places.", url: "https://northwest-parana.vercel.app" },
    ],
    aprendendo: [
      { nome: "Computing fundamentals", texto: "Algorithms, Python, networking and cybersecurity." },
      { nome: "Games in Roblox Studio", texto: "A studio.dev course using the Luau language: game logic, physics and player experience." },
    ],
  },
};
