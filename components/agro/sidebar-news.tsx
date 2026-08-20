import SidebarNewsTabs from "./sidebar-news-tabs";
import { getSavedNews } from "@/lib/agro/supabase/get-news";

// Widget de barra lateral com abas "Últimas" (mais recentes) e "Destaques"
// (maior relevância) — substitui o antigo "Em alta" solto no rodapé.
export default async function SidebarNews() {
  const news = await getSavedNews();

  if (news.length === 0) return null;

  const latest = news.slice(0, 6);
  const highlights = [...news]
    .sort((a, b) => b.impact - a.impact)
    .slice(0, 6);

  return <SidebarNewsTabs latest={latest} highlights={highlights} />;
}
