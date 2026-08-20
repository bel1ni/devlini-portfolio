"use client";

import { useState } from "react";
import Link from "next/link";
import { exactTime } from "@/lib/agro/time-ago";
import type { NewsItem } from "@/types/agro-news";

type Props = {
  latest: NewsItem[];
  highlights: NewsItem[];
};

const tabs = [
  { key: "latest", label: "Últimas" },
  { key: "highlights", label: "Destaques" },
] as const;

export default function SidebarNewsTabs({ latest, highlights }: Props) {
  const [active, setActive] = useState<(typeof tabs)[number]["key"]>("latest");

  const list = active === "latest" ? latest : highlights;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/60">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActive(tab.key)}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              active === tab.key
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ol className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
        {list.map((item, index) => (
          <li key={item.id}>
            <Link
              href={`/agro/news/${item.id}`}
              className="group flex gap-3 py-3"
            >
              <span className="mt-0.5 text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium leading-snug text-zinc-800 transition group-hover:text-emerald-700 dark:text-zinc-200 dark:group-hover:text-emerald-400">
                  {item.title}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                  {item.source} · {exactTime(item.publishedAt)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
