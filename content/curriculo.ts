import type { Locale } from "@/i18n/routing";

// Textos do currículo: a página /curriculo e os PDFs saem daqui.
// O que for salvo no painel (/painel/curriculo) vale no lugar destes textos.

type Item = { nome: string; texto: string; tec: string };

export type Curriculo = {
  cargo: string;
  local: string;
  resumo: string;
  titulos: {
    experiencia: string;
    projetos: string;
    competencias: string;
    formacao: string;
  };
  emprego: { cargo: string; empresa: string; periodo: string; sobre: string };
  trabalhos: Item[];
  projetos: (Item & { url: string })[];
  competencias: { grupo: string; itens: string }[];
  formacao: string[];
};

export const contato = {
  nome: "Mariane Ramalho Belini",
  email: "mariane.r.belini@gmail.com",
  links: [
    { texto: "linkedin.com/in/marianebelini", url: "https://www.linkedin.com/in/marianebelini/" },
    { texto: "github.com/bel1ni", url: "https://github.com/bel1ni" },
    { texto: "devlini.com", url: "https://devlini.com" },
  ],
};

/** Endereço do PDF em cada idioma. */
export const PDF: Record<Locale, string> = {
  pt: "/curriculo-mariane-belini.pdf",
  en: "/mariane-belini-resume.pdf",
};

const PLAY =
  "https://play.google.com/store/apps/details?id=br.com.controlegado.app";

export const curriculo: Record<Locale, Curriculo> = {
  pt: {
    cargo: "Desenvolvedora Full Stack | IA aplicada e automação",
    local: "Brasil, trabalho remoto",
    resumo:
      "Desenvolvedora full stack com foco em IA aplicada e automação. Construí as IAs de WhatsApp que hoje atendem clientes de uma imobiliária e de uma empresa de energia solar. Trabalho do banco de dados à publicação com TypeScript, React, Next.js, Node.js e PostgreSQL. Em 2026, entreguei 698 pull requests.",
    titulos: {
      experiencia: "Experiência profissional",
      projetos: "Projetos próprios",
      competencias: "Competências técnicas",
      formacao: "Formação",
    },
    emprego: {
      cargo: "Desenvolvedora Full Stack",
      empresa: "Chateau Labs",
      periodo: "abril de 2026 – atual",
      sobre: "Agência de automação e IA. Principais entregas:",
    },
    trabalhos: [
      {
        nome: "Energia solar",
        texto:
          "Criei o banco de dados, o servidor, a integração com o WhatsApp e a IA do CRM. A IA entrou no ar 24 dias depois do primeiro código e responde em cerca de 18 segundos.",
        tec: "Next.js, PostgreSQL, Drizzle, pg-boss, Docker",
      },
      {
        nome: "Imobiliária",
        texto:
          "Criei a IA que faz o primeiro atendimento no WhatsApp e entrega ao corretor um resumo do cliente. Um revisor automático confere cada resposta, e 104 conversas de teste foram julgadas por outro modelo.",
        tec: "JavaScript, Node.js, OpenAI API, Docker",
      },
      {
        nome: "Segurança e qualidade",
        texto:
          "Faço a auditoria de segurança semanal de 10 sistemas e entreguei 123 pull requests de segurança em 2026. Quatro dos sistemas em que trabalho somam mais de 4.700 testes automáticos.",
        tec: "Vitest, Playwright, GitHub Actions",
      },
      {
        nome: "Painel interno da agência",
        texto:
          "Desenvolvi os alertas de falha pelo WhatsApp, a medição do custo de IA por projeto e um servidor MCP que deixa o Claude criar e concluir tarefas.",
        tec: "Next.js, React, PostgreSQL",
      },
      {
        nome: "Rede de lanchonetes",
        texto:
          "Criei as cinco camadas de proteção da IA de pedidos, o fechamento de caixa às cegas e os relatórios por marca.",
        tec: "JavaScript, Node.js, PostgreSQL, Docker",
      },
      {
        nome: "Revenda de veículos",
        texto:
          "Desenvolvi o CRM da loja: funil, conversas de WhatsApp, agenda de test-drive, distribuição de contatos e financeiro com o lucro de cada carro.",
        tec: "Next.js, PostgreSQL, Drizzle, MinIO",
      },
      {
        nome: "Outros sistemas",
        texto:
          "Evoluí sistemas já em uso de uma clínica, uma loja de moda e uma rede de lojas de eletrônicos: documentos, estoque, pagamentos e proteção dos arquivos dos clientes.",
        tec: "React, Next.js, TypeScript",
      },
    ],
    projetos: [
      {
        nome: "Belgado",
        texto:
          "App de controle de gado que criei da ideia à loja. No Google Play desde agosto de 2026, com mais de 100 downloads e assinatura dentro do app.",
        tec: "React, TypeScript, PostgreSQL, Capacitor",
        url: PLAY,
      },
      {
        nome: "BELAGRO",
        texto: "Portal que reúne notícias do agronegócio de 39 fontes e as resume com IA.",
        tec: "Next.js, TypeScript, PostgreSQL",
        url: "https://devlini.com/agro",
      },
      {
        nome: "ESCUTA 14",
        texto:
          "Ouvidoria anônima do meu colégio, com protocolo, painel da direção e mural público.",
        tec: "Next.js, TypeScript, PostgreSQL",
        url: "https://escuta14.vercel.app",
      },
    ],
    competencias: [
      { grupo: "Linguagens", itens: "TypeScript, JavaScript, SQL, HTML, CSS" },
      { grupo: "Front-end", itens: "React, Next.js, Tailwind CSS, Capacitor" },
      { grupo: "Back-end e dados", itens: "Node.js, PostgreSQL, Drizzle, APIs REST, filas, regras de acesso (RLS)" },
      { grupo: "IA e automação", itens: "agentes de IA no WhatsApp, LLMs, OpenAI API, MCP, avaliação de respostas, Claude Code" },
      { grupo: "Qualidade e publicação", itens: "Git, CI/CD com GitHub Actions, Vitest, Playwright, Docker, Coolify, Vercel" },
    ],
    formacao: [
      "Ensino médio, conclusão em dezembro de 2026",
      "Estudos em andamento: algoritmos, Python, redes e cibersegurança",
    ],
  },
  en: {
    cargo: "Full Stack Developer | Applied AI and Automation",
    local: "Brazil, remote",
    resumo:
      "Full stack developer focused on applied AI and automation. I built the WhatsApp AI agents that now serve customers of a real estate agency and a solar energy company. I work from database to deployment with TypeScript, React, Next.js, Node.js and PostgreSQL. In 2026, I delivered 698 pull requests in 17 repositories.",
    titulos: {
      experiencia: "Work experience",
      projetos: "Personal projects",
      competencias: "Technical skills",
      formacao: "Education",
    },
    emprego: {
      cargo: "Full Stack Developer",
      empresa: "Chateau Labs",
      periodo: "April 2026 – present",
      sobre: "Automation and AI agency. Main deliveries:",
    },
    trabalhos: [
      {
        nome: "Solar energy",
        texto:
          "Built the CRM's database, server, WhatsApp integration and AI agent. The agent went live 24 days after the first commit and replies in about 18 seconds.",
        tec: "Next.js, PostgreSQL, Drizzle, pg-boss, Docker",
      },
      {
        nome: "Real estate",
        texto:
          "Created the AI agent that handles first contact on WhatsApp and hands the realtor a summary of each customer. An automatic reviewer checks every reply, and 104 test conversations were judged by another model.",
        tec: "JavaScript, Node.js, OpenAI API, Docker",
      },
      {
        nome: "Security and quality",
        texto:
          "I run the weekly security audit of 10 systems and delivered 123 security pull requests in 2026. Four of the systems I work on add up to more than 4,700 automated tests.",
        tec: "Vitest, Playwright, GitHub Actions",
      },
      {
        nome: "Agency's internal dashboard",
        texto:
          "Developed WhatsApp failure alerts, AI cost tracking for each project and an MCP server that lets Claude create and complete tasks.",
        tec: "Next.js, React, PostgreSQL",
      },
      {
        nome: "Snack bar chain",
        texto:
          "Created the five protection layers of the ordering AI, the blind cash count at closing and the reports for each brand.",
        tec: "JavaScript, Node.js, PostgreSQL, Docker",
      },
      {
        nome: "Car dealership",
        texto:
          "Developed the store's CRM: sales pipeline, WhatsApp conversations, test-drive calendar, lead distribution and finances with the profit on each car.",
        tec: "Next.js, PostgreSQL, Drizzle, MinIO",
      },
      {
        nome: "Other systems",
        texto:
          "Improved live systems for a clinic, a fashion store and an electronics store chain: documents, stock, payments and protection of customer files.",
        tec: "React, Next.js, TypeScript",
      },
    ],
    projetos: [
      {
        nome: "Belgado",
        texto:
          "Cattle management app I built from idea to store. On Google Play since August 2026, with more than 100 downloads and in-app subscriptions.",
        tec: "React, TypeScript, PostgreSQL, Capacitor",
        url: PLAY,
      },
      {
        nome: "BELAGRO",
        texto: "Portal that gathers Brazilian agribusiness news from 39 sources and summarizes it with AI.",
        tec: "Next.js, TypeScript, PostgreSQL",
        url: "https://devlini.com/agro",
      },
      {
        nome: "ESCUTA 14",
        texto:
          "Anonymous ombudsman site for my school, with tracking codes, a dashboard for the principal and a public board.",
        tec: "Next.js, TypeScript, PostgreSQL",
        url: "https://escuta14.vercel.app",
      },
    ],
    competencias: [
      { grupo: "Languages", itens: "TypeScript, JavaScript, SQL, HTML, CSS" },
      { grupo: "Front end", itens: "React, Next.js, Tailwind CSS, Capacitor" },
      { grupo: "Back end and data", itens: "Node.js, PostgreSQL, Drizzle, REST APIs, job queues, access rules (RLS)" },
      { grupo: "AI and automation", itens: "AI agents on WhatsApp, LLMs, OpenAI API, MCP, reply evaluation, Claude Code" },
      { grupo: "Quality and deployment", itens: "Git, CI/CD with GitHub Actions, Vitest, Playwright, Docker, Coolify, Vercel" },
    ],
    formacao: [
      "High school, graduating in December 2026",
      "Currently studying: algorithms, Python, networking and cybersecurity",
    ],
  },
};
