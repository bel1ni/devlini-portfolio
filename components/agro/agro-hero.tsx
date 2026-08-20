import Link from "next/link";
import { sources } from "@/lib/agro/sources";

// Hero enxuto: sem relógio nem pedido automático de geolocalização (que quase
// sempre caía em "Localização bloqueada" — má primeira impressão). O clima
// virou um painel próprio na barra lateral e a busca subiu para o cabeçalho.
export default function AgroHero() {
  return (
    <section className="mt-4">
      <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
        {sources.length} fontes • Pecuária • Agricultura • Mercado • Clima
      </span>

      <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl">
        O agro do Brasil,{" "}
        <span className="text-emerald-700 dark:text-emerald-400">
          resumido todos os dias.
        </span>
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
        Notícias de pecuária, agricultura, mercado, clima e política agrícola das
        principais fontes do país — resumidas por IA para o produtor ficar em dia.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link
          href="/agro/briefing"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.97]"
        >
          Ler o briefing de hoje
        </Link>

        <Link
          href="/agro#newsletter"
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:shadow-sm active:scale-[0.97] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600"
        >
          Receber por e-mail
        </Link>
      </div>
    </section>
  );
}
