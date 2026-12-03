import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { contato, curriculo } from "@/content/curriculo";
import "./curriculo.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const c = curriculo[locale as Locale] ?? curriculo.pt;
  const title = `${contato.nome} | ${locale === "en" ? "Résumé" : "Currículo"}`;
  return {
    title,
    description: c.resumo,
    alternates: {
      canonical: locale === "en" ? "/en/curriculo" : "/curriculo",
      languages: { pt: "/curriculo", en: "/en/curriculo" },
    },
    openGraph: { title, description: c.resumo, type: "profile" },
  };
}

export default async function CurriculoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const c = curriculo[locale as Locale];

  return (
    <article className="cv">
      <header>
        <h1>{contato.nome}</h1>
        <p className="cargo">{c.cargo}</p>
        <p className="contato">
          <span>{c.local}</span>
          <a href={`mailto:${contato.email}`}>{contato.email}</a>
          {contato.links.map((l) => (
            <a key={l.url} href={l.url}>
              {l.texto}
            </a>
          ))}
        </p>
        <a className="baixar" href={c.pdf} target="_blank" rel="noopener">
          {c.baixar}
        </a>
      </header>

      <p className="resumo">{c.resumo}</p>

      <section>
        <h2>{c.titulos.experiencia}</h2>
        <h3>
          {c.emprego.cargo}, {c.emprego.empresa}
        </h3>
        <p className="quando">{c.emprego.periodo}</p>
        <p>{c.emprego.sobre}</p>
        <ul>
          {c.trabalhos.map((t) => (
            <li key={t.nome}>
              <b>{t.nome}:</b> {t.texto} <i>{t.tec}</i>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{c.titulos.projetos}</h2>
        <ul>
          {c.projetos.map((p) => (
            <li key={p.nome}>
              <b>
                <a href={p.url}>{p.nome}</a>:
              </b>{" "}
              {p.texto} <i>{p.tec}</i>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{c.titulos.competencias}</h2>
        {c.competencias.map((s) => (
          <p key={s.grupo}>
            <b>{s.grupo}:</b> {s.itens}
          </p>
        ))}
      </section>

      <section>
        <h2>{c.titulos.formacao}</h2>
        {c.formacao.map((f) => (
          <p key={f}>{f}</p>
        ))}
      </section>
    </article>
  );
}
