import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { getNews } from "@/lib/agro/news";
import { getPosts } from "@/lib/blog";
import { getProjetos } from "@/lib/projetos";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projetos, posts, noticias] = await Promise.all([getProjetos("pt"), getPosts(), getNews()]);

  const portfolio = [
    "",
    "/curriculo",
    "/sobre",
    "/projetos",
    ...projetos.map((p) => `/projetos/${p.slug}`),
    "/blog",
    ...posts.map((p) => `/blog/${p.slug}`),
    "/anuncie",
  ];
  const agro = ["", "/briefing", "/sobre", "/privacidade", "/termos", "/contato"];

  return [
    ...portfolio.flatMap((caminho) => [{ url: `${SITE_URL}${caminho}` }, { url: `${SITE_URL}/en${caminho}` }]),
    ...agro.map((caminho) => ({ url: `${SITE_URL}/agro${caminho}` })),
    ...noticias.map((n) => ({
      url: `${SITE_URL}/agro/news/${encodeURIComponent(n.id)}`,
      lastModified: n.publishedAt ? new Date(n.publishedAt) : undefined,
    })),
  ];
}
