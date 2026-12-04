import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hasIngestedToday } from "./news";
import { fetchNews, MAX_AGE_DAYS } from "./rss";

async function ingest() {
  const news = await fetchNews();
  if (news.length === 0) return 0;

  const { error } = await supabaseAdmin.from("agro_news").upsert(
    news.map(({ title, description, publishedAt, ...item }) => ({
      ...item,
      title_pt: title,
      description_pt: description,
      published_at: publishedAt,
    })),
  );
  if (error) throw new Error(`Erro ao salvar notícias: ${error.message}`);

  const limit = new Date(Date.now() - MAX_AGE_DAYS * 86_400_000).toISOString();
  await supabaseAdmin.from("agro_news").delete().lt("published_at", limit);

  return news.length;
}

let running: Promise<number> | null = null;

/** Coleta, salva e apaga as antigas. Se já houver uma coleta em andamento, espera por ela. */
export function runIngestion() {
  running ??= ingest().finally(() => {
    running = null;
  });
  return running;
}

/** Rede de segurança: coleta só se a tarefa agendada ainda não coletou hoje. */
export async function ensureFreshNews() {
  if (!(await hasIngestedToday())) await runIngestion();
}
