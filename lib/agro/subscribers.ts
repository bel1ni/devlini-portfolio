import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

const table = () => supabaseAdmin.from("agro_subscribers");

export async function addSubscriber(email: string) {
  const { error } = await table().insert({ email });
  // 23505 = e-mail repetido: a pessoa já está inscrita.
  if (!error || error.code === "23505") return true;
  console.error("Erro ao inscrever e-mail:", error.message);
  return false;
}

export async function getSubscribers() {
  const { data, error } = await table().select("email, token");
  if (error) console.error("Erro ao buscar inscritos:", error.message);
  return (data ?? []) as { email: string; token: string }[];
}

export async function removeSubscriber(token: string) {
  const { data, error } = await table().delete().eq("token", token).select("email");
  if (error) console.error("Erro ao remover inscrito:", error.message);
  return (data?.length ?? 0) > 0;
}
