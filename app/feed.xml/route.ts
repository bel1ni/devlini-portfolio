import { getPosts } from "@/lib/blog/get-posts";
import { profile, SITE_URL } from "@/content/site";

export const revalidate = 300;

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Feed RSS do blog (funcionalidade que o AkitaOnRails tem). Fica em /feed.xml,
// fora do roteamento de locale (o middleware ignora paths com ponto).
export async function GET() {
  const posts = await getPosts();
  const site = SITE_URL.replace(/\/$/, "");

  const items = posts
    .map((p) => {
      const url = `${site}/blog/${p.slug}`;
      const tags = (p.tags ?? [])
        .map((t) => `<category>${escapeXml(t)}</category>`)
        .join("");
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      ${p.excerpt ? `<description>${escapeXml(p.excerpt)}</description>` : ""}
      ${tags}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog — ${escapeXml(profile.name)}</title>
    <link>${site}/blog</link>
    <atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Diário de aprendizados em tecnologia e desenvolvimento.</description>
    <language>pt-BR</language>
    ${posts[0] ? `<lastBuildDate>${new Date(posts[0].published_at).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300",
    },
  });
}
