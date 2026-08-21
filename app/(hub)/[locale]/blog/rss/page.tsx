import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Rss } from "lucide-react";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/content/site";
import RssSubscribe from "@/components/blog/rss-subscribe";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Assinar o blog (RSS)",
  description: "Receba os posts novos do blog automaticamente no seu leitor de RSS.",
  alternates: {
    canonical: "/blog/rss",
    types: { "application/rss+xml": "/feed.xml" },
  },
};

const readers = [
  { name: "Feedly", url: "https://feedly.com" },
  { name: "Inoreader", url: "https://www.inoreader.com" },
  { name: "NetNewsWire", url: "https://netnewswire.com" },
];

export default async function RssPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const feedUrl = `${SITE_URL.replace(/\/$/, "")}/feed.xml`;

  return (
    <div className="mx-auto max-w-2xl py-8">
      <nav className="text-xs text-zinc-500">
        <Link href="/" className="hover:text-zinc-600">
          Início
        </Link>{" "}
        /{" "}
        <Link href="/blog" className="hover:text-zinc-600">
          Blog
        </Link>{" "}
        / <span className="text-zinc-600">RSS</span>
      </nav>

      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
        <Rss size={13} /> Feed RSS
      </span>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
        Assine o blog
      </h1>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        Receba os posts novos automaticamente, sem depender de rede social. Copie
        o endereço abaixo e cole no seu leitor de RSS preferido.
      </p>

      <RssSubscribe url={feedUrl} />

      <div className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Como funciona
        </h2>
        <ol className="mt-3 space-y-2 text-sm leading-6 text-zinc-600">
          <li>
            <span className="font-semibold text-zinc-800">1.</span> Escolha um
            leitor de RSS (veja sugestões abaixo).
          </li>
          <li>
            <span className="font-semibold text-zinc-800">2.</span> Cole o
            endereço do feed ao adicionar uma nova assinatura.
          </li>
          <li>
            <span className="font-semibold text-zinc-800">3.</span> Pronto — cada
            post novo aparece no seu leitor automaticamente.
          </li>
        </ol>
      </div>

      <div className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Leitores populares
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {readers.map((r) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:text-emerald-700"
            >
              {r.name} ↗
            </a>
          ))}
        </div>
      </div>

      <div className="mt-10 border-t border-zinc-200 pt-6">
        <a
          href="/feed.xml"
          className="text-sm font-medium text-zinc-500 transition hover:text-emerald-700"
        >
          Ver o feed em XML →
        </a>
        <p className="mt-1 text-xs text-zinc-400">
          É o arquivo que os leitores de RSS leem — não precisa abrir manualmente.
        </p>
      </div>
    </div>
  );
}
