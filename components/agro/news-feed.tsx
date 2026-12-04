import { getInmetAlerts } from "@/lib/agro/inmet";
import { getNews } from "@/lib/agro/news";
import NewsFeedClient from "./news-feed-client";

export default async function NewsFeed() {
  const [news, inmetAlerts] = await Promise.all([getNews(), getInmetAlerts()]);

  return (
    <section id="noticias" className="scroll-mt-24">
      <NewsFeedClient
        // O cartão mostra poucas linhas: o texto inteiro só deixaria a página pesada.
        news={news.map((item) => ({
          ...item,
          aiSummary: null,
          description: item.description.slice(0, 320),
        }))}
        inmetAlerts={inmetAlerts}
      />
    </section>
  );
}
