import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { Analytics } from "@vercel/analytics/next";
import { AdSense } from "@/components/adsense";
import { Editar } from "@/components/editar";
import { HubNav } from "@/components/hub-nav";
import { Marca } from "@/components/marca";
import { profile, SITE_URL } from "@/content/site";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { archivo } from "@/lib/fontes";
import { lerIdioma, metadados } from "@/lib/pagina";
import "../../globals.css";
import "../../hub.css";

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const idioma = await lerIdioma(params);
  return {
    ...metadados(
      idioma,
      "",
      "DEVLINI",
      idioma === "en"
        ? "Portfolio of Mariane Ramalho Belini (DEVLINI), full stack developer. AI that answers customers on WhatsApp, business systems and résumé."
        : "Portfólio de Mariane Ramalho Belini (DEVLINI), desenvolvedora full stack. IA que atende no WhatsApp, sistemas para empresas e currículo.",
    ),
    metadataBase: new URL(SITE_URL),
    verification: { google: "m_S9oCMiMZT-_TXnUXU8eXshcaAH9l5KW1u2cEJ-DQw" },
  };
}

export default async function LayoutDoPortfolio({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Params;
}) {
  const idioma = await lerIdioma(params);
  const en = idioma === "en";

  return (
    <html lang={en ? "en" : "pt-BR"} className={archivo.variable}>
      <body className="hub">
        <NextIntlClientProvider>
          <header>
            <div className="faixa">
              <Link href="/" className="marca" aria-label="DEVLINI">
                <Marca />
              </Link>
              <HubNav
                itens={[
                  { href: "/projetos", label: en ? "Projects" : "Projetos" },
                  { href: "/curriculo", label: en ? "Résumé" : "Currículo" },
                  { href: "/sobre", label: en ? "About" : "Sobre" },
                  { href: "/blog", label: "Blog" },
                  { href: "/agro", label: "Agro" },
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
                <Link href="/anuncie">{en ? "Advertise" : "Anuncie"}</Link>
              </nav>
            </div>
          </footer>
          <Editar />
        </NextIntlClientProvider>
        <Analytics />
        {/* O AdSense confere a página inicial do domínio. Aqui não há espaço de anúncio. */}
        <AdSense />
      </body>
    </html>
  );
}
