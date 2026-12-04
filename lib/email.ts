import "server-only";

type Email = { to: string; subject: string; html: string };

const LOTE = 100; // máximo do Resend por chamada

/** Envia pelo Resend e devolve quantos saíram. Nunca derruba quem chamou. */
export async function enviarEmails(emails: Email[], remetente: string): Promise<number> {
  const chave = process.env.RESEND_API_KEY?.trim();
  if (!chave) {
    console.warn("RESEND_API_KEY não definida; nenhum e-mail foi enviado.");
    return 0;
  }

  let enviados = 0;
  for (let i = 0; i < emails.length; i += LOTE) {
    const lote = emails.slice(i, i + LOTE);
    try {
      const resposta = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify(lote.map((e) => ({ from: remetente, ...e, to: [e.to] }))),
        signal: AbortSignal.timeout(30_000),
      });
      if (resposta.ok) enviados += lote.length;
      else console.error("Falha no envio de e-mails:", resposta.status, await resposta.text());
    } catch (erro) {
      console.error("Erro ao enviar e-mails:", erro);
    }
  }
  return enviados;
}
