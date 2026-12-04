import { SITE_URL } from "@/content/site";
import { escapar } from "@/lib/texto";
import type { Briefing } from "./ai/briefing";

/** E-mail do briefing. Estilos dentro das etiquetas, porque os leitores de e-mail exigem. */
export function briefingEmail({ intro, items }: Briefing, data: string, token?: string) {
  const noticias = items
    .map(
      ({ news, summary }) => `
      <p style="margin:28px 0 4px;font-size:13px;font-weight:bold;color:#047857">${escapar(news.category)}, ${escapar(news.source)}</p>
      <a href="${SITE_URL}/agro/news/${encodeURIComponent(news.id)}" style="font-size:18px;line-height:25px;font-weight:bold;color:#18181b;text-decoration:none">${escapar(news.title)}</a>
      <p style="margin:6px 0 0;font-size:15px;line-height:23px;color:#52525b">${escapar(summary)}</p>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Briefing BELAGRO</title>
</head>
<body style="margin:0;padding:24px 12px;background:#f4f4f5;font-family:Arial,sans-serif">
  <table role="presentation" align="center" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border-radius:12px;overflow:hidden;background:#fff">
    <tr><td style="padding:24px 28px;background:#064e3b;color:#fff">
      <b style="font-size:22px">BELAGRO</b><br>
      <span style="font-size:14px">Briefing de ${escapar(data)}</span>
    </td></tr>
    <tr><td style="padding:24px 28px 32px">
      <p style="margin:0;font-size:16px;line-height:25px;color:#3f3f46">${escapar(intro)}</p>
      ${noticias}
      <p style="margin:32px 0 0"><a href="${SITE_URL}/agro" style="display:inline-block;padding:12px 24px;border-radius:8px;background:#047857;color:#fff;font-weight:bold;text-decoration:none">Ver todas as notícias</a></p>
    </td></tr>
    <tr><td style="padding:18px 28px;border-top:1px solid #e4e4e7;font-size:13px;line-height:20px;color:#71717a">
      Você recebe este e-mail porque se inscreveu no briefing do BELAGRO.
      ${token ? `<a href="${SITE_URL}/api/agro/unsubscribe?token=${encodeURIComponent(token)}" style="color:#047857">Cancelar inscrição</a>` : ""}
    </td></tr>
  </table>
</body>
</html>`;
}
