"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Saveable } from "@/lib/agro/bookmarks";
import { emailLogado } from "@/lib/supabase/local";

// A biblioteca do banco é pesada: só carrega para quem está logado.
const carregar = () => import("@/lib/agro/bookmarks");

/** Notícias salvas de quem está logado e a função que salva ou tira dos salvos. */
export function useSalvas() {
  const [salvas, setSalvas] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!emailLogado()) return;
    carregar()
      .then((m) => m.getBookmarks())
      .then((lista) => setSalvas(lista?.map((b) => b.news_id) ?? []));
  }, []);

  async function alternar({ id, title, description, source, category, url }: Saveable) {
    if (!emailLogado()) {
      router.push("/agro/bookmarks"); // explica como entrar
      return;
    }
    const salvar = !salvas.includes(id);
    const mudar = (entra: boolean) =>
      setSalvas((s) => (entra ? [...s, id] : s.filter((outra) => outra !== id)));

    mudar(salvar);
    const m = await carregar();
    const ok = await m.setBookmark({ id, title, description, source, category, url }, salvar);
    if (!ok) mudar(!salvar);
  }

  return { salvas, alternar };
}
