import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Comentarios } from "@/components/blog/comentarios";
import { Compartilhar } from "@/components/blog/compartilhar";
import { DadosGoogle } from "@/components/dados-google";
import { PaginaPost } from "@/components/paginas/post";
import { SITE_URL } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { getComentarios, getPosts } from "@/lib/blog";
import { formatarData } from "@/lib/datas";
import { lerIdioma, metadados, PESSOA } from "@/lib/pagina";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

async function ler(params: Props["params"]) {
  const idioma = await lerIdioma(params);
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  return { idioma, post, outros: posts.filter((p) => p !== post).slice(0, 4) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { idioma, post } = await ler(params);
  return metadados(idioma, `/blog/${post.slug}`, post.title, post.excerpt || post.title, post.cover_url);
}

export default async function PaginaDoPost({ params }: Props) {
  const { idioma, post, outros } = await ler(params);
  const en = idioma === "en";

  return (
    <div className="pag estreita">
      <PaginaPost p={post} idioma={idioma} />
      <Compartilhar titulo={post.title} url={`${SITE_URL}/blog/${post.slug}`} idioma={idioma} />
      <Comentarios slug={post.slug} comentarios={await getComentarios(post.slug)} idioma={idioma} />
      {outros.length > 0 && (
        <section>
          <h2>{en ? "Other posts" : "Outros posts"}</h2>
          <div className="linhas">
            {outros.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`}>
                <b>{p.title}</b>
                <span>{formatarData(p.published_at, undefined, idioma)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <DadosGoogle
        dados={{
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt || undefined,
          datePublished: post.published_at,
          image: post.cover_url ?? undefined,
          url: `${SITE_URL}/blog/${post.slug}`,
          inLanguage: "pt-BR",
          author: PESSOA,
        }}
      />
    </div>
  );
}
