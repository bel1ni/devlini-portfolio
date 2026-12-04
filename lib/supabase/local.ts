import { profile } from "@/content/site";

/**
 * E-mail de quem está logado neste navegador, lido da sessão guardada. Evita carregar a
 * biblioteca do banco em páginas públicas. Serve só para decidir o que mostrar: quem
 * protege os dados são as regras do banco.
 */
export function emailLogado(): string | null {
  try {
    const chave = Object.keys(localStorage).find((k) => /^sb-.+-auth-token$/.test(k));
    return (chave && JSON.parse(localStorage.getItem(chave) ?? "null")?.user?.email) || null;
  } catch {
    return null;
  }
}

export const ehDona = (email: string | null | undefined) => email === profile.personalEmail;
