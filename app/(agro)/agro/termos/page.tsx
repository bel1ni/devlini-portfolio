import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Termos de uso do devlini.com e do BELAGRO.",
  alternates: { canonical: "/agro/termos" },
};

export default function TermosPage() {
  return (
    <div className="prosa">
      <h1>Termos de uso</h1>
      <p>Ao usar o devlini.com e o BELAGRO, você concorda com os termos desta página.</p>

      <h2>Para que serve</h2>
      <p>O BELAGRO mostra notícias, resumos e links de outras fontes, para informar.</p>

      <h2>Conteúdo de terceiros</h2>
      <p>
        As notícias pertencem aos autores e veículos originais. O BELAGRO reúne as manchetes e leva
        você até a fonte.
      </p>

      <h2>Responsabilidades</h2>
      <p>
        Os resumos são escritos por inteligência artificial e podem ter erros. Confira a matéria
        original antes de tomar uma decisão. Nada aqui é recomendação de investimento ou de negócio.
      </p>

      <h2>Mudanças</h2>
      <p>Estes termos podem mudar junto com o site ou com a lei.</p>

      <p>Última atualização: dezembro de 2026.</p>
    </div>
  );
}
