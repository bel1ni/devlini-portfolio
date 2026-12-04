import { createClient } from "@supabase/supabase-js";

// Sem as variáveis, o cliente aponta para um endereço que não existe.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
);

type Resposta = { data: unknown; error: { message: string; code?: string } | null };

/**
 * Linhas de uma consulta, para as páginas públicas. Se o banco falhar, lança o erro: o Next
 * continua mostrando a última versão boa da página. Sem banco configurado, ou com a tabela
 * ainda não criada, devolve uma lista vazia.
 */
export async function linhas<T>(consulta: PromiseLike<Resposta>): Promise<T[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return [];
  const { data, error } = await consulta;
  if (error && error.code !== "PGRST205") throw new Error(`Banco: ${error.message}`);
  return (data as T[] | null) ?? [];
}
