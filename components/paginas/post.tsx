import { Escrito } from "@/components/escrito";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Post } from "@/lib/blog";
import { formatarData } from "@/lib/datas";
import { minutosDeLeitura } from "@/lib/texto";

/** Post do blog. O painel usa esta mesma peça na prévia. */
export function PaginaPost({ p, idioma }: { p: Post; idioma: Locale }) {
  return (
    <article>
      <Link className="volta" href="/blog">
        {idioma === "en" ? "All posts" : "Todos os posts"}
      </Link>
      <h1 className="!text-[clamp(32px,5vw,54px)]">{p.title}</h1>
      <p className="dica mt-4">
        {formatarData(p.published_at, undefined, idioma)}, {minutosDeLeitura(p.body)}{" "}
        {idioma === "en" ? "min read" : "min de leitura"}
      </p>
      {p.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="capa mt-8" src={p.cover_url} alt="" />
      )}
      <div className="mt-8 text-[1.1rem] leading-[1.7]">
        <Escrito texto={p.body ?? ""} />
      </div>
      {p.tags.length > 0 && (
        <p className="tec mt-8 flex flex-wrap gap-x-4">
          {p.tags.map((tag) => (
            <Link key={tag} className="volta" href={{ pathname: "/blog", query: { tag } }}>
              #{tag}
            </Link>
          ))}
        </p>
      )}
    </article>
  );
}
