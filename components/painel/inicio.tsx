"use client";

import { lerComentarios } from "@/lib/painel";
import { AREAS } from "./casca";
import { Carregar } from "./carregar";
import { Recados } from "./recados";

export function InicioDoPainel() {
  return (
    <div className="pagina-painel">
      <h1>O que você quer editar?</h1>
      <ul className="areas">
        {AREAS.map(({ id, nome, texto }) => (
          <li key={id}>
            <a href={`/painel/${id}`}>
              <b>{nome}</b>
              {texto}
            </a>
          </li>
        ))}
      </ul>
      <h2>Comentários no blog</h2>
      <Carregar ler={lerComentarios}>
        {(recados) => <Recados tabela="post_comments" inicial={recados} nada="Nenhum comentário ainda." />}
      </Carregar>
    </div>
  );
}
