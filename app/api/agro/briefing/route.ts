import { NextResponse } from "next/server";
import { createBriefing } from "@/lib/agro/ai/briefing";
import { briefingEmail } from "@/lib/agro/briefing-email";
import { ensureFreshNews } from "@/lib/agro/ingest";
import { getTopNews } from "@/lib/agro/news";
import { getSubscribers } from "@/lib/agro/subscribers";
import { cronAutorizado } from "@/lib/cron";
import { formatarData } from "@/lib/datas";
import { enviarEmails } from "@/lib/email";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!cronAutorizado(request)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const inicio = Date.now();
  try {
    // Se a coleta da manhã falhou, coleta agora. Se falhar de novo, usa o que já existe.
    await ensureFreshNews().catch((error) => console.error("Coleta antes do briefing:", error));

    const news = await getTopNews();
    if (news.length === 0) return NextResponse.json({ ok: false, reason: "Nenhuma notícia." });

    // E-mails da dona entram sem link de descadastro; inscritos entram com o deles.
    const destinos = new Map<string, string | undefined>();
    for (const email of (process.env.BRIEFING_EMAIL_TO ?? "").split(",")) {
      if (email.trim()) destinos.set(email.trim().toLowerCase(), undefined);
    }
    for (const { email, token } of await getSubscribers()) destinos.set(email.toLowerCase(), token);
    if (destinos.size === 0) return NextResponse.json({ ok: false, reason: "Nenhum inscrito." });

    // A função tem 60 s: a IA usa o que sobrou da coleta, e os e-mails ficam com o resto.
    const briefing = await createBriefing(news, 48_000 - (Date.now() - inicio));
    const data = formatarData(new Date(), { dateStyle: "full" });

    const enviados = await enviarEmails(
      [...destinos].map(([to, token]) => ({
        to,
        subject: `Briefing BELAGRO: ${data}`,
        html: briefingEmail(briefing, data, token),
      })),
      process.env.BRIEFING_FROM_EMAIL?.trim() || "BELAGRO <onboarding@resend.dev>",
    );

    return NextResponse.json({ ok: enviados > 0, noticias: news.length, destinos: destinos.size, enviados });
  } catch (error) {
    console.error("Erro no briefing diário:", error);
    return NextResponse.json({ error: "Erro no briefing diário" }, { status: 500 });
  }
}
