import { after } from "next/server";
import AgroHero from "@/components/agro/agro-hero";
import NewsFeed from "@/components/agro/news-feed";
import CreatorCard from "@/components/agro/creator-card";
import NewsletterForm from "@/components/agro/newsletter-form";
import WeatherPanel from "@/components/agro/weather-panel";
import CotacoesPanel from "@/components/agro/cotacoes-panel";
import SidebarNews from "@/components/agro/sidebar-news";
import AdSlot from "@/components/agro/ad-slot";
import { getBaseUrl } from "@/lib/agro/site-url";
import { ensureFreshNews } from "@/lib/agro/ingest";

// Revalida a cada 5 min para que notícias novas apareçam sem depender
// de um novo deploy (sem isso a página fica estática no build).
export const revalidate = 300;

// Precisa aguentar a coleta disparada no after() abaixo (mesmo motivo das rotas).
export const maxDuration = 60;

export default function AgroHome() {
  const baseUrl = getBaseUrl();

  // Primeiro acesso do dia dispara a coleta em segundo plano, depois da
  // resposta — o usuário não espera nada. Se já coletou hoje, é só uma
  // contagem. Rede de segurança caso a cron das 6h falhe.
  after(async () => {
    try {
      await ensureFreshNews();
    } catch (error) {
      console.warn("ensureFreshNews falhou:", error);
    }
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "BELAGRO",
    url: `${baseUrl}/agro`,
    description:
      "Notícias do agronegócio brasileiro: pecuária, agricultura, mercado, clima e política agrícola resumidas por inteligência artificial.",
    inLanguage: "pt-BR",
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/agro?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <AgroHero />

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <NewsFeed />

          {/* Área sobre a criadora e os projetos, entre as notícias e o resto */}
          <CreatorCard />

          <AdSlot
            slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
            className="mt-10"
          />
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
