import { NextResponse } from "next/server";
import { backfillSummaries } from "@/lib/agro/ai/summaries";
import { runIngestion } from "@/lib/agro/ingest";
import { cronAutorizado } from "@/lib/cron";

// A coleta lê dezenas de fontes: precisa dos 60 s, o máximo do plano gratuito da Vercel.
export const maxDuration = 60;
// Sem isto, a coleta rodaria também durante o build.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAutorizado(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const inicio = Date.now();
  try {
    const count = await runIngestion();
    const summaries = await backfillSummaries(inicio + 30_000);
    return NextResponse.json({ ok: true, count, summaries });
  } catch (error) {
    console.error("Erro na coleta de notícias:", error);
    return NextResponse.json({ error: "Erro na coleta de notícias" }, { status: 500 });
  }
}
