"use client";

import { useEffect } from "react";
import { Bookmark } from "lucide-react";
import type { Saveable } from "@/lib/agro/bookmarks";
import { marcarLida } from "@/lib/agro/lidas";
import { useSalvas } from "./salvas";

/** Botão de salvar da página da notícia. Ao abrir, marca a notícia como lida. */
export default function NewsActions({ news }: { news: Saveable }) {
  const { salvas, alternar } = useSalvas();
  const salva = salvas.includes(news.id);

  useEffect(() => marcarLida(news.id), [news.id]);

  return (
    <button type="button" onClick={() => alternar(news)} aria-pressed={salva} className="botao-claro">
      <Bookmark size={16} fill={salva ? "currentColor" : "none"} />
      {salva ? "Salva" : "Salvar"}
    </button>
  );
}
