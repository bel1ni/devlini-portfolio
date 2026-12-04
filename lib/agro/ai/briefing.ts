import "server-only";
import { unstable_cache } from "next/cache";
import { getTopNews, type NewsItem } from "../news";
import { chatCompletion } from "./openrouter";

export type Briefing = { intro: string; items: { news: NewsItem; summary: string }[] };

const INTRO =
  "Estas são as notícias do agronegócio mais importantes das últimas 24 horas, selecionadas pelo BELAGRO.";

async function askAI(news: NewsItem[], timeoutMs: number): Promise<{ intro?: string; items?: string[] }> {
  const content = await chatCompletion(
    [
      {
        role: "user",
        content: `
Você é o editor do BELAGRO e escreve o briefing diário para produtores rurais, em português do Brasil.

Com as notícias abaixo, escreva:
1. "intro": um parágrafo de 40 a 70 palavras que resuma o dia no agronegócio, direto.
2. "items": para cada notícia, na mesma ordem, 1 ou 2 frases (até 40 palavras) com o que aconteceu e por que importa para o produtor.

Não invente nada. Sem markdown nem emojis. Responda só com JSON válido:
{"intro": "...", "items": ["...", "..."]}

Notícias:
${JSON.stringify(news.map(({ title, description, source }) => ({ title, description, source })))}
`,
      },
    ],
    { maxTokens: 4000, temperature: 0.3, timeoutMs },
  );

  try {
    return JSON.parse(content?.match(/\{[\s\S]*\}/)?.[0] ?? "{}");
  } catch {
    return {};
  }
}

/** Monta o briefing. Sem resposta da IA, usa a descrição de cada notícia. */
export async function createBriefing(news: NewsItem[], timeoutMs = 45_000): Promise<Briefing> {
  const { intro, items } = await askAI(news, timeoutMs);
  // Com itens a mais ou a menos, um resumo cairia na notícia errada.
  const summaries = items?.length === news.length ? items : [];
  return {
    intro: intro || INTRO,
    items: news.map((item, i) => ({ news: item, summary: summaries[i] || item.description })),
  };
}

/** Briefing da página, guardado por 3 horas para não gastar a cota da IA a cada visita. */
export const getBriefing = unstable_cache(
  async () => {
    const news = await getTopNews();
    // Um erro não fica guardado: sem notícias, a próxima visita tenta de novo.
    if (news.length === 0) throw new Error("Ainda não há notícias para o briefing.");
    return createBriefing(news);
  },
  ["belagro-briefing"],
  { revalidate: 3 * 3600 },
);
