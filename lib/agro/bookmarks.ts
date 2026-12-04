import { supabase } from "@/lib/supabase/client";
import { getSession } from "@/lib/supabase/sessao";

export type Bookmark = {
  news_id: string;
  title: string;
  description: string | null;
  source: string | null;
  category: string | null;
  url: string;
};

export type Saveable = { id: string; title: string; description: string; source: string; category: string; url: string };

// As regras do banco só mostram as linhas de quem está logado.
const table = () => supabase.from("agro_bookmarks");

/** Notícias salvas de quem está logado. Sem login, devolve null. */
export async function getBookmarks(): Promise<Bookmark[] | null> {
  if (!(await getSession())) return null;
  const { data, error } = await table()
    .select("news_id, title, description, source, category, url")
    .order("created_at", { ascending: false });
  if (error) console.error("Erro ao buscar salvas:", error.message);
  return data ?? [];
}

/** Salva ou tira dos salvos. Devolve false se não deu certo. */
export async function setBookmark({ id, ...news }: Saveable, saved: boolean) {
  const session = await getSession();
  if (!session) return false;
  const { error } = saved
    ? await table().upsert(
        { ...news, news_id: id, user_id: session.user.id },
        { onConflict: "user_id,news_id" },
      )
    : await table().delete().eq("news_id", id);
  if (error) console.error("Erro ao salvar notícia:", error.message);
  return !error;
}
