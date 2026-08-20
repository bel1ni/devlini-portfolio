import { supabase } from "@/lib/agro/supabase/client"
import { summarizeNewsWithAI } from "./summarize-news"
import { updateNewsSummary } from "@/lib/agro/supabase/update-news-summary"

type Result = { generated: number; attempted: number }

// Gera o resumo por IA das notícias mais RECENTES que ainda não têm um, ANTES
// que alguém abra a matéria — assim o resumo já aparece na 1ª visita, em vez de
// só na 2ª (a geração sob demanda em segundo plano deixava a IA invisível).
//
// Roda dentro dos crons diários (ingestão e briefing), NUNCA no caminho de um
// usuário real. Respeita o teto do free tier do OpenRouter (~50 req/dia): para
// cedo se a IA começa a falhar (rate limit) e tem orçamento de tempo para caber
// nos 60s do plano Hobby.
export async function backfillSummaries({
    limit = 12,
    timeBudgetMs = 45_000,
}: { limit?: number; timeBudgetMs?: number } = {}): Promise<Result> {
    const startedAt = Date.now()

    if (timeBudgetMs <= 0) return { generated: 0, attempted: 0 }

    const { data, error } = await supabase
        .from("agro_news")
        .select(
            "id, title_pt, title_en, description_pt, description_en, source"
        )
        .is("ai_summary_pt", null)
        .order("created_at", { ascending: false })
        .limit(limit)

    if (error || !data) {
        if (error) {
            console.error("Backfill: erro ao buscar notícias:", error.message)
        }
        return { generated: 0, attempted: 0 }
    }

    let generated = 0
    let attempted = 0
    let consecutiveFailures = 0

    for (const row of data) {
        if (Date.now() - startedAt > timeBudgetMs) break
        // Duas falhas seguidas = free tier esgotado/instável: para para não
        // gastar o resto do run tentando algo que não vai voltar.
        if (consecutiveFailures >= 2) break

        attempted++

        const summary = await summarizeNewsWithAI({
            title: row.title_pt || row.title_en || "",
            description: row.description_pt || row.description_en || "",
            source: row.source,
        })

        if (summary) {
            const ok = await updateNewsSummary({
                id: row.id,
                aiSummary: summary,
            })

            if (ok) {
                generated++
                consecutiveFailures = 0
                continue
            }
        }

        consecutiveFailures++
    }

    return { generated, attempted }
}
