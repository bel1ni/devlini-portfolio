"use client";

import { useEffect, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Post } from "@/lib/blog";
import { diaEmBrasilia, formatarData } from "@/lib/datas";
import { minutosDeLeitura } from "@/lib/texto";

const TEXTOS = {
  pt: {
    assunto: "Assunto", todos: "Todos", ordem: "Ordem", novos: "Mais novos", antigos: "Mais antigos",
    de: "De", ate: "Até", lista: "Ver em lista", grade: "Ver em grade", nada: "Nenhum post aqui ainda.",
  },
  en: {
    assunto: "Topic", todos: "All", ordem: "Order", novos: "Newest", antigos: "Oldest",
    de: "From", ate: "To", lista: "List view", grade: "Grid view", nada: "No posts here yet.",
  },
};

const GRADE = "blog:grade";

/** Lista do blog, com filtro por assunto e período, ordem e dois jeitos de ver. */
export function ListaDePosts({ posts, idioma }: { posts: Post[]; idioma: Locale }) {
  const t = TEXTOS[idioma];
  const [grade, setGrade] = useState(false);
  const [tag, setTag] = useState("");
  const [antigos, setAntigos] = useState(false);
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");

  // O assunto vem no endereço quando a pessoa clica numa tag dentro de um post.
  useEffect(() => {
    setTag(new URLSearchParams(location.search).get("tag") ?? "");
    setGrade(localStorage.getItem(GRADE) === "sim");
  }, []);

  const tags = [...new Set(posts.flatMap((p) => p.tags))].sort();
  const visiveis = posts.filter((p) => {
    const dia = diaEmBrasilia(p.published_at);
    return (!tag || p.tags.includes(tag)) && (!de || dia >= de) && (!ate || dia <= ate);
  });
  if (antigos) visiveis.reverse();

  // Posts do mesmo mês ficam juntos.
  const meses = new Map<string, Post[]>();
  for (const p of visiveis) {
    const mes = formatarData(p.published_at, { month: "long", year: "numeric" }, idioma);
    meses.set(mes, [...(meses.get(mes) ?? []), p]);
  }

  return (
    <>
      <div className="mt-10 grid grid-cols-2 items-end gap-3 sm:flex sm:gap-5 [&_.campo]:w-full [&_label]:grid [&_label]:min-w-0 [&_label]:gap-1 [&_label]:text-base">
        {tags.length > 0 && (
          <label>
            {t.assunto}
            <select className="campo" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">{t.todos}</option>
              {tags.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t.ordem}
          <select className="campo" value={String(antigos)} onChange={(e) => setAntigos(e.target.value === "true")}>
            <option value="false">{t.novos}</option>
            <option value="true">{t.antigos}</option>
          </select>
        </label>
        <label>
          {t.de}
          <input type="date" className="campo" value={de} onChange={(e) => setDe(e.target.value)} />
        </label>
        <label>
          {t.ate}
          <input type="date" className="campo" value={ate} onChange={(e) => setAte(e.target.value)} />
        </label>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full bg-(--gelo) hover:bg-(--ceu)"
          aria-label={grade ? t.lista : t.grade}
          title={grade ? t.lista : t.grade}
          onClick={() => {
            localStorage.setItem(GRADE, grade ? "nao" : "sim");
            setGrade(!grade);
          }}
        >
          {grade ? <List size={20} /> : <LayoutGrid size={20} />}
        </button>
      </div>

      {visiveis.length === 0 && <p className="mt-12">{t.nada}</p>}

      {grade ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {visiveis.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-[28px] bg-(--gelo) p-5 transition-colors hover:bg-(--ceu)">
              {p.cover_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.cover_url} alt="" loading="lazy" className="mb-5 aspect-video w-full rounded-2xl object-cover" />
              )}
              <h3>{p.title}</h3>
              {p.excerpt && <p className="mt-2">{p.excerpt}</p>}
              <p className="dica mt-3">{formatarData(p.published_at, undefined, idioma)}</p>
            </Link>
          ))}
        </div>
      ) : (
        [...meses].map(([mes, doMes]) => (
          <section key={mes} className="par">
            <h2 className="first-letter:uppercase">{mes}</h2>
            <div className="linhas">
              {doMes.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`}>
                  <b>{p.title}</b>
                  {p.excerpt && <span>{p.excerpt}</span>}
                  <span className="dica">
                    {[
                      formatarData(p.published_at, { day: "numeric", month: "short" }, idioma),
                      `${minutosDeLeitura(p.body)} min`,
                      ...p.tags.map((x) => `#${x}`),
                    ].join("  ")}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}
