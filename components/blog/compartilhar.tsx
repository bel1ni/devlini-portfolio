"use client";

import { useEffect, useState } from "react";
import { Copiar } from "@/components/copiar";
import type { Locale } from "@/i18n/routing";

/** Compartilhar o post: pelo menu do celular, pelo WhatsApp ou copiando o link. */
export function Compartilhar({ titulo, url, idioma }: { titulo: string; url: string; idioma: Locale }) {
  const [nativo, setNativo] = useState(false);
  useEffect(() => setNativo("share" in navigator), []);
  const en = idioma === "en";

  return (
    <p className="acoes">
      <a
        className="bt vazio"
        href={`https://wa.me/?text=${encodeURIComponent(`${titulo} ${url}`)}`}
        target="_blank"
        rel="noopener"
      >
        WhatsApp
      </a>
      {nativo && (
        <button
          className="bt vazio"
          type="button"
          onClick={() => navigator.share({ title: titulo, url }).catch(() => {})}
        >
          {en ? "Share" : "Compartilhar"}
        </button>
      )}
      <Copiar texto={url} copiar={en ? "Copy link" : "Copiar link"} copiado={en ? "Copied" : "Copiado"} />
    </p>
  );
}
