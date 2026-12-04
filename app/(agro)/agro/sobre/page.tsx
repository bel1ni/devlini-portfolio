import type { Metadata } from "next";
import Link from "next/link";
import { sources } from "@/lib/agro/sources";

export const metadata: Metadata = {
  title: "Sobre",
  description: "O que é o BELAGRO, o portal de notícias do agronegócio feito por Mariane Belini.",
  alternates: { canonical: "/agro/sobre" },
};

export default function SobrePage() {
  return (
    <div className="prosa">
      <h1>Sobre o BELAGRO</h1>
      <p>
        O BELAGRO junta, em um lugar só, as notícias de {sources.length} fontes do agronegócio
        brasileiro, como Canal Rural, Globo Rural, Embrapa e Ministério da Agricultura. Ele foi feito
        para quem produz acompanhar o campo e o mercado em poucos minutos, pelo celular.
      </p>
      <p>
        O site separa as notícias por assunto e por estado, e uma inteligência artificial escreve os
        resumos. Cada notícia tem o link da matéria original.
      </p>
      <p>
        O BELAGRO é criado e mantido por Mariane Belini, que também fez o Belgado, aplicativo de
        gestão de rebanho. <Link href="/">Conheça o resto do meu trabalho</Link>.
      </p>
    </div>
  );
}
