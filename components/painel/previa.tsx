"use client";

import { useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import { PaginaCurriculo } from "@/components/paginas/curriculo";
import { PaginaInicio } from "@/components/paginas/inicio";
import { PaginaPost } from "@/components/paginas/post";
import { PaginaProjeto } from "@/components/paginas/projeto";
import { PaginaSobre } from "@/components/paginas/sobre";
import { curriculo, type Curriculo } from "@/content/curriculo";
import type { Inicio } from "@/content/inicio";
import type { Sobre } from "@/content/sobre";
import type { Post } from "@/lib/blog";
import { noIdioma, type Projeto } from "@/lib/projetos";
import type { Mensagem } from "./editor";

function Pagina({ area, idioma, dados }: Mensagem) {
  const textos = dados[idioma];
  if (area === "inicio") {
    return <PaginaInicio t={textos as Inicio} competencias={curriculo[idioma].competencias} idioma={idioma} />;
  }
  if (area === "curriculo") return <PaginaCurriculo c={textos as Curriculo} idioma={idioma} />;
  if (area === "sobre") return <PaginaSobre t={textos as Sobre} idioma={idioma} />;
  if (area === "projetos") {
    return <PaginaProjeto p={noIdioma(dados as unknown as Projeto, idioma)} idioma={idioma} />;
  }
  return (
    <div className="pag estreita">
      <PaginaPost p={dados as unknown as Post} idioma={idioma} />
    </div>
  );
}

/** A página de verdade, com o texto que está sendo escrito no painel. */
export function Previa() {
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.area) setMensagem(e.data);
    };
    window.addEventListener("message", ouvir);
    parent.postMessage("pronta", location.origin);
    return () => window.removeEventListener("message", ouvir);
  }, []);

  if (!mensagem) return null;
  return (
    <NextIntlClientProvider locale={mensagem.idioma} timeZone="America/Sao_Paulo">
      <main
        onClickCapture={(e) => {
          const alvo = e.target as HTMLElement;
          // Clicar num texto leva ao campo dele. Os links não saem da prévia.
          if (alvo.closest("a")) e.preventDefault();
          const texto = [...alvo.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
          if (texto && !alvo.closest(".msgs")) {
            parent.postMessage({ texto: texto.textContent?.trim() }, location.origin);
          }
        }}
      >
        <Pagina {...mensagem} />
      </main>
    </NextIntlClientProvider>
  );
}
