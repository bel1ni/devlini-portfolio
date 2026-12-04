"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Lê os dados antes de mostrar a tela. Se falhar, não abre nada em branco que possa ser salvo. */
export function Carregar<T>({ ler, children }: { ler: () => Promise<T>; children: (dados: T) => ReactNode }) {
  const [dados, setDados] = useState<T>();
  const [erro, setErro] = useState("");

  useEffect(() => {
    ler().then(setDados, (e: Error) => setErro(e.message));
    // A leitura acontece uma vez, quando a tela abre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (erro) {
    return (
      <div className="vazio-painel">
        <p>{erro}</p>
        <button type="button" onClick={() => location.reload()}>
          Tentar de novo
        </button>
      </div>
    );
  }
  return dados === undefined ? <p className="vazio-painel">Abrindo...</p> : children(dados);
}
