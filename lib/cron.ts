import "server-only";

/** Só a Vercel (ou quem tem o segredo) dispara as tarefas agendadas. Sem segredo, ninguém. */
export function cronAutorizado(request: Request) {
  const segredo = process.env.CRON_SECRET;
  return Boolean(segredo) && request.headers.get("authorization") === `Bearer ${segredo}`;
}
