import { cache } from "react";
import type { Locale } from "@/i18n/routing";
import { linhas, supabase } from "@/lib/supabase/client";

type Textos = {
  name: string;
  summary: string | null;
  problem: string | null;
  solution: string | null;
  role: string | null;
  result: string | null;
};

export type Projeto = Textos & {
  id: string;
  slug: string;
  cover_url: string | null;
  tech: string[];
  status: "live" | "building" | "paused";
  live_url: string | null;
  repo_url: string | null;
  position: number;
  published: boolean;
  en: Partial<Textos> | null;
};

export const SITUACAO: Record<Projeto["status"], Record<Locale, string>> = {
  live: { pt: "No ar", en: "Live" },
  building: { pt: "Em construção", en: "In progress" },
  paused: { pt: "Pausado", en: "Paused" },
};

/** Textos no idioma pedido. O que não foi traduzido fica em português. */
export function noIdioma(projeto: Projeto, idioma: string): Projeto {
  if (idioma !== "en") return projeto;
  const traduzido = Object.entries(projeto.en ?? {}).filter(([, texto]) => texto);
  return { ...projeto, ...Object.fromEntries(traduzido) };
}

export const getProjetos = cache((idioma: string) =>
  linhas<Projeto>(
    supabase.from("projects").select("*").eq("published", true).order("position"),
  ).then((lista) => lista.map((p) => noIdioma(p, idioma))),
);
