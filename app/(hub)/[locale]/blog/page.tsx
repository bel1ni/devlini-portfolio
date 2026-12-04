import type { Metadata } from "next";
import { ListaDePosts } from "@/components/blog/lista";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/blog";
import { lerIdioma, metadados } from "@/lib/pagina";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 3600;

const TEXTO = {
  pt: "Meu diário do que aprendo em tecnologia.",
  en: "My diary of what I learn in technology. The posts are in Portuguese.",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  const meta = metadados(idioma, "/blog", "Blog", TEXTO[idioma]);
  return { ...meta, alternates: { ...meta.alternates, types: { "application/rss+xml": "/feed.xml" } } };
}

export default async function Blog({ params }: Props) {
  const idioma = await lerIdioma(params);
  return (
    <div className="pag">
      <h1>Blog</h1>
      <p className="lead">{TEXTO[idioma]}</p>
      <Link className="volta" href="/blog/rss">
        {idioma === "en" ? "Subscribe (RSS)" : "Assinar o blog (RSS)"}
      </Link>
      <ListaDePosts posts={await getPosts()} idioma={idioma} />
    </div>
  );
}
