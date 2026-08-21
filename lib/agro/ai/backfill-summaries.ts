import { supabase } from "@/lib/agro/supabase/client"
import { summarizeNewsWithAI } from "./summarize-news"
import { updateNewsSummary } from "@/lib/agro/supabase/update-news-summary"

type Result = { generated: number; attempted: number; skipped: number }

// Conteúdo curto (manchete do Google News, descrição ≈ nome da fonte) não gera
// resumo bom — a própria página trata isso como "Manchete". Pular esses casos
// concentra a cota limitada do free tier nas notícias que rendem resumo real.
const MIN_CONTENT = 120

// Gera o resumo por IA das notícias que ainda não têm um, priorizando as MAIS
// RECENTES (topo do feed — as que o leitor abre) e pulando manchetes sem
// conteúdo. Roda dentro dos crons diários, NUNCA no caminho de um usuário real.
//
// Estratégia p/ o free tier do OpenRouter (~50 req/dia) + teto de 60s do Hobby:
// busca uma fila grande de candidatos, mas só gera enquanto houver orçamento de
// tempo; para cedo se a IA começa a falhar em série (rate limit).
export async function backfillSummaries({
    limit = 60,
    timeBudgetMs = 45_000,
}: { limit?: number; timeBudgetMs?: number } = {}): Promise<Result> {
    const startedAt = Date.now()

    if (timeBudgetMs <= 0) return { generated: 0, attempted: 0, skipped: 0 }

    const { data, error } = await supabase
        .from("agro_news")
        .select(
            "id, title_pt, title_en, description_pt, description_en, source"
        )
        .is("ai_summary_pt", null)
        // published_at desc = mesma ordem do feed, então resume primeiro o que
        // aparece no topo (e é mais provável de ser aberto).
        .order("published_at", { ascending: false })
        .limit(limit)

    if (error || !data) {
        if (error) {
            console.error("Backfill: erro ao buscar notícias:", error.message)
        }
        return { generated: 0, attempted: 0, skipped: 0 }
    }

    let generated = 0
    let attempted = 0
    let skipped = 0
    let consecutiveFailures = 0

    for (const row of data) {
        if (Date.now() - startedAt > timeBudgetMs) break
        // 3 falhas seguidas = free tier esgotado/instável: para para não gastar
        // o resto do run tentando algo que não vai voltar.
        if (consecutiveFailures >= 3) break

        const description = row.description_pt || row.description_en || ""

        // Sem conteúdo real: não gasta cota (a página mostra "Manchete" + link).
        if (description.trim().length < MIN_CONTENT) {
            skipped++
            continue
        }

        attempted++

        const summary = await summarizeNewsWithAI({
            title: row.title_pt || row.title_en || "",
            description,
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

    return { generated, attempted, skipped }
}
