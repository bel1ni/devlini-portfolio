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
    frase: "Desenvolvedora full-stack na Chateau Labs!",
    apresentacao:
      "Eu construo ideias e torno realidade. Criei o Belgado, um app de gestão de rebanho que foi do primeiro esquema de banco até a Google Play e o BELAGRO, um portal de notícias do agronegócio com curadoria e resumos por inteligência artificial. Aprendo entregando: cada projeto meu está no ar, sendo usado.",
    vaga: {
      mostrar: false,
      titulo: "Dev Chateau Labs",
      funcoes: ["Desenvolvedora Full-Stack", "Mobile", "Games", "Saas"],
      nota: "Remoto · disponível para começar",
    },
    historia: [
      "Comecei programando pela vontade de resolver problemas reais. O Belgado nasceu dessa raiz: transformar o caderno de anotações em um app simples de gestão de rebanho. Eu cuidei de tudo — modelagem de dados, back-end, interface, o app mobile e a publicação na loja.",
      "Gosto de dominar a stack inteira porque isso me deixa autônoma: consigo pegar uma ideia vaga e levá-la até um produto funcionando, decidindo arquitetura, design e trade-offs no caminho. Tenho um gosto especial por aplicar inteligência artificial de um jeito útil. No BELAGRO, uso IA para resumir e filtrar notícias do agro que podem fazer a diferença para o produtor.",
      "Estou sempre construindo e aprendendo algo novo — este site é parte disso.",
    ],
    habilidades: [
      { nome: "Front-end", itens: ["React", "Next.js", "TypeScript", "Tailwind CSS"], texto: "Interfaces rápidas, acessíveis e caprichadas nos detalhes." },
      { nome: "Mobile", itens: ["Capacitor", "PWA"], texto: "Do protótipo à publicação na Google Play." },
      { nome: "Back-end & dados", itens: ["Node.js", "Python", "PostgreSQL"], texto: "APIs, modelagem de dados e autenticação de ponta a ponta." },
      { nome: "IA aplicada", itens: ["Integração de LLMs", "Automação de conteúdo"], texto: "Uso de modelos de linguagem para resolver problemas reais, com custo sob controle." },
      { nome: "Games", itens: ["Luau", "Roblox Studio"], texto: "Crio experiências do Roblox por hobby e diversão." },
    ],
    construi: [
      { nome: "Belgado", etiqueta: "Fundadora & dev única", texto: "SaaS de gestão de rebanho para produtores rurais, construído do zero e publicado na Google Play. Animais, pesagens e manejo no celular.", url: "https://controledegado.app" },
      { nome: "BELAGRO", etiqueta: "Produto próprio", texto: "Portal de notícias do agronegócio que agrega dezenas de fontes e usa IA para resumir e priorizar o que importa para o produtor.", url: "/agro" },
    ],
    aprendendo: [
      { nome: "studio.dev — desenvolvimento de jogos no Roblox Studio", texto: "Curso de criação de jogos com Roblox Studio (linguagem Luau). Explorando lógica de jogo, física e experiência do jogador." },
    ],
  },
  en: {
    frase: "Full-stack developer",
    apresentacao:
      "I turn ideas into reality. I built Belgado, a livestock-management app that went from the first database schema to the Google Play Store, and BELAGRO, an agribusiness news portal with AI-powered curation and summaries. I learn by shipping: every project of mine is live and in use.",
    vaga: {
      mostrar: false,
      titulo: "Open to new opportunities",
      funcoes: ["Full-Stack Developer", "Mobile", "Games", "SaaS"],
      nota: "Remote · available to start",
    },
    historia: [
      "I started programming out of a desire to solve real problems. Belgado was born from that: turning the paper notebook into a simple livestock-management app. I handled everything — data modeling, back-end, interface, the mobile app and publishing to the store.",
      "I like owning the whole stack because it makes me autonomous: I can take a vague idea and carry it to a working product, deciding architecture, design and trade-offs along the way. I have a special taste for applying AI in useful ways. On BELAGRO, I use AI to summarize and filter agribusiness news that can make a difference for the producer.",
      "I'm always building and learning something new — this site is part of that.",
    ],
    habilidades: [
      { nome: "Front-end", itens: ["React", "Next.js", "TypeScript", "Tailwind CSS"], texto: "Fast, accessible interfaces with attention to detail." },
      { nome: "Mobile", itens: ["Capacitor", "PWA"], texto: "From prototype to publishing on Google Play." },
      { nome: "Back-end & data", itens: ["Node.js", "Python", "PostgreSQL"], texto: "APIs, data modeling and end-to-end authentication." },
      { nome: "Applied AI", itens: ["Integração de LLMs", "Automação de conteúdo"], texto: "Using language models to solve real problems, with cost under control." },
      { nome: "Games", itens: ["Luau", "Roblox Studio"], texto: "I create Roblox experiences as a hobby, for fun." },
    ],
    construi: [
      { nome: "Belgado", etiqueta: "Founder & solo dev", texto: "Livestock-management SaaS for farmers, built from scratch and published on Google Play. Animals, weighing and handling on your phone.", url: "https://controledegado.app" },
      { nome: "BELAGRO", etiqueta: "Own product", texto: "An agribusiness news portal that aggregates dozens of sources and uses AI to summarize and prioritize what matters to the producer.", url: "/agro" },
    ],
    aprendendo: [
      { nome: "studio.dev — game development in Roblox Studio", texto: "A course on building games with Roblox Studio (Luau). Exploring game logic, physics and player experience." },
    ],
  },
};
