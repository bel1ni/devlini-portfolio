import type { Locale } from "@/i18n/routing";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://devlini.com").replace(/\/$/, "");

export const profile = {
  name: "Mariane Belini",
  email: "devlinibr@gmail.com", // aparece no site
  personalEmail: "mariane.r.belini@gmail.com", // aparece no contato e é a conta que entra no painel
  avatar: "/avatar.jpg",
};

export const socialLinks = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/marianebelini/" },
  { label: "GitHub", url: "https://github.com/bel1ni" },
  { label: "Instagram DEVLINI", url: "https://www.instagram.com/devlini_/" },
  { label: "Instagram pessoal", url: "https://www.instagram.com/belini_mariane/" },
  { label: "X", url: "https://x.com/marianedevlini" },
];

type Plano = { id: string; price: number; days: number; duration: Record<Locale, string> };

/** Planos de anúncio, com o preço em reais. O do meio é o recomendado. */
export const adPlans: Plano[] = [
  { id: "week", price: 19, days: 7, duration: { pt: "1 semana", en: "1 week" } },
  { id: "month", price: 49, days: 30, duration: { pt: "1 mês", en: "1 month" } },
  { id: "quarter", price: 119, days: 90, duration: { pt: "3 meses", en: "3 months" } },
];
