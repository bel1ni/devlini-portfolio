import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { profile, SITE_URL } from "@/content/site";
import { D } from "@/lib/logo";
import { AdSense } from "@/components/adsense";
import CookieConsent from "@/components/agro/cookie-consent";
import { CotacoesTicker } from "@/components/agro/cotacoes";
import SearchBox from "@/components/agro/search-box";
import ThemeToggle from "@/components/agro/theme-toggle";
import "../../globals.css";

// Aplica o tema salvo antes da pintura, evitando flash de tema errado.
const themeInit = `(function(){try{var t=localStorage.getItem('belagro:theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BELAGRO | Notícias do agronegócio brasileiro",
    template: "%s | BELAGRO",
  },
  description:
    "Notícias do agronegócio: pecuária, agricultura, mercado, clima e política agrícola do Brasil, resumidas por IA para o produtor rural.",
  authors: [{ name: profile.name }],
  creator: profile.name,
  publisher: "DEVLINI",
  alternates: {
    canonical: "/agro",
  },
  openGraph: {
    title: "BELAGRO | Notícias do agronegócio brasileiro",
    description: "Pecuária, agricultura, mercado e clima, resumidos por IA.",
    url: "/agro",
    siteName: "BELAGRO",
    locale: "pt_BR",
    type: "website",
    images: ["/capa/agro.png"],
  },
};

const navLinks = [
  { href: "/", label: "Portfólio" },
  { href: "/agro/briefing", label: "Briefing" },
  { href: "/agro/bookmarks", label: "Salvas" },
];

const footerLinks = [
  { href: "/agro/sobre", label: "Sobre" },
  { href: "/agro/privacidade", label: "Privacidade" },
  { href: "/agro/termos", label: "Termos" },
  { href: "/agro/contato", label: "Contato" },
  { href: "/anuncie", label: "Anuncie" },
];

const linkCls = "flex min-h-11 items-center text-sm font-medium hover:underline";

export default function AgroLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />

        <CotacoesTicker />

        {/* Fica sempre na tela, para trocar de área a qualquer momento. */}
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/agro" className="flex min-h-11 items-center gap-2 font-extrabold tracking-tight">
              <svg viewBox="24 44 168 168" aria-hidden="true" className="hidden size-6 fill-emerald-700 sm:block dark:fill-emerald-400">
                <path d={D} />
              </svg>
              BELAGRO
            </Link>

            <div className="hidden max-w-xs flex-1 md:block">
              <SearchBox />
            </div>

            <nav className="flex shrink-0 items-center gap-3 sm:gap-5">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className={linkCls}>
                  {link.label}
                </Link>
              ))}
              <ThemeToggle />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">{children}</main>

        <footer className="border-t border-zinc-200 dark:border-zinc-800">
          <div className="texto-suave mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-4 sm:px-6">
            <p className="text-sm">
              © {new Date().getFullYear()} {profile.name}
            </p>
            <nav className="flex flex-wrap gap-x-5">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href} className={linkCls}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </footer>

        <CookieConsent />
        <Analytics />

        <AdSense />

        {gaId && (
          <>
            <Script
              id="ga-loader"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
