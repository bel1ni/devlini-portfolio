import Parser from "rss-parser";
import { paraEndereco } from "@/lib/texto";
import { isJunkTitle, semRodape, type NewsItem } from "./news";
import { sources, type Source } from "./sources";

// Alguns portais recusam o leitor de RSS; com um navegador na identificação, aceitam.
const parser = new Parser({
  timeout: 20_000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  },
});

export const MAX_AGE_DAYS = 14;
const MAX_DESCRIPTION = 600;
const ITEMS_PER_PRIORITY = { 1: 6, 2: 4, 3: 2 } as const;

// Nomes compostos primeiro, para "Mato Grosso do Sul" não virar MT.
const STATES: [string, string][] = [
  ["mato grosso do sul", "MS"], ["mato grosso", "MT"], ["rio grande do sul", "RS"],
  ["rio grande do norte", "RN"], ["minas gerais", "MG"], ["são paulo", "SP"],
  ["santa catarina", "SC"], ["espírito santo", "ES"], ["rio de janeiro", "RJ"],
  ["paraná", "PR"], ["goiás", "GO"], ["bahia", "BA"], ["tocantins", "TO"], ["pará", "PA"],
  ["rondônia", "RO"], ["roraima", "RR"], ["amazonas", "AM"], ["amapá", "AP"], ["acre", "AC"],
  ["maranhão", "MA"], ["piauí", "PI"], ["ceará", "CE"], ["paraíba", "PB"],
  ["pernambuco", "PE"], ["alagoas", "AL"], ["sergipe", "SE"], ["distrito federal", "DF"],
];
// Com borda de palavra, "acre" não casa com "acredita".
const STATE_REGEX = STATES.map(
  ([name, uf]) => [new RegExp(`(^|[^\\p{L}])${name}([^\\p{L}]|$)`, "iu"), uf] as const,
);

// A primeira categoria que casar vale.
const CATEGORIES: [string, string[]][] = [
  ["Sanidade", [
    "vacinação", "defesa agropecuária", "defesa sanitária", "educação sanitária",
    "vigilância agropecuária", "guia de trânsito", "atualização de rebanho",
    "declaração de rebanho", "cadastro agropecuário", "adapar", "fiscalização agropecuária",
  ]],
  ["Pecuária", [
    "boi ", "boi,", "gado", "bovin", "pecuár", "frigorífic", "carne", "arroba", "nelore", "angus",
    "confinamento", "abate", "rebanho", "bezerr", "vaca", "leite", "laticín", "frango", "suín",
    "avicultura", "aftosa", "gripe aviária",
  ]],
  ["Agricultura", [
    "soja", "milho", "trigo", "café", "algodão", "cana", "arroz", "feijão", "safra", "plantio",
    "colheita", "lavoura", "grão", "fertilizante", "defensivo", "sement", "laranja", "citros",
    "hortifruti",
  ]],
  ["Clima", [
    "chuva", "seca", "geada", "estiagem", "el niño", "la niña", "previsão do tempo", "clima",
  ]],
  ["Política Agro", [
    "ministério", "plano safra", "crédito rural", "governo", "decreto", "senado", "câmara",
    "congresso", "funrural", "regulament", "fiscalizaç",
  ]],
  ["Mercado", [
    "exportaç", "importaç", "preço", "cotaç", "mercado", "dólar", "commodit", "bolsa", "chicago",
    "tarifa", "balança comercial",
  ]],
  ["AgTech", [
    "drone", "agtech", "agricultura de precisão", "inteligência artificial", "startup",
    "aplicativo", "satélite", "biotecnolog", "tecnologia",
  ]],
  ["Sustentabilidade", [
    "sustentab", "carbono", "desmatamento", "ambiental", "orgânic", "bioinsumo", "biogás",
    "energia solar",
  ]],
];

// Quanto cada assunto soma à importância, que começa em 50 e vai até 100.
const IMPACT: [number, string[]][] = [
  [8, [
    "soja", "milho", "boi gordo", "carne", "exportaç", "china", "plano safra", "embrapa", "dólar",
    "frigorífic", "safra",
  ]],
  [5, [
    "recorde", "bilhõ", "tarifa", "aftosa", "gripe aviária", "crédito rural", "juros", "seca",
    "geada", "el niño", "prazo", "vacinação",
  ]],
  [3, ["arroba"]],
];

const FEATURED = [
  "plano safra", "aftosa", "gripe aviária", "embargo", "recorde", "bilhões", "urgente", "alerta",
  "emergência", "quebra de safra", "geada", "el niño", "tarifa",
];

const clean = (text = "") => text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

function toNews(item: Parser.Item & Record<string, string | undefined>, source: Source) {
  const isGoogleNews = source.url.includes("news.google.com");
  const age = Date.now() - new Date(item.pubDate ?? Date.now()).getTime();

  // O Google News traz páginas institucionais antigas, sem data.
  if (!item.link || (isGoogleNews && !item.pubDate)) return null;
  if (!(age >= 0 && age <= MAX_AGE_DAYS * 86_400_000)) return null;

  const headline = clean(item.title);
  // O Google News repete a fonte no fim do título ("... - www.gov.br").
  const fullTitle = (isGoogleNews && headline.replace(/\s+-\s+[^-]+$/, "").trim()) || headline;
  const title = fullTitle.replace(/\|.*$/, "").trim();
  const id = paraEndereco(fullTitle);
  if (!id || isJunkTitle(title, source.name)) return null;

  const description = semRodape(
    clean(item.contentSnippet || item.summary || item.content || item["content:encoded"]),
  );
  const text = `${title} ${description}`.toLowerCase();
  const has = (word: string) => text.includes(word);

  return {
    id,
    title,
    description:
      description.length > MAX_DESCRIPTION
        ? `${description.slice(0, MAX_DESCRIPTION).trim()}…`
        : description,
    url: item.link,
    source: source.name,
    category: CATEGORIES.find(([, words]) => words.some(has))?.[0] ?? source.category,
    impact: Math.min(
      100,
      IMPACT.reduce((sum, [weight, words]) => sum + weight * words.filter(has).length, 50),
    ),
    featured: FEATURED.some(has),
    logo: source.logo,
    publishedAt: new Date(item.pubDate ?? Date.now()).toISOString(),
    uf: source.uf ?? STATE_REGEX.find(([regex]) => regex.test(title))?.[1] ?? null,
  } satisfies Omit<NewsItem, "aiSummary">;
}

/** Lê todas as fontes. Uma fonte fora do ar não atrapalha as outras. */
export async function fetchNews() {
  const feeds = await Promise.allSettled(
    sources.map(async (source) => {
      const feed = await parser.parseURL(source.url);
      return feed.items
        .map((item) => toNews(item as Parameters<typeof toNews>[0], source))
        .filter((item) => item !== null)
        .slice(0, ITEMS_PER_PRIORITY[source.priority]);
    }),
  );

  const news = feeds.flatMap((feed) => (feed.status === "fulfilled" ? feed.value : []));

  // Duas fontes com a mesma manchete geram o mesmo id, e o banco recusa o lote inteiro.
  return [...new Map(news.map((item) => [item.id, item])).values()];
}
