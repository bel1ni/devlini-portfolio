"use client";

import { useEffect, useState } from "react";
import { getBookmarks, setBookmark, type Bookmark } from "@/lib/agro/bookmarks";
import { signInWithGoogle } from "@/lib/supabase/sessao";

export default function BookmarksPage() {
  const [salvas, setSalvas] = useState<Bookmark[] | null>();

  useEffect(() => {
    getBookmarks().then(setSalvas);
  }, []);

  async function tirar(b: Bookmark) {
    const ok = await setBookmark(
      { id: b.news_id, title: b.title, description: "", source: "", category: "", url: b.url },
      false,
    );
    if (ok) setSalvas((lista) => lista?.filter((outra) => outra.news_id !== b.news_id));
  }

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Notícias salvas</h1>

      {salvas === undefined && <p className="texto-suave mt-6">Carregando...</p>}

      {salvas === null && (
        <div className="cartao mt-6 p-6">
          <p>Entre com o Google para guardar notícias e ler depois, em qualquer aparelho.</p>
          <button type="button" onClick={() => signInWithGoogle("/agro/bookmarks")} className="botao mt-5">
            Entrar com Google
          </button>
        </div>
      )}

      {salvas?.length === 0 && (
        <p className="cartao texto-suave mt-6 p-6">Você ainda não salvou nenhuma notícia.</p>
      )}

      <ul className="mt-6 space-y-3">
        {salvas?.map((b) => (
          <li key={b.news_id} className="cartao p-5">
            <p className="texto-suave text-sm">
              {b.category}, {b.source}
            </p>
            <h2 className="mt-1 text-lg font-semibold leading-snug">
              {/* O BELAGRO apaga a notícia depois de 14 dias, mas a fonte continua no ar. */}
              <a href={b.url} target="_blank" rel="noopener" className="hover:underline">
                {b.title}
              </a>
            </h2>
            {b.description && <p className="texto-suave mt-2 line-clamp-3 leading-7">{b.description}</p>}
            <button type="button" onClick={() => tirar(b)} className="botao-claro mt-4">
              Tirar das salvas
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
