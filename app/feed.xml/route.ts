import { profile, SITE_URL } from "@/content/site";
import { getPosts } from "@/lib/blog";
import { escapar } from "@/lib/texto";

export const revalidate = 3600;

/** Posts do blog para leitores de RSS. */
export async function GET() {
  const posts = await getPosts();
  const itens = posts.map((p) => {
    const url = `${SITE_URL}/blog/${p.slug}`;
    return `<item>
<title>${escapar(p.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
<description>${escapar(p.excerpt || p.body?.slice(0, 280) || "")}</description>
${p.tags.map((tag) => `<category>${escapar(tag)}</category>`).join("")}
</item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Blog de ${escapar(profile.name)}</title>
<link>${SITE_URL}/blog</link>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
<description>Diário do que aprendo em tecnologia.</description>
<language>pt-BR</language>
${itens.join("\n")}
</channel></rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
