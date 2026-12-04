"use client";

import { useEffect, useState } from "react";

/** Índice lateral que marca o sistema que está na tela. */
export function Indice({ itens }: { itens: { id: string; nome: string }[] }) {
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const rolar = () => {
      let novo = 0;
      itens.forEach(({ id }, i) => {
        const alvo = document.getElementById(id);
        if (alvo && alvo.getBoundingClientRect().top < 300) novo = i;
      });
      setAtual(novo);
    };
    rolar();
    window.addEventListener("scroll", rolar, { passive: true });
    return () => window.removeEventListener("scroll", rolar);
  }, [itens]);

  return (
    <nav className="ind">
      {itens.map((s, i) => (
        <a key={s.id} href={`#${s.id}`} aria-current={i === atual}>
          {s.nome}
        </a>
      ))}
    </nav>
  );
}
