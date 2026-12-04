import "server-only";
import { createClient } from "@supabase/supabase-js";

// Cliente do servidor. A chave de serviço passa por cima das regras do banco, por
// isso só é usada aqui: gravar notícias, ler inscritos e guardar imagens de anúncio.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "placeholder-anon-key",
  { auth: { persistSession: false, autoRefreshToken: false } },
);
