import { curriculo } from "@/content/curriculo";
import { inicio } from "@/content/inicio";
import { sobre } from "@/content/sobre";
import { linhas, supabase } from "@/lib/supabase/client";

/** Páginas cujo texto a Mariane edita no painel. O texto do código é a reserva. */
export const TEXTOS = { inicio, curriculo, sobre };
export type AreaDeTexto = keyof typeof TEXTOS;

/** A mesma estrutura, com tudo em branco. Serve para criar um item novo numa lista. */
export function vazio<T>(modelo: T): T {
  if (Array.isArray(modelo)) return [] as T;
  if (modelo && typeof modelo === "object") {
    return Object.fromEntries(Object.entries(modelo).map(([k, v]) => [k, vazio(v)])) as T;
  }
  return (typeof modelo === "string" ? "" : typeof modelo === "boolean" ? false : modelo) as T;
}

/** Usa o que foi salvo e preenche com o modelo o que faltar, para a página nunca quebrar. */
export function completar<T>(modelo: T, salvo: unknown): T {
  if (Array.isArray(modelo)) {
    if (!Array.isArray(salvo)) return modelo;
    if (modelo.length === 0) return salvo as T;
    return salvo.map((item) => completar(vazio(modelo[0]), item)) as T;
  }
  if (modelo && typeof modelo === "object") {
    const dados = (salvo ?? {}) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(modelo).map(([k, v]) => [k, completar(v, dados[k])]),
    ) as T;
  }
  return (typeof salvo === typeof modelo ? salvo : modelo) as T;
}

export async function getTextos<A extends AreaDeTexto>(area: A): Promise<(typeof TEXTOS)[A]> {
  const [linha] = await linhas<{ dados: unknown }>(
    supabase.from("site_textos").select("dados").eq("chave", area),
  );
  return completar(TEXTOS[area], linha?.dados);
}
