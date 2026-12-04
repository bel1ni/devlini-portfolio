import Image from "next/image";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import type { NewsItem } from "@/lib/agro/news";

function destaque({ impact, featured, category }: NewsItem) {
  if (impact >= 85) return { texto: "Urgente", cor: "text-red-700 dark:text-red-400" };
  return {
    texto: featured ? "Destaque" : category,
    cor: "text-emerald-800 dark:text-emerald-400",
  };
}

type Props = {
  news: NewsItem;
  quando: string;
  lida: boolean;
  salva: boolean;
  aoSalvar: () => void;
  grande?: boolean;
};

export default function NewsCard({ news, quando, lida, salva, aoSalvar, grande }: Props) {
  const { texto, cor } = destaque(news);

  return (
    <article
      className={`cartao-link relative flex flex-col p-5 ${grande ? "sm:p-7 md:col-span-2" : ""}`}
    >
      <p className="flex items-center gap-2 pr-11 text-sm">
        <b className={cor}>{texto}</b>
        {lida && (
          <span className="texto-suave flex items-center gap-1">
            <Check size={14} /> Lida
          </span>
        )}
        <span className="texto-suave ml-auto">{quando}</span>
      </p>

      <h3
        className={`mt-2 font-semibold leading-snug text-zinc-900 dark:text-zinc-100 ${
          grande ? "text-xl sm:text-2xl" : "text-base"
        }`}
      >
        {/* O link cobre o cartão todo. */}
        <Link href={`/agro/news/${news.id}`} prefetch={false} className="after:absolute after:inset-0 after:rounded-xl">
          {news.title}
        </Link>
      </h3>

      {news.description && (
        <p className={`texto-suave mt-2 text-sm leading-6 ${grande ? "line-clamp-4" : "line-clamp-3"}`}>
          {news.description}
        </p>
      )}

      <p className="texto-suave mt-auto flex items-center gap-2 pt-4 text-sm">
        {news.logo && (
          <Image src={news.logo} alt="" width={16} height={16} className="size-4 object-contain" />
        )}
        <span className="truncate">{news.source}</span>
      </p>

      <button
        type="button"
        onClick={aoSalvar}
        aria-pressed={salva}
        aria-label={salva ? "Tirar das salvas" : "Salvar notícia"}
        className={`absolute right-2 top-2 flex size-11 items-center justify-center rounded-full transition hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
          salva ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-400"
        }`}
      >
        <Bookmark size={18} fill={salva ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
