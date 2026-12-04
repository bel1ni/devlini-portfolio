"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { ehDona, emailLogado } from "@/lib/supabase/local";

/** Botão que leva a Mariane, logada, ao lugar do painel que edita a página aberta. */
export function Editar() {
  const [mostrar, setMostrar] = useState(false);
  const caminho = usePathname();
  useEffect(() => setMostrar(ehDona(emailLogado())), []);

  if (!mostrar || !/^\/($|curriculo|sobre|projetos|blog|anuncie)/.test(caminho)) return null;
  const destino = { "/": "/inicio", "/anuncie": "/anuncios", "/blog/rss": "/blog" }[caminho] ?? caminho;
  return (
    <a
      href={`/painel${destino}`}
      className="fixed right-5 bottom-5 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-(--ceu) px-5 font-semibold text-(--tinta) shadow-lg"
    >
      <Pencil size={18} /> Editar
    </a>
  );
}
