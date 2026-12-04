import { Escrito } from "@/components/escrito";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { SITUACAO, type Projeto } from "@/lib/projetos";

const TITULOS = {
  pt: {
    todos: "Todos os projetos",
    partes: { problem: "O problema", solution: "A solução", role: "O que eu fiz", result: "O resultado" },
    ver: "Ver no ar",
    codigo: "Ver código",
  },
  en: {
    todos: "All projects",
    partes: { problem: "The problem", solution: "The solution", role: "What I did", result: "The result" },
    ver: "See it live",
    codigo: "See the code",
  },
};

/** Página de um projeto. O painel usa esta mesma peça na prévia. */
export function PaginaProjeto({ p, idioma }: { p: Projeto; idioma: Locale }) {
  const r = TITULOS[idioma];
  const partes = (["problem", "solution", "role", "result"] as const).filter((parte) => p[parte]);

  return (
    <article className="pag">
      <Link className="volta" href="/projetos">
        {r.todos}
      </Link>
      <h1>{p.name}</h1>
      {p.summary && <p className="lead">{p.summary}</p>}
      <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="sit">{SITUACAO[p.status]?.[idioma]}</span>
        <span className="tec">{p.tech.join(", ")}</span>
      </p>
      {(p.live_url || p.repo_url) && (
        <p className="acoes">
          {p.live_url && (
            <a className="bt" href={p.live_url} target="_blank" rel="noopener">
              {r.ver}
            </a>
          )}
          {p.repo_url && (
            <a className="bt vazio" href={p.repo_url} target="_blank" rel="noopener">
              {r.codigo}
            </a>
          )}
        </p>
      )}
      {p.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="capa mt-12" src={p.cover_url} alt={p.name} />
      )}
      {partes.map((parte) => (
        <section key={parte} className="par">
          <h2>{r.partes[parte]}</h2>
          <Escrito texto={p[parte] ?? ""} />
        </section>
      ))}
    </article>
  );
}
