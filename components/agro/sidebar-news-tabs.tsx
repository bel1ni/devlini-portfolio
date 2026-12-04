"use client";

import { useState } from "react";
import Link from "next/link";
import type { NewsItem } from "@/lib/agro/news";
import { horaOuDia } from "@/lib/datas";

type Item = Pick<NewsItem, "id" | "title" | "source" | "publishedAt">;

export default function SidebarNewsTabs({ abas }: { abas: Record<string, Item[]> }) {
  const nomes = Object.keys(abas);
  const [atual, setAtual] = useState(nomes[0]);

  return (
    <section className="cartao p-5">
      <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/60">
        {nomes.map((nome) => (
          <button
            key={nome}
            type="button"
            aria-pressed={atual === nome}
            onClick={() => setAtual(nome)}
            className={`min-h-11 flex-1 rounded-md text-sm font-semibold transition ${
              atual === nome
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                : "texto-suave"
            }`}
          >
            {nome}
          </button>
        ))}
      </div>

      <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800">
        {abas[atual].map((item) => (
          <li key={item.id}>
            <Link href={`/agro/news/${item.id}`} prefetch={false} className="group block py-3">
              <span className="line-clamp-2 text-sm font-medium leading-snug text-zinc-900 group-hover:underline dark:text-zinc-100">
                {item.title}
              </span>
              <span className="texto-suave mt-1 block text-sm" suppressHydrationWarning>
                {item.source}, {horaOuDia(item.publishedAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
