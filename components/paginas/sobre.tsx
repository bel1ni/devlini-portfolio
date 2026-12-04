import { PDF } from "@/content/curriculo";
import { profile, socialLinks } from "@/content/site";
import type { Sobre } from "@/content/sobre";
import type { Locale } from "@/i18n/routing";

const TITULOS = {
  pt: {
    historia: "Minha história",
    habilidades: "O que eu faço",
    construi: "O que já construí",
    aprendendo: "O que estou aprendendo agora",
    contato: "Vamos conversar?",
    curriculo: "Ver currículo",
  },
  en: {
    historia: "My story",
    habilidades: "What I do",
    construi: "What I've built",
    aprendendo: "What I'm learning now",
    contato: "Let's talk?",
    curriculo: "See résumé",
  },
};

/** Página Sobre. O painel usa esta mesma peça na prévia. */
export function PaginaSobre({ t, idioma }: { t: Sobre; idioma: Locale }) {
  const r = TITULOS[idioma];

  return (
    <div className="pag">
      <div className="grid items-center gap-8 sm:grid-cols-[13rem_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.avatar} alt={profile.name} width={208} height={208} className="w-40 rounded-[28px] sm:w-full" />
        <div>
          <h1 className="!text-[clamp(32px,4.4vw,52px)]">{t.frase}</h1>
          <p className="lead">{t.apresentacao}</p>
        </div>
      </div>

      {t.vaga.mostrar && (
        <section className="rounded-[28px] bg-(--gelo) p-6 sm:p-9">
          <h2>{t.vaga.titulo}</h2>
          <p className="mt-3 font-semibold">{t.vaga.funcoes.join(", ")}</p>
          <p className="dica mt-1">{t.vaga.nota}</p>
          <p className="acoes">
            <a className="bt" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a className="bt vazio" href={PDF[idioma]} target="_blank" rel="noopener">
              {r.curriculo}
            </a>
          </p>
        </section>
      )}

      {t.historia.length > 0 && (
        <section className="par">
          <h2>{r.historia}</h2>
          <div className="space-y-5">
            {t.historia.map((paragrafo, i) => (
              <p key={i}>{paragrafo}</p>
            ))}
          </div>
        </section>
      )}

      {t.habilidades.length > 0 && (
        <section className="par">
          <h2>{r.habilidades}</h2>
          <dl className="linhas">
            {t.habilidades.map((h, i) => (
              <div key={i}>
                <dt>{h.nome}</dt>
                <dd>{h.texto}</dd>
                <dd className="tec">{h.itens.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {t.construi.length > 0 && (
        <section className="par">
          <h2>{r.construi}</h2>
          <div className="linhas">
            {t.construi.map((c, i) => (
              <a key={i} href={c.url || "#"}>
                <b>{c.nome}</b>
                <span>{c.texto}</span>
                <span className="tec">{c.etiqueta}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {t.aprendendo.length > 0 && (
        <section className="par">
          <h2>{r.aprendendo}</h2>
          <dl className="linhas">
            {t.aprendendo.map((a, i) => (
              <div key={i}>
                <dt>{a.nome}</dt>
                <dd>{a.texto}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="par">
        <h2>{r.contato}</h2>
        <p className="acoes !mt-0">
          <a className="bt" href={`mailto:${profile.personalEmail}`}>
            {profile.personalEmail}
          </a>
          {socialLinks.map((s) => (
            <a key={s.url} className="bt vazio" href={s.url} target="_blank" rel="noopener">
              {s.label}
            </a>
          ))}
        </p>
      </section>
    </div>
  );
}
