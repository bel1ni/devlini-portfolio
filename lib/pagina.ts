import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { profile, socialLinks, SITE_URL } from "@/content/site";
import { routing, type Locale } from "@/i18n/routing";

/** Idioma da página. Endereço com idioma que não existe dá 404. */
export async function lerIdioma(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}

/** Título, descrição e endereços da página nos dois idiomas, para o Google e as redes. */
export function metadados(
  idioma: string,
  caminho: string,
  title: string,
  description: string,
  imagem?: string | null,
): Metadata {
  const pt = caminho || "/";
  const en = `/en${caminho}`;
  const url = idioma === "en" ? en : pt;
  return {
    title: `${title} | ${profile.name}`,
    description,
    alternates: { canonical: url, languages: { "pt-BR": pt, en } },
    openGraph: {
      title,
      description,
      url,
      siteName: "DEVLINI",
      type: "website",
      locale: idioma === "en" ? "en_US" : "pt_BR",
      images: [imagem || `/capa/${idioma}.png`],
    },
  };
}

/** Quem é a Mariane, para o Google ligar o nome aos perfis dela. */
export const PESSOA = {
  "@type": "Person",
  name: "Mariane Ramalho Belini",
  alternateName: ["Mariane Belini", "DEVLINI", "bel1ni"],
  url: SITE_URL,
  image: `${SITE_URL}${profile.avatar}`,
  email: `mailto:${profile.email}`,
  sameAs: socialLinks.map((s) => s.url),
  worksFor: { "@type": "Organization", name: "Chateau Labs" },
  nationality: { "@type": "Country", name: "Brazil" },
};
