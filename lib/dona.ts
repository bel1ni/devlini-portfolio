import "server-only";
import { supabase } from "@/lib/supabase/client";
import { ehDona } from "@/lib/supabase/local";

/** Confere, no servidor, se o login é da Mariane. Protege tudo o que o painel pede. */
export async function exigirDona(token: string) {
  const { data } = await supabase.auth.getUser(token);
  if (!ehDona(data.user?.email)) throw new Error("Só a dona do site pode fazer isso.");
}
