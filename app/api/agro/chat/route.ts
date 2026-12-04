import { NextResponse } from "next/server";
import { chatCompletion } from "@/lib/agro/ai/openrouter";
import { getNewsById } from "@/lib/agro/news";
import { formatarData } from "@/lib/datas";

export const maxDuration = 60;

type Message = { role: "user" | "assistant"; content: string };

/** Só o fim da conversa, com tamanho limitado: a rota é pública. */
function lerMensagens(valor: unknown): Message[] | null {
  if (!Array.isArray(valor)) return null;
  const mensagens = valor.slice(-10).map((m) => ({
    role: m?.role,
    content: typeof m?.content === "string" ? m.content.trim().slice(0, 1000) : "",
  }));
  const ok =
    mensagens.every((m) => (m.role === "user" || m.role === "assistant") && m.content) &&
    mensagens.at(-1)?.role === "user";
  return ok ? mensagens : null;
}

const erro = (status: number, error: string) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const mensagens = lerMensagens(body?.messages);
  if (typeof body?.newsId !== "string" || !mensagens) return erro(400, "Requisição inválida.");

  const news = await getNewsById(body.newsId).catch(() => null);
  if (!news) return erro(404, "Notícia não encontrada.");

  const reply = await chatCompletion(
    [
      {
        role: "system",
        content: `
Você é o assistente do BELAGRO, portal de notícias do agronegócio brasileiro. Tire dúvidas do leitor sobre a notícia abaixo, em português do Brasil.

Título: ${news.title}
Fonte: ${news.source}
Publicada em: ${formatarData(news.publishedAt)}
Conteúdo: ${news.description}
Resumo: ${news.aiSummary ?? "ainda não há"}

Regras:
- respostas curtas e simples, com até 3 parágrafos
- use a notícia e conhecimentos gerais do agronegócio; não invente números, datas ou falas
- se a resposta não estiver na notícia, diga isso e sugira ler a matéria original
- se perguntarem de outro assunto, volte para a notícia com educação
- sem markdown nem emojis
`,
      },
      ...mensagens,
    ],
    { temperature: 0.3, timeoutMs: 40_000 },
  );

  return reply
    ? NextResponse.json({ reply })
    : erro(502, "O assistente está indisponível no momento. Tente de novo em instantes.");
}
