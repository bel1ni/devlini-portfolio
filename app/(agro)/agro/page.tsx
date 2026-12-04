import { after } from "next/server";
import AgroHero from "@/components/agro/agro-hero";
import NewsFeed from "@/components/agro/news-feed";
import CreatorCard from "@/components/agro/creator-card";
import NewsletterForm from "@/components/agro/newsletter-form";
import WeatherPanel from "@/components/agro/weather-panel";
import { CotacoesPanel } from "@/components/agro/cotacoes";
import SidebarNews from "@/components/agro/sidebar-news";
import AdSlot from "@/components/agro/ad-slot";
import SearchBox from "@/components/agro/search-box";
import { DadosGoogle } from "@/components/dados-google";
import { SITE_URL } from "@/content/site";
import { ensureFreshNews } from "@/lib/agro/ingest";

export const revalidate = 300;
export const maxDuration = 60; // por causa da coleta abaixo

export default function AgroHome() {
  // Rede de segurança: se a coleta agendada falhou, a primeira visita do dia dispara
  // uma, depois da resposta.
  after(() => ensureFreshNews().catch((error) => console.warn("Coleta falhou:", error)));

  const jsonLd = {
    "@type": "WebSite",
    name: "BELAGRO",
    url: `${SITE_URL}/agro`,
    description:
      "Notícias do agronegócio brasileiro: pecuária, agricultura, mercado, clima e política agrícola resumidas por inteligência artificial.",
    inLanguage: "pt-BR",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/agro?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div>
      <DadosGoogle dados={jsonLd} />

      <AgroHero />

      {/* No computador, a busca fica no cabeçalho. */}
      <div className="mt-6 md:hidden">
        <SearchBox />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <NewsFeed />

          <CreatorCard />

          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />
        </div>

        <aside className="flex flex-col gap-6">
          <WeatherPanel />
          <CotacoesPanel />
          <SidebarNews />

          <div id="newsletter" className="scroll-mt-24">
            <NewsletterForm />
          </div>
        </aside>
      </div>
    </div>
  );
}
