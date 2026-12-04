import { supabase } from "./client";

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signInWithGoogle(caminho: string) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}${caminho}` },
  });
  if (error) console.error("Erro no login Google:", error.message);
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.reload();
}
