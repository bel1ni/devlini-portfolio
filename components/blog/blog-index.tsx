"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ArrowDownUp, LayoutGrid, Rows3, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { readingTime } from "@/lib/blog/reading-time";
import type { Post } from "@/lib/blog/types";

type View = "list" | "grid";
type Sort = "desc" | "asc";
const VIEW_KEY = "belblog:view";

const monthFmt = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});
const dayFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const tagsOf = (p: Post) => p.tags ?? [];

export default function BlogIndex({ posts }: { posts: Post[] }) {
  const [view, setView] = useState<View>("list");
  const [sort, setSort] = useState<Sort>("desc");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(VIEW_KEY);
    if (stored === "grid" || stored === "list") setView(stored);
    setMounted(true);
  }, []);

  function changeView(next: View) {
    setView(next);
    window.localStorage.setItem(VIEW_KEY, next);
  }

  // Todas as tags, ordenadas por frequência (as mais usadas primeiro).
  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    posts.forEach((p) => tagsOf(p).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [posts]);

  const filtered = useMemo(() => {
    const list = posts.filter((p) => {
      if (activeTag && !tagsOf(p).includes(activeTag)) return false;
      const d = p.published_at.slice(0, 10);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
    list.sort((a, b) =>
      sort === "desc"
        ? b.published_at.localeCompare(a.published_at)
        : a.published_at.localeCompare(b.published_at)
    );
    return list;
  }, [posts, activeTag, from, to, sort]);

  // Agrupa por mês/ano preservando a ordem já definida pela ordenação.
  const groups = useMemo(() => {
    const map = new Map<string, Post[]>();
    filtered.forEach((p) => {
      const key = p.published_at.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(p);
    });
    return [...map.entries()];
  }, [filtered]);

  const hasDateFilter = from || to;

  return (
    <div className="mt-8">
      {/* Linha 1: tags + toggle lista/grade */}
      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <TagPill active={activeTag === null} onClick={() => setActiveTag(null)}>
            Todas
          </TagPill>
          {allTags.map((tag) => (
            <TagPill
              key={tag}
              active={activeTag === tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            >
              #{tag}
            </TagPill>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-zinc-100 p-1 sm:self-auto">
          <SegButton active={view === "list"} onClick={() => changeView("list")} label="Lista">
            <Rows3 size={15} />
          </SegButton>
          <SegButton active={view === "grid"} onClick={() => changeView("grid")} label="Grade">
            <LayoutGrid size={15} />
          </SegButton>
        </div>
      </div>

      {/* Linha 2: ordenação + filtro por data + contagem */}
      <div className="flex flex-col gap-3 border-y border-zinc-100 py-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex shrink-0 items-center gap-1 rounded-lg bg-zinc-100 p-1">
          <SegButton active={sort === "desc"} onClick={() => setSort("desc")} label="Recentes">
            <ArrowDownUp size={14} />
          </SegButton>
          <SegButton active={sort === "asc"} onClick={() => setSort("asc")} label="Antigos" />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span className="font-medium">Período:</span>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="Data inicial"
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-emerald-500"
          />
          <span>até</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="Data final"
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-emerald-500"
          />
          {hasDateFilter && (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
            >
              <X size={12} /> limpar
            </button>
          )}
        </div>

        <span className="text-xs text-zinc-400 sm:ml-auto">
          {filtered.length} {filtered.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500">
          Nenhum post com esses filtros.
        </p>
      ) : !mounted || view === "list" ? (
        <div className="mt-2">
          {groups.map(([key, items]) => (
            <section key={key} className="mt-8 first:mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                {cap(monthFmt.format(new Date(`${key}-02T12:00:00`)))}
              </h2>
              <ul className="mt-2">
                {items.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/blog/${p.slug}`}
                      className="group flex items-start gap-4 border-b border-zinc-100 py-5 sm:gap-6"
                    >
                      <span className="w-14 shrink-0 pt-0.5 text-xs font-medium uppercase tabular-nums leading-relaxed text-zinc-400">
                        {dayFmt.format(new Date(p.published_at))}
                        <span className="mt-0.5 block text-[10px] normal-case text-zinc-300">
                          {readingTime(p.body)} min
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="flex items-start gap-1.5 text-lg font-semibold leading-snug tracking-tight text-zinc-900 transition group-hover:text-emerald-700">
                          <span className="text-balance">{p.title}</span>
                          <ArrowUpRight
                            size={16}
                            className="mt-1 shrink-0 -translate-x-1 text-emerald-600 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
                          />
                        </h3>
                        {p.excerpt && (
                          <p className="mt-1 line-clamp-1 text-sm text-zinc-500">{p.excerpt}</p>
                        )}
                        {tagsOf(p).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                            {tagsOf(p).map((t) => (
                              <span key={t} className="text-xs font-medium text-emerald-700/70">
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {filtered.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[0_12px_40px_-12px_rgba(16,24,20,0.12)]"
            >
              {p.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.cover_url}
                  alt={p.title}
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-zinc-100">
                  <span className="text-3xl font-black tracking-tight text-emerald-600/30">
                    {p.title.slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                  {dayFmt.format(new Date(p.published_at))} · {readingTime(p.body)} min
                </p>
                <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-tight text-zinc-900 transition group-hover:text-emerald-700">
                  {p.title}
                </h3>
                {p.excerpt && (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-500">{p.excerpt}</p>
                )}
                {tagsOf(p).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pt-1">
                    {tagsOf(p).slice(0, 4).map((t) => (
                      <span key={t} className="text-xs font-medium text-emerald-700/70">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function TagPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition active:scale-95 ${
        active
          ? "border-emerald-600 bg-emerald-600 text-white"
          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
      }`}
    >
      {children}
    </button>
  );
}

function SegButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
        active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"
      }`}
    >
      {children}
      <span className={children ? "hidden sm:inline" : ""}>{label}</span>
    </button>
  );
}
