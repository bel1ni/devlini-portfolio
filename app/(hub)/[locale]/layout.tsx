import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { HubNav } from "@/components/hub-nav";
import { Marca } from "@/components/marca";
import { profile, SITE_URL } from "@/content/site";
import "../../globals.css";
import "./hub.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

// Loader do AdSense também no hub (devlini.com): a verificação do AdSense
// rastreia a home do domínio, não o /agro. Só o script — sem unidades de
// anúncio aqui, então nada é exibido no portfólio (a menos que os Auto Ads
// sejam ligados no painel).
const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });

  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: locale === "pt" ? "/" : `/${locale}`,
      languages: { pt: "/", en: "/en" },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      siteName: "DEVLINI",
      type: "profile",
      locale: locale === "pt" ? "pt_BR" : "en_US",
    },
    verification: {
      google: "m_S9oCMiMZT-_TXnUXU8eXshcaAH9l5KW1u2cEJ-DQw",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const tf = await getTranslations({ locale, namespace: "footer" });

  const en = locale === "en";

  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} className={archivo.variable}>
      <body className="hub">
        <NextIntlClientProvider>
          <header>
            <div className="faixa">
              <Link href="/" className="marca" aria-label="DEVLINI">
                <Marca />
              </Link>
              <HubNav
                items={[
                  { href: "/projetos", label: en ? "Projects" : "Projetos" },
                  { href: "/curriculo", label: en ? "Résumé" : "Currículo" },
                  { href: "/sobre", label: en ? "About" : "Sobre" },
                  { href: "/blog", label: "Blog" },
                  { href: "/agro", label: "Agro", external: true },
                ]}
              />
            </div>
          </header>

          <main>{children}</main>

          <footer>
            <div className="faixa">
              <p>
                © {new Date().getFullYear()} {profile.name}
              </p>
              <nav>
                <a href="https://www.linkedin.com/in/marianebelini/">LinkedIn</a>
                <a href="https://github.com/bel1ni">GitHub</a>
                <Link href="/anuncie">{tf("advertise")}</Link>
              </nav>
            </div>
          </footer>
        </NextIntlClientProvider>
        <Analytics />

        {adsenseClient && (
          // Script nativo (não next/script): o React 19 eleva <script async>
          // para o <head>, que é onde o rastreador do AdSense procura o snippet
          // de verificação. next/script o deixava no fim do <body>.
          // eslint-disable-next-line @next/next/no-sync-scripts
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  );
}
