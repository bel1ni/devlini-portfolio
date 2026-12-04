import { getNews } from "@/lib/agro/news";
import SidebarNewsTabs from "./sidebar-news-tabs";

export default async function SidebarNews() {
  const news = await getNews();
  if (news.length === 0) return null;

  const itens = (lista: typeof news) =>
    lista.slice(0, 6).map(({ id, title, source, publishedAt }) => ({ id, title, source, publishedAt }));

  return (
    <SidebarNewsTabs
      abas={{
        Últimas: itens(news),
        Destaques: itens([...news].sort((a, b) => b.impact - a.impact)),
      }}
    />
  );
}
