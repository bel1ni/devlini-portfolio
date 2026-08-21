import { NextResponse } from "next/server"
import { runIngestion } from "@/lib/agro/ingest"
import { backfillSummaries } from "@/lib/agro/ai/backfill-summaries"

// A coleta busca ~39 feeds RSS e pode levar dezenas de segundos; sem isto a
// função morre no timeout padrão de 10s do plano Hobby e nada é salvo (foi o
// que deixou o feed parado). 60s é o teto do Hobby.
export const maxDuration = 60

// Endpoint de cron: NUNCA rodar no build. Com `revalidate` o Next gerava esta
// rota estaticamente e executava a ingestão + IA durante o build da Vercel —
// os 429/timeout do OpenRouter derrubavam o build inteiro. force-dynamic faz
// rodar só em runtime (na cron/no acesso), como deve ser.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret) {
        const authHeader = request.headers.get("authorization")

        if (authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json(
                { error: "Não autorizado" },
                { status: 401 }
            )
        }
    }

    try {
        const startedAt = Date.now()
        const count = await runIngestion()
        console.log("Notícias processadas: ", count)

        // Com o feed já salvo, aproveita o tempo que sobra dos 60s para
        // pré-gerar resumos das notícias novas — assim a IA aparece já na 1ª
        // visita. Nunca deixa o backfill quebrar a resposta da ingestão.
        let summaries = { generated: 0, attempted: 0, skipped: 0 }
        try {
            const remaining = 55_000 - (Date.now() - startedAt)
            summaries = await backfillSummaries({
                limit: 60,
                timeBudgetMs: remaining,
            })
        } catch (backfillError) {
            console.error("Backfill de resumos falhou:", backfillError)
        }

        return NextResponse.json({ ok: true, count, summaries })
    } catch (error) {
        console.error("Erro na API de notícias:", error)

        return NextResponse.json(
            { error: "Erro ao buscar notícias" },
            { status: 500 }
        )
    }
}
