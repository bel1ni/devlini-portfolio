import type { Locale } from "@/i18n/routing";

export type Localized = Record<Locale, string>;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://devlini.com";

export const profile = {
  name: "Mariane Belini",
  headline: {
    pt: "Desenvolvedora full-stack",
    en: "Full-stack developer",
  } satisfies Localized,
  bio: {
    pt: "Eu construo ideias e torno realidade. Criei o Belgado (gestão de rebanho, do banco de dados à Google Play) e o BELAGRO (portal de notícias do agro com IA). Aprendo entregando: cada projeto meu está no ar, sendo usado.",
    en: "I turn ideas into reality. I built Belgado (livestock management, from the database to Google Play) and BELAGRO (an agribusiness news portal powered by AI). I learn by shipping — every project of mine is live and in use.",
  } satisfies Localized,
  location: { pt: "Brasil", en: "Brazil" } satisfies Localized,
  // E-mail público do site (marca); o pessoal fica para uso interno/admin
  email: "devlinibr@gmail.com",
  personalEmail: "mariane.r.belini@gmail.com",
  avatar: "/avatar.jpg",
};

export type SocialLink = {
  id: string;
  label: string;
  url: string;
  icon: "github" | "linkedin" | "instagram" | "x" | "mail";
};

export const socialLinks: SocialLink[] = [
  { id: "github", label: "GitHub", url: "https://github.com/bel1ni", icon: "github" },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/marianebelini/",
    icon: "linkedin",
  },
  {
    id: "instagram-devlini",
    label: "Instagram DEVLINI",
    url: "https://www.instagram.com/devlini_/",
    icon: "instagram",
  },
  {
    id: "instagram-pessoal",
    label: "Instagram pessoal",
    url: "https://www.instagram.com/belini_mariane/",
    icon: "instagram",
  },
  {
    id: "x",
    label: "X / Twitter",
    url: "https://x.com/marianedevlini",
    icon: "x",
  },
  {
    id: "email",
    label: "E-mail",
    url: `mailto:${profile.email}`,
    icon: "mail",
  },
];

export type Ad = {
  id: string;
  title: string;
  description: Localized;
  url: string;
  imageUrl?: string;
};

export type AdPlan = {
  id: string;
  price: number; // BRL
  days: number;
  duration: Localized;
  featured: boolean;
};

// Preços de lançamento decididos na entrevista (PRD §4.7): decoy / alvo / âncora
export const adPlans: AdPlan[] = [
  { id: "week", price: 19, days: 7, duration: { pt: "1 semana", en: "1 week" }, featured: false },
  { id: "month", price: 49, days: 30, duration: { pt: "1 mês", en: "1 month" }, featured: true },
  { id: "quarter", price: 119, days: 90, duration: { pt: "3 meses", en: "3 months" }, featured: false },
];

/** Anexa UTM de atribuição a links externos (PRD §4.2/§4.4). */
export function withUtm(url: string, content?: string): string {
  if (!url.startsWith("http")) return url;
  const u = new URL(url);
  u.searchParams.set("utm_source", "linkhub");
  u.searchParams.set("utm_medium", "referral");
  if (content) u.searchParams.set("utm_content", content);
  return u.toString();
}
