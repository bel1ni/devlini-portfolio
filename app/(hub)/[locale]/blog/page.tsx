import type { Metadata } from "next";
import { Rss } from "lucide-react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { profile, SITE_URL } from "@/content/site";
import { getPosts } from "@/lib/blog/get-posts";
import { EditFab } from "@/components/edit-fab";
import BlogIndex from "@/components/blog/blog-index";

export const revalidate = 30;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const title = `Blog — ${profile.name}`;
  const description =
    "Diário de aprendizados em tecnologia e desenvolvimento — construindo em público.";
  return {
    title,
    description,
    alternates: {
      canonical: "/blog",
      types: { "application/rss+xml": "/feed.xml" },
    },
    openGraph: { title, description, url: "/blog", type: "website" },
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const posts = await getPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `Blog — ${profile.name}`,
    url: `${SITE_URL}/blog`,
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      datePublished: p.published_at,
      url: `${SITE_URL}/blog/${p.slug}`,
    })),
  };

  return (
    <div className="py-8">
      <EditFab href="/blog/editar" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav className="text-xs text-zinc-500">
        <Link href="/" className="hover:text-zinc-600">
          Início
        </Link>{" "}
        / <span className="text-zinc-600">Blog</span>
      </nav>

      <div className="mt-3 flex items-start justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Blog
        </h1>
        <Link
          href="/blog/rss"
          className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 transition hover:border-emerald-300 hover:text-emerald-700"
        >
          <Rss size={12} /> RSS
        </Link>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
        Meu diário de aprendizados em tecnologia — construindo em público.
      </p>

      {posts.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-zinc-200 p-10 text-center text-sm text-zinc-500">
          Em breve.
        </p>
      ) : (
        <BlogIndex posts={posts} />
      )}
    </div>
  );
}
