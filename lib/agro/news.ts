import { cache } from "react";
import { linhas, supabase } from "@/lib/supabase/client";
import { diaEmBrasilia } from "@/lib/datas";

export type NewsItem = {
  id: string;
  title: string;
  description: string;
  aiSummary: string | null;
  url: string;
  source: string;
  category: string;
  impact: number;
  featured: boolean;
  logo: string;
  publishedAt: string;
  uf: string | null; // null = vale para o país todo
};

type Row = {
  id: string;
  title_pt: string | null;
  description_pt: string | null;
  ai_summary_pt: string | null;
  url: string;
  source: string | null;
  category: string | null;
  impact: number;
  featured: boolean;
  logo: string | null;
  published_at: string | null;
  created_at: string;
  uf: string | null;
};

const COLUMNS =
  "id, title_pt, description_pt, ai_summary_pt, url, source, category, impact, featured, logo, published_at, created_at, uf";

// Uma descrição menor que isto é só manchete: não rende resumo.
export const MIN_CONTENT = 120;

// A notícia sai do feed depois de 7 dias. Sem isso, um item antigo e importante
// ficava preso no topo.
const FEED_DAYS = 7;

const HOUR = 3_600_000;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

/**
 * O Google News às vezes traz a página inicial de um órgão como se fosse notícia
 * ("Mato Grosso - Site"). Vale na coleta e na leitura.
 */
export function isJunkTitle(title: string, source: string) {
  const t = title.trim().toLowerCase();
  return (
    !t ||
    t === source.trim().toLowerCase() ||
    /-\s*(site|portal|home|in[ií]cio|p[áa]gina inicial|not[íi]cias|imprensa|institucional|governo do estado)$/.test(t)
  );
}

/** Alguns sites terminam o resumo com "O post ... apareceu primeiro em ...". */
export const semRodape = (texto: string) => texto.replace(/\s*O post .+ apareceu primeiro em .+$/, "");

function toItem(row: Row): NewsItem {
  return {
    id: row.id,
    title: row.title_pt ?? "",
    // Linhas antigas guardaram esta frase no lugar da descrição vazia.
    description: row.description_pt === "Sem descrição disponível." ? "" : semRodape(row.description_pt ?? ""),
    aiSummary: row.ai_summary_pt,
    url: row.url,
    source: row.source ?? "",
    category: row.category ?? "Agronegócio",
    impact: row.impact,
    featured: row.featured,
    logo: row.logo ?? "",
    publishedAt: row.published_at ?? row.created_at,
    uf: row.uf,
  };
}

async function list(query: Parameters<typeof linhas>[0]) {
  return (await linhas<Row>(query))
    .map(toItem)
    .filter((item) => !isJunkTitle(item.title, item.source));
}

const table = () => supabase.from("agro_news").select(COLUMNS);

/** Notícias do feed, da mais recente para a mais antiga. */
export const getNews = cache(() =>
  list(
    table()
      .gte("published_at", hoursAgo(FEED_DAYS * 24))
      .order("published_at", { ascending: false })
      .limit(200),
  ),
);

export const getNewsById = cache(async (id: string): Promise<NewsItem | null> => {
  const [row] = await linhas<Row>(table().eq("id", id).limit(1));
  return row ? toItem(row) : null;
});

export const getRelatedNews = (news: NewsItem) =>
  list(
    table()
      .eq("category", news.category)
      .neq("id", news.id)
      .order("published_at", { ascending: false })
      .limit(3),
  );

/** As mais importantes das últimas 24 horas. Se o dia estiver vazio, das últimas 48. */
export async function getTopNews(limit = 8) {
  for (const hours of [24, 48]) {
    const news = await list(
      table()
        .gte("published_at", hoursAgo(hours))
        .order("impact", { ascending: false })
        .limit(limit),
    );
    if (news.length > 0) return news;
  }
  return [];
}

/** Já entrou notícia hoje, no horário de Brasília? */
export async function hasIngestedToday() {
  const { count, error } = await supabase
    .from("agro_news")
    .select("id", { count: "exact", head: true })
    .gte("created_at", `${diaEmBrasilia()}T00:00:00-03:00`);

  // Na dúvida, diz que sim: senão uma falha aqui dispararia coletas sem parar.
  return error ? true : (count ?? 0) > 0;
}
