import "server-only";
import postgres from "postgres";
import { adPlans, profile } from "@/content/site";
import { enviarEmails } from "@/lib/email";

export type Anuncio = {
  id: number;
  email: string;
  plan: string;
  duration_days: number;
  token: string;
  title: string | null;
  description: string | null;
  url: string | null;
  image_url: string | null;
  slot: number | null;
  status: "pendente_arte" | "em_revisao" | "ativo" | "expirado" | "rejeitado";
  ends_at: string | null;
  created_at: string;
};

/** O que aparece no cartão do anúncio. */
export type Arte = { title: string; description: string; url: string; image_url: string | null };

// Endereço malformado não pode derrubar o site: os anúncios só ficam desligados.
// prepare: false é obrigatório no "Transaction pooler" do banco.
function conectar() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    return postgres(url, { ssl: "require", prepare: false, max: 1 });
  } catch {
    console.error("DATABASE_URL inválida; anúncios desligados.");
    return null;
  }
}
const sql = conectar();

export const anunciosLigados = sql !== null;

/** Anúncios no ar. Saem sozinhos quando o prazo acaba. */
export async function anunciosNoAr() {
  if (!sql) return [];
  try {
    return await sql<Anuncio[]>`
      SELECT * FROM ads WHERE status = 'ativo' AND ends_at > now() ORDER BY slot`;
  } catch (erro) {
    console.error("Falha ao ler anúncios:", erro);
    return [];
  }
}

export async function listarAnuncios() {
  return sql ? await sql<Anuncio[]>`SELECT * FROM ads ORDER BY created_at DESC LIMIT 100` : [];
}

export async function anuncioPorToken(token: string) {
  if (!sql || !token) return null;
  const [anuncio] = await sql<Anuncio[]>`
    SELECT * FROM ads WHERE token = ${token} AND status IN ('pendente_arte', 'em_revisao')`;
  return anuncio ?? null;
}

/** Registra o pagamento. Pode ser chamada duas vezes para a mesma compra. */
export async function registrarPagamento(compra: {
  id: string;
  customer_details?: { email?: string | null } | null;
  metadata?: Record<string, string> | null;
}) {
  if (!sql) return null;
  await sql`
    INSERT INTO ads (stripe_session_id, email, plan, duration_days, token)
    VALUES (${compra.id}, ${compra.customer_details?.email ?? ""}, ${compra.metadata?.plan ?? ""},
            ${Number(compra.metadata?.duration_days ?? 30)}, ${crypto.randomUUID()})
    ON CONFLICT (stripe_session_id) DO NOTHING`;
  const [anuncio] = await sql<Anuncio[]>`SELECT * FROM ads WHERE stripe_session_id = ${compra.id}`;
  return anuncio ?? null;
}

export async function guardarArte(token: string, arte: Arte) {
  if (!sql) return false;
  const mudou = await sql`
    UPDATE ads SET ${sql(arte)}, status = 'em_revisao'
    WHERE token = ${token} AND status IN ('pendente_arte', 'em_revisao')`;
  return mudou.count > 0;
}

/** Coloca no ar no primeiro espaço livre dos três. Devolve nulo se não houver espaço. */
export async function colocarNoAr(id: number) {
  if (!sql) return null;
  return sql.begin(async (tx) => {
    // Um de cada vez: dois cliques juntos não podem ficar com o mesmo espaço.
    await tx`SELECT pg_advisory_xact_lock(7231)`;
    const [anuncio] = await tx<Anuncio[]>`
      WITH livre AS (
        SELECT min(n) AS slot FROM generate_series(1, 3) n
        WHERE n NOT IN (SELECT slot FROM ads WHERE status = 'ativo' AND ends_at > now() AND slot IS NOT NULL)
      )
      UPDATE ads SET status = 'ativo', slot = livre.slot, starts_at = now(),
        ends_at = now() + make_interval(days => duration_days)
      FROM livre WHERE id = ${id} AND status = 'em_revisao' AND livre.slot IS NOT NULL
      RETURNING ads.*`;
    return anuncio ?? null;
  });
}

/** Recusa um anúncio em análise ou tira do ar um que está publicado. */
export async function tirarDoAr(id: number) {
  if (!sql) return null;
  const [anuncio] = await sql<Anuncio[]>`
    UPDATE ads SET status = CASE status WHEN 'ativo' THEN 'expirado' ELSE 'rejeitado' END
    WHERE id = ${id} AND status IN ('em_revisao', 'ativo') RETURNING *`;
  return anuncio ?? null;
}

/** Anúncio combinado direto com a pessoa, sem pagamento pelo site. */
export async function criarAnuncio(arte: Arte & { email: string }, plano: string) {
  if (!sql) return null;
  const { id, days } = adPlans.find((p) => p.id === plano) ?? adPlans[0];
  const [anuncio] = await sql<Anuncio[]>`
    INSERT INTO ads ${sql({
      ...arte,
      plan: id,
      duration_days: days,
      stripe_session_id: `manual-${crypto.randomUUID()}`,
      token: crypto.randomUUID(),
      status: "em_revisao",
    })} RETURNING *`;
  return colocarNoAr(anuncio.id);
}

const remetente = process.env.RESEND_FROM || "DEVLINI <onboarding@resend.dev>";

export const avisar = (to: string, subject: string, html: string) =>
  to ? enviarEmails([{ to, subject, html }], remetente) : Promise.resolve(0);

export const avisarDona = (subject: string, html: string) =>
  avisar(process.env.ADMIN_EMAIL || profile.email, subject, html);
