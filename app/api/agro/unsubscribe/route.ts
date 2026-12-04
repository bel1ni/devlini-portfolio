import { removeSubscriber } from "@/lib/agro/subscribers";

function pagina(status: number, titulo: string, texto: string) {
  return new Response(
    `<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${titulo} | BELAGRO</title>
<body style="margin:0;display:grid;min-height:100vh;place-items:center;background:#fafafa;font-family:system-ui,sans-serif;color:#18181b">
  <main style="max-width:420px;padding:24px;text-align:center">
    <h1 style="font-size:24px">${titulo}</h1>
    <p style="line-height:1.6;color:#52525b">${texto}</p>
    <a href="/agro" style="display:inline-block;margin-top:12px;padding:12px 24px;border-radius:8px;background:#047857;color:#fff;font-weight:600;text-decoration:none">Voltar ao BELAGRO</a>
  </main>
</body>
</html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");

  if (!token) {
    return pagina(400, "Link inválido", "Este link está incompleto. Use o que chegou no e-mail do briefing.");
  }
  if (!(await removeSubscriber(token))) {
    return pagina(404, "Inscrição não encontrada", "Este e-mail já saiu da lista ou o link expirou.");
  }
  return pagina(200, "Inscrição cancelada", "Você não vai mais receber o briefing diário do BELAGRO.");
}
