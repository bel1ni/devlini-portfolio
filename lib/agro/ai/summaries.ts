import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getNews, MIN_CONTENT, type NewsItem } from "../news";
import { chatCompletion } from "./openrouter";

/** Escreve e salva o resumo de uma notícia. Devolve false se a IA não respondeu. */
export async function summarizeNews(news: NewsItem) {
  const summary = await chatCompletion(
    [
      {
        role: "user",
        content: `
Você é redator do BELAGRO, portal de notícias para o produtor rural brasileiro.
Resuma a notícia abaixo em português do Brasil.

Regras:
- use somente o que está na notícia; não invente nada
- texto corrido, de 1 a 3 parágrafos, com até 150 palavras
- sem markdown, títulos, listas ou emojis
- conte o que aconteceu e por que importa
- termine com uma frase completa que comece com "Para o produtor:" e diga o efeito prático
- responda só com o resumo

Título: ${news.title}
Fonte: ${news.source}
Conteúdo: ${news.description}
`,
      },
    ],
    { maxTokens: 900, timeoutMs: 25_000 },
  );
  if (!summary) return false;

  const { error } = await supabaseAdmin
    .from("agro_news")
    .update({ ai_summary_pt: summary })
    .eq("id", news.id);
  if (error) console.error("Erro ao salvar resumo:", error.message);
  return !error;
}

/**
 * Resume as notícias mais recentes que ainda não têm resumo, até `deadline`. Pula as que
 * são só manchete, porque a cota gratuita é de cerca de 50 pedidos por dia.
 */
export async function backfillSummaries(deadline: number) {
  const pending = (await getNews()).filter(
    (item) => !item.aiSummary && item.description.length >= MIN_CONTENT,
  );
  let generated = 0;
  let failures = 0;

  for (const item of pending) {
    // Três falhas seguidas: a cota acabou.
    if (failures === 3 || Date.now() > deadline) break;
    if (await summarizeNews(item)) {
      generated++;
      failures = 0;
    } else {
      failures++;
    }
  }

  return { generated, pending: pending.length - generated };
}
