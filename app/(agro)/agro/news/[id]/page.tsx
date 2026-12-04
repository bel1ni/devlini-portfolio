import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import AdSlot from "@/components/agro/ad-slot";
import NewsActions from "@/components/agro/news-actions";
import NewsChat from "@/components/agro/news-chat";
import { DadosGoogle } from "@/components/dados-google";
import { SITE_URL } from "@/content/site";
import { summarizeNews } from "@/lib/agro/ai/summaries";
import { getNewsById, getRelatedNews, MIN_CONTENT } from "@/lib/agro/news";
import { formatarData } from "@/lib/datas";
import { minutosDeLeitura } from "@/lib/texto";

// A página fica pronta por 5 minutos. O resumo por IA é escrito depois da resposta, por isso
// os links para cá usam prefetch={false}: senão cada notícia visível na lista gastaria a cota.
export const revalidate = 300;
export const maxDuration = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

async function buscar({ params }: Props) {
  const news = await getNewsById((await params).id);
  if (!news) notFound();
  const texto = news.aiSummary || news.description;
  return { news, texto, resumo: texto.length > 160 ? `${texto.slice(0, 157).trim()}...` : texto };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { news, resumo } = await buscar(props);
  const url = `/agro/news/${news.id}`;
  return {
    title: news.title,
    description: resumo,
    alternates: { canonical: url },
    openGraph: {
      title: news.title,
      description: resumo,
      url,
      siteName: "BELAGRO",
      locale: "pt_BR",
      type: "article",
      images: ["/capa/agro.png"],
    },
  };
}

export default async function NewsPage(props: Props) {
  const { news, texto, resumo } = await buscar(props);
  const relacionadas = await getRelatedNews(news);

  // Algumas fontes só entregam o título. Nesse caso não há o que resumir.
  const soManchete = news.description.length < MIN_CONTENT;

  if (!news.aiSummary && !soManchete) after(() => summarizeNews(news));

  const original = (
    <a href={news.url} target="_blank" rel="noopener" className="botao">
      Ler a matéria em {news.source}
    </a>
  );

  const jsonLd = {
    "@type": "NewsArticle",
    headline: news.title,
    description: resumo,
    url: `${SITE_URL}/agro/news/${news.id}`,
    datePublished: news.publishedAt,
    inLanguage: "pt-BR",
    image: [`${SITE_URL}/capa/agro.png`],
    author: { "@type": "Organization", name: news.source },
    publisher: { "@type": "Organization", name: "BELAGRO", url: `${SITE_URL}/agro` },
    isBasedOn: news.url,
  };

  return (
    <article className="mx-auto max-w-3xl py-8">
      <DadosGoogle dados={jsonLd} />

      <p className="texto-suave flex flex-wrap items-center gap-3 text-sm">
        <span className="etiqueta">{news.category}</span>
        {formatarData(news.publishedAt, { dateStyle: "long", timeStyle: "short" })}
      </p>

      <h1 className="mt-4 text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
        {news.title}
      </h1>

      <p className="texto-suave mt-4 text-sm">
        {news.source}
        {!soManchete && `, ${minutosDeLeitura(texto)} min de leitura`}
      </p>

      <div className="cartao mt-8 p-6 sm:p-8">
        {soManchete ? (
          <p className="leading-7">
            {news.source} publicou só a manchete aqui. O texto completo está no site da fonte.
          </p>
        ) : (
          <>
            <h2 className="titulo-secao">{news.aiSummary ? "Resumo por IA" : "Resumo"}</h2>
            <p className="mt-3 whitespace-pre-line leading-7">{texto}</p>
          </>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {original}
        <NewsActions
          news={{
            id: news.id,
            title: news.title,
            description: news.description,
            source: news.source,
            category: news.category,
            url: news.url,
          }}
        />
        <Link href="/agro" className="botao-claro">
          Voltar ao feed
        </Link>
      </div>

      {!soManchete && <NewsChat newsId={news.id} />}

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE} />

      {relacionadas.length > 0 && (
        <section className="mt-14">
          <h2 className="titulo-secao">Notícias relacionadas</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-3">
            {relacionadas.map((item) => (
              <li key={item.id}>
                <Link href={`/agro/news/${item.id}`} prefetch={false} className="cartao-link block h-full p-4">
                  <b className="block leading-snug">{item.title}</b>
                  <span className="texto-suave mt-2 block text-sm">
                    {item.source}, {formatarData(item.publishedAt, { day: "2-digit", month: "2-digit" })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
