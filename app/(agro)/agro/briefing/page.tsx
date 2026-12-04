import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getBriefing } from "@/lib/agro/ai/briefing";
import { formatarData } from "@/lib/datas";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export const metadata: Metadata = {
  title: "Briefing de hoje",
  description: "As notícias do agronegócio mais importantes do dia, resumidas por IA.",
  alternates: { canonical: "/agro/briefing" },
};

export default function BriefingPage() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">
        As notícias mais importantes de hoje
      </h1>
      <p className="texto-suave mt-2">{formatarData(new Date(), { dateStyle: "full" })}</p>

      <Suspense fallback={<p className="cartao texto-suave mt-6 p-6">Montando o briefing...</p>}>
        <Briefing />
      </Suspense>
    </div>
  );
}

async function Briefing() {
  const briefing = await getBriefing().catch(() => null);

  if (!briefing) {
    return (
      <p className="cartao texto-suave mt-6 p-6">
        Ainda não há notícias para o briefing de hoje. <Link href="/agro" className="underline">Ver o feed</Link>
      </p>
    );
  }

  return (
    <>
      <p className="mt-6 rounded-xl bg-emerald-50 p-6 leading-7 text-emerald-950 dark:bg-emerald-500/10 dark:text-emerald-100">
        {briefing.intro}
      </p>

      <ol className="mt-6 space-y-3">
        {briefing.items.map(({ news, summary }) => (
          <li key={news.id} className="cartao-link relative p-5">
            <p className="texto-suave text-sm">
              {news.category}, {news.source}
            </p>
            <h2 className="mt-1 text-lg font-semibold leading-snug">
              <Link href={`/agro/news/${news.id}`} prefetch={false} className="after:absolute after:inset-0">
                {news.title}
              </Link>
            </h2>
            <p className="texto-suave mt-2 leading-7">{summary}</p>
          </li>
        ))}
      </ol>

      <p className="texto-suave mt-8 text-center">
        Quer receber isto todo dia?{" "}
        <Link href="/agro#newsletter" className="font-semibold text-emerald-800 underline dark:text-emerald-400">
          Inscreva seu e-mail
        </Link>
      </p>
    </>
  );
}
