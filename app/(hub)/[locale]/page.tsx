import { setRequestLocale, getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { profile, socialLinks, SITE_URL } from "@/content/site";
import { curriculo } from "@/content/curriculo";
import { inicio } from "@/content/inicio";
import { getActiveAds } from "@/lib/ads-db";
import { AdCard } from "@/components/ad-card";
import { D } from "@/lib/logo";
import { Cena } from "@/components/inicio/cenas";
import { CopiarEmail } from "@/components/inicio/copiar-email";
import { Heroi } from "@/components/inicio/heroi";
import { Indice } from "@/components/inicio/indice";
import { Prova } from "@/components/inicio/prova";
import "./inicio.css";

// ISR: anúncios do painel self-serve entram/expiram sem redeploy
export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const l = locale as Locale;
  const t = inicio[l];
  const tAds = await getTranslations("ads");
  const ads = await getActiveAds();

  // SEO de busca por nome: sameAs liga a entidade "Mariane Belini" aos
  // perfis oficiais; alternateName cobre variações de busca.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Mariane Ramalho Belini",
    alternateName: ["Mariane Belini", "DEVLINI", "bel1ni"],
    jobTitle: l === "pt" ? "Desenvolvedora Full Stack" : "Full-stack Developer",
    description: t.sou,
    email: `mailto:${profile.email}`,
    url: SITE_URL,
    image: `${SITE_URL}/avatar.jpg`,
    sameAs: socialLinks.map((s) => s.url).filter((u) => u.startsWith("http")),
    worksFor: { "@type": "Organization", name: "Chateau Labs" },
    nationality: { "@type": "Country", name: "Brazil" },
  };

  return (
    <div className="vv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
          <Prova {...t.prova} />
        </div>
      </Heroi>

      <section className="faixa sec" id="sistemas">
        <h2>{t.sistemas.titulo}</h2>
        <div className="obra">
          <Indice itens={t.sistemas.itens.map(({ id, nome }) => ({ id, nome }))} />
          <div>
            {t.sistemas.itens.map((s, i) => (
              <SistemaCartao key={s.id} s={s} n={i + 1} cenas={t.cenas} />
            ))}
          </div>
        </div>
      </section>

      <section className="faixa sec pares">
        <div>
          <h2>{t.melhorei.titulo}</h2>
          <dl className="linhas">
            {t.melhorei.itens.map(([nome, texto]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>{t.produtos.titulo}</h2>
          <div className="linhas">
            {t.produtos.itens.map((p) => (
              <a key={p.nome} href={p.url}>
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
            {t.experiencia.ano.map(([mes, texto]) => (
              <li key={mes}>
                <b>{mes}</b>
                {texto}
              </li>
            ))}
          </ol>
          <div className="cv-resumo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatar} alt={profile.name} width={420} height={420} loading="lazy" />
            <div>
              <dl>
                {curriculo[l].competencias.map((c) => (
                  <div key={c.grupo}>
                    <dt>{c.grupo}</dt>
                    <dd>{c.itens}</dd>
                  </div>
                ))}
                <div>
                  <dt>{t.experiencia.estudos[0]}</dt>
                  <dd>{t.experiencia.estudos[1]}</dd>
                </div>
              </dl>
              <div className="acoes">
                <a className="bt" href={curriculo.pt.pdf} target="_blank" rel="noopener">
                  {l === "pt" ? "Currículo em português" : "Résumé in Portuguese"}
                </a>
                <a className="bt vazio" href={curriculo.en.pdf} target="_blank" rel="noopener">
                  {l === "pt" ? "Currículo em inglês" : "Résumé in English"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Só aparece quando há anúncio pago no ar. */}
      {ads.length > 0 && (
        <section className="faixa sec patrocinio">
          <h2>{tAds("sponsored")}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {ads.map((a) => (
              <AdCard
                key={a.id}
                slot={a.slot ?? 1}
                locale={l}
                ad={{
                  id: `db-${a.id}`,
                  title: a.title ?? "",
                  description: { pt: a.description ?? "", en: a.description ?? "" },
                  url: a.url ?? "#",
                  imageUrl: a.image_url ?? undefined,
                }}
              />
            ))}
          </div>
        </section>
      )}

      <section className="fim" id="contato">
        <svg viewBox="12 32 192 192" aria-hidden="true">
          <path d={D} />
        </svg>
        <div className="faixa">
          <h2>{t.contato.titulo}</h2>
          <CopiarEmail email={profile.email} copiar={t.contato.copiar} copiado={t.contato.copiado} />
        </div>
      </section>
    </div>
  );
}

function SistemaCartao({
  s,
  n,
  cenas,
}: {
  s: (typeof inicio)["pt"]["sistemas"]["itens"][number];
  n: number;
  cenas: (typeof inicio)["pt"]["cenas"];
}) {
  return (
    <>
      {/* A âncora fica fora do cartão, porque ele gruda no topo da tela. */}
      <span className="anc" id={s.id} />
      <article className={`folha f${n}`}>
        <div>
          <h3>{s.nome}</h3>
          <p className="oq">{s.texto}</p>
          <ul className="fiz">
            {s.fiz.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <small>{s.tec}</small>
          {s.link && (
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
