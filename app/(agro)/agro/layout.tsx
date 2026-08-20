import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { profile } from "@/content/site";
import { getBaseUrl } from "@/lib/agro/site-url";
import CookieConsent from "@/components/agro/cookie-consent";
import CotacoesTicker from "@/components/agro/cotacoes-ticker";
import SearchBox from "@/components/agro/search-box";
import ThemeToggle from "@/components/agro/theme-toggle";
import "../../globals.css";

// Aplica o tema salvo antes da pintura, evitando flash de tema errado.
const themeInit = `(function(){try{var t=localStorage.getItem('belagro:theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
const gaId = process.env.NEXT_PUBLIC_GA_ID;

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "BELAGRO | Notícias do agronegócio brasileiro",
    template: "%s | BELAGRO",
  },
  description:
    "Notícias do agronegócio: pecuária, agricultura, mercado, clima e política agrícola do Brasil, resumidas por IA para o produtor rural.",
  keywords: [
    "agronegócio",
    "pecuária",
    "agricultura",
    "notícias do agro",
    "boi gordo",
    "soja",
    "milho",
    "plano safra",
    "produtor rural",
    "BELAGRO",
  ],
  authors: [{ name: profile.name }],
  creator: profile.name,
  publisher: "DEVLINI",
  alternates: {
    canonical: "/agro",
  },
  openGraph: {
    title: "BELAGRO | Notícias do agronegócio brasileiro",
    description:
      "Pecuária, agricultura, mercado e clima resumidos por IA em tempo real.",
    url: "/agro",
    siteName: "DEVLINI",
    locale: "pt_BR",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const navLinks = [
  { href: "/", label: "Início" },
  { href: "/agro/briefing", label: "Briefing" },
  { href: "/agro/bookmarks", label: "Salvos" },
  { href: "/anuncie", label: "Anuncie" },
];

export default function AgroLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />

        <CotacoesTicker />

        <header className="border-b border-zinc-200 bg-zinc-50/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <Link
              href="/agro"
              className="flex shrink-0 items-center gap-2 text-base font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/devlini-badge.png"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              <span>
                BEL<span className="text-emerald-600">AGRO</span>
              </span>
            </Link>

            <div className="hidden min-w-0 flex-1 justify-center md:flex">
              <div className="w-full max-w-xs">
                <SearchBox />
              </div>
            </div>

            <nav className="flex shrink-0 items-center gap-2.5 sm:gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-medium text-zinc-600 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 sm:text-sm ${
                    // "Início" é redundante no mobile (o logo já leva pra home)
                    link.href === "/" ? "hidden sm:inline" : ""
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <ThemeToggle />
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-zinc-500 dark:text-zinc-500 sm:flex-row sm:px-6">
            <p>
              © {new Date().getFullYear()} {profile.name} —{" "}
              <Link href="/" className="font-medium text-zinc-600 hover:text-emerald-600 dark:text-zinc-400">
                devlini.com
              </Link>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/agro/sobre" className="hover:text-zinc-600">
                Sobre
              </Link>
              <Link href="/agro/privacidade" className="hover:text-zinc-600">
                Privacidade
              </Link>
              <Link href="/agro/termos" className="hover:text-zinc-600">
                Termos
              </Link>
              <Link href="/agro/contato" className="hover:text-zinc-600">
                Contato
              </Link>
            </div>
          </div>
        </footer>

        <CookieConsent />
        <Analytics />

        {adsenseClient && (
          // Script nativo (não next/script): o React 19 eleva <script async>
          // para o <head>, que é onde o rastreador do AdSense procura o snippet
          // de verificação. next/script o deixava no fim do <body> e a
          // verificação falhava.
          // eslint-disable-next-line @next/next/no-sync-scripts
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}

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
