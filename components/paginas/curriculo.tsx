import { contato, PDF, type Curriculo } from "@/content/curriculo";
import type { Locale } from "@/i18n/routing";
import "./curriculo.css";

/** Página do currículo. O painel usa esta mesma peça na prévia. */
export function PaginaCurriculo({ c, idioma }: { c: Curriculo; idioma: Locale }) {
  return (
    <article className="pag estreita cv">
      <h1>{contato.nome}</h1>
      <p className="lead">{c.cargo}</p>
      <p className="contato">
        <span>{c.local}</span>
        <a href={`mailto:${contato.email}`}>{contato.email}</a>
        {contato.links.map((l) => (
          <a key={l.url} href={l.url}>
            {l.texto}
          </a>
        ))}
      </p>
      <p className="acoes">
        <a className="bt" href={PDF[idioma]} target="_blank" rel="noopener">
          {idioma === "en" ? "Download PDF" : "Baixar em PDF"}
        </a>
      </p>

      <p className="resumo">{c.resumo}</p>

      <section>
        <h2>{c.titulos.experiencia}</h2>
        <h3>
          {c.emprego.cargo}, {c.emprego.empresa}
        </h3>
        <p className="dica">{c.emprego.periodo}</p>
        <p>{c.emprego.sobre}</p>
        <ul>
          {c.trabalhos.map((t, i) => (
            <li key={i}>
              <b>{t.nome}:</b> {t.texto} <i>{t.tec}</i>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{c.titulos.projetos}</h2>
        <ul>
          {c.projetos.map((p, i) => (
            <li key={i}>
              <b>{p.url ? <a href={p.url}>{p.nome}</a> : p.nome}:</b> {p.texto} <i>{p.tec}</i>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{c.titulos.competencias}</h2>
        {c.competencias.map((s, i) => (
          <p key={i}>
            <b>{s.grupo}:</b> {s.itens}
          </p>
        ))}
      </section>

      <section>
        <h2>{c.titulos.formacao}</h2>
        {c.formacao.map((f, i) => (
          <p key={i}>{f}</p>
        ))}
      </section>
    </article>
  );
}
