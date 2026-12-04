import type { ReactNode } from "react";
import { PDF, type Curriculo } from "@/content/curriculo";
import type { Inicio, Sistema } from "@/content/inicio";
import { profile } from "@/content/site";
import type { Locale } from "@/i18n/routing";
import { Copiar } from "@/components/copiar";
import { Cena } from "@/components/inicio/cenas";
import { Heroi } from "@/components/inicio/heroi";
import { Indice } from "@/components/inicio/indice";
import { Prova } from "@/components/inicio/prova";
import { D } from "@/lib/logo";
import { paraEndereco } from "@/lib/texto";
import "./inicio.css";

/** Página inicial. O painel usa esta mesma peça na prévia. */
export function PaginaInicio({
  t,
  competencias,
  idioma,
  children,
}: {
  t: Inicio;
  competencias: Curriculo["competencias"];
  idioma: Locale;
  children?: ReactNode;
}) {
  const sistemas = t.sistemas.itens.map((s) => ({ ...s, id: s.id || paraEndereco(s.nome) }));

  return (
    <div className="vv">
      <Heroi>
        <div className="faixa abre">
          <div>
            <h1>{t.titulo}</h1>
            <p className="sou">{t.sou}</p>
            <div className="acoes">
              <a className="bt" href="#experiencia">
                {t.verExperiencia}
              </a>
              <a className="bt vazio" href="#sistemas">
                {t.verSistemas}
              </a>
            </div>
          </div>
          {t.prova.casos.length > 0 && <Prova {...t.prova} />}
        </div>
      </Heroi>

      <section className="faixa sec">
        <h2>{t.diferenciais.titulo}</h2>
        <dl className="linhas forcas">
          {t.diferenciais.itens.map(({ nome, texto }, i) => (
            <div key={i}>
              <dt>{nome}</dt>
              <dd>{texto}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="faixa sec" id="sistemas">
        <h2>{t.sistemas.titulo}</h2>
        <div className="obra">
          <Indice itens={sistemas.map(({ id, nome }) => ({ id, nome }))} />
          <div>
            {sistemas.map((s, i) => (
              <Cartao key={i} s={s} n={(i % 6) + 1} cenas={t.cenas} />
            ))}
          </div>
        </div>
      </section>

      <section className="faixa sec pares">
        <div>
          <h2>{t.melhorei.titulo}</h2>
          <dl className="linhas">
            {t.melhorei.itens.map(({ nome, texto }, i) => (
              <div key={i}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>{t.produtos.titulo}</h2>
          <div className="linhas">
            {t.produtos.itens.map((p, i) => (
              <a key={i} href={p.url}>
                <b>{p.nome}</b>
                <span>{p.texto}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="exp" id="experiencia">
        <div className="faixa">
          <h2>{t.experiencia.titulo}</h2>
          <p className="lead">{t.experiencia.texto}</p>
          <ol className="ano">
            {t.experiencia.ano.map(({ quando, texto }, i) => (
              <li key={i}>
                <b>{quando}</b>
                {texto}
              </li>
            ))}
          </ol>
          <div className="cv-resumo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatar} alt={profile.name} width={420} height={420} loading="lazy" />
            <div>
              <dl>
                {competencias.map((c, i) => (
                  <div key={i}>
                    <dt>{c.grupo}</dt>
                    <dd>{c.itens}</dd>
                  </div>
                ))}
                <div>
                  <dt>{t.experiencia.estudos.nome}</dt>
                  <dd>{t.experiencia.estudos.texto}</dd>
                </div>
              </dl>
              <div className="acoes">
                <a className="bt" href={PDF.pt} target="_blank" rel="noopener">
                  {idioma === "pt" ? "Currículo em português" : "Résumé in Portuguese"}
                </a>
                <a className="bt vazio" href={PDF.en} target="_blank" rel="noopener">
                  {idioma === "pt" ? "Currículo em inglês" : "Résumé in English"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {children}

      <section className="fim" id="contato">
        <svg viewBox="12 32 192 192" aria-hidden="true">
          <path d={D} />
        </svg>
        <div className="faixa">
          <h2>{t.contato.titulo}</h2>
          {[profile.email, profile.personalEmail].map((email) => (
            <div key={email} className="mail">
              <a href={`mailto:${email}`}>{email}</a>
              <Copiar texto={email} copiar={t.contato.copiar} copiado={t.contato.copiado} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Cartao({ s, n, cenas }: { s: Sistema; n: number; cenas: Inicio["cenas"] }) {
  return (
    <>
      {/* A âncora fica fora do cartão, porque ele gruda no topo da tela. */}
      <span className="anc" id={s.id} />
      <article className={`folha f${n}`}>
        <div>
          <h3>{s.nome}</h3>
          <p className="oq">{s.texto}</p>
          <ul className="fiz">
            {s.fiz.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
          <small>{s.tec}</small>
          {s.link.url && (
            <div className="acoes">
              <a className="bt vazio" href={s.link.url} target="_blank" rel="noopener">
                {s.link.texto}
              </a>
            </div>
          )}
        </div>
        <Cena id={s.id} t={cenas} />
      </article>
    </>
  );
}
